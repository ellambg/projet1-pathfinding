# Projet 1 — Recherche de chemin 🌊⛵

Projet réalisé dans le cadre du cours **DevMobil — Temps réel** (HEIG-VD).
👉 **[Essayer le projet en ligne](https://ellambg.github.io/projet1-pathfinding/)**

Un petit bateau doré navigue dans des grottes générées aléatoirement. Quand on clique sur une case, il trouve le **chemin le plus court** pour s'y rendre en contournant les murs, et une **vague d'eau** montre comment l'algorithme explore le terrain.

---

## 🚀 Lancer le projet

Le projet utilise des modules JavaScript (`import` / `export`), il doit donc être ouvert via un serveur local :

- dans VS Code, avec l'extension **Live Server** : clic droit sur `index.html` → **Open with Live Server**.

---

## 🎮 Utilisation

- **Cliquer (ou toucher) une case de sol** : le bateau s'y rend par le chemin le plus court.
- Si la case est **inaccessible** (grotte fermée), une **croix rouge** apparaît et le bateau ne bouge pas.
- Les clics sont ignorés pendant que le bateau se déplace.
- **Bouton « Nouveau terrain »** : génère une nouvelle grotte.

---

## ✅ Fonctionnalités demandées

| Fonctionnalité | Réalisation |
|---|---|
| Génération du terrain | Automate cellulaire **B678/S345678**, 55 % de cellules vivantes, 8 générations calculées une seule fois |
| Placement initial | Le bateau est placé sur une case libre choisie au hasard |
| Recherche de chemin | **Parcours en largeur (BFS)** depuis la destination, qui produit une `flowMap` |
| Voisinage | 8 voisins (Moore), sans traverser les bords ; diagonale autorisée seulement si les deux cases adjacentes sont libres |
| Destination | Choisie au pointeur (souris ou tactile) ; gestion des destinations inaccessibles |
| Animation | Déplacement case par case avec des **tweens** et `lerp` ; durée proportionnelle à la distance (diagonales plus longues) |

---

## 🎨 Personnalisations

1. **Vague d'eau (visualisation du BFS)**
   Au clic, une vague bleue se propage depuis la destination, anneau par anneau. Chaque anneau correspond à une distance calculée par le BFS : la vague montre l'ordre dans lequel l'algorithme découvre les cases. Les zones inaccessibles restent sombres.

2. **Ondulations autour du bateau**
   À chaque case atteinte, le bateau crée une ondulation qui s'agrandit puis s'efface (deux tweens : rayon et intensité).

3. **Sillage**
   Le bateau laisse derrière lui des points dorés qui disparaissent progressivement (tween d'opacité).

4. **Bouton « Nouveau terrain »**
   Régénère une grotte et replace le bateau.

---

## 🧱 Architecture

Chaque classe a une seule responsabilité.

```
projet1/
├── index.html                       Page, canvas et bouton
├── index.js                         Chef d'orchestre : crée les objets, gère le clic et la boucle principale
├── lib/
│   ├── mainloop.min.js              Boucle principale (MainLoop.js)
│   └── math.js                      Fonctions utilitaires (moduloEuclidian…)
└── class/
    ├── Matrix2D.js                  Stockage de la grille et calcul des voisins
    ├── Automaton.js                 Règles de l'automate cellulaire (Bx/Sy)
    ├── AutomatonWithPathfinding.js  extends Automaton → BFS, flowMap, distances
    ├── AutomatonRenderer2D.js       Dessin de la grille
    ├── TerrainRenderer.js           extends AutomatonRenderer2D → couleurs de l'eau, conversions case ↔ pixels, destination
    ├── Walker.js                    Le bateau : suit la flowMap avec des tweens et lerp
    ├── Circle.js                    Cercle dessinable
    ├── Trail.js                     Sillage du bateau
    ├── Ripples.js                   Ondulations autour du bateau
    ├── Tweens.js                    Gestionnaire d'interpolations
    └── Vector2D.js                  Vecteurs 2D (position, lerp)
```

**Principes utilisés :**
- **Héritage** : `AutomatonWithPathfinding` étend `Automaton`, `TerrainRenderer` étend `AutomatonRenderer2D`.
- **Redéfinition de méthode** : `TerrainRenderer` redéfinit `draw()` pour colorer le sol selon la vague et les ondulations.
- **Séparation logique / affichage** : `Automaton` et `Ripples` calculent, les *renderers* dessinent.
- **Callback** : `Walker` appelle `onStep` à chaque case atteinte ; c'est `index.js` qui décide d'y ajouter le sillage et les ondulations, sans que `Walker` connaisse ces classes.

---

## 🧠 Comment fonctionne la recherche de chemin

1. Au clic, un **parcours en largeur (BFS)** part de la **destination** et se propage de proche en proche, comme de l'eau, en contournant les murs.
2. Pour chaque case atteinte, on note dans la **`flowMap`** la case suivante pour se rapprocher de la destination.
3. Le bateau n'a plus qu'à **suivre ces flèches** depuis sa position : il arrive forcément par le chemin le plus court.

Partir de la destination permet d'obtenir des flèches directement dans le bon sens, et le même calcul fonctionnerait pour plusieurs bateaux.

---

## 🛠️ Technologies

- JavaScript (ES modules, classes)
- Canvas 2D
- Pointer Events (souris et tactile)
- [MainLoop.js](https://github.com/IceCreamYou/MainLoop.js/) (Isaac Sukin)

---

## 📚 Crédits

Les classes `Matrix2D`, `Automaton`, `AutomatonRenderer2D`, `Circle`, `Tweens`, `Vector2D` et le fichier `math.js` proviennent des corrections des TP du cours (N. Chabloz), comme demandé dans la consigne.