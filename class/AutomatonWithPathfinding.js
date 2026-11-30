import Automaton from "./Automaton.js";

// Convention : cellule vivante (1) = sol libre, cellule morte (0) = mur
export default class AutomatonWithPathfinding extends Automaton {

  constructor(options) {
    super(options);
    this.initFlowMap();
  }

  // Applique la règle plusieurs fois d'affilée (génération du terrain)
  evolve(generations) {
    for (let i = 0; i < generations; i++) this.applyRule();
  }

  // Libre = dans la grille ET vivante
  isWalkable(row, col) {
    return this.matrix.isValidIndex(row, col) && this.isAlive(row, col);
  }

  // Les 8 voisins (Moore) où l'on peut marcher, sans passer d'un bord à l'autre.
  // Diagonale autorisée seulement si les 2 cases qui la bordent sont libres.
  getWalkableNeighbors({ row, col }) {
    return this.matrix.getNeighborhoodIndexes(row, col)
      .filter(([r, c]) => this.isWalkable(r, c))
      .filter(([r, c]) => {
        const isDiagonal = r !== row && c !== col;
        return !isDiagonal || (this.isWalkable(r, col) && this.isWalkable(row, c));
      })
      .map(([r, c]) => ({ row: r, col: c }));
  }

  initFlowMap() {
    this.flowMap = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    // distanceMap : nombre de pas jusqu'à la destination (false = pas atteinte)
    this.distanceMap = Array.from({ length: this.rows }, () => Array(this.cols).fill(false));
    this.maxDistance = 0;
  }

  // Parcours en largeur (BFS) depuis la destination.
  // flowMap[row][col] = case suivante pour se rapprocher de la destination
  flowFieldTo(row, col) {
    this.initFlowMap();
    this.flowMap[row][col] = { row, col };
    this.distanceMap[row][col] = 0;
    const frontier = [{ row, col }];
    while (frontier.length > 0) {
      const current = frontier.shift();
      for (const next of this.getWalkableNeighbors(current)) {
        if (this.flowMap[next.row][next.col] !== false) continue;
        this.flowMap[next.row][next.col] = current;
        const distance = this.distanceMap[current.row][current.col] + 1;
        this.distanceMap[next.row][next.col] = distance;
        this.maxDistance = Math.max(this.maxDistance, distance);
        frontier.push(next);
      }
    }
    this.flowMap[row][col] = false;
  }

  // Nombre de pas jusqu'à la destination, ou false si pas atteinte
  getDistance(row, col) {
    return this.distanceMap[row][col];
  }

  // Case suivante, ou false (destination atteinte, mur ou inaccessible)
  getNextCell({ row, col }) {
    return this.flowMap[row][col];
  }

  // Une case libre au hasard, ou null s'il n'y en a aucune
  getRandomWalkableCell() {
    const cells = [];
    this.matrix.forEach((row, col) => {
      if (this.isWalkable(row, col)) cells.push({ row, col });
    });
    if (cells.length === 0) return null;
    return cells[Math.floor(Math.random() * cells.length)];
  }

}