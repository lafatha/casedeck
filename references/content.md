# casedeck content variety: slides must not only look different, they must read differently

Layout variety is not enough. A deck where every slide has four items, each "bold title + one short line", reads as a template even when the blocks change. Vary **what each slide is made of**: the title form, the item pattern, the number of items and the length of the text. `scripts/plan_check.js` checks these too.

## 1. Title forms (rule 8: the title always states the conclusion)

Use at least 3 forms in a deck of 5+ slides and at least 4 in a deck of 8+. Don't use the same form on two neighbouring slides.

| Form ID | Shape | Example |
|---|---|---|
| `claim` | plain conclusion | "Indirect catalogue buying goes first" |
| `number` | number-led (only numbers from the source) | "Two of three purchases bypass the contract" |
| `contrast` | X, not Y | "Value is lost after signing, not at the negotiation table" |
| `cause` | cause -> effect | "Paper approvals slow buying, so users go around them" |
| `action` | recommendation, verb first | "Start with indirect spend and prove value in one unit" |
| `comparison` | A beats B on C | "The phased rollout beats big bang on risk and learning" |
| `condition` | only if / unless | "Savings only stick if every request takes one route" |
| `tension` | despite / but | "Spend grew, but control did not follow" |

## 2. Item patterns (what each item inside a block is made of)

Use at least 4 patterns in a deck of 6+ slides. Don't use the same pattern with the same item count on two neighbouring slides.

| Pattern ID | Each item is... | Fits blocks like |
|---|---|---|
| `title-line` | bold title + one short line | iconList, stackPanel, cardGrid, iconGrid |
| `number-led` | a figure + what it means | kpiStrip, numberStrip, heroStat, driverTree, dumbbell |
| `action` | verb-first instruction, no title | prosCons, fourBox, orgTree items, house bullets |
| `question` | a question + the short answer | questionGrid, argumentList tags |
| `from-to` | "today" -> "tomorrow" pair | sideBySide, butterfly, slope, dumbbell |
| `quote` | words people said (source only) | quoteWall, statement |
| `label-value` | label + value or status chip | table, statusTable, scoreGrid, heatmap, gantt |
| `paragraph` | a lead sentence + 2-3 sentence paragraph | textColumns, statement left layout, argumentList |
| `annotation` | a numbered note pointing at a picture | annotatedPicture, photoPanel points |
| `micro` | one or two words only | venn sets, spectrum poles, cycle steps, logoWall labels |

## 3. Item counts and text length

- **Counts:** rotate 2, 3, 4, 5, 6 and 7 across the deck. Never the same count on three slides in a row. Reserve 2 for strong contrasts (two options, pros/cons, before/after) and 6-7 for data rows and tables.
- **Length:** mix three registers in a deck:
  - **micro** (1-3 words): labels, poles, chips
  - **line** (5-12 words): chip text, table cells, bullets inside a panel
  - **detail** (a bold head + 15-35 words, or 2-4 sub-bullets with numbers): **the default item**
  - **paragraph** (2-3 sentences): `textColumns`, `statement`, `argumentList`
  Micro and line text sit inside panels as labels; they are never what a whole slide is made of. At least half the slides of a deck are `detail` or `paragraph`.
- **Fill with facts, never filler:** when a slide looks thin, pull more from the source: numbers, causes, examples, owners, time frames, quotes, comparisons. If the source runs out, merge two neighbouring points onto one slide instead of spreading them thin across two.

## 4. Support elements that change the reading

Rotate what sits beside the main block, so the eye isn't trained to look in the same place:
- the "so what": `callout`, `verdictStrip`, `statement` band, `heroStat`
- the "how sure are we": `noteTiles` with outline tiles, an italic `note` under a chart
- the "who": logos as icons, `orgTree`, owner column in a `table`
- the "proof": a real `photoPanel`, an `annotatedPicture`, a quote

## 5. Plan fields for plan_check

Add these to each slide in `plan.json`:
- `titleForm`: one of the form IDs in section 1
- `pattern`: one of the pattern IDs in section 2
- `items`: the number of main items on the slide
- `length`: `micro` | `line` | `detail` | `paragraph` (the main items' register)
- `words`: the content words you expect on the slide (title, subtitle and source not counted); plan_check wants 120+ (60+ on a light slide)
- `title`: the actual title text, written as a conclusion (plan_check rejects topic labels and titles under five words without a number)
- `branch`: the issue-tree branch this slide answers (see `references/storylines.md` section 0)
- `appendix`: `true` for backup slides after the story (full mode, or when the user asked: set `"appendixAsked": true` at the top)

At the top of the plan: `mode` (quick, standard, full), `question` (the governing question) and `tree` (2-4 branches).
