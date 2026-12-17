// NODE_PATH=~/.cache/casedeck/node_modules node tests/benchmark-qa.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createDeck } = require('../scripts/casedeck');

async function test() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'benchmark-qa-'));
  const file = path.join(dir, 'test.pptx');
  const run = (...flags) => spawnSync(process.execPath, [path.join(__dirname, '../scripts/qa.js'), file, ...flags], { encoding: 'utf8' });
  try {
    const deck = createDeck({ total: 2 });
    for (const subtitle of ['', 'Remove this subtitle']) {
      const slide = deck.slide({ title: 'References', subtitle });
      slide.addText('Example. (2025). Annual report. https://example.org/PDF', { x: 0.55, y: 1.7, w: 11, h: 0.4, fontSize: 11 });
    }
    await deck.save(file);
    const normal = run();
    assert.equal(normal.status, 1);
    assert.match(normal.stdout, /thin slide/);
    const refs = run('--benchmark', '--references', '1,2');
    assert.equal(refs.status, 1);
    assert.match(refs.stdout, /slide 2: omit the reference subtitle/);
    assert.doesNotMatch(refs.stdout, /ERROR slide 1:|thin slide|loose text/);
  } finally {
    if (fs.existsSync(file)) fs.unlinkSync(file);
    fs.rmdirSync(dir);
  }
}
test().catch((err) => { console.error(err); process.exitCode = 1; });
