import { parse, board } from "./board.js?v=61";

// the variations of each opening: a name, the moves that define it (shown as SAN and as the little board),
// and the page with its tree. A "{[%cal ...]}" after the moves adds marks to the board.
const OPENINGS = {
  london: {
    variations: [
      { name: "Main line (Accelerated London)", moves: "d4 d5 Bf4 {[%cal Gc1f4]}", page: "london-main.html", file: "../lines/london/main.txt" },
      { name: "2...c5 (Steinitz Countergambit)", moves: "d4 d5 Bf4 c5 {[%cal Gc5d4]}", page: "london-c5.html", file: "../lines/london/c5.txt" },
    ],
  },
  traps: {
    variations: [
      { name: "Defence against the Scholar's Mate", moves: "e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 {[%cal Rf3f7]}", page: "traps-scholar.html", file: "../lines/traps/scholar.txt" },
      { name: "Defence against the Fried Liver", moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nd4 {[%cal Rg5f7L]}", page: "traps-fried-liver.html", file: "../lines/traps/fried-liver.txt" },
    ],
  },
};

// "d4 d5 Bf4" -> "1. d4 d5 2. Bf4"
function numbered(moves) {
  return moves.map((m, i) => (i % 2 ? "" : `${i / 2 + 1}. `) + m).join(" ");
}

const PLACEHOLDERS = 3;
const EMPTY = { fen: "8/8/8/8/8/8/8/8 w - - 0 1" };

function item(v, flipped) {
  const empty = !v;   // a placeholder: an empty board and no text
  const preview = empty ? { ...EMPTY, moves: [] } : parse(`@preview ${v.moves}`).preview;
  const a = document.createElement(empty ? "div" : "a");
  a.className = empty ? "variation empty" : "variation";
  if (!empty) a.href = v.page;
  const fig = document.createElement("figure");
  fig.appendChild(board(preview, flipped, false));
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

// every board is drawn from the "@side" of the variation's own line file
const side = async v => v && parse(await (await fetch(v.file)).text()).side === "black";
const opening = OPENINGS[document.body.dataset.opening];
const list = document.getElementById("list");
const flipped = await Promise.all(opening.variations.map(side));
opening.variations.forEach((v, i) => list.appendChild(item(v, flipped[i])));
for (let i = 0; i < PLACEHOLDERS; i++) list.appendChild(item(null, flipped[0]));
