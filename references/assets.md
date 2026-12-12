# Finding real assets: logos, product screenshots, photos

Rule 12 makes logos mandatory for every brand named. This file says where to look, in which order, and how to keep what you found for the next deck. **Never invent a URL**: every URL you pass to `get_asset.py` must come from a search result or from one of the verified patterns below. If a pattern returns 404 or an error page, move to the next source.

## 1. Check the cache first

```bash
python3 -I "$SK/scripts/logo_cache.py" get "<brand>"     # exit 0: cached files and their original source
python3 -I "$SK/scripts/logo_cache.py" list
```
Look at a cached file again before using it, and credit its **original** source in the source line.

## 2. Logo sources, in order

| # | Source | Pattern (verified to work) | Good for |
|---|---|---|---|
| 1 | Official press kit or brand page | from WebSearch: `"<brand> press kit logo"`, `"<brand> brand assets"` | Exact current logo; often SVG |
| 2 | Wikimedia Commons file | `https://commons.wikimedia.org/wiki/Special:FilePath/<File_name>?width=1000` | Most companies, institutions, programmes |
| 3 | Wikimedia Commons search (find the file name) | `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=<brand>%20logo&srnamespace=6&format=json` | When you don't know the exact file name |
| 4 | Simple Icons (single-colour marks) | `https://cdn.simpleicons.org/<slug>` (slug = lowercase name, no spaces) | Software, apps, languages. Some brands were removed (for example Oracle, Workday): a 404 means move on |
| 5 | logotyp.us | `https://logotyp.us/file/<brand>.svg` | Full wordmarks of larger companies |

SVG is fine: `get_asset.py` rasterises it.

### Mark versus wordmark
Many brands need two files (rule 12):
- **mark** (square symbol): for `icon` slots, rings and small tiles. Wide wordmarks shrink to nothing in a ring, and `icon()` warns when a logo wider than 1.8:1 is used as an icon.
- **logo** (full wordmark): for `logoWall`, `assetStrip`, `picture`, and anywhere width is available.

Register both so the next deck finds them:
```bash
python3 -I "$SK/scripts/get_asset.py" "<url>" /scratch/assets/coupa-mark.png --brand Coupa --kind mark
python3 -I "$SK/scripts/get_asset.py" "<url>" /scratch/assets/coupa.png      --brand Coupa --kind logo
```
Downloads are also cached by URL (`~/.cache/casedeck/assets/raw`), so a second run costs no network time.

## 3. Product screenshots (software, apps, platforms)

A tool-heavy deck needs one real product view per four slides (rule 12 quota). In order:
1. **Wikimedia Commons**: search `"<product> screenshot"` in the Commons search API above (`srnamespace=6`). Free-licence screenshots exist for many products.
2. **Official product or documentation pages**: WebSearch `"<product> dashboard screenshot"`, then open the page and take the direct image URL. Credit the site.
3. **Nothing usable?** Draw a generic, clearly illustrative UI with `svgAsset` (rule 12b: "visual generated for this deck"), never a fake screenshot carrying the vendor's logo or name.

Process screenshots with `--mode keep` (no background removal) and place them with `photoPanel`, `annotatedPicture` or `picture`.

## 4. Photos of subjects

Products, places, dishes, equipment: Wikimedia Commons first, then free-licence sites. No private people, no watermarked stock, no photos that suggest who made the deck. Use `--mode auto` (it picks subject lift for busy backgrounds) and look at the cut-out.

## 5. Credit line

Name only where the file actually came from, after the document source:
`Source: <document>, chapter 4. Logos: Wikimedia Commons, Coupa press kit. Screenshot: Wikimedia Commons.`

## 6. 3D asset library (icons, characters, isometric scenes)

The look that strong case decks share: glossy 3D clay icons, cartoon characters for personas and isometric scenes for places and processes. casedeck has its own library of these, **generated for casedeck** (no brands, no real people), listed in `references/assets3d.json` (name, style, subject, tags).

- **Use:** `icon: "3d:lightbulb"` anywhere an icon goes (rings, rows, cards, takeaway, fishbone bones); `cd.asset3d("iso-warehouse", 512)` gives the PNG path for `picture`, `photoPanel`, `imageCards`, `persona`. Pick by the tags column: `grep -i "<idea>" references/assets3d.json`.
- **Where the files are:** `~/.cache/casedeck/assets3d/{512,256,128}/<name>.png`, white removed and trimmed. `icon()` picks the size that stays sharp.
- **Missing files:** the build stops with the command to run. Render them with `python3 scripts/gen_assets3d.py --only <names> --budget <neurons left today>` (Cloudflare Workers AI, FLUX.2 klein 4B, about 95 neurons per image; credentials in `~/.config/casedeck/cloudflare.env`). Read today's use on the Workers AI dashboard first and keep the run well under the free 10,000.
- **New subjects:** add a row to `references/assets3d.json` (style `icon`, `person` or `iso`; subject in plain words, no brand, no real person), render it, look at the PNG before using it.
- **Credit:** "Visual dibuat untuk deck ini" / "visual generated for this deck" in the source line. Never present a 3D asset as a photo or as a real product.
- **Mix with logos and photos, not instead of them:** a brand still gets its official logo (rule 12); a 3D asset illustrates an idea, a role or a place.

## 7. When nothing is found

Try at least two queries and two sources per brand. Still nothing: use the Tabler icon, finish the deck, and list the missing logo in the delivery message.
