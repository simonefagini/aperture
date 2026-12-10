import { parse, board } from "./board.js?v=65";

// the variations of each opening: a name, the page with its tree and its line file. The little board is the "@preview"
// of the line file, drawn from its "@side": the same board wherever that line is shown.
const OPENINGS = {
  london: {
    variations: [
      { name: "Main line (Accelerated London)", page: "london-main.html", file: "../lines/london/main.txt" },
      { name: "2...c5 (Steinitz Countergambit)", page: "london-c5.html", file: "../lines/london/c5.txt" },
      { name: "Bf5 setups", page: "london-bf5.html", file: "../lines/london/bf5.txt" },
      { name: "Bg4 setups", page: "london-bg4.html", file: "../lines/london/bg4.txt" },
      { name: "1...Nf6 setups", page: "london-nf6.html", file: "../lines/london/Nf6.txt" },
      { name: "1...f5 (Dutch)", page: "london-f5.html", file: "../lines/london/f5.txt" },
    ],
  },
  traps: {
    variations: [
      { name: "Defence against the Scholar's Mate", page: "traps-scholar.html", file: "../lines/traps/scholar.txt" },
      { name: "Defence against the Fried Liver (Fegatello)", page: "traps-fried-liver.html", file: "../lines/traps/fried-liver.txt" },
    ],
  },
};

// "d4 d5 Bf4" -> "1. d4 d5 2. Bf4"
function numbered(moves) {   // a move number never ends a line: a no-break space joins it to its move
  return moves.map((m, i) => (i % 2 ? "" : `${i / 2 + 1}.\u00a0`) + m).join(" ");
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

// the board of a variation and the side it is drawn from: the "@preview" and "@side" of its line file
async function load(v) {
  const root = parse(await (await fetch(v.file)).text());
  const preview = root.preview;
  if (!preview) throw new Error(`${v.file} has no "@preview" line`);
  return { preview, flipped: root.side === "black" };
}

const opening = OPENINGS[document.body.dataset.opening];
const list = document.getElementById("list");
const shown = await Promise.all(opening.variations.map(load));
opening.variations.forEach((v, i) => list.appendChild(item(v, shown[i])));
for (let i = 0; i < PLACEHOLDERS; i++) list.appendChild(item(null, shown[0]));
