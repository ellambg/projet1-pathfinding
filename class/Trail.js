import Circle from "./Circle.js";

// Traînée lumineuse : des petits cercles qui s'effacent avec une tween
export default class Trail {

  constructor({ tweens, duration = 1500 }) {
    this.tweens = tweens;
    this.duration = duration;
    this.circles = new Set();
  }

  add(position, radius, color) {
    const circle = new Circle({ position: position.clone(), radius, color });
    this.circles.add(circle);
    this.tweens.create({
      dur: this.duration,
      from: 1,
      to: 0,
      animate: opacity => circle.opacity = opacity,
      onComplete: () => this.circles.delete(circle),
    });
  }

  clear() {
    this.circles.clear();
  }

  draw(ctx) {
    for (const circle of this.circles) circle.draw(ctx);
  }

}