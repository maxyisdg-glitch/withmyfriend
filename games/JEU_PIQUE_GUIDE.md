# 🎴 Jeu de Pique (Spades) - Guide

Le jeu de Pique est maintenant intégré dans la plateforme YouConect !

## 🎯 Accès au jeu

1. Ouvrez l'application : http://localhost:5173
2. Dans le menu de gauche, cliquez sur **"🎴 Jeu de Pique"**
3. Entrez votre nom et rejoignez la partie

## 👥 Mode Multijoueur Local

Le jeu utilise le **localStorage** pour la synchronisation. Pour jouer à plusieurs :

### Option 1 : Plusieurs onglets (même navigateur)
1. Ouvrez 4 onglets de l'application
2. Dans chaque onglet, rejoignez avec un nom différent
3. Une fois 4 joueurs connectés, la partie démarre !

### Option 2 : Plusieurs fenêtres
1. Ouvrez 4 fenêtres du navigateur
2. Allez sur http://localhost:5173 dans chaque fenêtre
3. Rejoignez avec des noms différents

### Option 3 : Plusieurs navigateurs
1. Ouvrez Chrome, Firefox, Edge, etc.
2. **Note** : Ne fonctionne pas entre différents navigateurs (localStorage séparé)
3. Utilisez plusieurs fenêtres du même navigateur

## 🎮 Règles du jeu

### Équipes
- **Équipe 1** : Joueurs 1 et 3
- **Équipe 2** : Joueurs 2 et 4

### Déroulement

1. **Distribution** : Chaque joueur reçoit 13 cartes

2. **Phase de mise** :
   - Chaque joueur mise le nombre de plis qu'il pense remporter (0 à 13)
   - Les mises sont individuelles mais les points sont en équipe

3. **Phase de jeu** :
   - Le joueur à gauche du donneur commence
   - Obligation de suivre la couleur si possible
   - Les Piques (♠) sont l'atout
   - Le joueur avec la carte la plus forte remporte le pli

4. **Calcul des points** :
   - Si l'équipe atteint sa mise combinée : `mise × 10 + plis supplémentaires`
   - Si l'équipe n'atteint pas sa mise : `-mise × 10`

### Règles spéciales

- **Piques brisés** : On ne peut pas jouer Pique en premier tant qu'un Pique n'a pas été défaussé
- **Suivre la couleur** : Obligatoire si vous avez une carte de la couleur demandée
- **Atouts** : Les Piques battent toutes les autres couleurs

## 🎯 Stratégie

### Conseils de mise
- Comptez vos cartes hautes (As, Roi, Dame)
- Prenez en compte les Piques (atouts)
- En début de partie, visez 3-5 plis par joueur

### Conseils de jeu
- Gardez vos Piques pour les moments critiques
- Communiquez avec votre partenaire (par les cartes jouées)
- Défaussez les petites cartes quand vous ne pouvez pas suivre

## 🔧 Fonctionnalités

- ✅ 4 joueurs
- ✅ Jeu en équipe (2 vs 2)
- ✅ Mise individuelle
- ✅ Atout Pique
- ✅ Calcul automatique des scores
- ✅ Interface graphique complète
- ✅ Synchronisation temps réel (localStorage)
- ✅ Réinitialisation de partie
- ✅ Quitter la partie

## 🚀 Prochaines améliorations

### Court terme
- [ ] Mode solo contre l'IA
- [ ] Historique des parties
- [ ] Statistiques personnelles
- [ ] Animations des cartes

### Moyen terme
- [ ] Multijoueur en ligne (WebSockets)
- [ ] Chat intégré
- [ ] Classement global
- [ ] Tournois

### Long terme
- [ ] Application mobile
- [ ] Variantes du jeu (Sans mise, Nil, etc.)
- [ ] Replay des parties
- [ ] Système d'amis

## 🐛 Problèmes connus

1. **Les joueurs ne se synchronisent pas** : 
   - Vérifiez que vous utilisez le même navigateur
   - Rafraîchissez tous les onglets

2. **Le jeu ne démarre pas** :
   - Assurez-vous que 4 joueurs sont connectés
   - Cliquez sur le bouton de réinitialisation

3. **Les cartes ne s'affichent pas** :
   - Vérifiez que Lucide React est installé
   - Redémarrez le serveur de développement

## 📊 Intégration avec le backend

Pour enregistrer les scores dans la base de données :

```javascript
// Après une partie
const saveScore = async (score, won) => {
  const response = await fetch('http://localhost:5000/api/games/:id/score', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ score, won })
  });
};
```

## 🎨 Personnalisation

### Changer les couleurs
Modifiez les classes Tailwind dans `SpadesGame.tsx` :

```tsx
// Vert → Bleu
from-green-800 to-green-950  →  from-blue-800 to-blue-950
```

### Ajouter des animations
Utilisez les classes Tailwind :
- `animate-bounce`
- `animate-pulse`
- `animate-spin`
- `transition-all duration-300`

## 🏆 Scores

Les scores sont calculés par équipe :
- **Objectif** : Atteindre 500 points en premier
- **Mise réussie** : 10 points × mise + plis supplémentaires
- **Mise ratée** : -10 points × mise

## 📱 Responsive

Le jeu est optimisé pour :
- ✅ Desktop (recommandé)
- ⚠️ Tablette (fonctionnel)
- ❌ Mobile (en cours de développement)

---

**Amusez-vous bien ! 🎴🎉**

Pour toute question ou suggestion : Créez une issue sur le repo GitHub
