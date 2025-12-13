# 🚀 Configuration MongoDB Atlas - Guide Étape par Étape

## Suivez ces étapes dans l'ordre :

### ✅ Étape 1 : Créer un compte MongoDB Atlas

1. Une page web devrait s'ouvrir automatiquement
2. Sinon, allez sur : https://www.mongodb.com/cloud/atlas/register
3. Créez un compte (gratuit) avec :
   - Email
   - Mot de passe
   - Ou connectez-vous avec Google/GitHub

---

### ✅ Étape 2 : Créer un cluster gratuit

1. Après la connexion, cliquez sur **"Build a Database"** ou **"Create"**
2. Sélectionnez **"M0 FREE"** (plan gratuit)
3. Choisissez une région :
   - **Europe** → **Paris** ou **Frankfurt** (recommandé)
4. Donnez un nom à votre cluster (ou laissez par défaut : "Cluster0")
5. Cliquez sur **"Create Cluster"** (attendre 1-3 minutes)

---

### ✅ Étape 3 : Configurer la sécurité

#### A. Créer un utilisateur de base de données

1. On vous demandera de créer un utilisateur :
   - **Username** : `youconect_user` (ou autre)
   - **Password** : Générez un mot de passe sécurisé
   - ⚠️ **COPIEZ CE MOT DE PASSE QUELQUE PART** (vous en aurez besoin)

2. Notez vos identifiants ici :
   ```
   Username: ________________
   Password: ________________
   ```

#### B. Configuration réseau

1. Whitelist IP Address :
   - Cliquez sur **"Add IP Address"**
   - Sélectionnez **"Allow Access from Anywhere"**
   - Ou entrez : `0.0.0.0/0`
   - Cliquez **"Add Entry"**

2. Cliquez sur **"Finish and Close"**

---

### ✅ Étape 4 : Obtenir la chaîne de connexion

1. Cliquez sur **"Connect"** (bouton sur votre cluster)
2. Sélectionnez **"Connect your application"**
3. Driver : **Node.js**
4. Version : **4.1 or later**
5. Copiez la **connection string** (URI)
   - Ressemble à : `mongodb+srv://youconect_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

6. Notez l'URI ici :
   ```
   URI: ________________________________________________
   ```

---

### ✅ Étape 5 : Configurer le fichier .env

**JE VAIS LE FAIRE AUTOMATIQUEMENT - Tapez juste "ok" quand vous avez l'URI**

Mais pour référence, il faudra remplacer dans `backend/.env` :

```env
MONGODB_URI=mongodb+srv://youconect_user:VOTRE_MOT_DE_PASSE@cluster0.xxxxx.mongodb.net/youconect?retryWrites=true&w=majority
```

⚠️ **Important** : Remplacez `<password>` par votre vrai mot de passe !

---

### ✅ Étape 6 : Tester la connexion

Une fois le `.env` configuré, je démarrerai le backend pour tester.

---

## 📝 Checklist

- [ ] Compte MongoDB Atlas créé
- [ ] Cluster gratuit (M0) créé
- [ ] Utilisateur de base de données créé
- [ ] IP whitelistée (0.0.0.0/0)
- [ ] URI de connexion copiée
- [ ] Mot de passe remplacé dans l'URI
- [ ] Fichier .env configuré
- [ ] Backend démarré avec succès

---

## ❓ Questions fréquentes

**Q: C'est vraiment gratuit ?**
R: Oui ! Le plan M0 est gratuit pour toujours (512 MB de stockage).

**Q: Dois-je entrer ma carte bancaire ?**
R: Non, pas pour le plan gratuit.

**Q: Puis-je changer de mot de passe plus tard ?**
R: Oui, dans "Database Access" → Modifier l'utilisateur.

**Q: L'URI ne fonctionne pas ?**
R: Vérifiez que :
- Le mot de passe est bien remplacé (sans < >)
- Aucun caractère spécial non encodé
- L'IP est whitelistée

---

## 🆘 Besoin d'aide ?

Dites-moi à quelle étape vous êtes bloqué et je vous aiderai ! 😊

Une fois que vous avez l'URI de connexion, tapez "ok" ou "prêt" et je configurerai automatiquement le fichier .env !
