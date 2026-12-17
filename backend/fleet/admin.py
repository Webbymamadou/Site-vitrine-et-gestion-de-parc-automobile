from django.contrib import admin
from django.utils.html import format_html
from .models import Categorie, DemandeReservation, ParametresSite, Photo, Vehicule

admin.site.site_header = "Am business Automobile — Administration"
admin.site.site_title = "Am business Automobile Admin"
admin.site.index_title = "Gestion du parc automobile et des demandes"


class PhotoInline(admin.TabularInline):
    model = Photo
    extra = 1
    fields = ("apercu", "image", "principale", "ordre")
    readonly_fields = ("apercu",)

    def apercu(self, obj):
        if obj.image:
            return format_html(
                '<img src="{}" style="height:56px;width:84px;object-fit:cover;border-radius:6px;" />',
                obj.image.url,
            )
        return "—"

    apercu.short_description = "Aperçu"


@admin.register(Categorie)
class CategorieAdmin(admin.ModelAdmin):
    list_display = ("nom", "slug", "ordre")
    list_editable = ("ordre",)
    prepopulated_fields = {"slug": ("nom",)}


@admin.register(Vehicule)
class VehiculeAdmin(admin.ModelAdmin):
    list_display = (
        "vehicule_titre",
        "categorie",
        "prix_formate",
        "boite",
        "statut",
        "visible",
        "mis_en_avant",
    )
    list_editable = ("statut", "visible", "mis_en_avant")
    list_filter = ("categorie", "statut", "boite", "visible", "mis_en_avant")
    search_fields = ("marque", "modele", "description")
    inlines = [PhotoInline]
    actions = ["marquer_disponible", "marquer_loue", "masquer_vehicules", "afficher_vehicules"]

    def vehicule_titre(self, obj):
        return f"{obj.marque} {obj.modele} ({obj.annee})"

    vehicule_titre.short_description = "Véhicule"

    def prix_formate(self, obj):
        return f"{obj.prix_par_jour:,} FCFA / j".replace(",", " ")

    prix_formate.short_description = "Tarif"

    @admin.action(description="Passer en statut : Disponible")
    def marquer_disponible(self, request, queryset):
        queryset.update(statut=Vehicule.STATUT_DISPONIBLE)

    @admin.action(description="Passer en statut : Loué")
    def marquer_loue(self, request, queryset):
        queryset.update(statut=Vehicule.STATUT_LOUE)

    @admin.action(description="Masquer du site public")
    def masquer_vehicules(self, request, queryset):
        queryset.update(visible=False)

    @admin.action(description="Afficher sur le site public")
    def afficher_vehicules(self, request, queryset):
        queryset.update(visible=True)


@admin.register(DemandeReservation)
class DemandeReservationAdmin(admin.ModelAdmin):
    list_display = (
        "date_envoi",
        "nom",
        "telephone",
        "vehicule",
        "date_debut",
        "date_fin",
        "traitee",
    )
    list_editable = ("traitee",)
    list_filter = ("traitee", "date_envoi")
    search_fields = ("nom", "telephone", "message")
    readonly_fields = ("date_envoi",)
    date_hierarchy = "date_envoi"


@admin.register(ParametresSite)
class ParametresSiteAdmin(admin.ModelAdmin):
    list_display = ("nom_entreprise", "telephone", "whatsapp", "email")

    def has_add_permission(self, request):
        return not ParametresSite.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
