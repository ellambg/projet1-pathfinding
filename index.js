import AutomatonWithPathfinding from "./class/AutomatonWithPathfinding.js";
import TerrainRenderer from "./class/TerrainRenderer.js";
import Walker from "./class/Walker.js";
import Trail from "./class/Trail.js";
import Ripples from "./class/Ripples.js";
import Tweens from "./class/Tweens.js";

/* Init canvas and tween manager */
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;
const tweens = new Tweens();

/* World : terrain, renderer, walker, trail, ripples, destination */
const cellSize = 20;
let automaton, renderer, walker, trail, ripples;
let destination = null;
let waveTween = null;

function createWorld() {
  const rows = Math.floor(ctx.canvas.clientHeight / cellSize);
  const cols = Math.floor(ctx.canvas.clientWidth / cellSize);
  let startCell = null;
  while (startCell === null) {
    automaton = new AutomatonWithPathfinding({
      rows, cols, aliveProbability: 0.55, birth: [6, 7, 8], survival: [3, 4, 5, 6, 7, 8],
    });
    automaton.evolve(8);
    startCell = automaton.getRandomWalkableCell();
  }
  tweens.deleteAll();
  destination = null;
  trail = new Trail({ tweens });
  ripples = new Ripples({ tweens });
  renderer = new TerrainRenderer({ automaton, ctx, cellSize, ripples, colorDead: "#070d1a" });
  walker = new Walker({
    automaton, renderer, tweens, cell: startCell,
    onStep: (cell, position) => {
      trail.add(position, walker.circle.radius * 0.6, "#ffd166");
      ripples.add(cell);
    },
  });
}

/* Customisation : water wave spreading from the destination (BFS visualisation) */
function startWave() {
  if (waveTween) tweens.delete(waveTween);
  waveTween = tweens.create({
    from: 0,
    to: automaton.maxDistance,
    dur: automaton.maxDistance * 60,
    animate: distance => renderer.wave = distance,
  });
}

/* Choose destination with pointer */
canvas.addEventListener("pointerdown", event => {
  if (walker.isMoving()) return;
  const cell = renderer.canvasToCell({ x: event.clientX, y: event.clientY });
  if (!automaton.isWalkable(cell.row, cell.col)) return;
  if (walker.isOn(cell)) return;

  automaton.flowFieldTo(cell.row, cell.col);
  const reachable = automaton.getNextCell(walker.cell) !== false;
  destination = { cell, reachable };
  startWave();
  if (reachable) walker.moveToNextCell();
});

/* Customisation : new terrain button */
document.querySelector("#new-terrain").addEventListener("click", createWorld);

/* Main Loop (tick, render and loop management) */
function tickUpdate(dt) {
  tweens.update(dt);
}

function tickRender() {
  renderer.redraw();
  trail.draw(ctx);
  if (destination) renderer.drawDestination(destination);
  walker.draw(ctx);
}

createWorld();
MainLoop.setSimulationTimestep(1000 / 60);
MainLoop
  .setUpdate(tickUpdate)
  .setDraw(tickRender)
  .start();

document.addEventListener("visibilitychange", () => {
  document.hidden ? MainLoop.stop() : MainLoop.start();
});