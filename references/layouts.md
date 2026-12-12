# Casedeck layout catalog

Canvas 13.333 × 7.5 in. Content area **x 0.55 -> 12.78 (w 12.23), y 1.58 -> 6.5** (`cd.CONTENT`).
The source line (bottom-left, the ONLY thing there) and the page number (bottom-right) sit at y 6.8. Both are drawn by `deck.slide()`.
Blocks do not shrink text, so cut words until the render fits.

**Recipes:** `references/variants.md` holds 250 ready-to-pull slide recipes (V001-V250) built from the blocks and dials below. Plan with recipe IDs, then use this file for the details.

**How to use this file:** start from what the content *is* (section 1). Pick blocks for that, cut the slide with the grid helpers (section 2), then turn the dials (section 4) so no two slides look alike. The gallery (section 6) is a parts bin to take pieces from. It is never a menu of finished slides.

## 1. Start from the content shape, not from a recipe

| The content is... | Candidate blocks (rotate between them) |
|---|---|
| The whole storyline on one slide (executive summary) | `argumentList` (one row emphasised), `verdictStrip` |
| One number that matters most | `heroStat`, `kpiStrip` (grad), `callout` under a chart |
| A few headline numbers | `kpiStrip` (tint, outline, grad, plain), `numberStrip`, `verdictStrip` |
| A ranking or a share | `barRank`, `columnChart`, `table` with `hiCol`, `stackedBars` (mix per group) |
| A trend over time | `columnChart`, `barCompare` |
| Before vs after, plan vs actual | `barCompare`, `slope`, `sideBySide`, `butterfly`, `table` |
| A bridge from one total to another | `waterfall` |
| Steps, phases, routine | `processH` (ring, num, chevron), `timeline`, `gantt` |
| Causes leading to a result | `chain`, `flowRows`, `logicTree` |
| One problem broken into parts | `logicTree`, `cardGrid`, `flowRows` |
| Options compared on criteria | `matrix`, `table`, `scoreGrid`, `quadrant`, `bubbleChart` (two axes + size), `heatmap` |
| Levels, segments, drop-off | `pyramid` (or `funnel: true`), `barRank`, `stairs` (maturity) |
| A strategy with workstreams and enablers | `house` (roof, pillars, foundation) |
| Readiness or intensity across a grid | `heatmap`, `scoreGrid` |
| Capabilities, features, principles (4-8 items) | `iconGrid`, `cardGrid` |
| A product, tool, place or object people should see | `photoPanel` (real photo or screenshot), `picture` |
| An ecosystem: tools, integrations, partners | `logoWall`, `assetStrip`, `hubSpoke` with logos |
| Where two or three ideas meet | `venn` |
| Dated events, progress to date | `milestones`, `gantt`, `timeline` |
| One claim that carries the slide | `statement` (with 2-4 proof points) |
| Who decides, governance bodies | `orgTree` |
| A loop that repeats (flywheel, review rhythm) | `cycle` |
| A value built from drivers (price x volume, rate x base) | `driverTree` |
| Size and mix at once | `marimekko` |
| Gap between two values per row (today vs target, us vs benchmark) | `dumbbell`, `slope` |
| A screen or picture that needs explaining | `annotatedPicture` |
| Arguments for and against one option | `prosCons` |
| Four lenses on one subject (strengths, weaknesses, opportunities, threats) | `fourBox` |
| Options between two poles | `spectrum` |
| A narrative that needs sentences, not bullets | `textColumns` |
| The questions the audience will ask | `questionGrid` |
| A vertical story of steps | `zigzag`, `timeline` |
| Parties around one subject | `hubSpoke`, `cardGrid`, `table` |
| Have / don't-have | `statusTable`, `scoreGrid` |
| Parts of a proposal | `stackPanel`, `iconList`, `cardGrid` |
| Money or effort by source | `iconList` with values + total, `waterfall`, `barRank` |
| What people said | `quoteWall` (1-3 columns) |
| Caveats, open questions | `noteTiles`, `callout` outline, `noteBox` |
| Summary / takeaways | `butterfly`, `table`, `verdictStrip` (top **or** bottom) |
| The so-what under a dense slide | `takeaway` (dashed accent strip, 3D icon on the left) |
| Situation, complication, question, answer, impact | `scqa` |
| Who the customer is | `persona` (3D character + behaviour, pain, goal, needs) |
| Resources or players tested yes/no | `checkMatrix` (with `resultHead` for the consequence) |
| Root causes of one problem | `fishbone` (3D bone icons), then `pareto` for which causes matter |
| Is the process stable, how many defects | `controlChart`, `formulaCard` (defects per million, capability, sigma) |
| What a customer goes through | `journey` (emotion line with 3D faces) |
| Risks with likelihood and impact | `riskMatrix` |
| A coined strategy name, letter per pillar | `acronym` |
| How big the market is | `marketSize` |
| Today's flow versus the redesign | `currentFuture` |
| Services, features or pillars that people should see | `imageCards` (3D objects or isometric scenes) |

## 2. Grid helpers: cut and pull the slide

```js
const { CONTENT: C, cols, rows, rowsFixed } = cd;
const [l, r]       = cols(C, [1, 2]);              // 1:2 split, gap 0.25
const [a, b, c]    = cols(C, [1, 1, 1.2]);         // three columns
const [top, bot]   = rows(C, [1.1, 1]);            // stacked by weight
const [k, mid, ft] = rowsFixed(C, [0.92, null, 0.5]); // fixed band, flexible middle, fixed footer
const [ml, mr]     = cols(mid, [1.6, 1]);          // nest freely
```

```
S1 SPLIT 1:2     S2 SPLIT 2:1     S3 THIRDS        S4 BAND + SPLIT
S5 FULL+FOOTER   S6 TOP+BOTTOM    S7 SPLIT+FOOTER  S8 HERO + STACK
S9 L-SHAPE       S10 CENTRE       S11 2×2 CELLS    S12 SIDEBAR RIGHT
```
Change the weights between slides (1:1, 1:2, 2:1, 1.3:1, 1:1:1.2...).

## 3. Block catalog (data shapes are in each block's header comment in `scripts/casedeck.js`)

- **Data:** `kpiStrip(s,r,items,{style})`, `numberStrip`, `heroStat`, `barRank`, `columnChart`, `barCompare`, `waterfall`, `table`, `scoreGrid`, `matrix`, `statusTable`
- **Flow and structure:** `processH`, `timeline`, `gantt`, `chain`, `flowRows`, `logicTree`, `pyramid`, `quadrant`, `hubSpoke`, `sideBySide`
- **Text:** `cardGrid`, `stackPanel`, `iconList`, `quoteWall`, `butterfly`, `verdictStrip`, `noteTiles`, `callout`, `picture`, `assetStrip`
- **Consulting staples (v3):** `argumentList` (executive summary), `house` (strategy temple), `heatmap`, `stackedBars`, `bubbleChart`, `slope`, `stairs`, `iconGrid`
- **More shapes (v4):** `venn`, `milestones` (alternating above and below a line), `statement` (big claim + proofs), `orgTree` (top-down governance), `cycle` (loop of 3-6 steps), and the `arrowLine` primitive
- **New structures (v5):** `driverTree`, `marimekko`, `dumbbell`, `annotatedPicture` (numbered marks on a real screenshot), `prosCons`, `fourBox`, `spectrum`, `textColumns` (editorial), `questionGrid`, `zigzag`
- **Editable charts (v6):** `nativeChart(s, r, {type: "col"|"bar"|"line"|"area"|"stacked"|"stacked100", categories, series, highlight})` is a real PowerPoint chart the client can edit ("Edit data"), styled in the deck palette and font. Use it when the numbers will be updated or reused; feed it from `cd.readData(file)` when the user gave a spreadsheet. Keynote previews it blank, so check it with qa.js and in PowerPoint
- **Real assets (v3):** `photoPanel` (framed photo or screenshot + caption + points), `logoWall` (logo tiles with name and role)
- **Centring:** every block centres its content in its cell. For custom drawing, use `cd.vstack(s, rect, [{icon, k}, {text, pt, bold}])`, which centres an icon/title/text stack in any rect.

## 4. The dials: same block, different look

Turn at least two dials on every slide.

| Dial | Values |
|---|---|
| `head` (most panel blocks) | `grad`, `tint`, `ink`, `line`, `none` |
| `table.headStyle` | `line`, `grad`, `tint`, `ink` |
| `kpiStrip` `style` | `tint`, `outline`, `grad`, `plain` |
| `heroStat` `style` | `grad`, `tint`, `outline` |
| `processH` `marker` | `ring`, `num`, `chevron` |
| `cardGrid` `mark` | `num`, `ring`, `fill` |
| `iconGrid` `style` | `outline`, `tint`, `plain` |
| `argumentList` `emphasis` | index of the row in gradient, or -1 |
| `stackedBars` `percent` | 100% mix or absolute stacks |
| Orientation | vertical (`timeline`, `chain`) or horizontal (`processH`) |
| Emphasis | `highlight`, `emphasis`, `hiCol` |
| Position | takeaways top or bottom; sidebar left or right |
| Density | 3 vs 5 items, 2 vs 3 columns |

Across one deck, use at least three heading styles, and never the same grid on two slides in a row.

## 5. Remix rules (anti-clone)

1. Never rebuild a gallery slide or a reference slide as it is. Change at least two of these: main block, grid weights, heading style, takeaway position, item count.
2. Every slide gets a different main block, and no block combination repeats.
3. No repeated grid on two slides in a row.
4. With a reference deck, copy its density, colours and feel, not its block sequence. If the plan maps 1:1 onto the reference's slides, redo the plan.
5. Slide order comes from a storyline in `references/storylines.md`, chosen from the context (proposal, diagnostic, business case, selection...), with its variant and bends. Never the same order as a previous deck.
6. Before building, write the plan as `slide: content shape -> main block + grid + head`, then check it against rules 1-5.
7. **Rhythm:** alternate weight (text, visual, data), direction (horizontal, vertical, radial, grid), emphasis position and panel layout from slide to slide. Dense is the default, light slides at most one in five (storylines.md section 4, SKILL.md rule 3 word budget).
8. **Content variety:** vary title forms, item patterns, item counts and text length (`references/content.md`).
9. Run `scripts/plan_check.js` on the plan; it enforces 1-8 and the quotas.

## 6. Gallery index (`templates/gallery-spec.js`)

| # | Content shape | Grid | Blocks (dials) |
|---|---|---|---|
| G01 | dominant number + ranking | cols [1,1.9] + footer | heroStat (grad) · barRank (line) · callout (outline) |
| G02 | phases + conditions | band + rest | processH (chevron) · cardGrid 3 cols (ring) |
| G03 | options on two axes | cols [1.35,1] | quadrant · stackPanel (line) |
| G04 | bridge between totals | full + strip | waterfall (tint) · numberStrip |
| G05 | options × attributes | full + tiles | table (ink, hiCol) · noteTiles |
| G06 | problem broken down | full + footer | logicTree · callout |
| G07 | now vs target | main + KPI band | sideBySide · kpiStrip (outline) |
| G08 | trend + voices | cols [1.2,1] | columnChart (line) · quoteWall 1 col |
| G09 | plan over time | full + footer | gantt · callout (outline) |
| G10 | parties around subject | centre + band | hubSpoke · noteBox |
| G11 | options scored + verdict | cols [1.9,1] | scoreGrid · heroStat (tint) |
| G12 | levels + moving up | cols [1.25,1] | pyramid (line) · iconList (tint) |
| G13 | drop-off + before/after | cols [1,1.35] | pyramid funnel · barCompare |
| G14 | diagnosis, remixed | grad KPI + cols [1.6,1] | kpiStrip (grad) · flowRows (ink) · statusTable (line) |
| G15 | 3 items × aspects | full + footer | matrix 3 cols · callout |
| G16 | voices + process | rows [1.1,1] | quoteWall 3 cols (tint) · processH (num) |
| G17 | metric pairs | full + tiles | barCompare · noteTiles |
| G18 | money by source + trend | cols [1,1.15] | iconList + total · columnChart |
| G19 | three narrow panels | cols [1,1,1.1] | timeline (line) · chain (tint) · statusTable (ink) |
| G20 | summary | table + verdict at bottom | butterfly · verdictStrip |

`picture` and `assetStrip` need real files. Place them in any free cell.

## 7. Marks, banned shapes, primitives

- **Arrows and dashes:** write "->" (or `arrowMark` "|>") and plain hyphens only.
- **Banned:** single-edge accent stripes, rounded rectangles, pills, shadows, accent underlines. The `line` heading uses a black full-width rule, which is allowed.
- **Allowed shapes:** rectangles, block arrows, chevrons and pentagons, circles.
- **Primitives:** `T`, `box`, `hline`, `vline`, `line2`, `header`, `blockHead`, `ring`, `picture`, `numSquare`, `icon`, `grad`, `noteBox`, `twoLine`, `arrowMark`.
- **Icons:** Tabler names from react-icons/tb. A wrong name throws `Unknown Tabler icon`.
- **Palettes:** `red`, `navy`, `green`, `purple`, `orange`, or `{main, light, deep, tint}`.
