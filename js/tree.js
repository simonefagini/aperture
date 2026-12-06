import { parse, board, showError } from "./board.js?v=65";
import { chessComUrl } from "./chesscom.js?v=1";

// last move with its number, e.g. "2.Bf4" or "1...d5"
function label(moves, glyph = "") {
  const ply = moves.length;
  if (!ply) return "";   // a position given as a FEN has no last move
  return `${Math.ceil(ply / 2)}${ply % 2 ? "." : "..."}${moves[ply - 1]}${glyph === "$7" ? "□" : glyph}`;
}

// a figure: a board with its move caption
function makeFigure(node, flipped) {
  const fig = document.createElement("figure");
  if (node.empty) fig.className = "empty";   // the "@empty" board: faded, nothing to click
  fig.appendChild(board(node, flipped));
  fig.addEventListener("click", e => {      // cmd/ctrl-click: open this line (or an @fen position) on the chess.com analysis board
    if (e.metaKey || e.ctrlKey) window.open(chessComUrl(node, flipped), "_blank", "noopener");
  });
  const cap = document.createElement("figcaption");
  cap.textContent = label(node.moves, node.glyph);
  fig.appendChild(cap);
  return fig;
}

// "@gap": boards are left out between a board and its parent. The board gets a little more room above it, and a chain of
// four grey dots runs from behind the parent's move (its caption, on a plate of the page colour) to behind the top edge
// of this board, as if the line went on underneath. The dots are not a board: no marks, no click, no key stop.
// They depend on where both boards land, so they are drawn after the layout (and again whenever it changes).
function drawChains(tree) {
  tree.querySelectorAll(".gapchain").forEach(e => e.remove());
  for (const child of tree.querySelectorAll(".main.gapped")) {
    const parentMain = child.parentElement.parentElement.parentElement.querySelector(":scope > .main");   // .main < .block < .kids < .block
    const parentFig = parentMain.querySelector(":scope > figure");
    const cap = parentFig.querySelector(":scope > figcaption").getBoundingClientRect();
    const below = child.querySelector(":scope > figure > svg").getBoundingClientRect();
    const origin = parentMain.getBoundingClientRect();
    // straight down over this board: from the height of the parent's move (behind it, when the board is under its
    // parent; beside it, when the board is one of several replies) to behind the top edge of this board
    const x = below.left + below.width / 2, y1 = cap.top + cap.height / 2, y2 = below.top;
    const chain = document.createElement("div");
    chain.className = "gapchain";
    chain.setAttribute("aria-hidden", "true");
    for (let i = 0; i <= 3; i++) {
      const dot = chain.appendChild(document.createElement("span"));
      dot.style.left = `${x - origin.left}px`;
      dot.style.top = `${y1 + (y2 - y1) * i / 3 - origin.top}px`;
    }
    parentFig.classList.add("gap-parent");   // its caption gets the plate the first dot hides behind
    parentMain.prepend(chain);                // first in the board above: both boards and the move are drawn over it
  }
}

// A line marked [%open] has no comment text in the tree: next to its caption there is a little button, and a click opens
// the board with its comment larger, in a window (click outside it, the cross or Esc to close). A side board ("~") marked
// [%open] is drawn tiny, beside the board it hangs on, with its caption and the button next to it.
function expandButton(node, flipped) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "expand";
  b.setAttribute("aria-label", "open larger");
  b.title = "open larger";
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>';
  b.addEventListener("click", e => { e.stopPropagation(); openLarger(node, flipped); });
  return b;
}

// The window shows one board: a note opened from inside it replaces its content (there is no going back)
function openLarger(node, flipped) {
  const open = document.querySelector("dialog.larger[open] > div");
  if (open) { open.replaceChildren(...largerContent(node, flipped)); open.parentElement.scrollTop = 0; return; }
  const dlg = document.createElement("dialog");
  dlg.className = "larger";
  const box = document.createElement("div");
  box.append(...largerContent(node, flipped));
  const close = document.createElement("button");
  close.type = "button";
  close.className = "expand close";
  close.setAttribute("aria-label", "close");
  close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  close.addEventListener("click", () => dlg.close());
  dlg.append(close, box);
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });   // a click on the backdrop
  dlg.addEventListener("close", () => dlg.remove());
  document.body.appendChild(dlg);
  dlg.showModal();
}

function largerContent(node, flipped) {
  const fig = makeFigure(node, flipped);
  return node.comment ? [fig, note(node.comment, "below")] : [fig];
}

// the footnote boards of the file ("@note"), for the [text](#id) links in the comments
let NOTES = new Map(), FLIPPED = false;

function note(text, side) {
  const p = document.createElement("p");
  p.className = `note ${side}`;
  // tiny markdown, built with DOM nodes (never innerHTML): **bold**, *italic*, [text](url), [text](#note), <br>
  const add = (parent, str) => {
    for (const m of str.matchAll(/(<br\s*\/?>)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|\*(.+?)\*|([^*<\[]+|[*<\[])/gi)) {
      const [whole, br, label, url, bold, ital, plain] = m;
      if (br) parent.appendChild(document.createElement("br"));
      else if (label !== undefined && url.startsWith("#")) {   // [text](#id): opens the note "id" in the window
        const target = NOTES.get(url.slice(1));
        if (!target) { add(parent, label); continue; }        // unknown id (warned about by the parser): plain text
        const a = parent.appendChild(document.createElement("a"));
        a.className = "notelink";
        a.href = url;
        a.title = "open the board";
        a.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); openLarger(target, FLIPPED); });
        add(a, label);
      }
      else if (label !== undefined) {
        const external = /^https?:\/\//i.test(url);
        if (!external && /^[a-z][a-z0-9+.-]*:/i.test(url)) { parent.appendChild(document.createTextNode(whole)); continue; }   // javascript: and friends stay text
        const a = parent.appendChild(document.createElement("a"));
        a.href = url;
        if (external) { a.target = "_blank"; a.rel = "noopener"; }   // other pages of this site open in the same tab
        add(a, label);
      }
      else if (bold !== undefined) add(parent.appendChild(document.createElement("strong")), bold);
      else if (ital !== undefined) add(parent.appendChild(document.createElement("em")), ital);
      else parent.appendChild(document.createTextNode(plain));
    }
  };
  add(p, text);
  return p;
}

// a block is a board with its replies in a row below it; side says where its comment goes.
// Alternative lines ("~") sit in a column of smaller boards to the left of the board ("~~" or "~r": to the right).
function block(node, side, flipped, branching) {
  const div = document.createElement("div");
  div.className = branching ? "block branching" : "block";
  const main = document.createElement("div");
  main.className = "main";
  const bare = "bare" in document.body.dataset;
  if (node.gap && !bare) main.classList.add("gapped");   // "@gap": more room above, and the chain of dots (drawChains)
  const fig = makeFigure(node, flipped);
  if (node.gap && bare) {   // the bare tree: no dots, but two cards peeking out from under the board, as if more boards lay behind it
    fig.classList.add("stacked");
    for (let i = 0; i < 2; i++) fig.prepend(Object.assign(document.createElement("div"), { className: "card" }));
  }
  if (node.comment && !node.open) fig.appendChild(note(node.comment, side));
  if (node.comment && node.open) fig.querySelector("figcaption").appendChild(expandButton(node, flipped));   // [%open]: the comment opens in a window
  main.appendChild(fig);
  for (const where of ["left", "right"]) {
    const list = node.asides.filter(a => a.side === where);
    if (!list.length) continue;
    const col = document.createElement("div");
    col.className = `asides ${where}`;
    for (const a of list) {
      const f = makeFigure(a, flipped);
      f.classList.add("aside");
      if (a.comment && a.open) {                                // [%open]: a tiny board with the button, no comment text
        f.classList.add("tiny");
        f.querySelector("figcaption").appendChild(expandButton(a, flipped));
        f.querySelector("svg").addEventListener("click", () => openLarger(a, flipped));   // the board itself opens it too
      } else if (a.comment) f.appendChild(note(a.comment, "below"));   // under its own board
      col.appendChild(f);
    }
    main.appendChild(col);
  }
  div.appendChild(main);
  if (node.children.length) div.appendChild(row(node.children, flipped, side));
  return div;
}

function row(nodes, flipped, parentSide) {
  const div = document.createElement("div");
  div.className = "kids";
  nodes.forEach((n, i) => {
    const several = nodes.length > 1;   // first of several: comment on the left, last: on the right
    const side = !several ? (parentSide === "left" ? "left" : "right") :   // a lone reply stays on the side of the branch it is in
       i === 0 ? "left" : i === nodes.length - 1 ? "right" : "below";
    div.appendChild(block(n, side, flipped, several));
  });
  return div;
}

// A board sits centred over its whole subtree, but when the tree splits the replies can differ a lot in width (one a
// single board, the other a long branch), so the parent ends up off-centre between them. Put each board over the
// middle of its first and last reply (over its only reply, if it has one). Deepest blocks first, so a reply is already
// in place when its parent is measured.
function alignParents(tree) {
  const mains = [...tree.querySelectorAll(".block > .main")];
  mains.forEach(m => m.style.transform = "");
  const mid = r => r.left + r.width / 2;
  const k = tree.firstElementChild ? tree.firstElementChild.getBoundingClientRect().width / tree.firstElementChild.offsetWidth || 1 : 1;   // a zoomed tree: the transform is in its own pixels
  for (const main of mains.reverse()) {
    const kids = main.parentElement.querySelector(":scope > .kids");
    if (!kids || !kids.children.length) continue;
    const first = kids.firstElementChild.querySelector(":scope > .main").getBoundingClientRect();
    const last = kids.lastElementChild.querySelector(":scope > .main").getBoundingClientRect();
    const dx = (mid(first) + mid(last)) / 2 - mid(main.getBoundingClientRect());
    if (Math.abs(dx) > .5) main.style.transform = `translateX(${dx / k}px)`;
  }
}

// "data-lines": a grey line follows the branches. From a board it goes down to the middle of the gap, runs sideways over
// its replies and drops to each of them. Drawn in an svg inside the (possibly zoomed) tree, in that tree's own pixels.
function drawLines(tree) {
  const kids = tree.querySelector(":scope > .kids");
  if (!kids) return;
  kids.querySelector(":scope > svg.lines")?.remove();
  const o = kids.getBoundingClientRect(), k = (o.width / kids.offsetWidth) || 1;   // 1 unless the tree is zoomed
  const at = r => ({ l: (r.left - o.left) / k, r: (r.right - o.left) / k, t: (r.top - o.top) / k, b: (r.bottom - o.top) / k });
  let d = "";
  for (const block of kids.querySelectorAll(".block")) {
    const sub = block.querySelector(":scope > .kids");
    if (!sub) continue;
    const from = block.querySelector(":scope > .main > figure:not(.aside)");
    const p = at(from.getBoundingClientRect()), px = (p.l + p.r) / 2;
    const ends = [...sub.children].map(c => at(c.querySelector(":scope > .main > figure:not(.aside)").getBoundingClientRect()));
    const xs = ends.map(e => (e.l + e.r) / 2), top = Math.min(...ends.map(e => e.t));
    const y = (p.b + top) / 2;
    d += `M${px} ${p.b}V${y}`;
    if (Math.min(...xs) < px - .5 || Math.max(...xs) > px + .5) d += `M${Math.min(px, ...xs)} ${y}H${Math.max(px, ...xs)}`;
    ends.forEach((e, i) => d += `M${xs[i]} ${y}V${e.t}`);
  }
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "lines");
  svg.setAttribute("width", kids.offsetWidth); svg.setAttribute("height", kids.offsetHeight);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  svg.appendChild(path);
  kids.prepend(svg);
}

// Comments stand beside their board; where a branch puts that near the edge of the screen they would be clipped, or
// push the first board off the middle. Measure them and make just those paragraphs narrower (never below ~7rem).
function fitNotes() {
  const tree = document.getElementById("tree");
  alignParents(tree);
  // The first board should sit in the middle of the page. Measure how far the tree reaches on each side of it, side
  // boards and comments that stick out included (they would be cut off, or can't be scrolled to on the left), and pad
  // the tree to that: as far on both sides when that fits on the screen, or when nothing fits anyway (it is then
  // scrolled to the first board). When the tree fits but not centred, it takes exactly the screen's width with the first
  // board as near the middle as it can be, so the page never pans for nothing.
  const kids = tree.firstElementChild;
  kids.style.paddingLeft = kids.style.paddingRight = "";
  const trunk = tree.querySelector(".block > .main");
  const centre = trunk.getBoundingClientRect().left + trunk.getBoundingClientRect().width / 2;
  // comments that would stick out of the screen around the first board get narrower (never below ~7rem): they wrap
  // onto more lines, and the first board can stay in the middle
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const screenLeft = centre - (tree.clientWidth - 1) / 2 + 8, screenRight = centre + (tree.clientWidth - 1) / 2 - 8;
  for (const n of tree.querySelectorAll(".note")) {
    n.style.width = "";
    if (getComputedStyle(n).position !== "absolute") continue;   // under its board: nothing sticks out
    const r = n.getBoundingClientRect();
    const over = Math.max(screenLeft - r.left, r.right - screenRight, 0);
    if (over) n.style.width = `${Math.max(7 * rem, r.width - over)}px`;
  }
  const box = kids.getBoundingClientRect();
  let left = box.left, right = box.right;
  for (const e of tree.querySelectorAll(".asides, .note")) {
    const r = e.getBoundingClientRect();
    if (r.width) { left = Math.min(left, r.left); right = Math.max(right, r.right); }
  }
  const room = tree.clientWidth - 1;                                    // 1px: no scrolling for a rounding
  const margin = Math.max(0, Math.min(8, (room - (right - left)) / 2)); // a little air at the ends, when there is room for it
  const toLeft = centre - left + margin, toRight = right - centre + margin;
  let wantLeft = Math.max(toLeft, toRight), wantRight = wantLeft;
  if (2 * wantLeft > room && toLeft + toRight <= room) {
    wantLeft = Math.min(Math.max(room / 2, toLeft), room - toRight);
    wantRight = room - wantLeft;
  }
  kids.style.paddingLeft = `${wantLeft - (centre - box.left)}px`;
  kids.style.paddingRight = `${wantRight - (box.right - centre)}px`;
  drawChains(tree);
}

// Keys on the opening page: Down / Right go to the next board, Up / Left to the previous one, in the
// order of the tree (a board, then its first branch all the way down, then the next branch, ...).
// The board you move to lands exactly where the current one sits: the first board's place on screen.
function enableKeys() {
  const figs = [...document.querySelectorAll("#tree figure:not(.aside):not(.tiny):not(.empty)")];   // document order is that tree order
  if (!figs.length) return;
  const treeEl = document.getElementById("tree");
  const top = f => f.getBoundingClientRect().top + scrollY;
  const anchor = top(figs[0]);              // where the first board sits when the page is at the top
  let sel = null;

  function current() {                      // the board at that place (several: the one nearest the middle)
    const line = scrollY + anchor, dist = f => Math.abs(top(f) - line);
    const best = Math.min(...figs.map(dist));
    if (sel && dist(sel) <= best + 1) return sel;               // still where we left it
    const x = f => { const r = f.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2); };
    return sel = figs.filter(f => dist(f) <= best + 1).sort((a, b) => x(a) - x(b))[0];
  }

  function go(target) {
    sel = target;
    scrollTo({ top: top(target) - anchor, behavior: "instant" });   // a hard jump
    const r = target.getBoundingClientRect(), t = treeEl.getBoundingClientRect();
    treeEl.scrollLeft += r.left + r.width / 2 - (t.left + t.width / 2);   // centre it when the tree is wider than the screen
  }

  function move(step) {
    const target = figs[figs.indexOf(current()) + step];
    if (!target) return false;              // first or last board
    go(target);
    return true;
  }

  addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]")) return;   // the larger board is open: the keys are not for the tree
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const target = figs[figs.indexOf(current()) + step];
    if (!target) return;                    // first or last board: normal browser behaviour
    e.preventDefault();
    go(target);
  });

  // subtle buttons, bottom right: the arrow keys (for touch screens, and a hint that the keys work),
  // and above them a jump to the other end of the sequence
  const nav = document.createElement("div");
  nav.id = "stepper";
  const button = (label, inner, onclick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
    b.addEventListener("click", onclick);
    nav.appendChild(b);
    return b;
  };
  // a green circle: the annotations, comments and side boards are shown. Click for study mode (grey circle): only the
  // main line of boards, to analyse the positions yourself
  const study = button("study mode", `<circle cx="12" cy="12" r="8"/>`, () => setStudy(!document.body.classList.contains("study")));
  study.id = "study-toggle";
  function setStudy(on) {
    document.body.classList.toggle("study", on);
    document.body.classList.toggle("marks", !on);   // marks: the hover layers always on
    drawChains(document.getElementById("tree"));    // comments come and go under the boards on phones: the "@gap" chains move
    study.setAttribute("aria-pressed", on);
    study.setAttribute("aria-label", on ? "leave study mode" : "study mode");
    try { localStorage.setItem("aperture-study", on ? "1" : "0"); } catch (e) {}
  }
  let saved = false;
  try { saved = localStorage.getItem("aperture-study") === "1"; } catch (e) {}
  setStudy(saved);

  const TO_START = `<path d="M6 5h12M6 16l6-6 6 6"/>`, TO_END = `<path d="M6 19h12M6 8l6 6 6-6"/>`;
  let toEnd = true;
  const jump = button("go to the end", TO_END, () => { go(toEnd ? figs[figs.length - 1] : figs[0]); refresh(); });
  button("previous board", `<path d="M6 15l6-6 6 6"/>`, () => { move(-1); refresh(); });
  button("next board", `<path d="M6 9l6 6 6-6"/>`, () => { move(1); refresh(); });
  function refresh() {   // in the first half of the sequence the jump goes to the end, in the second half back to the start
    toEnd = figs.indexOf(current()) < figs.length / 2;
    jump.setAttribute("aria-label", toEnd ? "go to the end" : "go to the start");
    jump.firstChild.innerHTML = toEnd ? TO_END : TO_START;
  }
  let pending = false;
  addEventListener("scroll", () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; refresh(); }); } }, { passive: true });
  addEventListener("keydown", () => requestAnimationFrame(refresh));
  refresh();
  document.body.appendChild(nav);
}

async function main() {
  // "data-files" (several files, space separated) merges them in one tree; "data-bare" leaves out comments and side boards, and shows a "@gap" as a small deck of cards under the board
  const files = (document.body.dataset.files || document.body.dataset.file).split(/\s+/);
  const text = (await Promise.all(files.map(async f => (await fetch(f)).text()))).join("\n");
  const root = parse(text, files[0].replace(/^(\.\.\/)+/, ""));
  if ("bare" in document.body.dataset) (function strip(n) { n.comment = ""; n.asides = []; n.children.forEach(strip); })(root);
  NOTES = root.notes; FLIPPED = root.side === "black";
  document.getElementById("tree").appendChild(row(root.children, root.side === "black"));   // "@side black" draws every board from Black's side
  const zoom = parseFloat(document.body.dataset.zoom);   // "data-zoom": the tree starts smaller, to see its shape
  if (zoom) document.querySelector("#tree > .kids").style.zoom = zoom;
  const lines = "lines" in document.body.dataset;
  const relayout = () => { fitNotes(); if (lines) drawLines(document.getElementById("tree")); };
  relayout();
  const centreFirst = () => {   // start with the first board in the middle of the screen
    const first = document.querySelector("#tree figure"), t = document.getElementById("tree");
    if (first && t.scrollWidth > t.clientWidth) { const r = first.getBoundingClientRect(), b = t.getBoundingClientRect(); t.scrollLeft += r.left + r.width / 2 - (b.left + b.width / 2); }
  };
  centreFirst();
  addEventListener("resize", relayout);
  document.fonts?.ready.then(() => { relayout(); centreFirst(); });   // the font changes the comments' size, so measure again
  enableKeys();
}

main().catch(e => showError(document.getElementById("tree"), e));
