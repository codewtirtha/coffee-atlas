#!/usr/bin/env python3
"""Writes the reading pages: guide/, sitemap.xml and llms.txt.

A search engine cannot play the game, and not every reader wants to. So everything the atlas knows is
also there as plain pages, one for each country and one for each topic. They are made from data/ and
change only together with it. Run

    python3 tools/refresh.py
"""

import datetime
import re
from urllib.parse import quote
from xml.sax.saxutils import escape

import atlas
from guidebook import countries, credits, home, names, recipes, topics
from guidebook.page import DATE, DAY, FULL


def dated(path, text, today):
    """A page keeps its date as long as nothing else on it changes."""

    def on(day):
        d = datetime.date.fromisoformat(day)
        return text.replace(DATE, day).replace(DAY, f'{d.day} {d:%B %Y}')

    old = atlas.ROOT / path
    if old.exists():
        was = old.read_text(encoding='utf-8')
        m = re.search(r'<time datetime="(\d{4}-\d\d-\d\d)">', was)
        if m and on(m.group(1)) == was:
            return was, m.group(1)
    return on(today), today


def sitemap(pages):
    """All addresses with the day of their last change and their pictures. pages: [(Page, day)]"""
    site = atlas.site()
    out = ['<?xml version="1.0" encoding="UTF-8"?>']
    out.append(
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
    )
    out.append(f'<url><loc>{site}</loc></url>')
    for p, day in pages:
        pictures = ''.join(
            f'<image:image><image:loc>{escape(site + quote(a))}</image:loc></image:image>'
            for a in dict.fromkeys(a for a, _ in p.pictures)
        )
        out.append(f'<url><loc>{p.url}</loc><lastmod>{day}</lastmod>{pictures}</url>')
    return '\n'.join(out + ['</urlset>', ''])


def overview(pages):
    """llms.txt: what is where, for language models and other programs. See https://llmstxt.org/"""
    site, lands = atlas.site(), set(names.address(i) for i in atlas.world()['order'])

    def line(p):
        return f'- [{p.heading}]({p.url}): {p.description}'

    topic = [line(p) for p, _ in pages if p.path and p.path not in lands]
    land = [line(p) for p, _ in pages if p.path in lands]
    first = next(p for p, _ in pages if not p.path)
    raw = atlas.REPO.replace('github.com', 'raw.githubusercontent.com') + '/main'
    what = (
        f'A free browser game and an open guide to the coffee of {len(lands)} countries: recipes, bean varieties, '
        'growing regions, cafés, brewing tools, customs, words, festivals, prices and history, with sources.'
    )
    return f"""# {FULL}

> {what}

The game runs in the browser without an account: {site}
The guide has the same facts as plain pages: {first.url}

- Texts: CC BY-SA 4.0. Please name "Coffee Atlas" and link to the page you used.
- Code: MIT. Photographs, old flags and coats of arms: each under its own licence, see {site}guide/picture-credits/
- Each entry links to the page it was taken from. For opening hours, prices and travel plans, check that source first.
- Corrections are welcome: {atlas.REPO}/issues/new/choose

## Topics

{chr(10).join(topic)}

## Facts as JSON

- [Description of all files and fields]({raw}/data/README.md): read this first
- [List of all countries]({raw}/data/world.json): codes, names and short facts
- Base layer of a country: {raw}/data/countries/ET.json, with the two-letter ISO code as name
- Research layer of a country: {raw}/data/research/ET.json, adds to the base layer and corrects it

## Contributing

- [How to contribute]({atlas.REPO}/blob/main/CONTRIBUTING.md): for people
- [Working guide]({atlas.REPO}/blob/main/CLAUDE.md): for coding assistants and for people who want all rules in one place

## Countries

{chr(10).join(land)}
"""


def build(today=None):
    """{path: text} of everything this tool writes."""
    today = today or datetime.date.today().isoformat()
    pages = (
        [home.page(), recipes.overview()] + [recipes.kind_page(k) for k in recipes.KINDS] + [f() for f in topics.ALL]
    )
    pages.append(credits.page())
    pages += [countries.page(iso) for iso in atlas.world()['order']]
    out, days = {}, []
    for p in pages:
        path = f'guide/{p.path}/index.html'.replace('//', '/')
        out[path], day = dated(path, p.html(), today)
        days.append((p, day))
    out['sitemap.xml'] = sitemap(days)
    out['llms.txt'] = overview(days)
    return out


def write(files):
    """Writes what has changed and returns how many files that were."""
    n = 0
    for path, text in files.items():
        f = atlas.ROOT / path
        if not f.exists() or f.read_text(encoding='utf-8') != text:
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text(text, encoding='utf-8')
            n += 1
    return n


if __name__ == '__main__':
    files = build()
    print(f'{len(files)} files of the guide, {write(files)} of them changed')
