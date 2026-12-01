# user2agent — Task memo for aperture

**Repo:** github.com/simonefagini/aperture
**Effort:** high. Work slowly and thoroughly. Check every file and every line, and verify your changes before committing. Don't guess: when something is unclear, report it instead of changing it.

---

## 0. Hard rule: do not change notation

You may only change **colour letters** inside `[%cal ...]` and `[%csl ...]`, the **legend file**, and the **renderer code** for task 3.

Do **not** touch:
- Move strings (SAN, move numbers, spacing, `+`, `#`, `x`)
- Annotations: `?`, `??`, `?!`, `!`, `!!`. These are engine-verified, so keep them exactly as written
- Comment text, bold, links, `<br>`
- Line prefixes `~` / `~~`, `@preview`, `@empty`, comment lines starting with `#`, blank lines, line order
- Arrow squares, and the `L` suffix on arrows

When you're done, a diff of the data files should show **only** single-letter changes (`R`/`G`/`B`) inside `%cal` / `%csl`.

---

## 1. New arrow colour convention

| Colour | Meaning |
|---|---|
| **G** (green) | The side the file is studied from ("me") |
| **R** (red) | The opponent |
| **B** (blue) | Defending or protecting a piece or square, for either side |

The perspective depends on the file, and is set by the new `@side` directive (section 4b):
- Files with **(Black)** in the header, e.g. *Traps & Defences (Black)*: "me" = **Black** (`@side black`)
- **London** files: "me" = **White** (`@side white`)
- Any other file: work it out from the header. If it's unclear, report it and leave the file unchanged

## 2. Task: re-colour arrows in all data files

For every line in every file under `data/` (except `legend.txt`):

1. Build the position for that line (all moves from the start) with chess.js or python-chess.
2. For each `%cal` arrow, find the piece on its **origin square** in that position:
   - Arrow shows a defence or protection (`B` now) → **keep B**
   - Piece belongs to "me" → **G**
   - Piece belongs to the opponent → **R**
   - Origin square is empty, or the arrow is ambiguous → **don't change it**; list it in your report
3. `%csl` square highlights follow the same logic: G for squares that matter to "me", R for squares the opponent controls or threatens. If unsure, leave it and report it.

Notes:
- **Check the Scholar's Mate file** (Traps & Defences, Black). It was already re-coloured by hand, so it should need no changes. Use it as the reference example. If your logic disagrees with any of its arrows, report the disagreement rather than changing them.
- The **London** file(s) still use the old convention (R = threat, regardless of side), so most of the changes will be there.

## 3. Task: update `data/legend.txt`

Add or replace the arrow-colour section with the convention from section 1: G = side studied, R = opponent, B = defence for either side, and the per-file perspective rule. Keep the legend's existing style and don't change its other sections.

## 4. Task: fix tree alignment

The tree isn't really centred on the page right now. Find out why: check the tree layout, the SVG `viewBox` / width, margins, any transforms, and the container CSS. Then fix it so that:
- the root node sits at the horizontal centre, and the tree is centred as a whole
- it stays centred for both narrow and wide trees, and on mobile widths
- it works for **every** data file, not just one

Verify it visually: render the page, for example with a headless browser screenshot, at a desktop and a mobile width, before and after the fix. Don't change data files for this task.

## 4b. Task: board orientation directive

Right now a data file has no way to say whether its boards should be shown from White's or Black's side. Add one:

- **New file-level directive:** `@side white` or `@side black`, on its own line near the top (after the `#` header lines, before `@preview`).
- **Default:** `white` when the directive is missing, so existing files keep working.
- **Effect:** with `@side black`, every board in that file (including the `@preview` board) is drawn from Black's side: rank 1 at the top, files h→a. Square highlights, arrows and coordinate labels must flip with it.
- **One source of truth:** the same directive also defines "me" for the colour convention in section 1. Use it there instead of guessing from the header.
- **Add the directive to the existing files:** `@side black` for the Traps & Defences (Black) file, `@side white` for the London file(s). This is the only non-colour data change allowed (an exception to section 0), and the directive goes on a new line of its own.
- **Document it** in `data/legend.txt`, next to the other `@` directives.
- **Optional, only if it's simple:** a per-line override. Don't build it unless it fits cleanly into the existing parser; mention it in your report either way.

Verify by rendering one board from each file and checking that a1 is in the bottom-left for White and the top-right for Black, and that arrows still point at the right squares.

## 5. Verification before committing

- Every line in every data file still parses, with the same number of nodes as before
- The diff of the data files contains only colour-letter changes and the new `@side` lines (check this with `git diff --word-diff`)
- The site builds and renders with no console errors

## 6. Commits and report

Make separate commits:
1. `Re-colour arrows: green = side studied, red = opponent, blue = defence`
2. `Update legend with arrow colour convention`
3. `Fix tree centring`
4. `Add @side directive for board orientation`

Then report back with:
- the number of arrows changed per file
- a list of ambiguous arrows or highlights you left unchanged (file, line, arrow, reason)

## 7. Export image button
In the tool to recognize positions and in the lab one, I would also add a button to save a nice png.. nice to share it somehwere with friends...

- any disagreements with the Scholar's Mate reference file
- what caused the alignment problem and how you fixed it, with the before/after screenshots
- how `@side` was implemented, a screenshot of one flipped board, and whether you added the per-line override
