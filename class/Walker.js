import Circle from "./Circle.js";

// Un cercle qui suit le flowMap du terrain, case par case, animé par des tweens
export default class Walker {

  constructor({ automaton, renderer, tweens, cell, speed = 0.15, color = "#ffd166", onStep = () => {} }) {
    this.automaton = automaton;
    this.renderer = renderer;
    this.tweens = tweens;
    this.cell = cell;
    this.speed = speed; // pixels par milliseconde
    this.tween = null;  // une seule tween de déplacement à la fois
    this.onStep = onStep; // appelée à chaque case atteinte
    this.circle = new Circle({
      position: renderer.cellToCanvas(cell),
      radius: renderer.cellSize * 0.35,
      color,
    });
  }

  isMoving() {
    return this.tween !== null;
  }

  isOn({ row, col }) {
    return this.cell.row === row && this.cell.col === col;
  }

  // Avance d'une case, puis recommence (onComplete) jusqu'à l'arrivée
  moveToNextCell() {
    const next = this.automaton.getNextCell(this.cell);
    if (next === false) {
      this.tween = null;
      return;
    }
    const start = this.circle.position.clone();
    const end = this.renderer.cellToCanvas(next);
    const distance = end.clone().add(start.clone().multiply(-1)).length();

    this.tween = this.tweens.create({
      from: 0,
      to: 1,
      dur: distance / this.speed,
      animate: progress => this.circle.position = start.clone().lerp(end, progress),
      onComplete: () => {
        this.cell = next;
        this.onStep(this.cell, this.circle.position);
        this.moveToNextCell();
      },
    });
  }

  draw(ctx) {
    this.circle.draw(ctx);
  }

}