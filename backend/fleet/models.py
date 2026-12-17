from io import BytesIO
import os
from django.core.files.base import ContentFile
from django.core.validators import MinValueValidator
from django.db import models
from django.utils.text import slugify
from PIL import Image, ImageOps

from .validators import validate_phone_number, validate_uploaded_image


class Categorie(models.Model):
    nom = models.CharField("Nom de la catégorie", max_length=80, unique=True)
    slug = models.SlugField("Identifiant URL", max_length=90, unique=True, blank=True)
    ordre = models.PositiveIntegerField("Ordre d'affichage", default=1)

    class Meta:
        ordering = ["ordre", "nom"]
        verbose_name = "Catégorie"
        verbose_name_plural = "Catégories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.nom)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nom


class Vehicule(models.Model):
    BOITE_MANUELLE = "manuelle"
    BOITE_AUTOMATIQUE = "automatique"
    BOITE_CHOICES = [
        (BOITE_MANUELLE, "Manuelle"),
        (BOITE_AUTOMATIQUE, "Automatique"),
    ]

    STATUT_DISPONIBLE = "disponible"
    STATUT_LOUE = "loue"
    STATUT_CHOICES = [
        (STATUT_DISPONIBLE, "Disponible"),
        (STATUT_LOUE, "Loué"),
    ]

    marque = models.CharField("Marque", max_length=80)
    modele = models.CharField("Modèle", max_length=120)
    annee = models.PositiveIntegerField("Année", validators=[MinValueValidator(1995)])
    categorie = models.ForeignKey(
        Categorie,
        on_delete=models.PROTECT,
        related_name="vehicules",
        verbose_name="Catégorie",
    )
    prix_par_jour = models.PositiveIntegerField(
        "Prix par jour (FCFA)", validators=[MinValueValidator(1000)]
    )
    caution = models.PositiveIntegerField("Caution (FCFA)", default=100000)
    boite = models.CharField(
        "Boîte de vitesses", max_length=20, choices=BOITE_CHOICES, default=BOITE_AUTOMATIQUE
    )
    carburant = models.CharField("Carburant", max_length=40, default="Essence")
    places = models.PositiveSmallIntegerField(
        "Nombre de places", default=5, validators=[MinValueValidator(2)]
    )
    climatisation = models.BooleanField("Climatisation", default=True)
    description = models.TextField("Description", blank=True)
    statut = models.CharField(
        "Statut", max_length=20, choices=STATUT_CHOICES, default=STATUT_DISPONIBLE
    )
    visible = models.BooleanField("Visible sur le site", default=True)
    mis_en_avant = models.BooleanField("Mis en avant (Accueil)", default=False)
    age_minimum = models.PositiveSmallIntegerField("Âge minimum requis", default=23)
    permis_exige = models.CharField(
        "Permis exigé", max_length=160, default="Permis B valide depuis 2 ans minimum"
    )
    kilometrage = models.CharField(
        "Kilométrage", max_length=160, default="250 km / jour inclus"
    )
    date_creation = models.DateTimeField(auto_now_add=True)
    date_modification = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-mis_en_avant", "statut", "id"]
        verbose_name = "Véhicule"
        verbose_name_plural = "Véhicules"

    def __str__(self):
        return f"{self.marque} {self.modele} ({self.annee})"


class Photo(models.Model):
    vehicule = models.ForeignKey(
        Vehicule,
        on_delete=models.CASCADE,
        related_name="photos",
        verbose_name="Véhicule",
    )
    image = models.ImageField(
        "Photo",
        upload_to="vehicules/%Y/%m/",
        validators=[validate_uploaded_image],
    )
    principale = models.BooleanField("Photo principale", default=False)
    ordre = models.PositiveIntegerField("Ordre d'affichage", default=1)

    class Meta:
        ordering = ["-principale", "ordre", "id"]
        verbose_name = "Photo"
        verbose_name_plural = "Photos"

    def save(self, *args, **kwargs):
        # Redimensionnement et compression automatique en WebP uniquement lors d'un nouvel envoi
        is_new_upload = bool(self.image and not getattr(self.image, "_committed", True))
        if is_new_upload and hasattr(self.image.file, "read"):
            self.image.file.seek(0)
            with Image.open(self.image.file) as img:
                img = ImageOps.exif_transpose(img)
                if img.mode in ("RGBA", "P"):
                    img = img.convert("RGB")
                img.thumbnail((1400, 1050), Image.Resampling.LANCZOS)
                buffer = BytesIO()
                img.save(buffer, format="WEBP", quality=82, optimize=True)
                base_name = os.path.splitext(os.path.basename(self.image.name))[0]
                self.image.save(
                    f"{base_name}.webp",
                    ContentFile(buffer.getvalue()),
                    save=False,
                )

        super().save(*args, **kwargs)

        # Garantir une seule photo principale par véhicule
        if self.principale:
            Photo.objects.filter(vehicule=self.vehicule).exclude(pk=self.pk).update(
                principale=False
            )

    def __str__(self):
        return f"Photo #{self.ordre} — {self.vehicule}"


class DemandeReservation(models.Model):
    vehicule = models.ForeignKey(
        Vehicule,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="demandes",
        verbose_name="Véhicule concerné",
    )
    nom = models.CharField("Nom complet", max_length=120)
    telephone = models.CharField(
        "Téléphone", max_length=32, validators=[validate_phone_number]
    )
    date_debut = models.DateField("Date de début", null=True, blank=True)
    date_fin = models.DateField("Date de fin", null=True, blank=True)
    message = models.TextField("Message", blank=True)
    traitee = models.BooleanField("Traitée", default=False)
    date_envoi = models.DateTimeField("Date d'envoi", auto_now_add=True)

    class Meta:
        ordering = ["-date_envoi"]
        verbose_name = "Demande de réservation"
        verbose_name_plural = "Demandes de réservation"

    def __str__(self):
        cible = str(self.vehicule) if self.vehicule else "Contact général"
        return f"{self.nom} ({self.telephone}) — {cible}"


class ParametresSite(models.Model):
    nom_entreprise = models.CharField(
        "Nom de l'entreprise", max_length=120, default="Am business Automobile"
    )
    slogan = models.CharField(
        "Slogan",
        max_length=220,
        default="La route sénégalaise en toute sérénité, de Dakar aux régions.",
    )
    telephone = models.CharField("Téléphone", max_length=32, default="+221 77 060 60 13")
    whatsapp = models.CharField("Numéro WhatsApp", max_length=32, default="+221770606013")
    adresse = models.CharField(
        "Adresse", max_length=220, default="Patte d’Oie, Keur Yoff, Cité Ataya — Dakar, Sénégal"
    )
    horaires = models.CharField(
        "Horaires d'ouverture",
        max_length=220,
        default="Du lundi au dimanche : 08h00 – 22h00",
    )
    email = models.EmailField("E-mail", default="contact@ambusiness-auto.sn")
    conditions_generales = models.TextField(
        "Conditions générales de location",
        blank=True,
    )

    class Meta:
        verbose_name = "Paramètres du site"
        verbose_name_plural = "Paramètres du site"

    def save(self, *args, **kwargs):
        self.pk = 1  # Singleton
        super().save(*args, **kwargs)

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return self.nom_entreprise
