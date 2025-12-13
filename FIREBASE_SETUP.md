# Configuration Firebase pour With My Friend

## 🔥 Étapes pour configurer Firebase

### 1. Créer un projet Firebase

1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Cliquez sur "Ajouter un projet"
3. Nommez votre projet : **"With My Friend"** (ou le nom de votre choix)
4. Suivez les étapes de configuration

### 2. Activer l'authentification Google

1. Dans la console Firebase, allez dans **Authentication**
2. Cliquez sur **Commencer**
3. Dans l'onglet **Sign-in method**, activez **Google**
4. Ajoutez votre email de support
5. Enregistrez

### 3. Créer Firestore Database

1. Dans la console Firebase, allez dans **Firestore Database**
2. Cliquez sur **Créer une base de données**
3. Choisissez le mode **Production** ou **Test**
4. Sélectionnez la région (par exemple: europe-west1)

### 4. Créer Firebase Storage

1. Dans la console Firebase, allez dans **Storage**
2. Cliquez sur **Commencer**
3. Acceptez les règles par défaut
4. Le bucket sera créé automatiquement

### 5. Récupérer la configuration

1. Dans **Paramètres du projet** (icône engrenage) → **Paramètres généraux**
2. Faites défiler jusqu'à **Vos applications**
3. Cliquez sur l'icône **Web** `</>`
4. Enregistrez votre application
5. Copiez l'objet `firebaseConfig`

### 6. Configurer l'application

Ouvrez le fichier `src/firebase.config.ts` et remplacez les valeurs par celles de votre projet :

```typescript
const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "votre-projet.firebaseapp.com",
  projectId: "votre-projet-id",
  storageBucket: "votre-projet.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

### 7. Configurer les règles Firestore

Dans **Firestore Database** → **Règles**, collez :

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Règles pour les profils utilisateurs
    match /users/{userId} {
      // Lecture publique, écriture seulement par l'utilisateur
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 8. Configurer les règles Storage

Dans **Storage** → **Règles**, collez :

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /profile-photos/{userId}/{allPaths=**} {
      // Lecture publique des photos
      allow read: if true;
      
      // Écriture seulement par le propriétaire
      allow write: if request.auth != null 
                   && request.auth.uid == userId
                   && request.resource.size < 5 * 1024 * 1024 // Max 5MB
                   && request.resource.contentType.matches('image/.*');
    }
  }
}
```

### 9. (Optionnel) Configuration du domaine autorisé

Dans **Authentication** → **Settings** → **Authorized domains**, ajoutez :
- `localhost` (déjà présent)
- Votre domaine de production si vous déployez

## ✅ Fonctionnalités implémentées

✨ **Authentification**
- Connexion avec Google
- Déconnexion sécurisée
- Session persistante

👤 **Profil utilisateur**
- Photo de profil personnalisée
- Upload d'images (max 5MB)
- Modification du nom
- Affichage des informations du compte

🔒 **Sécurité**
- Données stockées dans Firestore
- Photos hébergées sur Firebase Storage
- Règles de sécurité configurables
- Protection des données personnelles

## 📦 Dépendances installées

```json
{
  "firebase": "^10.x.x"
}
```

## 🚀 Démarrage

Une fois Firebase configuré :

```bash
npm install
npm run dev
```

L'application sera disponible sur `http://localhost:5173/`

## 🎨 Utilisation

1. **Page de connexion** : Cliquez sur "Continuer avec Google"
2. **Dashboard** : Accédez à toutes les fonctionnalités
3. **Profil** : Cliquez sur votre photo en haut à droite
4. **Upload photo** : Cliquez sur l'icône caméra
5. **Modifier nom** : Cliquez sur "Modifier" à côté de votre nom

## 🔧 Troubleshooting

### Erreur "Firebase: Error (auth/popup-closed-by-user)"
➡️ L'utilisateur a fermé la popup de connexion. Réessayez.

### Erreur "Firebase: Error (auth/unauthorized-domain)"
➡️ Ajoutez votre domaine dans les domaines autorisés (Authentication → Settings)

### Les images ne s'uploadent pas
➡️ Vérifiez les règles Storage et que la taille est < 5MB

### La base de données ne s'écrit pas
➡️ Vérifiez les règles Firestore

## 📝 Notes importantes

- **Ne commitez JAMAIS** votre configuration Firebase avec les vraies valeurs
- Créez un fichier `.env` pour les variables sensibles
- Les règles de sécurité doivent être ajustées selon vos besoins
- Activez la facturation pour des quotas plus élevés en production

## 🆘 Support

Pour toute question sur Firebase : [Documentation Firebase](https://firebase.google.com/docs)
