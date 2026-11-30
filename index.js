import AutomatonWithPathfinding from "./class/AutomatonWithPathfinding.js";
import TerrainRenderer from "./class/TerrainRenderer.js";
import Walker from "./class/Walker.js";
import Tweens from "./class/Tweens.js";

/* Init canvas and tween manager */
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;
const tweens = new Tweens();

/* World : terrain, renderer, walker, destination */
const cellSize = 20;
let automaton, renderer, walker;
let destination = null;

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
  renderer = new TerrainRenderer({ automaton, ctx, cellSize, colorAlive: "#e9e4d4", colorDead: "#2b2d42" });
  tweens.deleteAll();
  destination = null;
  walker = new Walker({ automaton, renderer, tweens, cell: startCell });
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