# Jeux Python - YouConect

Ce dossier contient les jeux développés en Python pour la plateforme YouConect.

## 🎮 Jeux disponibles

### 1. Jeu de Pique (Spades) 🎴

Un jeu de cartes classique français pour 2 à 4 joueurs.

**Lancer le jeu:**
```bash
python jeu_pique.py
```

**Règles:**
- Chaque joueur reçoit un nombre égal de cartes
- Le Pique (♠) est l'atout
- Le premier joueur choisit la couleur
- Les autres joueurs doivent suivre la couleur si possible
- Le joueur qui pose la carte la plus forte remporte le pli
- Les atouts battent toutes les autres couleurs
- Le joueur avec le plus de points gagne

**Points:**
- Chaque pli gagné = 10 points

## 🚀 Installation

```bash
# Python 3.8+ requis
python --version

# Aucune dépendance externe nécessaire
```

## 📝 Développement

### Structure du code:
- `Carte`: Représente une carte (couleur + valeur)
- `Paquet`: Paquet de 52 cartes avec mélange et distribution
- `Joueur`: Gère la main, les plis et le score
- `JeuPique`: Logique principale du jeu

### Prochains jeux à développer:
- [ ] Belote
- [ ] Tarot
- [ ] Poker
- [ ] Uno
- [ ] Jeu de dames
- [ ] Échecs

## 🔗 Intégration avec le backend

Les scores et statistiques peuvent être envoyés au backend via l'API:

```python
import requests

# Enregistrer un score
response = requests.post('http://localhost:5000/api/games/1/score', 
    headers={'Authorization': f'Bearer {token}'},
    json={'score': 150, 'won': True}
)
```
