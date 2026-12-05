import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

// The chess.com analysis board for a board. A board reached by moves from the start opens with the line as a PGN
// ("1. d4 d5 2. Bf4": plain SAN, no comments, marks or ! ?), standing on its last move ("move" counts plies from 0).
// A board with no moves from the start (an "@fen" side board, the starting position) opens with just its FEN.
export function chessComUrl(node, flipped) {
  if (node.moves.length && fromStart(node)) {
    const pgn = node.moves.map((m, i) => i % 2 ? m : `${i / 2 + 1}. ${m}`).join(" ");
    return `https://www.chess.com/analysis?pgn=${encodeURIComponent(pgn)}&move=${node.moves.length - 1}&flip=${flipped}`;
  }
  return `https://www.chess.com/analysis?fen=${encodeURI(node.fen)}&flip=${flipped}`;
}

// the moves, played from the starting position, reach this board (not so after an "@fen" start)
function fromStart(node) {
  const game = new Chess();
  try { node.moves.forEach(m => game.move(m)); } catch { return false; }
  return game.fen() === node.fen;
}
