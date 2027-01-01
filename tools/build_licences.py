#!/usr/bin/env python3
"""Writes the licence lists of the borrowed pictures for programs.

Makers, licences and links stand in assets/photos/<country>/photos.json and in data/flags.json. This
tool copies them into three files named REUSE.toml, one beside each group of pictures, in the format
of https://reuse.software/. Nothing is decided here: to correct a credit, correct the data and run

    python3 tools/refresh.py
"""

import json
import posixpath

import atlas


# REUSE-IgnoreStart
HEAD = """# Maker, licence and original of every {what} in this folder.
# Written by tools/build_licences.py from {source}: correct the credit there, not here.

version = 1
"""
ENTRY = """
# {note}
[[annotations]]
path = {path}
SPDX-FileCopyrightText = {maker}
SPDX-License-Identifier = "{spdx}"
"""
# REUSE-IgnoreEnd

NOBODY = ('', 'Unknown author')


def entry(path, title, maker, licence, url):
    spdx = atlas.licence(licence)[0]
    free = licence in ('Public domain', 'No restrictions')
    by = f', by {maker}' if free and maker not in NOBODY else ''  # no copyright, but the maker is still named
    note = f'{title}{by}, {url}'.replace('\n', ' ')
    return ENTRY.format(
        note=note,
        path=json.dumps(path, ensure_ascii=False),
        maker=json.dumps('NONE' if free else maker, ensure_ascii=False),
        spdx=spdx,
    )


def build():
    """{path: text} of the three files."""
    photos, old, arms = {}, {}, {}
    for iso in atlas.world()['order']:
        for p in atlas.photos(iso):
            path = posixpath.normpath(f'{iso}/{p["f"]}')  # ../IR/tool-1.webp borrows from a neighbour
            photos.setdefault(path, entry(path, p.get('o') or p.get('t') or '', p['by'], p['lic'], p['url']))
        for _, _, name, slug, maker, licence, url in atlas.flags()['then'].get(iso, []):
            path = f'{slug}.webp'
            old.setdefault(path, entry(path, name, maker, licence, url))
        if iso in atlas.flags()['arms']:
            maker, licence, url = atlas.flags()['arms'][iso]
            path = f'{iso}.webp'
            arms[path] = entry(path, f'Coat of arms of {atlas.the(iso)}', maker, licence, url)

    def page(what, source, entries):
        return HEAD.format(what=what, source=source) + ''.join(entries[k] for k in sorted(entries))

    return {
        'assets/photos/REUSE.toml': page('photograph', 'photos.json of each country', photos),
        'assets/flags/past/REUSE.toml': page('old flag', 'data/flags.json', old),
        'assets/coats-of-arms/REUSE.toml': page('coat of arms', 'data/flags.json', arms),
    }


if __name__ == '__main__':
    for path, text in build().items():
        (atlas.ROOT / path).write_text(text, encoding='utf-8')
        print(path, text.count('[[annotations]]'), 'pictures')
