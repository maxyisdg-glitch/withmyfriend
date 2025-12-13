"""
Jeu de cartes - Pique (Spades)
Un jeu de cartes classique français
"""

import random
from enum import Enum
from typing import List, Optional

class Couleur(Enum):
    """Couleurs des cartes"""
    PIQUE = "♠"
    COEUR = "♥"
    CARREAU = "♦"
    TREFLE = "♣"

class Valeur(Enum):
    """Valeurs des cartes"""
    DEUX = (2, "2")
    TROIS = (3, "3")
    QUATRE = (4, "4")
    CINQ = (5, "5")
    SIX = (6, "6")
    SEPT = (7, "7")
    HUIT = (8, "8")
    NEUF = (9, "9")
    DIX = (10, "10")
    VALET = (11, "V")
    DAME = (12, "D")
    ROI = (13, "R")
    AS = (14, "A")
    
    def __init__(self, points, symbole):
        self.points = points
        self.symbole = symbole

class Carte:
    """Représente une carte à jouer"""
    
    def __init__(self, couleur: Couleur, valeur: Valeur):
        self.couleur = couleur
        self.valeur = valeur
    
    def __str__(self):
        return f"{self.valeur.symbole}{self.couleur.value}"
    
    def __repr__(self):
        return self.__str__()
    
    def afficher(self):
        """Affichage détaillé de la carte"""
        return f"{self.valeur.symbole} de {self.couleur.name.capitalize()}"

class Paquet:
    """Paquet de 52 cartes"""
    
    def __init__(self):
        self.cartes: List[Carte] = []
        self.initialiser()
    
    def initialiser(self):
        """Crée un paquet complet de 52 cartes"""
        self.cartes = [
            Carte(couleur, valeur)
            for couleur in Couleur
            for valeur in Valeur
        ]
    
    def melanger(self):
        """Mélange le paquet"""
        random.shuffle(self.cartes)
    
    def distribuer(self, nombre: int = 1) -> List[Carte]:
        """Distribue un nombre de cartes"""
        if nombre > len(self.cartes):
            nombre = len(self.cartes)
        
        cartes_distribuees = self.cartes[:nombre]
        self.cartes = self.cartes[nombre:]
        return cartes_distribuees
    
    def __len__(self):
        return len(self.cartes)
    
    def __str__(self):
        return f"Paquet de {len(self.cartes)} cartes"

class Joueur:
    """Représente un joueur"""
    
    def __init__(self, nom: str):
        self.nom = nom
        self.main: List[Carte] = []
        self.plis_gagnes = 0
        self.score = 0
    
    def recevoir_cartes(self, cartes: List[Carte]):
        """Ajoute des cartes à la main du joueur"""
        self.main.extend(cartes)
        self.trier_main()
    
    def trier_main(self):
        """Trie les cartes par couleur puis par valeur"""
        self.main.sort(key=lambda c: (c.couleur.value, c.valeur.points))
    
    def afficher_main(self):
        """Affiche la main du joueur"""
        print(f"\n🃏 Main de {self.nom}:")
        for i, carte in enumerate(self.main, 1):
            print(f"  {i}. {carte}")
    
    def jouer_carte(self, index: int) -> Optional[Carte]:
        """Joue une carte de la main"""
        if 0 <= index < len(self.main):
            return self.main.pop(index)
        return None
    
    def peut_suivre_couleur(self, couleur: Couleur) -> bool:
        """Vérifie si le joueur peut suivre la couleur"""
        return any(carte.couleur == couleur for carte in self.main)
    
    def __str__(self):
        return f"{self.nom} ({len(self.main)} cartes, {self.plis_gagnes} plis, {self.score} pts)"

class JeuPique:
    """Jeu de Pique principal"""
    
    def __init__(self, noms_joueurs: List[str]):
        if len(noms_joueurs) < 2 or len(noms_joueurs) > 4:
            raise ValueError("Le jeu nécessite 2 à 4 joueurs")
        
        self.joueurs = [Joueur(nom) for nom in noms_joueurs]
        self.paquet = Paquet()
        self.pli_actuel: List[tuple[Joueur, Carte]] = []
        self.couleur_demandee: Optional[Couleur] = None
        self.atout = Couleur.PIQUE
        self.tour_actuel = 0
    
    def demarrer_partie(self):
        """Démarre une nouvelle partie"""
        print("\n" + "="*50)
        print("🎴  BIENVENUE AU JEU DE PIQUE  🎴")
        print("="*50)
        print(f"\n🎲 Joueurs: {', '.join(j.nom for j in self.joueurs)}")
        print(f"🃏 Atout: {self.atout.value} {self.atout.name}")
        
        self.distribuer_cartes()
        self.jouer_manche()
    
    def distribuer_cartes(self):
        """Distribue les cartes aux joueurs"""
        print("\n📤 Distribution des cartes...")
        self.paquet.initialiser()
        self.paquet.melanger()
        
        cartes_par_joueur = 52 // len(self.joueurs)
        
        for joueur in self.joueurs:
            cartes = self.paquet.distribuer(cartes_par_joueur)
            joueur.recevoir_cartes(cartes)
        
        print(f"✅ {cartes_par_joueur} cartes distribuées à chaque joueur")
    
    def jouer_manche(self):
        """Joue une manche complète"""
        nombre_plis = len(self.joueurs[0].main)
        
        for pli_num in range(nombre_plis):
            print(f"\n{'='*50}")
            print(f"🎯 PLI {pli_num + 1}/{nombre_plis}")
            print('='*50)
            
            self.jouer_pli()
            
            # Afficher les scores
            print(f"\n📊 Scores actuels:")
            for joueur in self.joueurs:
                print(f"   {joueur}")
        
        self.afficher_resultats_finaux()
    
    def jouer_pli(self):
        """Joue un pli complet"""
        self.pli_actuel = []
        self.couleur_demandee = None
        
        # Chaque joueur joue une carte
        for i, joueur in enumerate(self.joueurs):
            print(f"\n🎮 Tour de {joueur.nom}")
            joueur.afficher_main()
            
            if i == 0:
                # Premier joueur choisit librement
                carte = self.choisir_carte(joueur)
                self.couleur_demandee = carte.couleur
            else:
                # Les autres doivent suivre la couleur si possible
                carte = self.choisir_carte(joueur, self.couleur_demandee)
            
            self.pli_actuel.append((joueur, carte))
            print(f"   ➤ {joueur.nom} joue: {carte.afficher()}")
        
        # Déterminer le gagnant du pli
        gagnant = self.determiner_gagnant_pli()
        gagnant.plis_gagnes += 1
        gagnant.score += 10
        
        print(f"\n🏆 {gagnant.nom} remporte le pli!")
        
        # Le gagnant joue en premier au prochain tour
        idx_gagnant = self.joueurs.index(gagnant)
        self.joueurs = self.joueurs[idx_gagnant:] + self.joueurs[:idx_gagnant]
    
    def choisir_carte(self, joueur: Joueur, couleur_obligatoire: Optional[Couleur] = None) -> Carte:
        """Le joueur choisit une carte à jouer"""
        while True:
            try:
                choix = input(f"\n{joueur.nom}, choisissez une carte (1-{len(joueur.main)}): ")
                index = int(choix) - 1
                
                if 0 <= index < len(joueur.main):
                    carte = joueur.main[index]
                    
                    # Vérifier si le joueur doit suivre la couleur
                    if couleur_obligatoire and carte.couleur != couleur_obligatoire:
                        if joueur.peut_suivre_couleur(couleur_obligatoire):
                            print(f"❌ Vous devez suivre la couleur {couleur_obligatoire.value}")
                            continue
                    
                    return joueur.jouer_carte(index)
                else:
                    print("❌ Choix invalide!")
            except (ValueError, IndexError):
                print("❌ Entrée invalide!")
    
    def determiner_gagnant_pli(self) -> Joueur:
        """Détermine le gagnant du pli"""
        # Filtrer les cartes de la couleur demandée
        cartes_couleur = [(j, c) for j, c in self.pli_actuel if c.couleur == self.couleur_demandee]
        
        # Filtrer les atouts
        cartes_atout = [(j, c) for j, c in self.pli_actuel if c.couleur == self.atout]
        
        # Si des atouts ont été joués, le plus fort gagne
        if cartes_atout and self.couleur_demandee != self.atout:
            gagnant, _ = max(cartes_atout, key=lambda x: x[1].valeur.points)
        # Sinon, la plus forte carte de la couleur demandée gagne
        else:
            gagnant, _ = max(cartes_couleur, key=lambda x: x[1].valeur.points)
        
        return gagnant
    
    def afficher_resultats_finaux(self):
        """Affiche les résultats finaux de la partie"""
        print("\n" + "="*50)
        print("🎊  FIN DE LA PARTIE  🎊")
        print("="*50)
        
        # Trier les joueurs par score
        classement = sorted(self.joueurs, key=lambda j: j.score, reverse=True)
        
        print("\n🏆 CLASSEMENT FINAL:")
        for i, joueur in enumerate(classement, 1):
            medaille = "🥇" if i == 1 else "🥈" if i == 2 else "🥉" if i == 3 else "  "
            print(f"{medaille} {i}. {joueur.nom}: {joueur.score} points ({joueur.plis_gagnes} plis)")
        
        print(f"\n👑 VAINQUEUR: {classement[0].nom}!")
        print("="*50)

def main():
    """Point d'entrée du jeu"""
    print("🎴 Configuration du jeu")
    print("-" * 30)
    
    # Demander le nombre de joueurs
    while True:
        try:
            nb_joueurs = int(input("\nNombre de joueurs (2-4): "))
            if 2 <= nb_joueurs <= 4:
                break
            print("❌ Choisissez entre 2 et 4 joueurs")
        except ValueError:
            print("❌ Entrée invalide")
    
    # Demander les noms des joueurs
    noms = []
    for i in range(nb_joueurs):
        nom = input(f"Nom du joueur {i+1}: ").strip() or f"Joueur {i+1}"
        noms.append(nom)
    
    # Lancer le jeu
    jeu = JeuPique(noms)
    jeu.demarrer_partie()
    
    # Rejouer ?
    rejouer = input("\n🔄 Voulez-vous rejouer ? (o/n): ").lower()
    if rejouer == 'o':
        main()
    else:
        print("\n👋 Merci d'avoir joué! À bientôt!")

if __name__ == "__main__":
    main()
