import django.core.validators
import django.db.models.deletion
import fleet.validators
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Categorie",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                (
                    "nom",
                    models.CharField(
                        max_length=80, unique=True, verbose_name="Nom de la catégorie"
                    ),
                ),
                (
                    "slug",
                    models.SlugField(
                        blank=True,
                        max_length=90,
                        unique=True,
                        verbose_name="Identifiant URL",
                    ),
                ),
                (
                    "ordre",
                    models.PositiveIntegerField(
                        default=1, verbose_name="Ordre d'affichage"
                    ),
                ),
            ],
            options={
                "verbose_name": "Catégorie",
                "verbose_name_plural": "Catégories",
                "ordering": ["ordre", "nom"],
            },
        ),
        migrations.CreateModel(
            name="ParametresSite",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                (
                    "nom_entreprise",
                    models.CharField(
                        default="Am business Automobile",
                        max_length=120,
                        verbose_name="Nom de l'entreprise",
                    ),
                ),
                (
                    "slogan",
                    models.CharField(
                        default="La route sénégalaise en toute sérénité, de Dakar aux régions.",
                        max_length=220,
                        verbose_name="Slogan",
                    ),
                ),
                (
                    "telephone",
                    models.CharField(
                        default="+221 77 060 60 13",
                        max_length=32,
                        verbose_name="Téléphone",
                    ),
                ),
                (
                    "whatsapp",
                    models.CharField(
                        default="+221770606013",
                        max_length=32,
                        verbose_name="Numéro WhatsApp",
                    ),
                ),
                (
                    "adresse",
                    models.CharField(
                        default="Patte d’Oie, Keur Yoff, Cité Ataya — Dakar, Sénégal",
                        max_length=220,
                        verbose_name="Adresse",
                    ),
                ),
                (
                    "horaires",
                    models.CharField(
                        default="Du lundi au dimanche : 08h00 – 22h00",
                        max_length=220,
                        verbose_name="Horaires d'ouverture",
                    ),
                ),
                (
                    "email",
                    models.EmailField(
                        default="contact@ambusiness-auto.sn",
                        max_length=254,
                        verbose_name="E-mail",
                    ),
                ),
                (
                    "conditions_generales",
                    models.TextField(
                        blank=True, verbose_name="Conditions générales de location"
                    ),
                ),
            ],
            options={
                "verbose_name": "Paramètres du site",
                "verbose_name_plural": "Paramètres du site",
            },
        ),
        migrations.CreateModel(
            name="Vehicule",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("marque", models.CharField(max_length=80, verbose_name="Marque")),
                ("modele", models.CharField(max_length=120, verbose_name="Modèle")),
                (
                    "annee",
                    models.PositiveIntegerField(
                        validators=[django.core.validators.MinValueValidator(1995)],
                        verbose_name="Année",
                    ),
                ),
                (
                    "prix_par_jour",
                    models.PositiveIntegerField(
                        validators=[django.core.validators.MinValueValidator(1000)],
                        verbose_name="Prix par jour (FCFA)",
                    ),
                ),
                (
                    "caution",
                    models.PositiveIntegerField(
                        default=100000, verbose_name="Caution (FCFA)"
                    ),
                ),
                (
                    "boite",
                    models.CharField(
                        choices=[
                            ("manuelle", "Manuelle"),
                            ("automatique", "Automatique"),
                        ],
                        default="automatique",
                        max_length=20,
                        verbose_name="Boîte de vitesses",
                    ),
                ),
                (
                    "carburant",
                    models.CharField(
                        default="Essence", max_length=40, verbose_name="Carburant"
                    ),
                ),
                (
                    "places",
                    models.PositiveSmallIntegerField(
                        default=5,
                        validators=[django.core.validators.MinValueValidator(2)],
                        verbose_name="Nombre de places",
                    ),
                ),
                (
                    "climatisation",
                    models.BooleanField(default=True, verbose_name="Climatisation"),
                ),
                (
                    "description",
                    models.TextField(blank=True, verbose_name="Description"),
                ),
                (
                    "statut",
                    models.CharField(
                        choices=[("disponible", "Disponible"), ("loue", "Loué")],
                        default="disponible",
                        max_length=20,
                        verbose_name="Statut",
                    ),
                ),
                (
                    "visible",
                    models.BooleanField(
                        default=True, verbose_name="Visible sur le site"
                    ),
                ),
                (
                    "mis_en_avant",
                    models.BooleanField(
                        default=False, verbose_name="Mis en avant (Accueil)"
                    ),
                ),
                (
                    "age_minimum",
                    models.PositiveSmallIntegerField(
                        default=23, verbose_name="Âge minimum requis"
                    ),
                ),
                (
                    "permis_exige",
                    models.CharField(
                        default="Permis B valide depuis 2 ans minimum",
                        max_length=160,
                        verbose_name="Permis exigé",
                    ),
                ),
                (
                    "kilometrage",
                    models.CharField(
                        default="250 km / jour inclus",
                        max_length=160,
                        verbose_name="Kilométrage",
                    ),
                ),
                ("date_creation", models.DateTimeField(auto_now_add=True)),
                ("date_modification", models.DateTimeField(auto_now=True)),
                (
                    "categorie",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.PROTECT,
                        related_name="vehicules",
                        to="fleet.categorie",
                        verbose_name="Catégorie",
                    ),
                ),
            ],
            options={
                "verbose_name": "Véhicule",
                "verbose_name_plural": "Véhicules",
                "ordering": ["-mis_en_avant", "statut", "id"],
            },
        ),
        migrations.CreateModel(
            name="Photo",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                (
                    "image",
                    models.ImageField(
                        upload_to="vehicules/%Y/%m/",
                        validators=[fleet.validators.validate_uploaded_image],
                        verbose_name="Photo",
                    ),
                ),
                (
                    "principale",
                    models.BooleanField(default=False, verbose_name="Photo principale"),
                ),
                (
                    "ordre",
                    models.PositiveIntegerField(
                        default=1, verbose_name="Ordre d'affichage"
                    ),
                ),
                (
                    "vehicule",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="photos",
                        to="fleet.vehicule",
                        verbose_name="Véhicule",
                    ),
                ),
            ],
            options={
                "verbose_name": "Photo",
                "verbose_name_plural": "Photos",
                "ordering": ["-principale", "ordre", "id"],
            },
        ),
        migrations.CreateModel(
            name="DemandeReservation",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("nom", models.CharField(max_length=120, verbose_name="Nom complet")),
                (
                    "telephone",
                    models.CharField(
                        max_length=32,
                        validators=[fleet.validators.validate_phone_number],
                        verbose_name="Téléphone",
                    ),
                ),
                (
                    "date_debut",
                    models.DateField(
                        blank=True, null=True, verbose_name="Date de début"
                    ),
                ),
                (
                    "date_fin",
                    models.DateField(blank=True, null=True, verbose_name="Date de fin"),
                ),
                ("message", models.TextField(blank=True, verbose_name="Message")),
                (
                    "traitee",
                    models.BooleanField(default=False, verbose_name="Traitée"),
                ),
                (
                    "date_envoi",
                    models.DateTimeField(
                        auto_now_add=True, verbose_name="Date d'envoi"
                    ),
                ),
                (
                    "vehicule",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.SET_NULL,
                        related_name="demandes",
                        to="fleet.vehicule",
                        verbose_name="Véhicule concerné",
                    ),
                ),
            ],
            options={
                "verbose_name": "Demande de réservation",
                "verbose_name_plural": "Demandes de réservation",
                "ordering": ["-date_envoi"],
            },
        ),
    ]
