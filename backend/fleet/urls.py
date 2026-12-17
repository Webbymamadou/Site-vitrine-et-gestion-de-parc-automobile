from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    AdminDemandeListView,
    AdminDemandeToggleView,
    AdminLoginView,
    AdminParametresView,
    AdminTouchView,
    AdminVehiculeViewSet,
    CategorieListView,
    DemandeReservationCreateView,
    ParametresSiteView,
    VehiculePublicViewSet,
)

router = DefaultRouter()
router.register(r"vehicules", VehiculePublicViewSet, basename="vehicule")
router.register(r"admin/vehicules", AdminVehiculeViewSet, basename="admin-vehicule")

urlpatterns = [
    path("", include(router.urls)),
    path("categories/", CategorieListView.as_view(), name="categories-list"),
    path("parametres/", ParametresSiteView.as_view(), name="parametres-detail"),
    path("demandes/", DemandeReservationCreateView.as_view(), name="demandes-create"),
    path("admin/login/", AdminLoginView.as_view(), name="admin-login"),
    path("admin/touch/", AdminTouchView.as_view(), name="admin-touch"),
    path("admin/demandes/", AdminDemandeListView.as_view(), name="admin-demandes-list"),
    path(
        "admin/demandes/<int:pk>/toggle-traitee/",
        AdminDemandeToggleView.as_view(),
        name="admin-demande-toggle",
    ),
    path("admin/parametres/", AdminParametresView.as_view(), name="admin-parametres"),
]
