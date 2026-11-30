import AutomatonRenderer2D from "./AutomatonRenderer2D.js";
import Vector2D from "./Vector2D.js";

// Dessine le terrain (vague du BFS + ondulations du bateau) et convertit case <-> position
export default class TerrainRenderer extends AutomatonRenderer2D {

  constructor(options) {
    super(options);
    this.ripples = options.ripples; // les ondulations à afficher (classe Ripples)
    this.wave = -1;                 // jusqu'à quelle distance la vague BFS est arrivée (-1 = pas de vague)
    this.rippleFrequency = 0.6;     // plus c'est grand, plus les anneaux de la vague sont serrés
  }

  // Couleur d'une case de sol, en oklch (luminosité, saturation, teinte)
  floorColor(row, col) {
    let lightness = 26, chroma = 0.05, hue = 255; // sol sombre par défaut

    // 1. Vague du BFS (discrète) : anneaux plus ou moins clairs selon la distance à la destination
    const distance = this.automaton.getDistance(row, col);
    if (distance !== false && distance <= this.wave) {
      const ring = (Math.sin(distance * this.rippleFrequency) + 1) / 2; // entre 0 et 1
      lightness = 32 + ring * 12;
      chroma = 0.09;
      hue = 235;
    }

    // 2. Ondulations du bateau (claires) : on éclaircit la case selon leur intensité
    const intensity = this.ripples.intensityAt(row, col);
    lightness += intensity * 45;
    chroma += intensity * 0.05;

    return `oklch(${Math.min(lightness, 90)}% ${chroma} ${hue})`;
  }

  // On redéfinit draw() du parent (polymorphisme) pour colorer le sol
  draw() {
    this.automaton.getMatrix2D().forEach((row, col) => {
      const x = col * this.cellSize;
      const y = row * this.cellSize;
      this.ctx.fillStyle = this.automaton.isAlive(row, col) ? this.floorColor(row, col) : this.colorDead;
      this.ctx.fillRect(x + 1, y + 1, this.cellSize - 1, this.cellSize - 1);
    });
  }

  // Case { row, col } -> centre de la case en pixels
  cellToCanvas({ row, col }) {
    return new Vector2D({
      x: col * this.cellSize + this.cellSize / 2,
      y: row * this.cellSize + this.cellSize / 2,
    });
  }

  // Position en pixels -> case { row, col }
  canvasToCell({ x, y }) {
    return {
      row: Math.floor(y / this.cellSize),
      col: Math.floor(x / this.cellSize),
    };
  }

  // Carré doré si accessible, croix rouge sinon
  drawDestination({ cell, reachable }) {
    const { x, y } = this.cellToCanvas(cell);
    const half = this.cellSize / 2 - 2;
    this.ctx.lineWidth = 3;
    this.ctx.strokeStyle = reachable ? "#ffd166" : "#ff4d6d";
    this.ctx.beginPath();
    if (reachable) {
      this.ctx.rect(x - half, y - half, half * 2, half * 2);
    } else {
      this.ctx.moveTo(x - half, y - half);
      this.ctx.lineTo(x + half, y + half);
      this.ctx.moveTo(x + half, y - half);
      this.ctx.lineTo(x - half, y + half);
    }
    this.ctx.stroke();
  }

}