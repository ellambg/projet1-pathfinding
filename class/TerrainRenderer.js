import AutomatonRenderer2D from "./AutomatonRenderer2D.js";
import Vector2D from "./Vector2D.js";

// Dessine le terrain et convertit case <-> position sur le canvas
export default class TerrainRenderer extends AutomatonRenderer2D {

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

  // Carré vert si accessible, croix rouge sinon
  drawDestination({ cell, reachable }) {
    const { x, y } = this.cellToCanvas(cell);
    const half = this.cellSize / 2 - 2;
    this.ctx.lineWidth = 3;
    this.ctx.strokeStyle = reachable ? "#06d6a0" : "#ef233c";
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