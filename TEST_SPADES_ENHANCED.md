# 🎮 Guide de Test - Jeu de Pique Amélioré

## 🚀 Démarrage Rapide

### Option 1 : Test en Production (Recommandé)
**URL** : https://withmyfriend-9240c.web.app

1. Ouvrir l'URL
2. Créer un compte / Se connecter
3. Naviguer vers "Jeux" → "Jeu de Pique"
4. Suivre les étapes de test ci-dessous

### Option 2 : Test en Local
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend Spades
cd backend-spades
npm start

# Ouvrir http://localhost:5173
```

## 📋 Checklist de Test

### ✅ 1. Test des Sons

**Étape 1 : Activer les sons**
- [ ] Menu principal → "📊 Mes Statistiques"
- [ ] Vérifier le toggle "🔊 ON / 🔇 OFF"
- [ ] Cliquer pour activer (doit afficher 🔊 ON)

**Étape 2 : Tester chaque son**
Dans une partie :
- [ ] 🔀 **Mélange** : Au début de chaque manche
- [ ] 📢 **Enchère** : Lors de la phase d'enchères
- [ ] 🃏 **Carte jouée** : À chaque carte jouée
- [ ] 🏆 **Pli gagné** : Quand vous gagnez un pli
- [ ] ✨/😔 **Fin de partie** : Victoire ou défaite
- [ ] 💬 **Chat** : Lors d'un message
- [ ] ❌ **Erreur** : En essayant une action invalide

### ✅ 2. Test des Animations

**Animations de cartes**
- [ ] **Distribution** : Les cartes volent du haut au début
- [ ] **Sélection** : Effet shimmer sur vos cartes (quand c'est votre tour)
- [ ] **Jeu de carte** : Animation fluide lors du clic
- [ ] **Pli gagné** : Les cartes du pli s'envolent/brillent

**Animations d'interface**
- [ ] **Joueur actif** : Pulse vert autour du nom du joueur
- [ ] **Équipe active** : Highlight vert sur votre équipe dans les scores
- [ ] **Messages** : Les messages de chat glissent depuis la droite
- [ ] **Erreurs** : Shake sur les messages d'erreur rouges

**Tester les erreurs volontairement**
- [ ] Essayer de jouer hors tour → Animation shake + son erreur
- [ ] Essayer une enchère invalide → Shake + son

### ✅ 3. Test des Statistiques

**Statistiques personnelles**
- [ ] Aller dans "Mes Statistiques"
- [ ] Vérifier l'affichage des 8 cartes de stats :
  - Parties jouées
  - Victoires
  - Taux de victoire
  - Précision des enchères
  - Bags totaux
  - Score le plus élevé
  - Enchères totales
  - Enchères réussies

**Classement global**
- [ ] Vérifier le Top 10
- [ ] Observer les médailles 🥇🥈🥉
- [ ] Votre ligne doit être en vert si vous êtes dans le top 10
- [ ] Classement trié par nombre de victoires

**Mise à jour automatique**
- [ ] Noter vos stats actuelles
- [ ] Jouer une partie complète
- [ ] Retourner dans les stats
- [ ] Vérifier que les chiffres ont changé

### ✅ 4. Test de l'Expérience Complète

**Scénario de jeu complet**

1. **Inscription**
   - [ ] Entrer un pseudo
   - [ ] Recevoir un ID unique
   - [ ] Sons désactivés par défaut

2. **Configuration**
   - [ ] Activer les sons dans les stats
   - [ ] Revenir au menu principal
   - [ ] Créer une nouvelle partie

3. **Lobby**
   - [ ] Copier le code de partie
   - [ ] Inviter d'autres joueurs (ou utiliser la démo)
   - [ ] Observer les animations d'arrivée des joueurs

4. **Phase d'enchères**
   - [ ] Entendre le son de mélange
   - [ ] Voir les cartes distribuées avec animation
   - [ ] Faire une enchère → Son de bid
   - [ ] Observer le pulse sur le joueur actif

5. **Phase de jeu**
   - [ ] Attendre votre tour
   - [ ] Voir l'effet shimmer sur vos cartes
   - [ ] Jouer une carte → Animation + son
   - [ ] Observer le pli en cours
   - [ ] Voir l'animation de victoire de pli

6. **Communication**
   - [ ] Ouvrir le chat
   - [ ] Envoyer un message
   - [ ] Observer l'animation slide-in
   - [ ] Entendre le son de notification

7. **Fin de partie**
   - [ ] Entendre le son de victoire/défaite
   - [ ] Observer les animations finales
   - [ ] Vérifier les stats mises à jour

## 🐛 Bugs à Surveiller

### Sons
- [ ] Les sons ne jouent pas sur iOS (limitation Safari)
- [ ] Volume trop fort/faible
- [ ] Sons qui se chevauchent bizarrement

### Animations
- [ ] Lag sur mobile
- [ ] Animations qui ne se terminent pas
- [ ] Cartes qui disparaissent

### Statistiques
- [ ] Stats qui ne se mettent pas à jour
- [ ] Erreurs de calcul de pourcentages
- [ ] Classement qui ne se rafraîchit pas

## 📸 Captures d'Écran Suggérées

Pour documentation :
1. Menu principal avec le nouveau bouton "Statistiques"
2. Écran des statistiques complet
3. Table de jeu avec animations actives
4. Cartes avec effet shimmer
5. Chat avec messages animés
6. Toggle des sons (ON/OFF)

## 🎯 Critères de Succès

Le test est réussi si :
- ✅ Tous les sons fonctionnent (sauf iOS Safari)
- ✅ Toutes les animations sont fluides (≥30 FPS)
- ✅ Les statistiques se mettent à jour correctement
- ✅ Le classement affiche les joueurs
- ✅ Aucune erreur dans la console
- ✅ L'expérience globale est agréable

## 🔧 Commandes Utiles

### Voir la console du navigateur
- **Chrome/Edge** : F12 → Console
- **Firefox** : F12 → Console
- **Safari** : Cmd+Option+C

### Vider le cache
- **Chrome** : Ctrl+Shift+Delete
- **Firefox** : Ctrl+Shift+Delete
- **Safari** : Cmd+Option+E

### Tester sur mobile
1. Ouvrir Chrome DevTools (F12)
2. Cliquer sur l'icône mobile (Ctrl+Shift+M)
3. Choisir un appareil
4. Tester les interactions tactiles

## 📞 Support

En cas de problème :
1. Vérifier la console navigateur (F12)
2. Prendre une capture d'écran
3. Noter les étapes pour reproduire
4. Vérifier que les backends tournent (ports 3001, 3002)

## 🎊 Enjoy !

Le jeu est maintenant **10x plus immersif** avec :
- Des animations fluides partout
- Des sons qui donnent vie au jeu
- Un système de progression motivant
- Une compétition via le classement

**Bon jeu et bonne chance !** 🍀🃏
