# 🐍 Installation de Python

Python n'est pas installé sur votre système. Vous avez 2 options :

## Option 1 : Microsoft Store (Recommandé - Plus simple) 🏪

1. Ouvrez le **Microsoft Store**
2. Recherchez **"Python 3.12"** ou **"Python 3.11"**
3. Cliquez sur **"Obtenir"** / **"Installer"**
4. Attendez la fin de l'installation
5. Redémarrez PowerShell
6. Vérifiez : `python --version`

## Option 2 : Python.org (Installation classique) 🌐

1. **Télécharger Python** :
   - Allez sur : https://www.python.org/downloads/
   - Téléchargez la dernière version (Python 3.12.x)

2. **Installer** :
   - Double-cliquez sur le fichier téléchargé
   - ⚠️ **IMPORTANT** : Cochez **"Add Python to PATH"** !
   - Cliquez sur "Install Now"
   - Attendez la fin de l'installation

3. **Vérifier** :
   ```powershell
   python --version
   # ou
   py --version
   ```

## Option 3 : Version JavaScript (Pas d'installation) 🚀

**Bonne nouvelle !** J'ai aussi créé une version JavaScript du jeu qui fonctionne directement dans le navigateur !

**Pour jouer immédiatement** :
```bash
cd games
# Ouvrir jeu_pique.html dans le navigateur
```

---

## 🎮 Après l'installation de Python

Une fois Python installé, lancez le jeu :

```bash
cd games
python jeu_pique.py
```

---

## 📦 Bibliothèques Python pour les jeux

Pour développer des jeux plus avancés :

```bash
# Interface graphique
pip install pygame

# Jeux en réseau
pip install socket

# Interface web
pip install flask
```

---

## ✅ Vérification de l'installation

```powershell
# Version Python
python --version

# Gestionnaire de paquets
pip --version

# Installer une bibliothèque de test
pip install requests
```

---

## 🔧 Dépannage

### Python n'est pas reconnu après installation
1. Redémarrez PowerShell
2. Redémarrez votre ordinateur
3. Vérifiez les variables d'environnement (PATH)

### Problème avec pip
```powershell
python -m pip install --upgrade pip
```

### Permission refusée
Exécutez PowerShell en tant qu'**administrateur**

---

**Recommandation** : Utilisez l'**Option 1 (Microsoft Store)** - c'est le plus simple et ça s'intègre bien avec Windows ! 🎯
