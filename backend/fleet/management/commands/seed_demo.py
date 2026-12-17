from django.core.management.base import BaseCommand
from fleet.models import Categorie, ParametresSite, Vehicule


DEFAULT_CONDITIONS = """1. Âge et permis de conduire
Le conducteur doit être âgé d'au moins 23 ans et être titulaire d'un permis de conduire catégorie B en cours de validité depuis au moins 2 ans (permis sénégalais ou international).

2. Nature de la demande
Toute demande envoyée sur le site (formulaire, WhatsApp ou téléphone) constitue une prise de contact préalable. Elle ne vaut pas réservation ferme tant que le gérant n'a pas confirmé la disponibilité et validé le dossier par téléphone ou en agence.

3. Caution et remise du véhicule
Une pièce d'identité valide (CNI ou passeport) ainsi qu'une caution remboursable sont exigées à la remise des clés. Le montant de la caution dépend de la catégorie du véhicule et est restitué intégralement après vérification de l'état du véhicule au retour.

4. Kilométrage et zone de circulation
Pour les locations à Dakar et dans la région de Thiès / Petite-Côte, le kilométrage journalier est de 250 km/jour (ou illimité selon accord préalable pour les longs séjours). Toute sortie hors de la région de Dakar doit être signalée lors de la confirmation.

5. Carburant et entretien
Le véhicule est remis propre et avec un niveau de carburant relevé conjointement. Il doit être restitué avec le même niveau de carburant. L'entretien mécanique courant est entièrement assuré par Am business Automobile."""


class Command(BaseCommand):
    help = "Initialise les catégories, paramètres et véhicules de démonstration."

    def handle(self, *args, **options):
        parametres = ParametresSite.get_solo()
        if not parametres.conditions_generales.strip():
            parametres.conditions_generales = DEFAULT_CONDITIONS
            parametres.save()

        categories_data = [
            ("Citadine", "citadine", 1),
            ("Berline", "berline", 2),
            ("SUV", "suv", 3),
            ("4x4", "4x4", 4),
            ("Minibus", "minibus", 5),
        ]
        cat_map = {}
        for nom, slug, ordre in categories_data:
            cat, _ = Categorie.objects.get_or_create(
                slug=slug, defaults={"nom": nom, "ordre": ordre}
            )
            cat_map[slug] = cat

        vehicules_data = [
            ("Toyota", "Land Cruiser Prado 250", 2024, "4x4", 95000, 300000, "automatique", "Diesel", 7, True),
            ("Toyota", "Land Cruiser 300", 2024, "4x4", 110000, 350000, "automatique", "Diesel", 7, True),
            ("Mercedes-Benz", "Classe V", 2023, "minibus", 95000, 300000, "automatique", "Diesel", 7, True),
            ("Kia", "Sportage", 2023, "suv", 45000, 150000, "automatique", "Essence", 5, True),
            ("Jeep", "Renegade 4x4", 2020, "suv", 42000, 150000, "automatique", "Diesel", 5, True),
            ("Peugeot", "308 BlueHDi", 2019, "citadine", 28000, 100000, "manuelle", "Diesel", 5, True),
            ("Mazda", "CX-5 AWD", 2019, "suv", 40000, 150000, "automatique", "Essence", 5, False),
            ("Toyota", "Hilux Double Cabine", 2021, "4x4", 60000, 200000, "manuelle", "Diesel", 5, False),
            ("Mitsubishi", "Pajero Sport 4x4", 2022, "4x4", 75000, 250000, "automatique", "Diesel", 7, False),
            ("SsangYong", "Tivoli", 2019, "suv", 35000, 120000, "automatique", "Diesel", 5, False),
            ("Mitsubishi", "L200 DI-D", 2020, "4x4", 55000, 200000, "manuelle", "Diesel", 5, False),
            ("Mercedes-Benz", "Citan Tourer 111 CDI", 2019, "minibus", 38000, 150000, "manuelle", "Diesel", 5, False),
        ]

        for marque, modele, annee, slug, prix, caution, boite, carburant, places, avant in vehicules_data:
            Vehicule.objects.get_or_create(
                marque=marque,
                modele=modele,
                annee=annee,
                defaults={
                    "categorie": cat_map[slug],
                    "prix_par_jour": prix,
                    "caution": caution,
                    "boite": boite,
                    "carburant": carburant,
                    "places": places,
                    "mis_en_avant": avant,
                    "description": f"{marque} {modele} entretenu régulièrement à Dakar.",
                },
            )

        self.stdout.write(self.style.SUCCESS("Données initiales créées avec succès."))
