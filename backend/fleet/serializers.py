from rest_framework import serializers
from .models import Categorie, DemandeReservation, ParametresSite, Photo, Vehicule
from .validators import validate_phone_number


class CategorieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categorie
        fields = ["id", "nom", "slug", "ordre"]


class PhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Photo
        fields = ["id", "vehicule", "image", "principale", "ordre"]


class VehiculeSerializer(serializers.ModelSerializer):
    categorie_nom = serializers.CharField(source="categorie.nom", read_only=True)
    categorie_slug = serializers.CharField(source="categorie.slug", read_only=True)
    photos = PhotoSerializer(many=True, read_only=True)

    class Meta:
        model = Vehicule
        fields = [
            "id",
            "marque",
            "modele",
            "annee",
            "categorie",
            "categorie_nom",
            "categorie_slug",
            "prix_par_jour",
            "caution",
            "boite",
            "carburant",
            "places",
            "climatisation",
            "description",
            "statut",
            "visible",
            "mis_en_avant",
            "age_minimum",
            "permis_exige",
            "kilometrage",
            "photos",
        ]


class DemandeReservationCreateSerializer(serializers.ModelSerializer):
    vehicule_nom = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = DemandeReservation
        fields = [
            "id",
            "vehicule",
            "vehicule_nom",
            "nom",
            "telephone",
            "date_debut",
            "date_fin",
            "message",
            "traitee",
            "date_envoi",
        ]
        read_only_fields = ["id", "traitee", "date_envoi", "vehicule_nom"]

    def get_vehicule_nom(self, obj):
        return str(obj.vehicule) if obj.vehicule else "Demande de contact"

    def validate_nom(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Veuillez renseigner votre nom complet.")
        return cleaned

    def validate_telephone(self, value):
        return validate_phone_number(value)

    def validate(self, attrs):
        vehicule = attrs.get("vehicule")
        date_debut = attrs.get("date_debut")
        date_fin = attrs.get("date_fin")
        message = (attrs.get("message") or "").strip()

        if vehicule is not None:
            if not vehicule.visible:
                raise serializers.ValidationError(
                    {"vehicule": "Ce véhicule n'est plus disponible au catalogue."}
                )
            if not date_debut or not date_fin:
                raise serializers.ValidationError(
                    "Veuillez indiquer une date de début et une date de fin."
                )
            if date_fin <= date_debut:
                raise serializers.ValidationError(
                    {"date_fin": "La date de fin doit être postérieure à la date de début."}
                )
        else:
            if len(message) < 5:
                raise serializers.ValidationError(
                    {"message": "Veuillez saisir un message d'au moins 5 caractères."}
                )

        return attrs


class DemandeReservationAdminSerializer(serializers.ModelSerializer):
    vehicule_nom = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = DemandeReservation
        fields = [
            "id",
            "vehicule",
            "vehicule_nom",
            "nom",
            "telephone",
            "date_debut",
            "date_fin",
            "message",
            "traitee",
            "date_envoi",
        ]
        read_only_fields = fields

    def get_vehicule_nom(self, obj):
        return str(obj.vehicule) if obj.vehicule else "Demande de contact / Renseignement général"


class ParametresSiteSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParametresSite
        fields = [
            "nom_entreprise",
            "slogan",
            "telephone",
            "whatsapp",
            "adresse",
            "horaires",
            "email",
            "conditions_generales",
        ]
