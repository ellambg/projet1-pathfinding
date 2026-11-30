import Automaton from "./class/Automaton.js";
import AutomatonRenderer2D from "./class/AutomatonRenderer2D.js";

/* Init canvas */
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
ctx.canvas.width = ctx.canvas.clientWidth;
ctx.canvas.height = ctx.canvas.clientHeight;

/* Terrain */
const cellSize = 20;
const rows = Math.floor(ctx.canvas.clientHeight / cellSize);
const cols = Math.floor(ctx.canvas.clientWidth / cellSize);

const automaton = new Automaton({
  rows, cols, aliveProbability: 0.55, birth: [6, 7, 8], survival: [3, 4, 5, 6, 7, 8],
});
for (let i = 0; i < 8; i++) automaton.applyRule();

const renderer = new AutomatonRenderer2D({
  automaton, ctx, cellSize, colorAlive: "#e9e4d4", colorDead: "#2b2d42",
});
renderer.redraw();