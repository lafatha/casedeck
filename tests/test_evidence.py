"""Run with python3 -B tests/test_evidence.py. All reports are synthetic."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

import pymupdf as pdf

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from evidence import process


class EvidenceTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.manifest = self.root / 'records.json'
        self.row = dict(id='hiring', file='report.pdf', page=2, slide=1,
                        url='https://example.org/a.pdf?v=1#old',
                        clip=[20, 20, 240, 65], anchor='eligible roles')
        with pdf.open() as report:
            report.new_page()
            page = report.new_page()
            page.insert_text((30, 45), '25 of 50 eligible roles filled internally')
            page.set_rotation(90)
            report.save(self.root / 'report.pdf')

    def run_rows(self, *rows, **opts):
        self.manifest.write_text(json.dumps(rows))
        return process(self.manifest, **opts)

    def test_source_guards(self):
        for change in [dict(page=0), dict(page=1), dict(clip=[-1, 20, 50, 90]),
                       dict(anchor='wrong figure'), dict(id='../x'), dict(url='file:///tmp')]:
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.run_rows({**self.row, **change})
        with self.assertRaisesRegex(ValueError, 'duplicate'):
            self.run_rows(self.row, self.row)

    def test_linked_clip_and_missing_rows(self):
        out = self.root / 'clips'
        record, = self.run_rows(self.row, out=out)
        self.assertEqual(record['url'], 'https://example.org/a.pdf?v=1#page=2')
        image = out / record['image']
        self.assertFalse(pdf.Pixmap(str(image)).is_unicolor)
        deck = self.root / 'export.pdf'
        with pdf.open() as doc:
            page = doc.new_page(width=800, height=400)
            rect = pdf.Rect(450, 100, 760, 300)
            page.insert_image(rect, filename=str(image))
            page.insert_link({'kind':pdf.LINK_URI,'from':rect,'uri':record['url']})
            doc.save(deck)
        self.run_rows(self.row, check_pdf=deck)
        with self.assertRaisesRegex(ValueError, 'missing linked excerpt'):
            self.run_rows(self.row, dict(self.row, id='second'), check_pdf=deck)
        with self.assertRaisesRegex(ValueError, 'missing linked excerpt'):
            self.run_rows(dict(self.row, url='https://example.org/wrong.pdf'), check_pdf=deck)


if __name__ == '__main__':
    unittest.main()
