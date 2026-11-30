import { parse, board } from "./board.js?v=62";

// the variations of each opening: a name, the page with its tree and its line file. The little board is the "@preview" of
// the line file (and is drawn from its "@side"); a variation can instead give its own "moves" (shown as SAN and as the
// little board, with "{[%cal ...]}" for marks), as the London ones do: their "@preview" is the home page's board.
const OPENINGS = {
  london: {
    variations: [
      { name: "Main line (Accelerated London)", moves: "d4 d5 Bf4 {[%cal Gc1f4]}", page: "london-main.html", file: "../lines/london/main.txt" },
      { name: "2...c5 (Steinitz Countergambit)", moves: "d4 d5 Bf4 c5 {[%cal Gc5d4]}", page: "london-c5.html", file: "../lines/london/c5.txt" },
    ],
  },
  traps: {
    variations: [
      { name: "Defence against the Scholar's Mate", page: "traps-scholar.html", file: "../lines/traps/scholar.txt" },
      { name: "Defence against the Fried Liver", page: "traps-fried-liver.html", file: "../lines/traps/fried-liver.txt" },
    ],
  },
};

// "d4 d5 Bf4" -> "1. d4 d5 2. Bf4"
function numbered(moves) {
  return moves.map((m, i) => (i % 2 ? "" : `${i / 2 + 1}. `) + m).join(" ");
}

const PLACEHOLDERS = 3;
const EMPTY = { fen: "8/8/8/8/8/8/8/8 w - - 0 1" };

function item(v, shown) {
  const empty = !v;   // a placeholder: an empty board and no text
  const preview = empty ? { ...EMPTY, moves: [] } : shown.preview;
  const a = document.createElement(empty ? "div" : "a");
  a.className = empty ? "variation empty" : "variation";
  if (!empty) a.href = v.page;
  const fig = document.createElement("figure");
  fig.appendChild(board(preview, shown.flipped, false));
  const text = document.createElement("div");
  const name = document.createElement("div");
  name.className = "name";
  name.textContent = empty ? " " : v.name;
  const san = document.createElement("div");
  san.className = "san";
  san.textContent = empty ? " " : numbered(preview.moves);
  text.append(name, san);
  a.append(fig, text);
  return a;
}

// the board of a variation and the side it is drawn from: its own moves, else the "@preview" and "@side" of its line file
async function load(v) {
  const root = parse(await (await fetch(v.file)).text());
  const preview = v.moves ? parse(`@preview ${v.moves}`).preview : root.preview;
  if (!preview) throw new Error(`${v.file} has no "@preview" line`);
  return { preview, flipped: root.side === "black" };
}

const opening = OPENINGS[document.body.dataset.opening];
const list = document.getElementById("list");
const shown = await Promise.all(opening.variations.map(load));
opening.variations.forEach((v, i) => list.appendChild(item(v, shown[i])));
for (let i = 0; i < PLACEHOLDERS; i++) list.appendChild(item(null, shown[0]));
