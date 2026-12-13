// Draws the waveforms on the site from real ngspice runs.
//
// Each plot has a netlist in sim/ that matches the circuit drawn next to it. This script runs
// ngspice on every netlist and writes the results as SVG into src/drawings/. The SVG files are
// committed, so building the site does not need ngspice. Run `npm run waves` after changing a
// netlist or a plot below.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ORANGE = "#fe8019";
const AMBER = "#fabd2f";
const GREEN = "#8ec07c";
const GREY = "#a89984";
const GRID = "#32302f";

/** Runs sim/<name>.cir and returns the columns it wrote: the sweep first, then each signal. */
function simulate(name) {
  const dir = mkdtempSync(join(tmpdir(), "ferroeda-waves-"));
  try {
    execFileSync("ngspice", ["-b", join(ROOT, "sim", `${name}.cir`)], { cwd: dir, stdio: "pipe" });
    const rows = readFileSync(join(dir, `${name}.txt`), "utf8")
      .split("\n")
      .map((line) => line.trim().split(/\s+/).map(Number))
      .filter((row) => row.length > 1 && row.every(Number.isFinite));
    if (rows.length < 10) throw new Error(`${name}: ngspice wrote ${rows.length} rows`);
    return rows[0].map((_, i) => rows.map((row) => row[i]));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** Drops samples that sit within `tol` units of the line through their neighbours (Douglas-Peucker). */
function simplify(points, tol) {
  const keep = new Set([0, points.length - 1]);
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    let worst = tol;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((bx - ax) * (ay - points[i][1]) - (ax - points[i][0]) * (by - ay)) / len;
      if (d > worst) [worst, at] = [d, i];
    }
    if (at > 0) {
      keep.add(at);
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep.has(i));
}

const num = (n) => String(Math.round(n * 10) / 10);

function text(x, y, fill, size, anchor, body) {
  return `<text x="${num(x)}" y="${num(y)}" fill="${fill}" font-family="JetBrains Mono, monospace" font-size="${size}" text-anchor="${anchor}">${body}</text>`;
}

/**
 * Draws grid lines, traces and the cover that uncovers them from left to right. Every trace in a
 * plot shares one cover, so all signals reach the same moment together.
 *
 * plot: { x0, x1, top, bottom, div, bg, width, traces: [{ col, color, lane: [top, bottom], range }] }
 * `range` is [low, high] in the signal's own unit; without it the trace fills its lane.
 */
function draw(data, plot) {
  const t = data[0];
  const [t0, t1] = [t[0], t[t.length - 1]];
  const px = (v) => plot.x0 + ((v - t0) / (t1 - t0)) * (plot.x1 - plot.x0);
  const out = [];
  for (let k = 1; t0 + k * plot.div < t1 - plot.div / 100; k++) {
    const x = num(px(t0 + k * plot.div));
    out.push(`<path d="M${x} ${plot.top} V${plot.bottom}" stroke="${GRID}"/>`);
  }
  for (const { col, color, lane, range } of plot.traces) {
    const v = data[col];
    const [lo, hi] = range ?? [Math.min(...v), Math.max(...v)];
    const py = (y) => lane[1] - ((y - lo) / (hi - lo)) * (lane[1] - lane[0]);
    const pts = simplify(t.map((x, i) => [px(x), py(v[i])]), 0.12);
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${num(x)} ${num(y)}`).join("");
    out.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>`);
  }
  const w = plot.x1 - plot.x0 + 4;
  out.push(`<rect class="anim sweep" x="${plot.x0 - 2}" y="${plot.top}" width="${w}" height="${plot.bottom - plot.top}" fill="${plot.bg}" fill-opacity="0.72"/>`);
  return out;
}

/** A FerroWave panel on the home page canvas, lit together with the circuit it belongs to. */
function panel({ circuit, sim, title, box, scale, legend, axis = [], ...plot }) {
  const [x, y, w, h] = box;
  const out = [
    `<g class="circuit" data-circuit="${circuit}">`,
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#282828" stroke="#504945"/>`,
    text(x + 12, y + 20, GREY, 12, "start", title),
  ];
  let lx = x + 12 + (title.length + 2) * 7.2;
  for (const [name, color] of legend) {
    out.push(text(lx, y + 20, color, 12, "start", name));
    lx += (name.length + 2) * 7.2;
  }
  if (scale) out.push(text(x + w - 12, y + 20, GREY, 11, "end", scale));
  out.push(...draw(simulate(sim), { x0: x + 16, x1: x + w - 16, top: y + 30, bottom: y + h - 8, bg: "#282828", ...plot }));
  for (const [ax, anchor, label] of axis) out.push(text(ax, y + h - 10, GREY, 11, anchor, label));
  out.push("</g>");
  return out;
}

const hero = [
  `<rect width="560" height="120" fill="#1d2021"/>`,
  text(16, 16, ORANGE, 11, "start", "vin"),
  text(48, 16, AMBER, 11, "start", "vout"),
  text(544, 16, GREY, 11, "end", "500 ns/div"),
  ...draw(simulate("hero"), {
    x0: 16, x1: 544, top: 24, bottom: 108, div: 500e-9, bg: "#1d2021",
    traces: [
      { col: 1, color: ORANGE, lane: [36, 96], range: [0.9, 1.3] },
      { col: 2, color: AMBER, lane: [36, 96], range: [0.9, 1.3] },
    ],
  }),
];

const waves = [
  ...panel({
    circuit: "opamp", sim: "opamp", title: "FerroWave · .tran", scale: "50 ns/div", box: [260, 680, 600, 150],
    legend: [["vin", GREY], ["vout", AMBER]], div: 50e-9,
    traces: [
      { col: 1, color: GREY, lane: [728, 806], range: [0.8, 0.9] },
      { col: 2, color: AMBER, lane: [728, 806], range: [0.8, 0.9] },
    ],
  }),
  ...panel({
    circuit: "bandgap", sim: "bandgap", title: "FerroWave · .dc temp", scale: "0 to 1.4 V", box: [1080, 830, 780, 170],
    legend: [["vref", AMBER], ["veb3", GREY], ["vref−veb3", GREEN]], div: 20,
    axis: [[1096, "start", "−40 °C"], [1844, "end", "125 °C"]],
    traces: [
      { col: 2, color: GREY, lane: [862, 978], range: [0, 1.4] },
      { col: 3, color: GREEN, lane: [862, 978], range: [0, 1.4] },
      { col: 1, color: AMBER, lane: [862, 978], range: [0, 1.4] },
    ],
  }),
  ...panel({
    circuit: "buck", sim: "buck", title: "FerroWave · .tran", scale: "1 µs/div", box: [260, 1340, 770, 200],
    legend: [["sw", ORANGE], ["i(L1)", AMBER], ["vout", GREEN]], div: 1e-6,
    traces: [
      { col: 1, color: ORANGE, lane: [1376, 1420] },
      { col: 2, color: AMBER, lane: [1436, 1472] },
      { col: 3, color: GREEN, lane: [1492, 1520] },
    ],
  }),
  ...panel({
    circuit: "ldo", sim: "ldo", title: "FerroWave · .tran", scale: "5 µs/div", box: [1180, 1340, 600, 170],
    legend: [["vout", AMBER], ["i(ILOAD)", GREY]], div: 5e-6,
    traces: [
      { col: 1, color: AMBER, lane: [1380, 1430] },
      { col: 2, color: GREY, lane: [1452, 1490] },
    ],
  }),
  ...panel({
    circuit: "digital", sim: "digital", title: "FerroWave · .tran", scale: "20 ns/div", box: [1830, 1270, 560, 160],
    legend: [["clk", ORANGE], ["q", AMBER]], div: 20e-9,
    traces: [
      { col: 1, color: ORANGE, lane: [1308, 1344] },
      { col: 2, color: AMBER, lane: [1370, 1406] },
    ],
  }),
];

for (const [file, lines] of [["hero-waveform.svg", hero], ["waves.svg", waves]]) {
  const body = lines.join("\n") + "\n";
  writeFileSync(join(ROOT, "src/drawings", file), body);
  console.log(`${file}: ${body.length} bytes`);
}
