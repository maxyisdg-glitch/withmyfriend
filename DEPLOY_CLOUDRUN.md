# Déployer le Backend Spades sur Google Cloud Run

## Prérequis
- Compte Google Cloud (même compte que Firebase)
- Google Cloud CLI installé

## Installation du CLI (si pas déjà fait)

```powershell
# Télécharger et installer depuis:
# https://cloud.google.com/sdk/docs/install
```

## Déploiement

```powershell
# 1. Se connecter
gcloud auth login

# 2. Configurer le projet (utiliser le même que Firebase)
gcloud config set project withmyfriend-9240c

# 3. Activer Cloud Run API
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com

# 4. Déployer depuis le dossier backend-spades
cd backend-spades
gcloud run deploy backend-spades \
  --source . \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --port 3002

# 5. Récupérer l'URL déployée
# Cloud Run vous donnera une URL comme:
# https://backend-spades-xxxxx-ew.a.run.app
```

## Configuration du Frontend

Copier l'URL Cloud Run et mettre à jour `.env`:
```
VITE_SPADES_BACKEND_URL=https://backend-spades-xxxxx-ew.a.run.app
```

Puis rebuild et redéployer:
```powershell
npm run build
firebase deploy
```

## Coût
- Cloud Run gratuit jusqu'à 2 millions de requêtes/mois
- Idéal pour ce type d'application
