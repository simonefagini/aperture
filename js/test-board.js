import { parse, board, showError } from "./board.js?v=64";
import { saveCard } from "./export.js?v=4";
import { chessComUrl } from "./chesscom.js?v=1";

// a board that follows what you type: SAN, move numbers, ! ? $7, and the { [%cal ...] [%csl ...] [%sqr ...] } marks;
// "@fen <fen> [moves]" starts from any position (paste a whole FEN)
const stage = document.getElementById("stage"), input = document.getElementById("san");
const debug = document.getElementById("debug");
let flipped = false, node = null, debugging = false, problem = null;   // ctrl/cmd-Enter shows what is wrong with the line

// the board at the end of the typed line (an empty input is the starting position)
function positionOf(text) {
  if (text.trim().startsWith("@fen")) return parse(`d4\n~ ${text.trim()}`).children[0].asides[0];   // the parser only takes @fen on a side board
  let n = parse(text);
  while (n.children.length && !n.children[0].empty) n = n.children[0];
  return n;
}

// last move with its number, e.g. "2.Bf4!" or "1...d5"
function label(n, fromFen) {
  const ply = n.moves.length;
  if (!ply) return "";
  if (fromFen) return `${n.moves[ply - 1]}${n.glyph === "$7" ? "□" : n.glyph ?? ""}`;   // no move numbers after a FEN
  return `${Math.ceil(ply / 2)}${ply % 2 ? "." : "..."}${n.moves[ply - 1]}${n.glyph === "$7" ? "□" : n.glyph ?? ""}`;
}

function draw() {
  const fig = document.createElement("figure");
  fig.appendChild(board(node, flipped));
  const cap = document.createElement("figcaption");
  cap.textContent = label(node, input.value.trim().startsWith("@fen")) || " ";
  fig.appendChild(cap);
  stage.replaceChildren(fig);
}

function update() {
  try {
    node = positionOf(input.value);
    problem = null;
  } catch (e) {   // half-typed: keep the last good board
    problem = e;
    showProblem();
    if (node) return;
    node = positionOf("");
  }
  showProblem();
  draw();
}

// the debugger panel: hidden until asked for; then the message and the line with the culprit marked
function showProblem() {
  debug.hidden = !debugging;
  if (!debugging) return;
  if (!problem) { debug.textContent = "no errors"; return; }
  const e = Object.assign(new Error(problem.message.replace(/^line \d+: /, "")), { token: problem.token, occurrence: problem.occurrence, source: input.value, lineNo: 1 });
  showError(debug, e);
}

input.addEventListener("input", update);
document.getElementById("save").addEventListener("click", e => saveCard(node, flipped, label(node, input.value.trim().startsWith("@fen")).trim(), e));
document.getElementById("open").addEventListener("click", () =>   // the same as cmd-click on the tree page: this line (or an @fen position) on the chess.com analysis board
  window.open(chessComUrl(node, flipped), "_blank", "noopener"));
input.addEventListener("keydown", e => {
  if (e.key === "Escape" && debugging) debugging = false;                          // Esc closes the panel
  else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) debugging = !debugging;  // ctrl/cmd-Enter toggles it
  else return;
  e.preventDefault();
  showProblem();
});
// the green circle: annotations on; grey: study mode (no marks, badges or coordinates), as on the tree pages
const studyButton = document.getElementById("study-toggle");
function setStudy(on) {
  document.body.classList.toggle("study", on);
  studyButton.setAttribute("aria-pressed", on);
  studyButton.setAttribute("aria-label", on ? "leave study mode" : "study mode");
}
studyButton.addEventListener("click", () => setStudy(!document.body.classList.contains("study")));
document.getElementById("flip").addEventListener("click", () => { flipped = !flipped; draw(); });
input.value = "1. d4 d5 2. Bf4! c5 {[%cal Rc5d4,Gf4c7]}";
update();
input.focus();
document.addEventListener("keydown", e => {   // typing anywhere starts typing in the input
  if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey && document.activeElement !== input) input.focus();
});
