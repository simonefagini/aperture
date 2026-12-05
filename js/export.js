import { board } from "./board.js?v=63";

// A shareable card: the board (arrows and marks included), its move on top, the FEN's piece placement at the bottom,
// saved as a PNG. The board is drawn from the same SVG as on the pages; the pieces are inlined, since an SVG that is
// drawn as an image cannot load files.
const PAPER = "#f0eadc", INK = "#1a1a1a", MUTED = "#7d7566";
const W = 1100, PAD = 110, S = W - 2 * PAD;   // card width, side margin, board size (px)

async function dataUrl(href) {
  const text = await (await fetch(href)).text();
  return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(text)));
}

export async function cardBlob(node, flipped, title = "") {
  await document.fonts?.load("600 56px Onest").catch(() => {});
  const svg = board(node, flipped, false);   // the 8 x 8 board without coordinates: they are drawn below, in the page's font
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("width", S); svg.setAttribute("height", S);
  const cache = {};
  for (const img of svg.querySelectorAll("image")) {
    const href = img.getAttribute("href");
    cache[href] ??= await dataUrl(href);
    img.setAttribute("href", cache[href]);
  }
  const pic = new Image();
  pic.src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }));
  await pic.decode();

  const top = title ? 175 : 95;
  const H = top + S + 215;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.textAlign = "center";
  if (title) { g.fillStyle = INK; g.font = "600 60px Onest, system-ui, sans-serif"; g.fillText(title, W / 2, 110); }
  g.drawImage(pic, PAD, top, S, S);
  URL.revokeObjectURL(pic.src);
  const cell = S / 8;
  g.fillStyle = MUTED; g.font = "450 34px Onest, system-ui, sans-serif";
  for (let i = 0; i < 8; i++) {
    g.fillText("abcdefgh"[flipped ? 7 - i : i], PAD + (i + .5) * cell, top + S + 50);
    g.fillText(flipped ? i + 1 : 8 - i, PAD - 38, top + (i + .5) * cell + 12);
  }
  // the FEN up to the first space, as small as it must be to fit the width
  const fen = node.fen.split(" ")[0];
  let size = 34;
  g.font = `450 ${size}px ui-monospace, Menlo, Consolas, monospace`;
  while (g.measureText(fen).width > S && size > 16) g.font = `450 ${--size}px ui-monospace, Menlo, Consolas, monospace`;
  g.fillText(fen, W / 2, top + S + 150);
  return new Promise(resolve => cv.toBlob(resolve, "image/png"));
}

// Click: download the PNG. Ctrl- or cmd-click: copy it to the clipboard instead (the button flashes when it is done).
export async function saveCard(node, flipped, title = "", event = null) {
  const button = event?.currentTarget;
  if (event && (event.ctrlKey || event.metaKey) && navigator.clipboard?.write && window.ClipboardItem) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": cardBlob(node, flipped, title) })]);   // a promise: Safari wants the click to start the copy
      button?.classList.add("done");
      setTimeout(() => button?.classList.remove("done"), 1200);
      return;
    } catch { /* no permission, or no image support: download it instead */ }
  }
  const blob = await cardBlob(node, flipped, title);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `aperture-${(title || "position").replace(/[^\w.+#=-]+/g, "")}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

export const SAVE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
