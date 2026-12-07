# Casedeck block catalog

Canvas 13.333 × 7.5 in. Content area **x 0.55 -> 12.78 (w 12.23), y 1.58 -> 6.55**.
The source line (bottom-left, the ONLY thing there) and the page number (bottom-right) sit at y 6.8. Both are drawn by `deck.slide()`.
Column gap is 0.25 in. Blocks do not shrink text, so cut words until the render fits.

| Block | Use it for | Data shape | Typical rect |
|---|---|---|---|
| `kpiStrip` | 3-5 headline numbers about the subject | `[{icon, value, label}]` | full width, h 0.92 |
| `statusTable` | have / don't-have, done / not done | `{title, items:[{icon,text,ok}], yes, no}` | w 4.0, h 3.5-3.8 |
| `timeline` | routine, steps, phases (vertical) | `{title, steps:[{icon,title,text}], note}` | w 3.7, h 3.5-3.8 |
| `chain` | cause -> cause -> result | `{title, steps:[{title,text}], result:{title,text}, note}` | w 4.0, h 3.5-3.8 |
| `flowRows` | 2 root causes, each with 2 causes (+) leading to an outcome (➜) | `{title, rows:[{icon,label,causes:[2×{icon,title,text}],outcome}]}` | w 7.4, h 2.9 |
| `matrix` | 3-4 items compared across 3-5 aspects (items are columns) | `{bands:[{label,h,type}], cols:[{num,title,sub,highlight,cells}]}` | full width, h 4.0-4.3 |
| `stackPanel` | the parts of a proposal or program, one per row | `{title, rows:[{icon,title,text,note}], footnote}` | w 4.6, h 4.9 |
| `cardGrid` | 4-6 parallel ideas with bullets | `{cols, cards:[{num,title,bullets:[{icon,text,italic}],footer}]}` | w 7.4, h 3.5 |
| `numberStrip` | 3-5 small key facts under a grid | `[{icon, value, label}]` | w 7.4, h 1.1 |
| `verdictStrip` | top-of-slide takeaways (summary slide) | `[{icon, title, text}]` | full width, h 0.72 |
| `butterfly` | pairs (problem ⟷ answer, before ⟷ after) by aspect | `{left, mid, right, rows:[{icon,mid,left,right}]}` | full width, h 3.0 |
| `noteTiles` | caveats, limits, things to confirm | `{title, tiles:[{icon,title,text,outline}]}` | full width, h 0.72 |
| `callout` | one-line implication or key insight | `{icon, lead, text, outline}` | full width, h 0.5 |
| `picture` | one cut-out asset (subject photo, product, logo), aspect kept | `(file, {align, valign, alt})` | any free area, e.g. w 2.5-3.5 |
| `assetStrip` | 2-5 logos or products side by side with small labels | `{title, items:[{file, label}]}` | w 4-7, h 1.0-1.6 |

`matrix` band types and their cell shapes:
- `icontext`: `{icon, text}`
- `text`: `"..."`
- `pills`: `["a", "b"]`
- `arrow`: `"..."`

Use `highlight: true` on the one column that matters most.

## Proven slide recipes (mix them, and don't use one recipe twice in a deck)

```
A. PROFILE + DIAGNOSIS            B. COMPARISON MATRIX
┌──────────── kpiStrip ─────────┐  ┌──┬─01─┬─02▓┬─03─┬─04─┐
├─status──┬─timeline─┬─chain────┤  │in│    │ ▓▓ │    │    │
│ ✓ ✓ ✗ ✗ │ ○        │ □ ↓ □ ↓ ■│  │bk│    │ ▓▓ │    │    │
│         │ ○        │          │  │sg│    │ ▓▓ │    │    │
└─────────┴──────────┴──────────┘  └──┴────┴────┴────┴────┘ + callout

C. PROPOSAL + IDEAS               D. SUMMARY
┌─stackPanel─┬──cardGrid 2×2────┐  ┌──────── verdictStrip ▓▓▓▓▓▓┐
│ ○ row      │ [01]   │ [02]    │  │ left text │ MID │ right txt │
│ ○ row      │ [03]   │ [04]    │  │ (butterfly table, 5-6 rows)│
│ ○ row      ├── numberStrip ───┤  ├──────── noteTiles ─────────┤
└────────────┴──────────────────┘  └────────────────────────────┘

E. DIAGNOSIS FLOW (alt to A)
┌── flowRows (w 7.4) ──┬─ statusTable / table ─┐
│ □ ¦ □ + □ ➜ ▒        │                        │
│ □ ¦ □ + □ ➜ ▒        │                        │
├ callout ─┬ timeline ─┤                        │
└──────────┴───────────┴────────────────────────┘
```

## Using assets in recipes

- **Recipe A:** swap `timeline` for `picture` (the subject photo) when the routine is not important.
- **Recipe B:** put an `assetStrip` of peer brands or products under the matrix, in place of the callout.
- **Recipe C:** put a small `picture` (h ≈ 1.0) in the empty corner of `stackPanel` or next to `numberStrip`.
- **Assets never sit inside a coloured box with a side stripe.** Place them on white or on the tint.

## Text marks

- **Arrows in text:** write "->". Where that is too small to read, use `arrowMark(s, x, y, h)`, which draws a bold accent "|>".
- **Dashes:** always a plain hyphen "-", never an em or en dash.

## Banned shapes (rule 6 in SKILL.md)

- **Left or single-edge accent stripes on cards.** Avoid this:

  ```
  ▌ Card title        ← wrong
  ▌ text
  ```

  Use a full outline, a tint fill or a number square instead.
- **Rounded rectangles and pills.**
- **Shadows.**
- **Underline accents under headings.**

## Primitives (for anything the blocks don't cover)

| Primitive | What it draws |
|---|---|
| `T(s, text, opts)` | Text box: Arial, margin 0, 10 pt |
| `box(s, x, y, w, h, {fill, noLine, line})` | Square rectangle |
| `hline` / `vline(s, …, {color, w, dash})` | Rules and separators |
| `header(s, {x, y, w, h}, label)` | Gradient header bar |
| `ring(s, icon, x, y, d)` | Line icon in an outlined circle |
| `picture(s, {x,y,w,h}, file)` | Cut-out image, aspect ratio kept |
| `numSquare(s, "01", x, y, d)` | Solid number square |
| `icon(s, name, x, y, size, color)` | Bare icon |
| `grad(s, x, y, w, h)` | Gradient rectangle |
| `twoLine(boldText, smallText)` | Rich-text runs: bold line over a small line |
| `arrowMark(s, x, y, h, {text})` | "|>" marker (or `text: "->"`) in the accent colour |

Icons are Tabler names from react-icons/tb, such as `"TbUsers"`, `"TbCash"` or `"TbShieldX"`. Browse them at https://react-icons.github.io/react-icons/icons/tb/.

Palettes: `red` (default), `navy`, `green`, `purple`, `orange`, or a custom `{main, light, deep, tint}`.
