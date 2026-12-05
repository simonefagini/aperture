# user2agent — Task memo for aperture

**Repo:** github.com/simonefagini/aperture
**Effort:** high. Work slowly and thoroughly. Check every file and every line, and verify your changes before committing. Don't guess: when something is unclear, report it instead of changing it.

---

## Tasks

### 1. London comments: bold squares and moves, and merge the 2.Bf4 comment

**Files:** `lines/london/main.txt`, `lines/london/c5.txt`

**What to do:** replace each line below, matched by its move string (the part before `{`), with the new version given here. Change nothing else in the files.

Rules:
- Only the comment text inside `{ }` changes. The move strings, annotations (`?`, `!`, `?!`…), `~` / `~~` prefixes, `@` directives, `[%cal]` / `[%csl]` / `[%sqr]` blocks and line order all stay exactly as they are.
- Most changes only add `**…**` around squares and moves that weren't bold. The only change to the wording is in the `2. Bf4` comment of `main.txt`, which is rewritten (merged, so it no longer mentions **Nc3** twice).
- If a line in the file doesn't match its move string here, or its comment already differs from what you expect, don't edit it; report it.

**`lines/london/main.txt`**

```
~ @fen 8/8/8/8/3P1B2/2P1P3/PP3PPP/8 {The London is a system: White builds the same **c3–d4–e3 triangle** against almost any defense, getting the bishop to **f4** before **e3** locks it in.}
~ 1. d4 Nf6 {The other main reply for Black, leading to Indian setups: King's Indian or Grünfeld (**…g6**), Queen's Indian (**…b6**), etc.}
1. d4 d5 2. Bf4 {**Bf4 before e3.**<br>Often called the *Accelerated London*; the main London move order since the 2010s.<br>The bishop comes out first and the g1 knight stays flexible: **Nd2**, **Nf3**, or **Nc3** for the Jobava London, depending on Black's setup. There's also no knight on **f3** for **…Bg4** to pin.}
~ 1. d4 d5 2. Nf3 {**Nf3** keeps the dark-squared bishop uncommitted, so White can still choose **c4**, **e3**, **Bg5** or **Bf4** depending on Black's setup. It was the original setup of the London System, named after London 1922.}
1. d4 d5 2. Bf4 Nf6 3. e3 e6 4. c3 c5 5. Nd2 {With the bishop gone from **c1**, the **b2 pawn** is undefended: Black's typical idea after **…c5** is **…Qb6**. **Nd2** becomes especially important to allow **Rb1** and defend **b2**.[%cal Yd8b6,Ga1b1][%csl Rb2]}
~ @fen r3kb1r/pp2pppp/1qn2n2/3p1b2/2pP1B2/2P1PN2/PPQ2PPP/RN2KB1R {In some cases, where the pawn is still on **e7**, **Qxf5** loses to **…Qxb2**, and **…Qxa1** follows. <br> White must keep **b2** defended, usually with the **passive Qc1**. [%csl Ye7][%cal Gc2c1, Rb6b2][%sqr Sc8,Ef5]}
```

**`lines/london/c5.txt`**

```
~ 1. d4 d5 2. Bf4 c5 3. e3 cxd4 4. exd4 {After **e3** and the exchange on **d4**, White leaves the typical London structure.<br>It's a *reversed Carlsbad*, the same pawn structure as the **Exchange Caro-Kann**, with the bishop already on **f4**.}
1. d4 d5 2. Bf4 c5 3. Nc3 cxd4 4. Qxd4 e6 5. Bxb8 {On a normal development move such as **…e6** or **…Nf6**, White takes the knight on **b8**, giving up the bishop but avoiding an attack on the queen with **…Nc6**.}
```

**Also check:** the last line of `lines/london/main.txt` was a stray `1.d4` (no space, no comment). If it's still there, report it and ask before deleting it, since it may be intentional.

**Verify before committing:**
- `git diff --word-diff`: the only changes are inside the comments of the 8 lines above
- every line in both files still parses, and the page renders with the same number of boards as before
- the bold renders correctly on the site (no stray `**` showing)

**Commit:** `London: bold squares/moves in comments; merge 2.Bf4 comment`

**When done:** remove this task from the memo and report what you changed and anything you skipped.

---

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
