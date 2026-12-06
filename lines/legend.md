# Legend: how to write a line in a line file

For example, `lines/london/main.txt`.

## 1. A line is a board

Write all the moves from the start, in SAN, separated by spaces:

```text
d4 d5 Bf4 Nf6
```

That draws the board after 2...Nf6. Its parent is the longest shorter line it
starts with ("d4 d5 Bf4"). The last move is highlighted in green when you
hover over the board, and you never have to write it down.

Move numbers are optional, and checked. "3." is for White, "3..." for Black, with
or without a space before the move:

```text
1. d4 d5 2. Bf4 Nf6        1.d4 d5 2.Bf4 Nf6
```

A wrong number is an error (expected "2." before Bf4), shown on the page with
the line and the culprit marked. After a `~ @fen` position the numbers are
not checked, as the game does not start from move 1.

Move annotations go right after a move, as in PGN: `!` (good) `?` (mistake)
`!!` (brilliant) `??` (blunder) `!?` (interesting) `?!` (dubious). The one on the last move
of a line shows in the caption of its board:

```text
1. d4 d5 2. Bf4! c5?!
```

`!`, `!!`, `?` and `??` also get a round badge on the board, in the corner of the square the move
went to. `$7` (the PGN code for a forced move) adds a grey arrow badge, and shows as
a square in the caption:

```text
1. d4 d5 2. Bf4! c5 3. e3 cxd4$7
```

## 2. Branches

Repeat the same moves and play something else:

```text
d4 d5 Bf4 Nf6
d4 d5 Bf4 c5
```

Two boards side by side, both under "d4 d5 Bf4".

## 3. Comments

Put text in `{curly braces}` AFTER THE LAST MOVE of the line:

```text
d4 d5 Bf4 Nf6 {the main line}
```

A comment anywhere else in the line is ignored.

A comment can run over several lines; it is shown beside the board as one
left-aligned block of text (line breaks are just spaces):

```text
d4 d5 Bf4 {The bishop comes out before e3.
Keep c3 for later.}
```

Inside a comment: `**bold**`, `*italic*`, `<br>` (a forced line break) and
`[a link](https://example.com)` work. A link to another page of this site
can be relative: `[Jobava](jobava.html)`.

`@empty` adds a faded, empty board below a line, to suggest that the line goes
on (only when no reply to that line is listed). Write it on its own line, under
the line it belongs to, or at the end of that line:

```text
d4 d5 Bf4 Nf6 e3
@empty

d4 d5 Bf4 Nf6 e3 @empty
```

`@gap` marks that boards are left out: a line can jump several moves ahead of
its parent board (from move 5 straight to move 8), and `@gap` puts two faint,
slightly crooked cards behind the board, like a small deck, as if more boards
lay behind it. (The merged test tree, `pages/london-all.html`, stops the branch
at a `@gap` instead.)
Write it at the end of the line, or on its own line directly above it.
It is only for the boards of the tree: it is ignored, with a warning in the
console, on a `~` / `~~` side board, on a board with no parent board and on a
line only one move after its parent. `@gap` and `@empty` can be on the same
line: `@gap` is the deck behind the board, `@empty` the faded board below.

```text
1. d4 d5 2. Bf4 Nf6 3. e3 c5 4. c3 Nc6 5. Nd2 Bf5
1. d4 d5 2. Bf4 Nf6 3. e3 c5 4. c3 Nc6 5. Nd2 Bf5 6. Qb3 Qc8 7. Ngf3 e6 8. Be2 Be7 @gap
```

Marks (`[%cal ...]`, `[%csl ...]`) can go on
any line and are not shown as text.
A knight arrow can be bent in an L: add L (the long leg first) or l (the short
leg first) after the squares, e.g. `[%cal Gg1f3L,Gb1c3l]`. Only for knight moves.
`[%sqr Sb1,Eb2]` highlights a start (S) and an end (E) square like a last move,
handy for a `~ @fen` board that has no move of its own.
`[%sqr Rg8]` marks any square red.
A check (+ in the SAN) marks the square of the king in check red by itself, and a
checkmate (#) lays the mated king upside down, as was once done on the board.
Boards at the left end of a row show it on the left, at the right end on the
right, and on a narrow screen under the board.

## 3b. Alternative lines (a board on the side, not a branch)

A line starting with `~` is drawn as a smaller board to the LEFT of the board on
the line right above it. It does not start a branch and has no replies:

```text
d4 d5 Bf4
~ d4 d5 Nf3 {Traditional line
Bf4 is the accelerated version, today considered the standard.}
d4 d5 Bf4 Nf6
```

A `~` line can also start from any position, written as a FEN (just the first field, the pieces):

```text
~ @fen rnbqkbnr/pppppppp/8/8/3P1B2/2P1P3/PP3PPP/RN1QKBNR {What if...}
```

(White to move; then optional moves played from there, then the comment).
With no moves there is no last-move highlight and no caption.

The `~` line has full moves from the start, like any line. Its comment stands to
the left of its own board on wide screens (under it on narrower ones), and its marks show on hover. Several `~` lines in a row
stack as several side boards. The arrow keys skip them.
On a phone they stay on the left too, just smaller (pinch to zoom).

Start the line with `~~` (or `~r`) instead of `~` to put the side board on the RIGHT of
the board, with its comment on its right. Both sides can be used on the same board.

## 4. Marks (Lichess style), shown only while hovering

Put them inside the same `{comment}`. The text around them is still shown; the
codes themselves are not.

```text
ARROWS   [%cal Ge2e4,Rb1c3]        one arrow per item: colour + from + to
CIRCLES  [%csl Gd4,Rf5]            one circle per item: colour + square
```

- Colours: G green, R red, Y yellow, B blue.
- Squares: file a-h + rank 1-8, lowercase, e.g. `e4`.
- Items are separated by commas (spaces work too).
- An arrow from a square to the same square is drawn as a circle.
- An `A` at the end of an arrow makes it fainter (30% opaque instead of 72%): `[%cal Rg4d1A]`. With a knight's L it goes last: `Gg1f3LA`.

### `[%left]` / `[%right]`: the side of a comment

In the tree a comment stands on the left of its board when the board is the first of several replies, on the right
when it is the last, and a lone reply keeps the side of its branch. Put `[%left]` or `[%right]` in the comment to
choose the side for that one board; nothing else moves, and without it the usual rule applies. It does not change the
side of the replies below it.

### `[%open]`: the comment opens in a window

```text
d4 d5 Bf4 {A long comment that would not fit beside the board. [%open]}
~ d4 d5 Nf3 {The comment of a side board. [%open]}
```

Put `[%open]` in a comment and its text is no longer shown in the tree. Next to the
board's caption there is a little arrow button instead (`2.Bf4 ⤢`): click it and the
board opens larger, in a window, with the whole comment under it (click outside, the
cross or Esc to close).

On a `~` side board the board itself becomes tiny, still beside the board it hangs on
(left for `~`, right for `~~`), with its caption and the button under it.
You decide, line by line: without the code the comment stays as it is.

What the colours mean here:

| Colour | Meaning |
|---|---|
| G | the side the file is studied from ("me"): its moves, ideas and threats |
| R | the opponent: its moves, ideas and threats |
| B | defence or protection of a piece or a square, for either side |
| Y | alternative moves, or moves to keep an eye on |

The colour of an arrow follows the piece on its starting square: green if the piece
belongs to me, red if it belongs to the opponent. Blue is only for a defence, whoever
makes it.

Who "me" is is set by the file's `@side` (section 4b): `@side black` makes Black green
and White red, `@side white` the other way round.

### `@note`: footnote boards, opened from a link

A link in a comment can open a board in the same window as `[%open]`, without adding
a board to the tree: for side ideas, traps or "what if" positions that would clutter
the tree as `~` boards. In the comment, write a link whose target is `#` and an id:

```text
1. d4 d5 2. Bf4 c5 {Black often goes for **…Qb6** next, see [the b2 trick](#qb6).}
```

and define the board on its own line, anywhere in the file (by convention at the bottom):

```text
@note qb6 1. d4 d5 2. Bf4 c5 3. c3 Nc6 4. e3 Qb6 {Black hits **b2**. [%cal Rb6b2]}
@note qb6b @fen r3kb1r/pp2pppp/1qn2n2/3p1b2/2pP1B2/2P1PN2/PPQ2PPP/RN2KB1R {Same idea from a FEN.}
```

- `@note <id>`, then the position written exactly like a normal line (all the moves from
  the start, or `@fen` and optional moves), then an optional `{comment}` with the usual
  marks, bold, `<br>` and links.
- The id: lowercase letters, digits and `-`, once per file.
- The link is dotted, with a ⤢ arrow after it; a click opens the board larger, with its last move,
  its marks and its comment (click outside, the cross or Esc to close). The label can be
  bold: `[**…Qb6**](#qb6)`.
- It works in any comment: a board's, a side board's, an `[%open]` window's or another
  note's (the window then shows the new board).
- A note is not part of the tree: no board, no branch, the arrow keys skip it, and it is
  not on the variations list or the preview. It is drawn from the file's `@side`.
- Mistakes never break the page; they are reported in the browser console. A link to an
  unknown id shows as plain text. A note with illegal moves, or a second note with the
  same id, is skipped. A note no link points to is only warned about.

## 4b. Board orientation: `@side`

```text
@side black
```

On a line of its own near the top of the file, after the `#` header lines and before
`@preview`. It says which side the file is studied from:

- Every board of the file, the `@preview` board and the home page card included, is drawn
  from that side. With `@side black`, rank 1 is at the top and the files run h to a; arrows,
  highlights and the coordinate labels flip with the board.
- It is also "me" for the arrow colours (section 4).
- Without it the file is `@side white`.
- One `@side` per file; there is no per-line override.

## 5. Previews

Two places show a small board for a line, and each has its own source:

**The home page** is set in one file, `lines/home.txt`, one card per line:

```text
London System | pages/london.html | white | 1. d4 d5 2. Bf4 Nf6 {[%cal Gf4b8]}
```

`name | page | side | preview`. The side is `white` or `black` (the board is drawn
from there). The preview takes the same moves and marks as a normal line.

**The opening's own page** (the list of variations) shows, for each variation, the
`@preview` of its line file:

```text
@preview 1. d4 d5 2. Bf4 {[%cal Gc1f4]}
```

It takes the same moves and marks as a normal line, but it does not make a
board in the tree, and it is drawn from the file's `@side`. The marks show while
hovering. A line file must have one.

## 6. Examples

```text
d4 d5 Bf4 Nf6 e3
d4 d5 Bf4 Nf6 e3 {the bishop eyes b8 [%cal Gf4b8] [%csl Rb8]}
d4 d5 Bf4 c5 {[%cal Rc5d4] hits d4: answer with e3 or c3}
```

## 7. On the page

- Down or Right arrow: next board. Up or Left arrow: previous board. The order
  is the tree's: a board, its first branch all the way down, then the next one.
- Cmd-click (Ctrl-click on Windows/Linux) on a board: opens the line's moves
  on the chess.com analysis board in a new tab, standing on the last move (an
  `@fen` side board opens just its position).
- Hover a board: the last move turns green, plus any marks you wrote.

## 8. Things to remember

- Lines starting with `#` are ignored. Blank lines too.
- Moves must be legal in the position. If not, the page shows
  "line N: ... is not a legal move here".
- A wrong mark shows "line N: ... is not a valid cal mark" (or csl).
- Use x for captures (`cxd4`), `O-O` for castling, = for promotion (`e8=Q`).
- Upper case for pieces (`Bf4`, `Nf6`), lower case for pawns (`d4`).
