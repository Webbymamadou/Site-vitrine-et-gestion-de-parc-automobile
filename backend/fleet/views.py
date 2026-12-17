from django.conf import settings
from django.contrib.auth import authenticate
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django_filters import rest_framework as filters
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .authentication import AdminBearerAuthentication, create_admin_token
from .models import Categorie, DemandeReservation, ParametresSite, Photo, Vehicule
from .serializers import (
    CategorieSerializer,
    DemandeReservationAdminSerializer,
    DemandeReservationCreateSerializer,
    ParametresSiteSerializer,
    VehiculeSerializer,
)
from .throttling import AdminLoginThrottle, DemandeReservationThrottle
from .validators import decode_data_url_image


class VehiculeFilter(filters.FilterSet):
    search = filters.CharFilter(method="filter_search")
    categorie = filters.CharFilter(method="filter_categorie")
    prix_min = filters.NumberFilter(field_name="prix_par_jour", lookup_expr="gte")
    prix_max = filters.NumberFilter(field_name="prix_par_jour", lookup_expr="lte")
    boite = filters.CharFilter(field_name="boite")
    mis_en_avant = filters.BooleanFilter(field_name="mis_en_avant")

    class Meta:
        model = Vehicule
        fields = ["search", "categorie", "prix_min", "prix_max", "boite", "mis_en_avant"]

    def filter_search(self, queryset, name, value):
        term = (value or "").strip()
        if not term:
            return queryset
        query = (
            Q(marque__icontains=term)
            | Q(modele__icontains=term)
            | Q(categorie__nom__icontains=term)
            | Q(carburant__icontains=term)
            | Q(boite__icontains=term)
        )
        if term.isdigit():
            query |= Q(annee=int(term))
        return queryset.filter(query)

    def filter_categorie(self, queryset, name, value):
        if not value or value == "toutes":
            return queryset
        if str(value).isdigit():
            return queryset.filter(categorie_id=int(value))
        return queryset.filter(categorie__slug__iexact=value)


class VehiculePublicViewSet(viewsets.ReadOnlyModelViewSet):
    """
    GET /api/vehicules/
    GET /api/vehicules/{id}/
    Lecture seule ; exclut strictement les véhicules masqués.
    """

    serializer_class = VehiculeSerializer
    permission_classes = [permissions.AllowAny]
    filterset_class = VehiculeFilter

    def get_queryset(self):
        return (
            Vehicule.objects.filter(visible=True)
            .select_related("categorie")
            .prefetch_related("photos")
        )


class CategorieListView(generics.ListAPIView):
    """
    GET /api/categories/
    """

    queryset = Categorie.objects.all()
    serializer_class = CategorieSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class ParametresSiteView(APIView):
    """
    GET /api/parametres/
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        parametres = ParametresSite.get_solo()
        serializer = ParametresSiteSerializer(parametres, context={"request": request})
        return Response(serializer.data)


class DemandeReservationCreateView(generics.CreateAPIView):
    """
    POST /api/demandes/
    Seul point d'écriture public, protégé par throttling anti-spam.
    """

    queryset = DemandeReservation.objects.all()
    serializer_class = DemandeReservationCreateSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [DemandeReservationThrottle]


# ============================================================
# ENDPOINTS D'ADMINISTRATION (authentification Bearer + staff)
# ============================================================


class AdminLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AdminLoginThrottle]

    def post(self, request):
        username = str(request.data.get("username") or "").strip()
        password = str(request.data.get("password") or "")
        if not username or not password:
            return Response(
                {"detail": "Veuillez renseigner l'identifiant et le mot de passe."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = authenticate(request, username=username, password=password)
        if user is None or not user.is_active or not user.is_staff:
            return Response(
                {"detail": "Identifiant ou mot de passe incorrect."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        token = create_admin_token(user)
        return Response(
            {
                "authenticated": True,
                "username": user.username,
                "token": token,
                "expires_in": getattr(settings, "SESSION_COOKIE_AGE", 900),
            }
        )


class AdminTouchView(APIView):
    authentication_classes = [AdminBearerAuthentication]
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        return Response(
            {
                "authenticated": True,
                "username": request.user.username,
                "token": create_admin_token(request.user),
                "expires_in": getattr(settings, "SESSION_COOKIE_AGE", 900),
            }
        )


class AdminVehiculeViewSet(viewsets.ModelViewSet):
    authentication_classes = [AdminBearerAuthentication]
    permission_classes = [permissions.IsAdminUser]
    serializer_class = VehiculeSerializer
    pagination_class = None

    def get_queryset(self):
        return (
            Vehicule.objects.all()
            .select_related("categorie")
            .prefetch_related("photos")
            .order_by("-id")
        )

    def _serialize_vehicle(self, vehicule):
        fresh = (
            Vehicule.objects.select_related("categorie")
            .prefetch_related("photos")
            .get(pk=vehicule.pk)
        )
        return VehiculeSerializer(fresh, context={"request": self.request}).data

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        photos_payload = request.data.get("photos")
        try:
            with transaction.atomic():
                vehicule = serializer.save()
                if isinstance(photos_payload, list):
                    for idx, item in enumerate(photos_payload):
                        if not isinstance(item, dict) or not item.get("image"):
                            continue
                        image_file = decode_data_url_image(item["image"])
                        Photo.objects.create(
                            vehicule=vehicule,
                            image=image_file,
                            principale=bool(item.get("principale")) or idx == 0,
                            ordre=idx + 1,
                        )
        except DjangoValidationError as exc:
            msg = exc.messages[0] if hasattr(exc, "messages") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)

        return Response(self._serialize_vehicle(vehicule), status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"], url_path="toggle-statut")
    def toggle_statut(self, request, pk=None):
        vehicule = self.get_object()
        vehicule.statut = (
            Vehicule.STATUT_LOUE
            if vehicule.statut == Vehicule.STATUT_DISPONIBLE
            else Vehicule.STATUT_DISPONIBLE
        )
        vehicule.save(update_fields=["statut", "date_modification"])
        return Response(self._serialize_vehicle(vehicule))

    @action(detail=True, methods=["post"], url_path="toggle-visible")
    def toggle_visible(self, request, pk=None):
        vehicule = self.get_object()
        vehicule.visible = not vehicule.visible
        vehicule.save(update_fields=["visible", "date_modification"])
        return Response(self._serialize_vehicle(vehicule))

    @action(detail=True, methods=["post"], url_path="photos")
    def add_photo(self, request, pk=None):
        vehicule = self.get_object()
        uploaded = request.FILES.get("image")
        data_url = request.data.get("image")
        principale = bool(request.data.get("principale", False))

        try:
            if uploaded is not None:
                image_file = uploaded
            elif isinstance(data_url, str) and data_url.strip():
                image_file = decode_data_url_image(data_url)
            else:
                return Response(
                    {"detail": "Aucune image valide fournie."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            existing_count = vehicule.photos.count()
            should_be_main = principale or existing_count == 0
            Photo.objects.create(
                vehicule=vehicule,
                image=image_file,
                principale=should_be_main,
                ordre=existing_count + 1,
            )
        except DjangoValidationError as exc:
            msg = exc.messages[0] if hasattr(exc, "messages") else str(exc)
            return Response({"detail": msg}, status=status.HTTP_400_BAD_REQUEST)

        return Response(self._serialize_vehicle(vehicule), status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"], url_path="photos/reorder")
    def reorder_photos(self, request, pk=None):
        vehicule = self.get_object()
        ordered_ids = request.data.get("ordered_ids")
        if not isinstance(ordered_ids, list):
            return Response(
                {"detail": "La liste ordered_ids est requise."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        photos_by_id = {p.id: p for p in vehicule.photos.all()}
        with transaction.atomic():
            for idx, pid in enumerate(ordered_ids):
                try:
                    photo = photos_by_id.get(int(pid))
                except (TypeError, ValueError):
                    photo = None
                if photo:
                    photo.ordre = idx + 1
                    photo.save(update_fields=["ordre"])

        return Response(self._serialize_vehicle(vehicule))

    @action(
        detail=True,
        methods=["post"],
        url_path=r"photos/(?P<photo_id>\d+)/principal",
    )
    def set_principal_photo(self, request, pk=None, photo_id=None):
        vehicule = self.get_object()
        photo = get_object_or_404(Photo, pk=photo_id, vehicule=vehicule)
        with transaction.atomic():
            Photo.objects.filter(vehicule=vehicule).update(principale=False)
            photo.principale = True
            photo.save(update_fields=["principale"])
        return Response(self._serialize_vehicle(vehicule))

    @action(
        detail=True,
        methods=["delete"],
        url_path=r"photos/(?P<photo_id>\d+)",
    )
    def delete_photo(self, request, pk=None, photo_id=None):
        vehicule = self.get_object()
        photo = get_object_or_404(Photo, pk=photo_id, vehicule=vehicule)
        with transaction.atomic():
            was_main = photo.principale
            if photo.image:
                photo.image.delete(save=False)
            photo.delete()

            remaining = list(vehicule.photos.order_by("ordre", "id"))
            for idx, item in enumerate(remaining):
                item.ordre = idx + 1
                if was_main and idx == 0:
                    item.principale = True
                item.save(update_fields=["ordre", "principale"])

        return Response(self._serialize_vehicle(vehicule))


class AdminDemandeListView(generics.ListAPIView):
    authentication_classes = [AdminBearerAuthentication]
    permission_classes = [permissions.IsAdminUser]
    queryset = DemandeReservation.objects.select_related("vehicule").order_by("-date_envoi")
    serializer_class = DemandeReservationAdminSerializer
    pagination_class = None


class AdminDemandeToggleView(APIView):
    authentication_classes = [AdminBearerAuthentication]
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, pk):
        demande = get_object_or_404(DemandeReservation, pk=pk)
        demande.traitee = not demande.traitee
        demande.save(update_fields=["traitee"])
        serializer = DemandeReservationAdminSerializer(demande, context={"request": request})
        return Response(serializer.data)


class AdminParametresView(APIView):
    authentication_classes = [AdminBearerAuthentication]
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        parametres = ParametresSite.get_solo()
        serializer = ParametresSiteSerializer(parametres, context={"request": request})
        return Response(serializer.data)

    def put(self, request):
        return self._update(request, partial=False)

    def patch(self, request):
        return self._update(request, partial=True)

    def _update(self, request, partial=True):
        parametres = ParametresSite.get_solo()
        serializer = ParametresSiteSerializer(
            parametres, data=request.data, partial=partial, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
