import { parse, board, showError } from "./board.js?v=65";

// the cards on the home page are listed in lines/home.txt: name | page | side | preview, one per line
const HOME = "lines/home.txt";
const PLACEHOLDERS = 4;   // every other cell is an empty placeholder
const EMPTY = { fen: "8/8/8/8/8/8/8/8 w - - 0 1" };

function readHome(text) {
  return text.split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#")).map(l => {
    const [name, page, side, ...moves] = l.split("|").map(x => x.trim());
    if (!name || !page || !["white", "black"].includes(side) || !moves.length)
      throw new Error(`${HOME}: "${l.slice(0, 50)}": expected  name | page | white or black | preview`);
    return { name, page, flipped: side === "black", preview: parse(`@preview ${moves.join("|")}`).preview };
  });
}

function card(tag, node, name, flipped, href) {
  const el = document.createElement(tag);
  el.className = "card";
  if (href) el.href = href;
  const fig = document.createElement("figure");
  fig.appendChild(board(node, flipped, false));
  const cap = document.createElement("figcaption");
  cap.textContent = name;
  fig.appendChild(cap);
  el.appendChild(fig);
  return el;
}

async function main() {
  const grid = document.getElementById("grid");
  for (const o of readHome(await (await fetch(HOME)).text())) grid.appendChild(card("a", o.preview, o.name, o.flipped, o.page));
  for (let i = 0; i < PLACEHOLDERS; i++) {
    const empty = card("div", EMPTY, " ", false);
    empty.classList.add("empty");
    grid.appendChild(empty);
  }
}

main().catch(e => showError(document.getElementById("grid"), e));
