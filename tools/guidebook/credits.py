"""The credits of every borrowed picture, as their licences ask for it: title, maker, original and licence."""

import atlas
from guidebook import names
from guidebook.page import Page, esc, link, many, photo_path, section, tag
from guidebook.recipes import PARTS, continent


def credit(title, maker, licence, url, terms=None):
    _, name, text = atlas.licence(licence)
    return (
        f'<li>{link(url, title or "Untitled")}, by {esc(maker or "Unknown author")}, '
        f'{link(terms or text, name, "license noopener")}</li>'
    )


def page():
    F, seen, lines = atlas.flags(), set(), {}

    def new(path):
        """A picture that two countries share is named once."""
        fresh = path not in seen
        seen.add(path)
        return fresh

    for iso in sorted(atlas.world()['order'], key=lambda i: names.fold(names.name(i))):
        photos = [
            credit(q.get('o') or q.get('t'), q['by'], q['lic'], q['url'], q.get('lu'))
            for q in atlas.photos(iso)
            if new(photo_path(iso, q))
        ]
        flags = [credit(q[2], q[4], q[5], q[6]) for q in F['then'].get(iso, []) if new(q[3])]
        arms = [credit(f'Coat of arms of {names.the(iso)}', *F['arms'][iso])] if iso in F['arms'] else []
        lines[iso] = [('Photographs', photos), ('Old flags', flags), ('Coat of arms', arms)]
    count = [sum(len(L[i][1]) for L in lines.values()) for i in range(3)]
    p = Page(
        'picture-credits',
        f'Picture credits: {sum(count):,} photographs, flags and arms | Coffee Atlas',
        f'Title, maker, licence and original of the {sum(count):,} photographs, old flags and coats of arms that '
        'Coffee Atlas borrowed, most of them from Wikimedia Commons.',
        'Picture credits',
        kind='CollectionPage',
    )
    p.hero('', f'{count[0]} photographs, {count[1]} old flags and {count[2]} coats of arms')
    wrong = link(atlas.REPO + '/issues/new?template=1-correction.yml', 'please tell us')
    p.add(
        '<p class="intro">Thank you to everybody who made these pictures and lets the world use them. All are '
        'smaller than their originals, and the game may crop and tone a photograph. Each name leads to the '
        f'original, each licence to its text. If one of them is yours and something is wrong here, {wrong}.</p>'
    )
    p.contents([(names.slug(c), c) for c in PARTS])
    for c, the in PARTS.items():
        drawers = ''
        for iso, L in lines.items():
            inner = ''.join(f'<h4>{head}</h4>{tag("ul", "".join(x), "credits")}' for head, x in L if x)
            if continent(iso) == c and inner:
                drawers += p.drawer(iso, many(sum(len(x) for _, x in L), 'picture'), inner)
        p.add(section(names.slug(c), f'Pictures from {the}', tag('div', drawers, 'folds')))
    return p
