# Am business Automobile — Location de véhicules à Dakar

Site vitrine et application de gestion de parc automobile pour l'agence **Am business Automobile**, basée à Dakar (Patte d’Oie, Keur Yoff, Cité Ataya — Sénégal).

> **Description courte (GitHub)** :  
> Application web de location de véhicules à Dakar (Sénégal) pour **Am business Automobile** : catalogue filtrable avec tarifs en FCFA, fiches détaillées, réservation directe via WhatsApp, téléphone ou formulaire, et espace d'administration complet pour gérer la flotte et les demandes clients. Développée avec React, TypeScript, Tailwind CSS et un backend Django REST Framework / PostgreSQL prêt pour Docker.

---

## Fonctionnalités principales

### Site public (clients)
- **Page d'accueil** : mise en avant de l'agence, accès rapide au catalogue, sélection de véhicules populaires et contact direct.
- **Catalogue filtrable & recherche** : filtrage multi-critères (recherche par marque/modèle/carburant/année, catégorie, boîte manuelle/automatique, budget journalier en FCFA) et pagination.
- **Fiches véhicules détaillées** : galerie photos multi-vues, statut en temps réel (*Disponible* ou *Loué actuellement*), caractéristiques complètes (caution, kilométrage inclus, permis exigé, âge minimum), estimation de tarif selon les dates.
- **Prise de contact & pré-réservation sans paiement en ligne** :
  - bouton **WhatsApp** pré-rempli avec le véhicule et les dates choisies,
  - appel téléphonique direct (`+221 77 060 60 13`),
  - formulaire de demande enregistré côté serveur avec protection anti-spam (throttling).
- **Pages institutionnelles & SEO** : À propos, Contact & accès à l'agence (horaires, adresse, formulaire), Mentions légales, balises OpenGraph/Twitter et données structurées Schema.org (`AutoRental`).
- **Actifs 100 % locaux** : toutes les images du site et du catalogue sont servies depuis `public/assets/`.

### Espace d'administration (gérant)
- **Gestion du parc automobile** : ajout, modification et suppression de véhicules, changement de statut *Disponible / Loué* en un clic, masquage/affichage sur le site public, mise en avant sur l'accueil.
- **Gestion des photos** : ajout multi-images, réorganisation de l'ordre, sélection de la photo principale et compression automatique.
- **Suivi des demandes reçues** : filtrage (*À traiter*, *Traitées*, *Toutes*), marquage en un clic et rappel direct ou réponse WhatsApp.
- **Paramètres de l'agence** : mise à jour du nom, slogan, téléphone, WhatsApp, adresse, horaires, e-mail et conditions générales de location.
- **Sécurité & responsive** : déconnexion automatique après 15 minutes d'inactivité et interface optimisée sur mobile comme sur ordinateur.

---

## Stack technique

- **Frontend** : React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide Icons
- **Backend API & Admin** : Python 3.12, Django 5.1, Django REST Framework, django-filter, django-cors-headers, Pillow (conversion WebP)
- **Base de données** : PostgreSQL 16 (avec option SQLite en local pour tests rapides)
- **Infrastructure production** : Docker Compose, Gunicorn, Nginx (HTTP → HTTPS, gzip, fichiers statiques/médias, SPA), Certbot (Let's Encrypt) et sauvegardes automatiques `pg_dump` conservées 7 jours

---

## Structure du projet

```text
.
├── index.html                  # Point d'entrée HTML + métadonnées SEO & JSON-LD
├── package.json                # Dépendances et scripts frontend (Vite / TypeScript)
├── public/
│   └── assets/                 # Images statiques locales (héro et photos véhicules)
├── src/
│   ├── api/
│   │   ├── client.js           # Client API (mode démo localStorage, miroir exact de DRF)
│   │   └── client.d.ts         # Déclarations TypeScript de l'API
│   ├── components/             # Composants réutilisables (Header, Footer, VehicleCard, SeoHead...)
│   ├── pages/                  # Pages publiques et espace d'administration (/admin)
│   ├── types/                  # Types métier TypeScript
│   └── utils/                  # Formatage FCFA, dates et génération des liens WhatsApp
├── backend/                    # Application Django complète prête pour la production
│   ├── config/                 # Configuration Django (settings.py, urls.py, wsgi.py, asgi.py)
│   ├── fleet/                  # Application métier : modèles, migrations, API DRF, validateurs, admin
│   │   ├── migrations/         # Migration initiale (0001_initial.py)
│   │   └── management/commands/seed_demo.py  # Commande d'initialisation du catalogue
│   ├── nginx/nginx.conf        # Reverse proxy HTTPS + SPA + /api/ + /django-admin/
│   ├── backup/backup.sh        # Script de sauvegarde PostgreSQL quotidienne
│   ├── Dockerfile              # Image Docker Django + Gunicorn
│   ├── Dockerfile.react        # Build multi-stage du frontend React
│   ├── docker-compose.yml      # Orchestration complète (db, django, react_build, nginx, certbot, backup)
│   ├── requirements.txt        # Dépendances Python
│   └── .env.example            # Modèle de variables d'environnement backend
└── README.md
```

---

## Démarrage rapide en local

### 1. Frontend React (mode autonome)

Le frontend fonctionne immédiatement sans serveur externe grâce à la couche `src/api/client.js` (pré-remplie avec 12 véhicules et persistée dans `localStorage`).

```bash
npm install
npm run dev
```

- Site public : `http://localhost:3000`
- Administration (mode démo) : `http://localhost:3000/admin`  
  Identifiants de démonstration : `gerant` / `Dakar2026!`

### 2. Backend Django en local (optionnel, avec SQLite)

Pour lancer et tester l'API Django localement sans PostgreSQL ni Docker :

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

export USE_SQLITE=True
export DJANGO_DEBUG=True

python manage.py migrate
python manage.py seed_demo
python manage.py createsuperuser
python manage.py runserver 8000
```

- API REST : `http://localhost:8000/api/`
- Interface Django Admin : `http://localhost:8000/django-admin/`

---

## Endpoints de l'API Django (`/api/`)

| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/vehicules/` | Liste paginée des véhicules visibles (`search`, `categorie`, `prix_min`, `prix_max`, `boite`, `mis_en_avant`, `page`) |
| `GET` | `/api/vehicules/{id}/` | Fiche détaillée d'un véhicule visible et de ses photos |
| `GET` | `/api/categories/` | Liste des catégories triées par ordre d'affichage |
| `GET` | `/api/parametres/` | Coordonnées, horaires, slogan et conditions générales de l'agence |
| `POST` | `/api/demandes/` | Envoi d'une demande de réservation ou de contact (limité à 5 requêtes / 15 min) |

---

## Brancher le frontend sur le backend Django

Le module `src/api/client.js` bascule **automatiquement** entre le mode démo autonome et le vrai backend Django :

1. Créez un fichier `.env` à la racine du projet avec :
   ```env
   VITE_API_BASE_URL=https://ambusiness-auto.sn/api
   ```
   *(Lors du déploiement Docker via `backend/Dockerfile.react`, `VITE_API_BASE_URL=/api` est déjà configuré automatiquement pour passer par Nginx.)*
2. En mode connecté à Django :
   - toutes les pages publiques (`/api/vehicules/`, `/api/categories/`, `/api/parametres/`, `/api/demandes/`) et tout l'espace gérant React (`/admin` via `/api/admin/*`) communiquent directement avec PostgreSQL ;
   - les identifiants de démonstration ne sont plus affichés sur l'écran de connexion : connectez-vous avec votre compte créé via `python manage.py createsuperuser` ;
   - l'interface Django Admin native reste également accessible sur `/django-admin/`.

---

## Déploiement en production (VPS + Docker)

1. Copiez et configurez les variables d'environnement dans `backend/.env` :
   ```bash
   cd backend
   cp .env.example .env
   ```
   Renseignez `DJANGO_SECRET_KEY`, `POSTGRES_PASSWORD`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` et `CSRF_TRUSTED_ORIGINS`.

2. Générez le premier certificat TLS Let's Encrypt :
   ```bash
   docker compose run --rm --service-ports certbot certonly --standalone \
     -d ambusiness-auto.sn -d www.ambusiness-auto.sn \
     --email contact@ambusiness-auto.sn --agree-tos --no-eff-email
   ```

3. Construisez et démarrez l'ensemble des services :
   ```bash
   docker compose up -d --build
   ```

4. Créez le compte gérant et chargez les données initiales :
   ```bash
   docker compose exec django python manage.py createsuperuser
   docker compose exec django python manage.py seed_demo
   ```

Pour plus de détails opérationnels sur l'infrastructure VPS et les sauvegardes, consultez également [`backend/README.md`](./backend/README.md).
