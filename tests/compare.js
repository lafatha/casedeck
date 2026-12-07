// compare.js - pixel diff of rendered slides against the baseline. Usage: node compare.js <render_dir> <baseline_dir> [threshold]
// Both images are scaled to 480 px wide and greyed; the mean absolute difference (0-255) above the threshold fails.
const fs = require("fs"), path = require("path"), sharp = require("sharp");
const [dir, base, th = "2.5"] = process.argv.slice(2);
(async () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
  let fail = 0;
  for (const f of files) {
    const b = path.join(base, f);
    if (!fs.existsSync(b)) { console.log(`  new   ${f} (no baseline; run with --update)`); fail++; continue; }
    const load = (p) => sharp(p).resize(480, 270, { fit: "fill" }).greyscale().raw().toBuffer();
    const [x, y] = await Promise.all([load(path.join(dir, f)), load(b)]);
    let d = 0; for (let i = 0; i < x.length; i++) d += Math.abs(x[i] - y[i]);
    const m = d / x.length, bad = m > +th;
    if (bad) fail++;
    console.log(`  ${bad ? "DIFF " : "ok   "} ${f}  ${m.toFixed(2)}`);
  }
  console.log(fail ? `${fail} slide(s) changed or new` : "all slides match the baseline");
  process.exit(fail ? 1 : 0);
})();
