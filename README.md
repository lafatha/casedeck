# Casedeck: a consulting-grade slide deck skill for Claude Code

Turn a document chapter, or just a topic, into **packed, minimalist, consulting-style PowerPoint slides**. Real logos, real photos, editable charts, no slop.

![Example slide](examples/heart-monitoring/slide-3.png)

## Install (1 minute)

**1. Clone into your skills folder**

```bash
git clone https://github.com/lafatha/casedeck ~/.claude/skills/casedeck
```

**2. Install the dependencies** (goes to `~/.cache/casedeck`, not into the skill)

```bash
~/.claude/skills/casedeck/scripts/setup.sh
```

**3. Use it in Claude Code**

```
/casedeck 8 slides on procurement transformation with Coupa, navy accent
```

That's it. Claude asks a few questions, shows you the storyline, then builds the `.pptx`.

## Evidence-backed benchmarks

For company KPI comparisons, see [the benchmark workflow](references/benchmark.md).
It covers linked citations under logos, optional right-column PDF excerpts,
APA 7 references and validation. Only the excerpt helper needs `pymupdf`.

## Example prompts

```
/casedeck report.pdf chapter 4, 5 slides
/casedeck benchmark KPI antar perusahaan, cara ukur, PIC dan frekuensi jika ada, screenshot sumber di kanan, PPT dan PDF
/casedeck make a test deck, medical thing, needs illustration
/casedeck 10 slides SAP migration business case, use my template client.potx
/casedeck quick 4 slides from interview-notes.md, no images
```

## How it works

| Step | What you see |
|---|---|
| 1. **Asks first** | 4 quick questions: content source, deck size, look, images. Each has a recommended answer. |
| 2. **Ghost deck** | The storyline and every slide title. You approve it before anything is built. |
| 3. **Finds assets** | Official logos and photos for every brand named, background removed. |
| 4. **Builds and checks** | Builds the deck, runs automatic QA, renders every slide and fixes what it finds. |
| 5. **Delivers** | A `.pptx` in your folder, plus a short slide-by-slide summary. |

## Example deck

Prompt: `/casedeck make a test deck, medical thing, needs illustration` (8 slides, health blue)

| | |
|---|---|
| ![](examples/heart-monitoring/slide-1.png) | ![](examples/heart-monitoring/slide-2.png) |
| ![](examples/heart-monitoring/slide-4.png) | ![](examples/heart-monitoring/slide-5.png) |
| ![](examples/heart-monitoring/slide-6.png) | ![](examples/heart-monitoring/slide-8.png) |

## What you get

- **Consulting look:** square boxes, gradient header bars, line icons, one accent colour, Arial.
- **Every slide is different:** 56 blocks and 220 layout recipes, and the order follows the story.
- **Real assets:** brand logos and photos found automatically, or illustrations drawn in your palette.
- **Editable:** native PowerPoint charts, speaker notes and footnotes.
- **Your brand on request:** client template colours, font and logo, or a saved style.
- **Self-checking:** titles must state conclusions, and QA catches overflow, tiny text and missing logos.

## Requirements

- Node.js 18+
- Python 3 with Pillow
- Keynote (macOS) or LibreOffice, for previewing slides

<details>
<summary><b>Files and advanced usage</b></summary>

| Path | What it is |
|---|---|
| `SKILL.md` | Rules and workflow Claude follows |
| `scripts/casedeck.js` | Block library: `createDeck`, 56 blocks, `nativeChart`, `readData`, notes, footnotes, style profiles |
| `scripts/plan_check.js` | Checks the plan: story logic, variety, rhythm. `--ghost` prints the storyline |
| `scripts/qa.js` | Automatic checks on a built `.pptx` |
| `scripts/get_asset.py` | Downloads an image, removes its background, caches it |
| `scripts/template_extract.py` | Client template -> brand colours, font, logo |
| `scripts/logo_cache.py` | Logos saved from earlier decks |
| `scripts/render.sh` | Renders a `.pptx` to PNGs |
| `references/` | Layouts, 220 variants, storylines, content patterns, asset sources |
| `templates/` | Parts gallery and a starter spec with `--only` previews |
| `tests/run.sh` | Snapshot tests for every block (`--update` to accept changes) |

Working files (specs, assets, renders) never go inside the skill folder.

</details>
