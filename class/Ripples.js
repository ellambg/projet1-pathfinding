// Ondulations : des anneaux qui s'agrandissent puis s'effacent autour d'une case
export default class Ripples {

  constructor({ tweens, maxRadius = 3, duration = 1000 }) {
    this.tweens = tweens;
    this.maxRadius = maxRadius; // taille max d'un anneau, en cases
    this.duration = duration;   // durée de vie d'un anneau, en ms
    this.ripples = new Set();
  }

  // Lance une nouvelle ondulation centrée sur une case
  add({ row, col }) {
    const ripple = { row, col, radius: 0, strength: 1 };
    this.ripples.add(ripple);
    this.tweens.create({
      dur: this.duration, from: 0, to: this.maxRadius, ease: "quadOut",
      animate: radius => ripple.radius = radius,
    });
    this.tweens.create({
      dur: this.duration, from: 1, to: 0,
      animate: strength => ripple.strength = strength,
      onComplete: () => this.ripples.delete(ripple),
    });
  }

  // Intensité des ondulations sur une case : 0 (rien) à 1 (anneau bien visible)
  intensityAt(row, col) {
    let intensity = 0;
    for (const ripple of this.ripples) {
      const distance = Math.hypot(row - ripple.row, col - ripple.col);
      const onRing = Math.max(0, 1 - Math.abs(distance - ripple.radius));
      intensity += onRing * ripple.strength;
    }
    return Math.min(intensity, 1);
  }

  clear() {
    this.ripples.clear();
  }

}