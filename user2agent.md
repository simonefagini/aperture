# user2agent — Task memo for aperture

**Repo:** github.com/simonefagini/aperture
**Effort:** high. Work slowly and thoroughly. Check every file and every line, and verify your changes before committing. Don't guess: when something is unclear, report it instead of changing it.

---

## Tasks

### 2. New feature: footnote boards (`@note`)

**Goal:** a link inside a comment that opens a board in the same window used by `[%open]`, without adding a node to the tree. It's for side ideas, traps or "what if" positions that would clutter the tree as `~` boards.

**Syntax**

Inline, inside any `{comment}`: a Markdown-style link whose target starts with `#`:
```
1. d4 d5 2. Bf4 c5 {Black often goes for **…Qb6** next, see [the b2 trick](#qb6).}
```

Definition, on its own line anywhere in the file (convention: at the bottom of the file):
```
@note qb6 1. d4 d5 2. Bf4 c5 3. c3 Nc6 4. e3 Qb6 {Black hits **b2**. [%cal Rb6b2]}
@note qb6b @fen r3kb1r/pp2pppp/1qn2n2/3p1b2/2pP1B2/2P1PN2/PPQ2PPP/RN2KB1R {Same idea from a FEN.}
```
- `@note <id>`, then the position written **exactly like a normal line**: full moves from the start, or `@fen` plus optional moves, then an optional `{comment}` with the usual marks (`[%cal]`, `[%csl]`, bold, `<br>`, links).
- `id`: lowercase letters, digits and `-`, unique within the file.

**Behaviour**
- `@note` lines are **not** part of the tree: no node, no branch, no side board, skipped by the arrow keys, and not shown on the variations list or the preview.
- In the comment, `[text](#id)` renders as a link styled differently from web links (e.g. dotted underline or a small ⤢). Clicking it opens the **same window as `[%open]`**: a large board with its last move highlighted, its marks visible, and its comment underneath. It closes the same way (click outside, ×, Esc).
- It must work in normal comments, side-board (`~` / `~~`) comments, and `[%open]` windows. Opening a note from an open window replaces the window's content; going back is not needed.
- Board orientation follows the file's `@side` directive.
- Normal web links `[text](https://…)` must keep working unchanged.

**Errors (never break the page)**
- `[text](#id)` with an unknown id: render the text as plain text and log a console warning naming the file and id.
- An `@note` that no comment refers to: console warning only.
- Duplicate id, or illegal moves in a note: console warning; skip that note.

**Also update**
- `lines/legend.md`: a new section (next to `[%open]`) explaining the syntax, with the example above.
- `sublime/Aperture.sublime-syntax`: highlight `@note`, the id, and `(#id)` links.
- Don't add notes to the existing data files. Test with a temporary file or a local copy, and don't commit it.

**Verify before committing**
- Every existing page renders exactly as before (same boards, no console errors).
- On a test file: a note opens, shows the right position, marks and orientation (`@side black` included), and closes. An unknown id shows plain text plus a warning.
- Check on a desktop width and a phone width.

**Commit:** `Add @note footnote boards`

**When done:** report back (see below), then continue with task 3, which uses this feature.

---

### 3. First note: the ...Qb6 trick in `lines/london/c5.txt`

**Only after task 2 works.** If task 2 isn't finished, skip this task and report why.

**a) Replace this line** (match by its move string `~~ 1. d4 d5 2. Bf4 c5 3. c3 Nc6 4. e3 Qb6`):

```
~~ 1. d4 d5 2. Bf4 c5 3. c3 Nc6 4. e3 Qb6 {After **3.c3 Nc6 4.e3 Qb6** (or **3.e3** and **4.c3**), White can be in some trouble: the **b2** pawn is under pressure.<br>**3.Nc3**, on the other hand, is good for White, as it discourages [**…Qb6**](#qb6). [%cal Rb6b2, Yd1b3, Yc5c4]}
```

The move string and the `[%cal]` block stay exactly as they are; only the comment text changes. If bold inside the link text (`[**…Qb6**](#qb6)`) doesn't render cleanly, support it in task 2 rather than changing the text. If that really isn't possible, use `[…Qb6](#qb6)` and report it.

**b) Add this note** at the bottom of the file, after the last line, with a blank line before it:

```
@note qb6 1. d4 d5 2. Bf4! c5 3. Nc3 Qb6 {Black's queen can't really take **b2**: **Nxd5** hits the queen and threatens **Nc7+**, forking king and rook. [%cal Gc3d5L, Rb6b2, Gd5c7L]}
```

Check that the moves are legal and that the arrows sit on the right squares (the board is shown from White's side, `@side white`). Don't change the `!` on `Bf4`; it's intentional.

**Verify:** the c5 page shows the link in that side board's comment, clicking it opens the note board after **3...Qb6** with its three arrows and comment, and the rest of the page is unchanged.

**Commit:** `c5: add ...Qb6 note`

**When done:** remove tasks 2 and 3, and put back the line "_None open. Add new tasks here; the agent removes each one once it is done._" if no tasks are left. Report how it's implemented, plus a screenshot of an open note.
