# 🧪 Test du Jeu de Dames

## ✅ État actuel

### Backend (Port 3001)
- **Statut:** ✅ Démarré et opérationnel
- **Serveur:** `backend-checkers/server.js`
- **Message:** "🎮 Serveur Jeu de Dames démarré sur le port 3001"

### Frontend (Port 5173)
- **Composant:** `src/CheckersGame.tsx` - ✅ Sans erreurs TypeScript
- **Intégration:** `src/MockupGallery.tsx` - ✅ Sans erreurs
- **Dépendances:** socket.io-client v4.8.1 installé

## 📋 Checklist de test

### 1. Backend ✅
- [x] Serveur démarre sur le port 3001
- [x] Socket.IO configuré avec CORS
- [x] Classe CheckersGame implémentée
- [x] Système de matchmaking
- [x] Gestion des mouvements
- [x] Détection de fin de partie

### 2. Frontend ✅
- [x] Composant CheckersGame créé
- [x] Importation dans MockupGallery
- [x] Route 'checkers' ajoutée
- [x] Bouton "Jouer maintenant" avec onClick
- [x] Socket.io-client installé
- [x] Pas d'erreurs TypeScript

### 3. Intégration ✅
- [x] Backend et Frontend sur des ports différents (3001 et 5173)
- [x] CORS configuré pour accepter toutes les origines
- [x] Callback onBack pour retourner à la page Jeux

## 🎮 Comment tester

### Test en solo (2 onglets)

1. **Terminal 1 - Backend:**
   ```powershell
   cd backend-checkers
   node server.js
   ```
   Vous devriez voir: "🎮 Serveur Jeu de Dames démarré sur le port 3001"

2. **Terminal 2 - Frontend:**
   ```powershell
   npm run dev
   ```
   Ouvrez http://localhost:5173

3. **Navigation:**
   - Cliquez sur "Jeux" dans le menu
   - Cliquez sur "Jouer maintenant" sur la carte "Jeu de Dames"
   - Entrez votre nom (ex: "Joueur 1")
   - Cliquez sur "Trouver une partie"
   - Vous verrez: "En attente d'un adversaire..."

4. **Second joueur:**
   - Ouvrez un nouvel onglet sur http://localhost:5173
   - Répétez les étapes ci-dessus avec un autre nom (ex: "Joueur 2")
   - La partie commence automatiquement !

### Test de gameplay

**Déplacements basiques:**
- Cliquez sur un pion de votre couleur
- Les cases vertes pulsantes montrent les coups possibles
- Cliquez sur une case verte pour déplacer

**Captures:**
- Si une capture est possible, elle devient obligatoire
- Les captures sont en vert pulsant
- Les captures en chaîne sont automatiques

**Promotion en dame:**
- Atteignez la dernière rangée avec un pion
- Il devient une dame (icône couronne 👑)
- Les dames se déplacent dans toutes les directions diagonales

**Fin de partie:**
- Le jeu se termine quand un joueur n'a plus de pions
- Ou quand un joueur ne peut plus bouger
- Message affiché: "Rouge a gagné !" ou "Noir a gagné !"

## 🔍 Points de vérification

### Connexion Socket.IO
Ouvrez la console du navigateur (F12) et vérifiez:
- Pas d'erreur "Socket.IO connection failed"
- Message de connexion établie

### Matchmaking
- Premier joueur voit "En attente d'un adversaire..."
- Dès qu'un second joueur se connecte, la partie démarre
- Les deux joueurs voient "Partie commencée !"

### Synchronisation
- Les mouvements d'un joueur apparaissent instantanément chez l'autre
- L'indicateur "Tour de" change correctement
- Les pions sélectionnés et mouvements possibles se synchronisent

### Interface
- Bouton "Retour aux jeux" fonctionne
- Les couleurs rouge et noir sont bien visibles
- Les cases sombres et claires alternent correctement
- Les dames affichent l'icône couronne

## 🐛 Dépannage

### "Waiting for opponent" ne se termine jamais
**Solution:** Ouvrez un second onglet ou navigateur

### Erreur de connexion Socket.IO
**Vérifiez:**
```powershell
# Le serveur backend est-il démarré ?
curl http://localhost:3001
```

### Les mouvements ne fonctionnent pas
**Vérifiez:**
- C'est bien votre tour (indicateur "Tour de")
- Vous cliquez sur un pion de votre couleur
- Les captures obligatoires sont prioritaires

### Le plateau ne s'affiche pas
**Vérifiez:**
- Le frontend Vite est démarré
- Pas d'erreurs dans la console (F12)
- Les icônes Lucide React sont chargées

## 📊 Résultats des tests

### ✅ Tests réussis
- [x] Serveur backend démarré sans erreur
- [x] Composants frontend compilent sans erreur TypeScript
- [x] Dépendances installées correctement
- [x] Intégration dans MockupGallery fonctionnelle
- [x] Route et navigation configurées

### ⏳ Tests à effectuer manuellement
- [ ] Test matchmaking avec 2 joueurs
- [ ] Test déplacements simples
- [ ] Test captures obligatoires
- [ ] Test captures en chaîne
- [ ] Test promotion en dame
- [ ] Test fin de partie
- [ ] Test déconnexion d'un joueur
- [ ] Test bouton retour

## 🚀 Statut final

**Le jeu de dames est prêt à être testé !**

Les deux serveurs sont opérationnels:
- ✅ Backend Checkers: Port 3001
- ✅ Frontend: Port 5173 (à démarrer avec `npm run dev`)

Aucune erreur de compilation détectée. Tous les fichiers sont en place.

**Prochaine étape:** Ouvrir 2 onglets et tester le matchmaking et le gameplay !

---

*Test effectué le: 12 décembre 2025*
*Version: 1.0.0*
