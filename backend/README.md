# Backend Django & Déploiement VPS — Am business Automobile

Ce dossier contient l'architecture de production complète :
- **Django 5 + Django REST Framework** (`config/`, `fleet/`)
- **PostgreSQL 16** (isolé sur le réseau Docker interne, sans port exposé)
- **Nginx + Certbot** (redirection HTTP → HTTPS, service des fichiers statiques, médias et build React)
- **Sauvegarde quotidienne** (`backup/backup.sh`) avec conservation automatique sur 7 jours.

---

## 1. Brancher le frontend React sur la vraie API Django

Le frontend (`src/api/client.js`) détecte automatiquement la variable `VITE_API_BASE_URL` :
1. En build Docker (`Dockerfile.react`), `VITE_API_BASE_URL=/api` est injecté automatiquement pour interroger Django derrière Nginx.
2. Pour un hébergement frontend séparé, définissez dans `.env` à la racine du projet :
   ```env
   VITE_API_BASE_URL=https://ambusiness-auto.sn/api
   ```
3. Toutes les routes publiques (`/api/vehicules/`, `/api/categories/`, `/api/parametres/`, `/api/demandes/`) et l'espace gérant React (`/admin` via `/api/admin/*`) fonctionnent alors directement avec PostgreSQL, avec authentification par jeton signé Bearer et déconnexion automatique après 15 minutes d'inactivité.
4. L'interface Django Admin native reste également accessible sur `https://ambusiness-auto.sn/django-admin/`.

---

## 2. Déploiement sur un VPS (Ubuntu / Debian)

### Étape A — Préparer le serveur
```bash
sudo apt update && sudo apt install -y docker.io docker-compose-plugin git
sudo systemctl enable --now docker
```

### Étape B — Configurer l'environnement
```bash
cd backend
cp .env.example .env
nano .env
```
Renseignez impérativement :
- `DJANGO_SECRET_KEY` (clé aléatoire longue)
- `POSTGRES_PASSWORD` (mot de passe fort)
- `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` avec votre nom de domaine réel.

### Étape C — Premier certificat HTTPS (Certbot)
Avant de lancer Nginx en HTTPS pour la toute première fois, obtenez le certificat Let's Encrypt :
```bash
docker compose run --rm --service-ports certbot certonly --standalone \
  -d ambusiness-auto.sn -d www.ambusiness-auto.sn \
  --email contact@ambusiness-auto.sn --agree-tos --no-eff-email
```

### Étape D — Lancer toute la pile
```bash
docker compose up -d --build
```

### Étape E — Créer le compte gérant et initialiser les catégories
```bash
docker compose exec django python manage.py createsuperuser
docker compose exec django python manage.py seed_demo
```

### Vérification des sauvegardes
Les sauvegardes quotidiennes compressées (`.sql.gz`) sont générées automatiquement par le service `db_backup` dans le volume `postgres_backups` et purgées au-delà de 7 jours.
