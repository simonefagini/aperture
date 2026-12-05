# user2agent — Task memo for aperture

**Repo:** github.com/simonefagini/aperture
**Effort:** high. Work slowly and thoroughly. Check every file and every line, and verify your changes before committing. Don't guess: when something is unclear, report it instead of changing it.

---

## Tasks

### 1. Open boards on chess.com with the moves (PGN), not just the position (FEN)

**Now:** Cmd/Ctrl-click on a board opens `https://www.chess.com/analysis?fen=…&flip=…` (in `js/tree.js`, and the same in `js/test-board.js`). Chess.com then shows only the position, with no moves, so you can't step back through the line there.

**Wanted:** when the board comes from moves played from the start, open chess.com with the **PGN of the line** (all moves up to that board), so the analysis board shows the whole move list and lands on the last move. Fall back to the FEN when there's no full move list:
- `@fen` side boards (moves played from a FEN, not from the start)
- `ocr.html` (board recognition): it only has a FEN, so leave it as it is

**Steps**
1. Find out how chess.com's analysis page accepts a PGN in the URL (for example `https://www.chess.com/analysis?pgn=<url-encoded PGN>`), and test it for real: the moves must load, and the board must stand on the **last** move. If a different parameter or format works better, use that. If no URL form works reliably, **stop and report**; don't build a workaround.
2. Build the PGN from the node's moves (`node.moves`, or whatever the tree already stores): standard move numbers, no comments, no marks, no annotations (`?`, `!`), so chess.com doesn't choke on them. URL-encode it properly.
3. Keep `&flip=` working, so `@side black` files still open from Black's side.
4. Use the same helper for `js/tree.js` and `js/test-board.js` (one function, not two copies). Don't touch `js/ocr.js`.
5. Update `lines/legend.md` §7 ("On the page"): Cmd-click opens the line's moves on chess.com, or just the position for `@fen` boards.

**Don't change** any data file, the tree layout, or other behaviour.

**Verify**
- Cmd-click on a deep board (e.g. move 8+ in `lines/london/main.txt`): chess.com shows the full move list and stands on the last move.
- On a `@side black` file (e.g. the Scholar's traps): same, and the board is flipped.
- On a `~ @fen` side board: it opens the position via FEN, as before.
- On a board whose move has `?` or `!`: it still opens correctly.
- No console errors.

**Commit:** `Open chess.com with the line's PGN instead of the FEN`

**When done:** remove this task, put back the line "_None open. Add new tasks here; the agent removes each one once it is done._", and report: the URL format you used, and what you tested.
