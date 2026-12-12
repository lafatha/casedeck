# casedeck variant catalog: 320 slide recipes

A recipe is a starting point, not a template. Pick one per slide (V001-V320), then **pull it** to fit the content: stretch the weights inside their range, flip sides, change the item count, swap a heading style. Two slides in one deck never use the same recipe, and two neighbouring slides never use the same grid family.

## How to read a recipe

| Column | Meaning |
|---|---|
| **ID** | Use it in the plan: `slide 3 -> V047 (pulled: cols 1:1.4, 4 items)` |
| **Grid** | How the content rect `C` is cut. Ranges like `cols 1:1.5-2.2` mean "pick any weight in that range" |
| **Main** | The block that carries the message, with its dials |
| **Support** | Second (and third) block, with dials |
| **Pull** | The knobs that matter most for this recipe |

Grid shorthand, all built with `cols`, `rows` and `rowsFixed` from `cd`:
- `cols a:b` -> `cols(C, [a, b])`; `rows a:b` -> `rows(C, [a, b])`
- `band 0.9 / rest` -> `rowsFixed(C, [0.9, null])`; `rest / foot 0.5` -> `rowsFixed(C, [null, 0.5])`
- `>` nests a cut inside the cell before it, for example `rest / foot 0.5 > rest: cols 1:2`

Item counts: 3-6 for lists and cards, 4-7 for charts. Fewer items -> bigger text inside the 10-12 pt range, never empty bands.

## Pulling a recipe (do at least two per slide)

1. **Stretch:** move weights inside the range (1:1.3 feels balanced, 1:2.2 makes the right side the hero).
2. **Flip:** mirror left/right, or move a band from top to bottom.
3. **Re-count:** 3 vs 5 items, 2 vs 3 columns, 4 vs 6 bars.
4. **Re-head:** change `head` / `headStyle` / `style` (`grad`, `tint`, `ink`, `line`, `none`).
5. **Re-mark:** `marker` ring / num / chevron, `mark` num / ring / fill, `outline` on callouts and tiles.
6. **Re-emphasise:** move `highlight` / `hiCol` / `emphasis` to the item that carries the conclusion.
7. **Swap the support block** for another from the same content-shape group.
8. **Brand swap:** where an item is a brand or tool, put its logo file in `icon` (see group S).

---

## A. One number that matters most (V001-V006)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V001 | `cols 1:1.6-2.2` | `heroStat` grad, 3 points | `barRank` line, 5 bars, highlight the hero item | hero on left or right |
| V002 | `cols 1.3-1.8:1` | `columnChart` tint head | `heroStat` outline on the right | which bar is highlighted |
| V003 | `band 1.6 / rest > rest: cols 1:1` | `heroStat` tint across the top band | `iconList` ink + `noteTiles` | band height 1.4-1.9 |
| V004 | `cols 1:1:1` | `heroStat` grad in the middle cell | `stackPanel` line left, `statusTable` tint right | middle cell weight 1-1.4 |
| V005 | `rest / foot 0.5 > rest: cols 1:1.4-1.8` | `heroStat` outline | `waterfall` none head + `callout` outline | callout outline on/off |
| V006 | `rows 1:1.2` | `kpiStrip` grad (1 big + 2 small values) | `chain` tint, 3 steps -> result | top/bottom swap |

## B. A few headline numbers (V007-V012)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V007 | `band 0.9 / rest > rest: cols 1.4-1.8:1` | `kpiStrip` grad, 4 items | `flowRows` ink + `statusTable` line | KPI count 3-5 |
| V008 | `rest / band 1.1` | `cardGrid` 3 cols ring | `numberStrip` at the bottom | cards 3 or 4 |
| V009 | `cols 1:1.5-2` | `kpiStrip` outline stacked as 4 rows (one call per row cell, `rows`) | `columnChart` line | stack on left or right |
| V010 | `band 0.92 / rest / foot 0.5` | `kpiStrip` tint | `table` grad + `callout` | table rows 4-6 |
| V011 | `cols 1:1:1:1 > each: rows 1:2` | four `heroStat` tint/outline alternating | none | 3 or 4 cells |
| V012 | `band 0.72 / rest` | `verdictStrip` on top as the numbers | `sideBySide` emphasis right | arrow on/off |

## C. A ranking or a share (V013-V018)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V013 | `cols 1.5-2:1` | `barRank` grad, 6-7 bars | `iconList` tint, 3 rows explaining the top items | unit `%` or absolute |
| V014 | `rest / foot 0.72` | `table` ink, `hiCol` on the leader | `noteTiles` 3 tiles | which column is highlighted |
| V015 | `cols 1:1.2-1.6` | `pyramid` line as share bands | `barRank` none head | pyramid or funnel |
| V016 | `cols 1:1` | `barRank` line (this year) | `barRank` tint (last year) | same items, sorted each side |
| V017 | `band 1.1 / rest` | `numberStrip` top 4 shares | `columnChart` grad | band on top or bottom |
| V018 | `cols 2:1 > right: rows 1:1` | `barRank` ink | `heroStat` outline + `callout` | right side split 1:1 to 1:2 |

## D. A trend over time (V019-V023)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V019 | `cols 1.2-1.6:1` | `columnChart` line, highlight last bar | `quoteWall` 1 col line | quotes 2-3 |
| V020 | `rest / foot 0.5` | `columnChart` grad, 6-8 periods | `callout` outline | periods 5-8 |
| V021 | `band 0.92 / rest > rest: cols 1.8:1` | `kpiStrip` plain | `columnChart` tint + `stackPanel` line | KPI style plain/outline |
| V022 | `rows 1.2:1` | `columnChart` none head | `timeline`-like `processH` num with the events behind the trend | process steps 3-5 |
| V023 | `cols 1:1` | `columnChart` tint (metric A) | `columnChart` line (metric B) | same periods, different highlight |

## E. Before vs after, plan vs actual (V024-V029)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V024 | `rest / band 0.92` | `sideBySide` emphasis right | `kpiStrip` outline | emphasis left/right |
| V025 | `rest / foot 0.72` | `barCompare` 4-5 rows | `noteTiles` with one outline tile | legend labels |
| V026 | `cols 1.3-1.7:1` | `barCompare` grad | `iconList` ink with values | values on/off |
| V027 | `band 0.72 / rest` | `verdictStrip` | `butterfly` before / area / after | verdict on top or bottom |
| V028 | `cols 1:1.2-1.5` | `table` line, two value columns + change column | `heroStat` grad with the biggest change | hiCol on "after" |
| V029 | `rows 1:1` | `processH` chevron (old flow) | `processH` ring (new flow) | 3-5 steps each |

## F. A bridge from one total to another (V030-V033)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V030 | `cols 1.6-2:1` | `waterfall` tint | `stackPanel` line explaining each lever | 5-8 bars |
| V031 | `rest / band 1.1` | `waterfall` none head | `numberStrip` | strip on top or bottom |
| V032 | `band 0.92 / rest` | `kpiStrip` grad (start, change, end) | `waterfall` line | KPI 3 items |
| V033 | `cols 1:1.6-2 > left: rows 1:1` | `waterfall` grad on the right | `heroStat` outline + `noteTiles` left | which side carries the chart |

## G. Steps, phases, routine (V034-V040)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V034 | `band 1.45 / rest` | `processH` chevron | `cardGrid` 3 cols ring | cards = phases |
| V035 | `rest / foot 0.72` | `gantt` | `noteTiles` gates | rows 4-7 |
| V036 | `cols 1:1.5-2` | `timeline` line, vertical | `cardGrid` 2 cols num | timeline left or right |
| V037 | `rows 1:1.1` | `processH` num | `table` tint, what happens per step | marker num/ring |
| V038 | `cols 1:1:1` | three `timeline` tint/line/ink (one per track) | none | 3 or 2 tracks |
| V039 | `band 0.72 / rest` | `verdictStrip` (the outcome first) | `gantt` none | verdict on top |
| V040 | `cols 1.6-2:1` | `processH` ring with notes | `statusTable` ink, readiness per step | 4-5 steps |

## H. Causes leading to a result (V041-V046)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V041 | `cols 1.5-1.8:1` | `flowRows` ink, 2-3 rows | `statusTable` line | rows 2 or 3 |
| V042 | `cols 1:1:1.1` | `chain` tint | `timeline` line + `statusTable` ink | middle panel weight |
| V043 | `rest / foot 0.5` | `flowRows` grad | `callout` outline | callout lead word |
| V044 | `band 0.9 / rest` | `kpiStrip` grad (the result) | `flowRows` tint | result on top or bottom |
| V045 | `cols 1:1.3-1.7` | `chain` grad, vertical | `quoteWall` 1 col tint as evidence | quotes 2-3 |
| V046 | `rows 1:1.2` | `processH` chevron (cause path) | `cardGrid` 3 cols fill (effects) | mark fill/ring |

## I. One problem broken into parts (V047-V051)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V047 | `rest / foot 0.5` | `logicTree` 2-3 branches | `callout` | branches 2 or 3 |
| V048 | `band 0.9 / rest` | `kpiStrip` grad | `logicTree` | KPI 3-4 |
| V049 | `cols 1.6-2:1` | `logicTree` | `iconList` ink, what to do per branch | right panel weight |
| V050 | `cols 1:1:1` | `cardGrid` 1 col per cell, mark num | `noteBox` at the bottom of each | 3 or 4 cells |
| V051 | `rows 1:1.3` | `numberStrip` (size of each part) | `flowRows` line | strip height 1.0-1.2 |

## J. Options compared on criteria (V052-V058)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V052 | `cols 1.7-2:1` | `scoreGrid` 4-6 rows | `heroStat` tint (the winner) | criteria 4-6 |
| V053 | `rest / foot 0.5` | `matrix` 3 cols, 3-4 bands | `callout` | band heights fill the slide |
| V054 | `cols 1.2-1.5:1` | `quadrant`, highlight the winner | `stackPanel` line | quadrant left or right |
| V055 | `rest / foot 0.72` | `table` ink, `hiCol` | `noteTiles` | headStyle ink/grad/tint |
| V056 | `band 0.72 / rest` | `verdictStrip` (decision first) | `scoreGrid` | verdict top or bottom |
| V057 | `cols 1:1` | `sideBySide` arrow off, option A vs B | `kpiStrip` outline under it (`rest / band 0.92`) | emphasis on the pick |
| V058 | `cols 1:1:1` | three `stackPanel` (grad on the pick, line on others) | none | 2-4 rows each |

## K. Levels, segments, drop-off (V059-V063)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V059 | `cols 1.2-1.4:1` | `pyramid` line | `iconList` tint (how to move up) | 4-5 levels |
| V060 | `cols 1:1.3-1.6` | `pyramid` funnel grad | `barCompare` | funnel left or right |
| V061 | `rest / foot 0.5` | `pyramid` none, wide `shapeW` | `callout` outline | shapeW 4-6 in |
| V062 | `band 1.1 / rest` | `numberStrip` (size per level) | `pyramid` funnel | strip top or bottom |
| V063 | `cols 1:1` | `pyramid` tint (today) | `pyramid` grad (target) | same levels |

## L. Parties around one subject (V064-V068)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V064 | `rest / foot 0.45` | `hubSpoke` 6 items | `noteBox` | 4-6 items |
| V065 | `cols 1.4-1.7:1` | `hubSpoke` | `statusTable` ink (dependency level) | hub left |
| V066 | `rows 1:1` | `cardGrid` 3 cols ring (parties) | `table` line (who gives what) | mark ring/fill |
| V067 | `cols 1:1.5-1.8` | `iconList` grad (parties with values) | `hubSpoke` | values = contract size, share |
| V068 | `band 1.0 / rest` | `assetStrip` of party logos (group S) | `cardGrid` 3 cols num | strip on top or bottom |

## M. Have / don't-have (V069-V072)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V069 | `cols 1:1:1.1` | `statusTable` ink | `timeline` line + `chain` tint | which panel carries the gap |
| V070 | `cols 1.6-1.9:1` | `scoreGrid` (sites x requirements) | `noteTiles` stacked (`rows`) | legend text |
| V071 | `band 0.9 / rest > rest: cols 1:1` | `kpiStrip` outline ("4 of 7 in place") | `statusTable` line + `iconList` tint | KPI style |
| V072 | `rest / foot 0.5` | `table` tint with yes/no column | `callout` | rows 5-7 |

## N. Parts of a proposal (V073-V077)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V073 | `cols 1:1:1` | `cardGrid` 1 col per cell, mark fill | `verdictStrip` below (`rest / band 0.72`) | 3 or 4 parts |
| V074 | `cols 1.3-1.6:1` | `stackPanel` grad | `kpiStrip` outline stacked + `callout` | rows 4-5 |
| V075 | `rows 1:1` | `processH` ring (how it runs) | `cardGrid` 4 cols num (what it includes) | cards 3-4 |
| V076 | `band 1.45 / rest` | `processH` chevron | `iconList` ink with costs | chevron count 3-4 |
| V077 | `cols 1:1.4` | `picture` of the product or subject | `stackPanel` line | picture left or right |

## O. Money or effort by source (V078-V081)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V078 | `cols 1:1.1-1.4` | `iconList` grad with total | `columnChart` line | total on/off |
| V079 | `cols 1.5:1` | `waterfall` tint (build-up of the budget) | `iconList` ink | bars 5-7 |
| V080 | `rest / foot 0.72` | `barRank` grad (cost by item) | `noteTiles` | unit in title |
| V081 | `band 0.92 / rest` | `kpiStrip` grad (total, share, per unit) | `table` line | table hiCol |

## P. What people said (V082-V086)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V082 | `rows 1.1:1` | `quoteWall` 3 cols tint | `processH` num | quotes 3 |
| V083 | `cols 1:1.2-1.5` | `quoteWall` 1 col line | `cardGrid` 2 cols ring (themes) | quotes left or right |
| V084 | `band 0.9 / rest` | `kpiStrip` outline (how many said it) | `quoteWall` 2 cols grad | 2 or 3 cols |
| V085 | `cols 1.2:1` | `barRank` line (theme frequency) | `quoteWall` 1 col tint | bars 4-6 |
| V086 | `rest / foot 0.5` | `quoteWall` 2 cols ink | `callout` outline (what it means) | head style |

## Q. Caveats, risks, open questions (V087-V090)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V087 | `cols 1.2-1.5:1` | `quadrant` (likelihood x impact) | `iconList` ink (mitigations) | highlight the top risk |
| V088 | `rows 1:1` | `table` grad (risk, owner, action) | `noteTiles` open questions | rows 4-6 |
| V089 | `cols 1:1:1` | `cardGrid` 1 col per cell, mark ring | `noteBox` per cell | 3 risks |
| V090 | `rest / band 0.72` | `statusTable` line (assumptions checked) | `noteTiles` | yes/no labels |

## R. Summary / takeaways (V091-V095)

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V091 | `rest / band 0.75` | `butterfly` | `verdictStrip` at the bottom | 4-6 rows |
| V092 | `band 0.75 / rest` | `verdictStrip` on top | `table` tint | verdict position |
| V093 | `cols 1:1.6-2` | `heroStat` grad (the one ask) | `butterfly` | hero left |
| V094 | `rows 1:1` | `cardGrid` 3 cols num | `gantt` (next 3 months) | cards 3-4 |
| V095 | `cols 1.5:1` | `iconList` tint (decisions needed) | `kpiStrip` outline stacked | rows 3-5 |

## S. Brands, tools, products, platforms (V096-V100): logos are mandatory

Every brand, tool, app, platform, programming language, framework or institution on the slide gets its **real logo** (rule 12 in `SKILL.md`). Pass the cut-out PNG path as the `icon` of its item: `ring()` and `icon()` draw the logo instead of a Tabler icon, so this works in `iconList`, `stackPanel`, `cardGrid`, `hubSpoke`, `table`, `statusTable`, `scoreGrid`, `gantt`, `timeline`, `barRank`-style rows and every other block that takes `icon`.

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V096 | `band 1.0 / rest` | `assetStrip` with 3-5 logos | `table` ink, one row per tool, logo as row icon | strip on top or bottom |
| V097 | `cols 1.5-1.9:1` | `scoreGrid`, each row's icon = the tool's logo | `heroStat` tint (the pick) | criteria 4-6 |
| V098 | `rest / foot 0.5` | `hubSpoke`, centre = subject, spokes = tool logos | `callout` | 4-6 spokes |
| V099 | `cols 1:1:1` | `stackPanel` per tool (logo in the head row icons) | `kpiStrip` outline below (`rest / band 0.92`) | 2-4 tools |
| V100 | `cols 1:1.3-1.6` | `picture` of the product + `assetStrip` of partner logos (`rows 1.6:1`) | `iconList` grad (features, logo icons where a feature is a brand) | picture left or right |

---

## T. Consulting staples and real assets (V101-V120)

These recipes make a deck read like a strategy-firm deck rather than a template: storyline first, frameworks, intensity grids, real pictures. Use several per deck.

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V101 | `cols 1.3-1.6:1` | `argumentList` 3-5 rows, first row emphasised, tags = section names | `heroStat` outline (the one number) | emphasis row, tags on/off |
| V102 | `rest / band 0.72` | `argumentList` without icons, line head | `verdictStrip` (the ask) | rows 3-4 |
| V103 | `rest` (full) | `house`: roof = ambition, 3-5 pillars = workstreams, base = enablers | none, or `callout` under it (`rest / foot 0.45`) | pillar count, base on/off |
| V104 | `cols 1.6-2:1` | `house` | `iconList` ink (owners per pillar) | right panel weight |
| V105 | `cols 1.3-1.7:1` | `heatmap` (units x dimensions) | `iconList` tint (where to act first) | legend words, 4-6 rows |
| V106 | `rest / foot 0.72` | `heatmap` full width | `noteTiles` (outline = gaps) | columns 4-7 |
| V107 | `cols 1:1.2-1.5` | `stackedBars` percent (mix today -> target) | `stackPanel` line (what moves the mix) | 3-5 columns |
| V108 | `band 0.92 / rest > rest: cols 1.4:1` | `kpiStrip` plain | `stackedBars` absolute + `callout` | percent on/off |
| V109 | `cols 1.2-1.5:1` | `bubbleChart` with zone labels, highlight the pick | `stackPanel` line or `table` tint | bubble count 4-7 |
| V110 | `rest / foot 0.5` | `bubbleChart` full width | `callout` outline | zones on/off |
| V111 | `cols 1:1-1.3` | `slope` (two points per unit) | `iconList` ink (why the leader moved) | highlight 1-2 lines |
| V112 | `rows 1.3:1` | `stairs` 4-5 maturity levels, highlight the target level | `iconGrid` plain (capabilities per level) | highlighted step |
| V113 | `cols 1.5-1.8:1` | `stairs` | `statusTable` line (where we are today) | 3-5 steps |
| V114 | `band 0.9 / rest` | `numberStrip` or `kpiStrip` outline | `iconGrid` 3x2 outline | tile style |
| V115 | `cols 1:1.2` | `iconGrid` 2x3 tint | `heroStat` grad | grid 2x2 to 3x3 |
| V116 | `cols 1:1.1-1.4` | `photoPanel` stack (real screenshot or photo, caption = credit) | `cardGrid` 2 cols num or `stackPanel` | picture left or right |
| V117 | `rows 1.4:1` | `photoPanel` side layout (picture left, points right) | `processH` num (how it is used) | picW 0.5-0.62 |
| V118 | `band 1.1-1.6 / rest` | `logoWall` 4-6 logos with role lines | `table` ink (what each tool does) | wall on top or bottom |
| V119 | `cols 1.3:1` | `logoWall` 2x3 (ecosystem), highlight the core tool | `hubSpoke` or `iconList` grad | cols 2-4 |
| V120 | `cols 1:1:1` | `photoPanel` + `logoWall` + `argumentList` short | none | which cell carries the picture |

## U. More shapes of argument and cross-group mixes (V121-V170)

New blocks (`venn`, `milestones`, `statement`, `orgTree`, `cycle`) and mixes that pair blocks from different groups. They exist so that two decks on the same topic never look alike.

| ID | Grid | Main | Support | Pull |
|---|---|---|---|---|
| V121 | `cols 1:1.1-1.4` | `venn` 3 sets, overlap = the target | `stackPanel` line (what each set needs) | 2 or 3 sets |
| V122 | `rest / foot 0.5` | `venn` 2 sets, wide | `callout` outline | overlap text on/off |
| V123 | `cols 1.2-1.5:1` | `cycle` 4-6 steps (flywheel, review rhythm) | `iconList` ink (owner per step) | steps 4-6 |
| V124 | `rows 1.3:1` | `cycle` | `kpiStrip` plain (what the loop moves) | KPI 3-4 |
| V125 | `rest / foot 0.5` | `milestones` 5-7 dated points, highlight the next one | `callout` | highlight position |
| V126 | `band 0.92 / rest` | `kpiStrip` outline (progress numbers) | `milestones` | KPI on top or bottom |
| V127 | `cols 1:1.1-1.3` | `statement` left layout (big claim + stacked proofs) | `columnChart` line (the proof as data) | statement style |
| V128 | `rest` (full) | `statement` top layout, 3 proof points | none | style grad, tint or outline |
| V129 | `rows 1:1` | `statement` (no points) as a band | `iconGrid` 4 cols plain | band height 1.4-2.0 |
| V130 | `cols 1.4-1.7:1` | `orgTree` (governance, 3-4 bodies) | `table` tint (meeting rhythm) | children 3-4 |
| V131 | `rest / band 0.72` | `orgTree` | `verdictStrip` (decision rights) | highlight one body |
| V132 | `cols 1:1:1` | `heroStat` grad + `venn` + `stackPanel` line | none | which cell is the venn |
| V133 | `cols 1.6:1 > right: rows 1:1` | `heatmap` | `heroStat` outline + `callout` | right split |
| V134 | `band 1.0 / rest > rest: cols 1:1` | `logoWall` 5 across (one row) | `scoreGrid` + `statement` left | strip top or bottom |
| V135 | `cols 1:1.3` | `stairs` 3 steps | `photoPanel` side (what the top step looks like) | steps 3-4 |
| V136 | `rows 1.2:1` | `bubbleChart` | `iconGrid` 4 cols plain (one tile per bubble) | bubble count |
| V137 | `cols 1.2:1` | `slope` | `statement` tint (the so-what) | highlight 1 or 2 |
| V138 | `rest / foot 0.72` | `stackedBars` absolute, 5-6 columns | `noteTiles` | percent on/off |
| V139 | `cols 1:1` | `stackedBars` percent (today) | `stackedBars` percent (target) | same series both sides |
| V140 | `band 0.75 / rest` | `verdictStrip` on top | `house` (pillars only, no base) | base on/off |
| V141 | `cols 1.7-2:1` | `house` with base | `heroStat` tint | pillar count |
| V142 | `rows 1:1.3` | `argumentList` 3 rows, no tags | `processH` chevron (what happens next) | emphasis row |
| V143 | `cols 1:1.4` | `iconList` grad (the ask, with values) | `argumentList` (why) | which side leads |
| V144 | `cols 1:1:1` | three `photoPanel` stack panels (one per site, product or persona) | none | 2 or 3 panels |
| V145 | `cols 1.3:1` | `photoPanel` side with a screenshot | `statusTable` line (feature readiness) | picW |
| V146 | `rest / band 1.0` | `processH` ring | `assetStrip` (tools used in each step) | strip on top or bottom |
| V147 | `cols 1:1.5` | `logoWall` 2 cols | `table` ink (tool, role, owner) | logos 4-6 |
| V148 | `rows 1:1` | `milestones` | `heatmap` (readiness per milestone) | rows 3-4 |
| V149 | `cols 1.3:1` | `quadrant` | `venn` 2 sets (why the winner fits both) | highlight quadrant |
| V150 | `cols 1:1.2` | `pyramid` funnel | `slope` (conversion before/after) | funnel left or right |
| V151 | `band 1.6 / rest > rest: cols 1:1` | `statement` band | `barRank` line + `quoteWall` 1 col | band height |
| V152 | `cols 1.5:1` | `waterfall` grad | `argumentList` 3 rows (the levers) | bars 5-7 |
| V153 | `rest / foot 0.5` | `scoreGrid`, logos as row icons | `callout` outline | criteria 4-6 |
| V154 | `cols 1:1` | `chain` grad (cause path) | `cycle` (how it repeats) | steps 3 each |
| V155 | `cols 1:1.6` | `timeline` tint vertical | `milestones` none (zoom on one phase) | timeline left |
| V156 | `rows 1:1` | `iconGrid` 3 cols tint | `barCompare` | which row is the grid |
| V157 | `cols 1.1:1` | `orgTree` | `cycle` (meeting rhythm loop) | children 3 |
| V158 | `band 0.92 / rest > rest: cols 1:1:1` | `kpiStrip` grad | three `iconList` none heads | KPI count |
| V159 | `cols 2:1` | `gantt` | `statement` outline (critical path in one sentence) | rows 5-7 |
| V160 | `rest / band 0.72` | `bubbleChart` | `verdictStrip` | zones on/off |
| V161 | `cols 1:1:1.2` | `heroStat` outline + `stairs` 3 + `statusTable` ink | none | middle weight |
| V162 | `rows 1.4:1` | `house` | `milestones` (when each pillar lands) | base on/off |
| V163 | `cols 1.2:1` | `logicTree` 3 branches | `heatmap` (size per leaf) | branches 2-3 |
| V164 | `rest / foot 0.72` | `sideBySide` arrow on | `noteTiles` (one outline tile = open question) | emphasis side |
| V165 | `cols 1:1.3` | `venn` 3 | `table` line (requirements per set) | overlap label |
| V166 | `cols 1:1` | `photoPanel` stack (before photo) | `photoPanel` stack (after photo) | captions = credits |
| V167 | `band 1.2 / rest` | `numberStrip` | `orgTree` | strip on top or bottom |
| V168 | `cols 1.4:1` | `matrix` 3 cols | `statement` tint left layout without points | bands 3-4 |
| V169 | `rows 1:1.2` | `stackedBars` percent wide | `argumentList` 3 rows with tags | which is on top |
| V170 | `cols 1:1:1` | `cycle` + `heroStat` grad + `logoWall` 1 col | none | cell order |

## V. New structures: driver trees, marimekko, annotated screenshots and more (V171-V220)

Each recipe also names the item **pattern** (references/content.md) it suits, so the inside of the slide changes along with the layout.

| ID | Grid | Main | Support | Pattern | Pull |
|---|---|---|---|---|---|
| V171 | `cols 1.4-1.7:1` | `driverTree` (value = product of drivers) | `iconList` ink (lever per driver) | number-led | highlight the biggest driver |
| V172 | `rest / foot 0.5` | `driverTree` full width | `callout` (which driver moves most) | number-led | 2 or 3 children |
| V173 | `rows 1.4:1` | `driverTree` | `kpiStrip` plain (targets per leaf) | number-led | KPI style |
| V174 | `cols 1.3:1` | `marimekko` (size x mix) | `argumentList` 3 rows | label-value | 3-5 columns |
| V175 | `rest / foot 0.72` | `marimekko` | `noteTiles` | label-value | series 2-4 |
| V176 | `cols 1:1` | `marimekko` today | `stackedBars` percent target | label-value | same series |
| V177 | `cols 1.3-1.6:1` | `dumbbell` (today vs target per unit) | `statement` tint (the so-what) | from-to | gap column on/off |
| V178 | `band 0.92 / rest` | `kpiStrip` outline | `dumbbell` | from-to | rows 4-7 |
| V179 | `cols 1:1` | `dumbbell` (us vs benchmark) | `fourBox` | from-to | which side leads |
| V180 | `rest` (full) | `annotatedPicture` (real screenshot, 3-5 marks) | none | annotation | picture left or right |
| V181 | `rest / band 0.72` | `annotatedPicture` | `verdictStrip` | annotation | picW 0.55-0.65 |
| V182 | `rows 1.6:1` | `annotatedPicture` side right | `processH` num (how a user moves through it) | annotation | marks 3-4 |
| V183 | `cols 1.2-1.5:1` | `prosCons` with verdict | `heroStat` outline | action | items 3-5 per side |
| V184 | `rows 1.2:1` | `prosCons` no verdict | `scoreGrid` (the options behind it) | action | verdict on/off |
| V185 | `cols 1:1.2` | `prosCons` | `photoPanel` (the option pictured) | action | picture side |
| V186 | `cols 1.2:1` | `fourBox` (strengths, weaknesses, opportunities, threats, or 4 lenses) | `stackPanel` line (moves) | action | highlighted box |
| V187 | `rest / foot 0.5` | `fourBox` full width | `callout` outline | action | items 2-4 per box |
| V188 | `cols 1:1` | `fourBox` | `questionGrid` 1 col | action + question | which side |
| V189 | `rows 1:1.3` | `spectrum` (options between two poles) | `cardGrid` 3 cols ring | micro | zones on/off |
| V190 | `rest / foot 0.72` | `spectrum` with highlight = the choice | `noteTiles` | micro | 3-6 items |
| V191 | `band 1.6 / rest` | `statement` band | `spectrum` | micro + paragraph | statement style |
| V192 | `rest` (full) | `textColumns` 3 cols numbered | none | paragraph | 2-4 columns |
| V193 | `cols 1.6:1` | `textColumns` 2 cols with icons | `heroStat` grad | paragraph | numbered or icons |
| V194 | `rows 1:1` | `textColumns` 3 cols | `stackedBars` or `columnChart` (the evidence) | paragraph | which row leads |
| V195 | `cols 1.3:1` | `questionGrid` 2 cols, 4-6 questions | `statement` outline left layout | question | cols 1-3 |
| V196 | `rest / band 0.72` | `questionGrid` 3 cols | `verdictStrip` | question | 3-6 items |
| V197 | `cols 1:1.3` | `heroStat` tint | `questionGrid` 1 col | number-led + question | hero side |
| V198 | `cols 1:1.2` | `zigzag` 4-6 steps | `photoPanel` stack | title-line | highlight step |
| V199 | `cols 1.2:1` | `zigzag` | `statusTable` ink (readiness per step) | title-line | 4-5 steps |
| V200 | `rows 1.3:1 > top: cols 1:1` | `zigzag` + `venn` | `callout` | title-line + micro | cell order |
| V201 | `cols 1:1:1` | `heroStat` grad + `dumbbell` + `prosCons` | none | mixed | middle cell weight |
| V202 | `band 1.0 / rest > rest: cols 1.4:1` | `logoWall` 6 across | `marimekko` + `iconList` ink | micro + label-value | strip position |
| V203 | `cols 1.5:1 > right: rows 1:1` | `annotatedPicture` | `heroStat` outline + `noteTiles` | annotation | right split |
| V204 | `rows 1:1` | `milestones` | `textColumns` 3 cols | title-line + paragraph | milestone count |
| V205 | `cols 1:1.4` | `cycle` | `textColumns` 2 cols | micro + paragraph | steps 4-5 |
| V206 | `cols 1.4:1` | `house` | `questionGrid` 1 col | action + question | pillars 3-4 |
| V207 | `rest / foot 0.72` | `orgTree` | `noteTiles` decision rights | action | children 3-5 |
| V208 | `cols 1:1` | `fourBox` | `driverTree` | action + number-led | which side |
| V209 | `rows 1.2:1` | `heatmap` wide | `prosCons` | label-value + action | rows 4-6 |
| V210 | `cols 1.2:1` | `bubbleChart` | `questionGrid` 1 col | micro + question | zones |
| V211 | `band 0.75 / rest` | `verdictStrip` | `dumbbell` | from-to | verdict top |
| V212 | `rest / band 1.0` | `textColumns` 3 cols | `logoWall` 5 across in the band | paragraph + micro | band on top or bottom |
| V213 | `cols 1.3:1` | `slope` | `fourBox` | from-to + action | highlight lines |
| V214 | `rows 1:1.2` | `kpiStrip` grad | `annotatedPicture` | number-led + annotation | KPI 3-4 |
| V215 | `cols 1:1.3` | `statement` left layout | `marimekko` | paragraph + label-value | statement style |
| V216 | `rest / foot 0.5` | `zigzag` full width (6 steps) | `callout` | title-line | 5-6 steps |
| V217 | `cols 1.5:1` | `matrix` 3 cols | `questionGrid` 1 col | label-value + question | bands 3-4 |
| V218 | `cols 1:1` | `photoPanel` stack | `prosCons` | annotation + action | picture side |
| V219 | `rows 1:1` | `driverTree` | `milestones` (when each driver moves) | number-led + title-line | milestones 4-6 |
| V220 | `cols 1.2:1:1` | `textColumns` 1 col + `heatmap` + `questionGrid` 1 col | none | paragraph + label-value + question | cell order |

## W. Case and process structures with pictures (V221-V250)

Structures that winning case-competition and operations-improvement decks repeat: a situation-to-impact summary, personas with a character, yes/no resource grids, fishbone plus Pareto, control charts with formula cards, journeys with an emotion line, risk maps, letter frameworks, market sizing, current-versus-future flows and picture cards. Almost every recipe here carries a 3D asset (`icon: "3d:<name>"`, list in `references/assets3d.json`) or a scene, and a dense slide ends with a `takeaway` strip.

| ID | Grid | Main | Support | Pattern | Pull |
|---|---|---|---|---|---|
| V221 | full | `scqa` 5 rows (situation, complication items, question hi, answer, impact kpis) | none | micro + number-led | which row is hi; 3-4 complication items |
| V222 | `rest / foot 0.8` | `scqa` 4 rows (no impact) | `takeaway` | micro + action | answer row hi instead of question |
| V223 | `rest / foot 0.8` | `persona` x2 side by side | `takeaway` | label-value | 3-5 rows; tagline on/off |
| V224 | `cols 1:1.3` | `persona` x1 | `checkMatrix` (needs vs offer) | label-value + micro | picture left or right |
| V225 | `cols 1.6:1` | `persona` x1 large | `journey` compact (2 rows) | label-value + annotation | stages 4-5 |
| V226 | full | `checkMatrix` with `resultHead` (resource test) | none | micro | rows 4-6; icon per row |
| V227 | `rest / foot 0.8` | `checkMatrix` (us vs competitors, columns = players) | `takeaway` | micro | text cells for prices |
| V228 | `cols 1.75:1` | `fishbone` 4-6 bones with 3D bone icons | `pareto` | micro | bones 4 or 6 |
| V229 | `rest / foot 0.8` | `fishbone` full width | `takeaway` (main root cause) | micro | causes 2-3 per bone |
| V230 | `cols 1:1` | `pareto` | `statusTable` (root cause -> fix) | number-led + action | cut 70 or 80 |
| V231 | `cols 2:1` | `controlChart` | `formulaCard` (defects per million, capability) | number-led | out-of-limit points |
| V232 | `cols 1:1:1` | `formulaCard` x3 (defect rate, capability, sigma level) | none | number-led | which card in the accent |
| V233 | `rows 1:1` | `controlChart` | `kpiStrip` plain (mean, spread, limits) | number-led | limits labelled |
| V234 | full | `journey` 5-6 stages, 2 rows (activity, pain) | none | annotation | feel values; 3D faces |
| V235 | `rest / foot 0.8` | `journey` 4 stages | `takeaway` | annotation + action | rows 1-3 |
| V236 | full | `riskMatrix` 3x3 with list | none | label-value + action | risks 4-6 |
| V237 | `rows 1.6:1` | `riskMatrix` | `gantt` compact (mitigation timing) | action | n 3 or 4 |
| V238 | `cols 1.35:1` | `marketSize` (total, serviceable, obtainable) | `acronym` rows | number-led + title-line | levels 3 |
| V239 | `cols 1:1.3` | `marketSize` | `persona` (who is in the obtainable share) | number-led + label-value | |
| V240 | full | `acronym` cols (coined strategy name, letter per pillar) | none | title-line | letters 3-6; hi pillar |
| V241 | `cols 1:1.6` | `acronym` rows | `imageCards` (one card per pillar) | title-line | |
| V242 | `rows 2.6:1` | `currentFuture` with row icons | `takeaway` | micro | steps 4-6 vs 2-3 |
| V243 | `cols 1.4:1` | `currentFuture` | `iconGrid` (user impact, business value) | micro + title-line | |
| V244 | `rows 3.2:1` | `imageCards` 3-5 (isometric scenes) | `takeaway` | number-led + micro | value tags on/off; hi card |
| V245 | `rows 1:1` | `imageCards` 4 (3D objects) | `processH` chevron (how they connect) | micro | band grad |
| V246 | `cols 1:1.4` | `picture` isometric scene (`cd.asset3d`) | `argumentList` | annotation + action | scene left or right |
| V247 | `band 1.2 / rest` | `kpiStrip` with 3D icons | `scqa` 3 rows | number-led | |
| V248 | `cols 1:1` | `fourBox` with 3D swot icons | `takeaway` under the right column | label-value | |
| V249 | `rest / foot 0.8` | `hubSpoke` with 3D icons (five forces) | `takeaway` | label-value | spokes 5 |
| V250 | `cols 1.2:1` | `logicTree` (question -> issues -> root causes) | `imageCards` 2 (solutions) | question + micro | |

## X. Financial engine (V251-V285)

The financial chapter of a business case: market sizing, unit economics, profit and loss, cash flow, feasibility, scenarios, sensitivity, break-even, funding. **Every number comes from `cd.finModel` / `cd.flex` / `cd.sixSigma` / `cd.capability`**, built once per deck from an assumptions object, so the title, the table, the chart and the takeaway agree. Each recipe shows the formula with its numbers put in, and an assumptions or basis panel when the slide is the first to use a number. Panels are `cd.panel` (bar, tint or num); body text is `cd.bullets`. Words: 150-250.

| ID | Grid | Main | Support | Pattern | Pull |
|---|---|---|---|---|---|
| V251 | `rows 1.9:1` then `cols 1:1:1.1` | `plTable` full ladder, `hi: "ebitda"` | 3 tint panels: margin driver bullets, cost bullets, `assumptions` | number-led + label-value | hi row ebitda or nopat; cumulative / share columns on or off |
| V252 | `cols 1.7:1` | `plTable` short (revenue, gross, ebitda, nopat + their % rows) | `panel` bar with `assumptions` 5-6 rows + `takeaway` | number-led | short or full ladder |
| V253 | `rows 1:1` | `plTable` 6 lines (revenue to ebitda) | `cashflowChart` "fcf" yearly + `panel` num bullets beside it | number-led | which series |
| V254 | `rows 1.05:1`, top `cols 1.55:1` | `panel` num 1 `cashflowChart` cumD | num 2 bullets + num 3 `feasibility` x4 across | number-led + formula | 4 tiles in one row |
| V255 | `cols 1:1` | `cashflowChart` cum (undiscounted) | `feasibility` 2x2 (npv, irr, payback, roi) | number-led | cum or cumD |
| V256 | `rows 1:1.15` | `feasibility` x3 (npv, irr, dpayback) | `plTable` lines fcf-related: ebitda, da, tax, nopat, capex, dwc, fcf | formula + number-led | tiles 3 or 4 |
| V257 | `cols 1.45:1` + foot takeaway | `scenarios` 3 cases + expected-value strip | `tornado` 5-6 drivers ±20% | number-led | hi case; pct 10/20/30 |
| V258 | `rows 1:1` | `scenarios` 3-4 cases | `panel` tint bullets per case trigger + `riskMatrix` mini | number-led + action | 3 or 4 cases |
| V259 | `cols 1.2:1` | `tornado` full height | `panel` num bullets: top two drivers and how to lock them | number-led + action | drivers 5-7 |
| V260 | `cols 1.35:1:1` + foot takeaway | `breakEven` | `formulaCard` x2 (`sixSigma().card`, `capability().card`) | formula | which card first |
| V261 | `cols 1.3:1` | `breakEven` per outlet / per month | `assumptions` (fixed cost lines with basis) + `kpiStrip` units per day | formula + label-value | unit per day or month |
| V262 | `cols 1.75:1` + foot takeaway | `unitEconomics` 2-4 segments, `hi` the winner | `panel` bar bullets "reading per segment" + tint panel "moves" | number-led + action | hi segment; bench 3 |
| V263 | `rows 1.6:1` | `unitEconomics` | `kpiStrip` (ratio, payback months, contribution) per segment | number-led | |
| V264 | `cols 1.35:1` + foot takeaway | `marketSize` total / serviceable / obtainable with formulas in each text | `assumptions` 5-6 rows with basis | number-led + label-value | levels 3 |
| V265 | `cols 1:1:1` | `panel` num x3: market, share, revenue (each with a big number + formula line) | none, `takeaway` under | formula | |
| V266 | `cols 1.4:1` | `driverTree` revenue = volume x price (values from the model) | `plTable` 3 lines (revenue, gross, ebitda) | number-led | depth 2-3 |
| V267 | `rows 1:1` | `waterfall` investment use (land, machines, working capital, reserve = total `capex0`) | `table` funding sources + `takeaway` | number-led | steps 4-6 |
| V268 | `cols 1:1.2` | `stackedBars` revenue by stream per year | `plTable` revenue + gross only + `panel` num bullets | number-led | streams 2-4 |
| V269 | `cols 1.3:1` | `nativeChart` line (revenue vs ebitda, editable) | `feasibility` 2 tiles (npv, irr) stacked | number-led | |
| V270 | full | `table` capex and opex budget (item, qty, unit price, total, basis) with a total row | `takeaway` | label-value | rows 6-9 |
| V271 | `cols 1:1` | `formulaCard` net present value with its put-in steps (from `feasibility` text) | `cashflowChart` dcf yearly | formula | |
| V272 | `rows 1:1` | `plTable` per scenario (base vs downside columns via two models) | `scenarios` 2 cases | number-led | |
| V273 | `cols 1.2:1:1` | `panel` bar `bullets` (problem cost today) | `heroStat` (cost of doing nothing, computed) + `feasibility` 1 tile | number-led + tension | |
| V274 | `rows 2.4:1` | `gantt` rollout by quarter | `kpiStrip` capex per phase (sums to `capex0`) | title-line + number-led | phases 3-4 |
| V275 | `cols 1.5:1` | `heatmap` two-way sensitivity (price x volume grid of NPVs from `flex`) | `panel` num bullets (safe zone, break line) | number-led | grid 4x4 or 5x5 |
| V276 | `cols 1:1` | `columnChart` cost of capital build-up (risk-free + premium = WACC) | `assumptions` with basis + `takeaway` | formula + label-value | |
| V277 | `rows 1:1` | `barCompare` payback by option (2-4 options, each its own model) | `feasibility` per chosen option | number-led | options 2-4 |
| V278 | `cols 1:1:1` | `panel` num x3 each with `cashflowChart` cumD (one per option) | `takeaway` (pick) | number-led | |
| V279 | `cols 1.6:1` | `plTable` P&L for one outlet (unit-level economics) | `breakEven` compact | number-led + formula | |
| V280 | `rows 1:1` | `kpiStrip` grad (NPV, IRR, payback, PI from the model) | `scenarios` 3 cases | number-led | |
| V281 | `cols 1.25:1` | `pareto` of cost lines (from the model's cost split) | `panel` bullets (top two costs and the lever) + `takeaway` | number-led + action | cut 80 |
| V282 | `cols 1:1` | `riskMatrix` with financial triggers ("volume -20%") | `tornado` compact (the same drivers) | label-value + number-led | |
| V283 | `rows 1.2:1` | `table` funding structure (equity, loan, grant, share, cost) | `feasibility` x3 on equity cash flow | label-value + formula | |
| V284 | `cols 1.2:1` | `controlChart` before/after | `formulaCard` (`capability().card`) + cost of poor quality line | number-led + formula | |
| V285 | `cols 1:1:1` | `formulaCard` x3 (`sixSigma` before, after, target) | `takeaway` | formula | which card in the accent |

## Y. Dense case panels (V286-V320)

The slide build that case-competition and industrial-engineering decks use most: **3-5 headed panels**, each with a bold lead, 2-4 evidence bullets with numbers, a picture or chart, and a so-what. Panel heads: `cd.panel` with `style: "bar"` (gradient bar), `"tint"` or `"num"` (numbered lead sentence: "1 Our revenue is diversified...", "2 ...which results in..."). Words: 160-250. Never one panel alone.

| ID | Grid | Main | Support | Pattern | Pull |
|---|---|---|---|---|---|
| V286 | `cols 1:1.05`, left `rows 1:1` + foot takeaway | num 1 problem bullets, num 2 proposal bullets | right: `kpiStrip` outline 3 + num 3 "why now" bullets | number-led + action | executive summary |
| V287 | 2x2 `panel` num 1-4 | each a chart or block + one lead sentence that continues the previous ("...which results in...") | none | tension -> answer chain | which block per quadrant |
| V288 | `cols 1:1` | left: `panel` bar "What?" text + "Why?" 3-4 icon bullets | right: `panel` bar "How?" `processH` 3 steps + "Benefit" `kpiStrip` | title-line + number-led | what/why/how/benefit |
| V289 | `cols 1.5:1` + foot takeaway | `persona` x3 stacked (compact rows) | `table` brand / position / value / insight with logos | label-value | personas 2-3 |
| V290 | `cols 1:1:1` | `panel` bar x3: problem, root cause, fix (each 3 bullets + 3D icon) | `takeaway` | cause -> action | |
| V291 | `rows 1:1` | top `cols 1:1:1:1` `imageCards` (pillars) | bottom `panel` tint `table` (pillar, initiative, owner, KPI) | title-line + label-value | pillars 3-4 |
| V292 | `cols 1.2:1` | `panel` bar `fishbone` | `panel` bar `pareto` + `takeaway` | micro + number-led | |
| V293 | `cols 1:1` | `panel` bar `checkMatrix` (data collection per day) | `formulaCard` (`sixSigma`) + sigma hero | number-led + formula | measure phase |
| V294 | `cols 1.3:1` | `panel` bar `controlChart` | `panel` tint `statusTable` (out-of-control points, cause, action) | number-led + action | |
| V295 | `cols 1:1:1` | `panel` num x3 (define, measure, analyse) each with 3 bullets and a number | `takeaway` | number-led | phase tracker via `chapter` |
| V296 | `rows 1:1.3` | `scqa` 3 rows compact | `panel` bar x3 across (initiatives with value tags) | micro + number-led | |
| V297 | `cols 1:1.4` | `panel` bar `riskMatrix` 3x3 | `table` risk / level / trigger / mitigation / owner / cost + total row | label-value + action | risks 5-8 |
| V298 | `rows 1.3:1` | `gantt` with 3-4 swimlanes (product, price, place, promotion) | `panel` x3 small: risk, mitigation, financial payback number | title-line + number-led | |
| V299 | `cols 1:1` | `currentFuture` | `panel` bar `kpiStrip` (time, cost, error before vs after) + `takeaway` | micro + number-led | |
| V300 | `cols 1.2:1` | `journey` 5 stages with pain row | `panel` num bullets (top 3 pains -> fixes) | annotation + action | |
| V301 | `cols 1:1` | `panel` bar `marketSize` | `panel` bar `logoWall` (players) + share bullets | number-led + micro | logos for every brand |
| V302 | `cols 1:1:1` | `panel` bar x3 competitor profiles (logo, position, price, strength, weakness) | `checkMatrix` us vs them under | label-value | players 3 |
| V303 | `rows 1:1` | `panel` bar `acronym` cols (coined strategy) | `panel` tint `table` (pillar, action, KPI, quarter) | title-line | letters 3-5 |
| V304 | `cols 1.4:1` | `panel` bar `annotatedPicture` (3D scene with callouts) | `panel` num bullets + `kpiStrip` | annotation + number-led | |
| V305 | `cols 1:1:1:1` | `panel` tint x4 KPI tree (north star -> 3 inputs) | `driverTree` compact under | number-led | |
| V306 | `rows 1:1` | `panel` bar `fourBox` SWOT with 3 bullets each | `panel` tint `prosCons` "so what" (strategies SO/WT) | label-value + action | |
| V307 | `cols 1.3:1` | `panel` bar `hubSpoke` (ecosystem, logos) | `panel` bar bullets "spillover benefits" with numbers + `takeaway` | number-led | |
| V308 | `cols 1:1` | `panel` num `quoteWall` (interview voices) | `panel` num `barRank` (how many said it) | quote + number-led | quotes from the source only |
| V309 | `cols 1.2:1:1` | `panel` bar `table` survey result | `panel` bar `columnChart` + `panel` tint bullets | number-led | |
| V310 | `rows 1:1` | `panel` bar `processH` chevrons (how the solution works) | `panel` bar x3 (benefit per stakeholder with numbers) | title-line + number-led | |
| V311 | `cols 1:1.3` | `panel` bar `orgTree` (who runs it) | `panel` bar `table` (role, headcount, monthly cost, total) | label-value + number-led | cost feeds opex |
| V312 | `cols 1:1` | `panel` bar `milestones` (12-36 months) | `panel` bar `kpiStrip` + bullets (targets per milestone) | number-led | |
| V313 | `cols 1.5:1` | `panel` bar `heatmap` (segment x need) | `panel` num bullets (white space to attack) | label-value + action | |
| V314 | `rows 1:1` | `panel` bar `imageCards` 4 (features) | `panel` tint `unitEconomics` 2 segments | micro + number-led | |
| V315 | `cols 1:1:1` | `panel` num x3: "1 revenue streams" `stackedBars`, "2 payback" `cashflowChart`, "3 feasibility" `feasibility` 2 tiles | `takeaway` | number-led chain | financial summary |
| V316 | `cols 1:1` | `panel` bar `slope` (before -> after per metric) | `panel` bar `formulaCard` (improvement %) | from-to + formula | |
| V317 | `cols 1.25:1` | `panel` bar `bubbleChart` (attractiveness x ability, size = market) | `panel` tint bullets per bubble + `takeaway` | number-led | |
| V318 | `rows 1.2:1` | `panel` bar `zigzag` 5 steps (implementation) | `panel` x3: cost, owner, KPI | title-line + label-value | |
| V319 | `cols 1:1:1` | `panel` bar `persona` + `panel` bar `journey` 3 stages + `panel` bar `imageCards` 2 (solutions) | `takeaway` | label-value + annotation | |
| V320 | 2x3 grid | `panel` tint x6 (each one number + one line + 3D icon): the impact board | `takeaway` | number-led | 6 tiles; hi one tile |

## Planning a deck with the catalog

0. Pick the storyline first (`references/storylines.md`): the order comes from the context, the recipes come after. Then pick title forms and item patterns per slide (`references/content.md`).
1. Name each slide's content shape, then shortlist 2-3 recipes from its group.
2. Pick the one whose grid differs most from the previous slide.
3. Write the plan line: `slide n -> V0xx, pulled: <two or more pulls>, brands: <list> -> logos`.
4. Check: at least two recipes from group T in decks of 6+ slides, no recipe twice, no grid family twice in a row, at least three heading styles across the deck, every brand has a logo file.
5. Recipes from different groups can be merged when a slide has two shapes, for example the main block of V052 with the support block of V087.
