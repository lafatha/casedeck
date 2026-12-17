#!/usr/bin/env python3
"""Crop cited PDF passages and check linked right-column images in an export."""
import argparse
import json
import re
from contextlib import ExitStack
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

import pymupdf as pdf


def page_url(url, page):
    parts = urlsplit(url)
    if parts.scheme not in ('https', 'http') or not parts.hostname:
        raise ValueError('expected an HTTP(S) publication URL')
    return urlunsplit(parts._replace(fragment=f'page={page}'))


def page_at(doc, number):
    if type(number) is not int or not 1 <= number <= len(doc):
        raise ValueError(f'invalid page {number} in {doc.name}')
    return doc[number - 1]


def check_images(deck, records):
    # A caption or logo hyperlink does not count. Match the centre of each
    # right-column image to a link and consume each placement only once.
    targets = {}
    for row in records:
        n = row['slide']
        if n not in targets:
            page = page_at(deck, n)
            links = page.get_links()
            targets[n] = []
            for image in page.get_image_info():
                rect = pdf.Rect(image['bbox'])
                centre = (rect.tl + rect.br) / 2
                if centre.x > page.rect.width / 2:
                    targets[n].append({link.get('uri') for link in links if centre in link['from']})
        for i, urls in enumerate(targets[n]):
            if row['url'] in urls:
                targets[n].pop(i)
                break
        else:
            raise ValueError(f"{row['id']}: missing linked excerpt on slide {n}")


def process(manifest, out=None, check_pdf=None):
    rows = json.loads(manifest.read_text(encoding='utf-8'))
    if not isinstance(rows, list) or not rows:
        raise ValueError('expected a nonempty JSON array')
    records, documents, ids = [], {}, set()
    with ExitStack() as stack:
        for item in rows:
            key = item['id']
            if not re.fullmatch(r'[A-Za-z0-9_-]+', key) or key in ids:
                raise ValueError(f'invalid or duplicate excerpt id: {key}')
            ids.add(key)
            path = (manifest.parent / item['file']).resolve()
            if path not in documents:
                documents[path] = stack.enter_context(pdf.open(path))
            doc = documents[path]
            if not doc.is_pdf or doc.needs_pass:
                raise ValueError(f'{key}: expected a readable PDF')
            pg = page_at(doc, item['page'])
            rect = pdf.Rect(item['clip'])
            if rect.is_empty or not (pg.rect * pg.derotation_matrix).contains(rect):
                raise ValueError(f'{key}: crop outside page or empty')
            anchor = ' '.join(item.get('anchor', '').split()).casefold()
            text = ' '.join(pg.get_text(clip=rect).split()).casefold()
            if anchor and anchor not in text:
                raise ValueError(f'{key}: anchor not in crop')
            if not anchor and item.get('scan') is not True:
                raise ValueError(f'{key}: supply an anchor or mark a scan for manual review')
            records.append(dict(item, url=page_url(item['url'], item['page']), image=key+'.png'))
        if check_pdf:
            check_images(stack.enter_context(pdf.open(check_pdf)), records)
        if out:
            out.mkdir(parents=True, exist_ok=False)
            for row in records:
                doc = documents[(manifest.parent / row['file']).resolve()]
                pg = page_at(doc, row['page'])
                clip = pdf.Rect(row['clip']) * pg.rotation_matrix
                scale = min(1600 / clip.width, 1600 / clip.height, 8)
                pg.get_pixmap(clip=clip, matrix=pdf.Matrix(scale, scale)).save(out / row['image'])
            (out / 'index.json').write_text(json.dumps(records, indent=2), encoding='utf-8')
    return records


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('--out', type=Path, help='new directory for PNGs and index.json')
    parser.add_argument('--check-pdf', type=Path, help='exported presentation PDF')
    args = parser.parse_args()
    if not args.out and not args.check_pdf:
        parser.error('specify --out or --check-pdf')
    try:
        records = process(args.manifest, args.out, args.check_pdf)
    except (KeyError, TypeError, ValueError, OSError, RuntimeError) as err:
        parser.error(str(err))
    print(f'{len(records)} excerpts; {sum(not r.get("anchor") for r in records)} require manual scan review')
