"""The page of a country: everything the atlas knows about its coffee, in the order a reader would ask."""

import functools
import re

import atlas
from guidebook import cups, names
from guidebook.page import (
    Page,
    esc,
    good,
    host,
    link,
    listed,
    low,
    many,
    pairs,
    photo_path,
    section,
    sentence,
    tag,
    text,
)


KIND = {
    'cafe': 'Café',
    'heritage': 'Old or traditional',
    'roastery': 'Roastery',
    'farm': 'Farm or estate',
    'museum': 'Museum',
    'street': 'Street or market',
}
NUMBERS = [
    ('production', 'Coffee grown', 't'),
    ('arabica_production', 'of which arabica', 't'),
    ('robusta_production', 'of which robusta', 't'),
    ('exports', 'Coffee sold abroad', 't'),
    ('imports', 'Coffee bought from abroad', 't'),
    ('per_capita_consumption', 'Coffee per person and year', 'kg'),
]
SAY = [
    ('hi', 'Hello'),
    ('order', 'A coffee, please'),
    ('nosugar', 'Without sugar'),
    ('togo', 'To take away'),
    ('price', 'How much is it?'),
    ('bill', 'The bill, please'),
    ('thanks', 'Thank you'),
]
# where a method may be cut into steps: as steps() in src/art/card-pictures.js
STEP = re.compile(
    r'[.;]\s+|,\s*(?:then|and)\s+|\s+then\s+|,\s+(?=(?:add|pour|stir|boil|grind|strain|serve|top|let|drink|brew|'
    r'simmer|whip|'
    r'pound|beat|mix|heat|steep)\b)',
    re.I,
)
OUTSIDE = r'[;,](?![^(]*\))'  # a comma that does not stand in brackets


def ingredients(r):
    L = [x.strip().rstrip('.') for x in re.split(OUTSIDE, r.get('ing') or '')]
    return [re.sub(r'\Aand ', '', x) for x in L if x]


def method(r):
    L = [re.sub(r'\A(and|then)\s+', '', x.strip(), flags=re.I) for x in STEP.split((r.get('how') or '').rstrip('.'))]
    return [sentence(x) for x in L if len(x) > 2]


def drink(d, r):
    return (d['r'].get('drinks') or {}).get(r['id']) or {}


IDS = (
    'main about recipes growing regions beans places tools customs words festivals prices roasters history numbers '
    'photographs more'
)


@functools.cache
def anchors(iso):
    """Where each recipe, region, tool and town stands on the page of its country: {('tool', 'Jebena'): 'jebena'}."""
    d, seen, out = atlas.country(iso), set(IDS.split()), {}
    L = [(('recipe', r['id']), r['n']) for r in d['recipes']]
    L += [(('region', g['id']), g['n']) for g in d.get('regions', [])]
    L += [(('tool', t['n']), t['n']) for t in d['tools']]
    L += [(('town', t), t) for t, _ in towns(d)]
    for key, name in L:
        a = first = names.slug(re.sub(r'\s*\(.*?\)', '', name)) or names.slug(name) or key[0]
        n = 2
        while a in seen:
            a, n = f'{first}-{n}', n + 1
        seen.add(a)
        out[key] = a
    return out


def latest(d, k):
    """('2023/24', 516000.0), the last year with a number."""
    L = [(str(y), v) for y, v in (d.get('num') or {}).get(k, []) if v]
    return max(L, key=lambda x: (x[0][:4], '/' in x[0])) if L else None


def amount(v, unit):
    return f'{v:,.0f} t' if unit == 't' else f'{v:.1f} kg' if v >= 1 else f'{v:.2f} kg'


def grows(d):
    t = {'yes': 'Yes', 'small': 'Yes, a little', 'trial': 'Only in trials', 'no': 'No'}[d['grows']]
    return t + (f', about {d["tonnes"][0]:,.0f} tonnes a year' if d.get('tonnes') else '')


def known_for(d):
    """The suggested drink of the country, the one behind "make coffee like the locals"."""
    return next(
        (r for r in d['recipes'] if r['id'] == d['ritual'].get('recipe')), d['recipes'][0] if d['recipes'] else None
    )


def title(d):
    c = names.coffee(d['iso'])
    for rest in (': recipes, beans, cafés and customs', ': recipes, cafés and customs', ': recipes and cafés'):
        if 'beans' in rest and not d.get('beans'):
            continue
        for brand in (' | Coffee Atlas', ''):
            if len(c + rest + brand) <= 66:
                return c + rest + brand
    return c


def description(d):
    """What a search engine shows under the title: about 155 characters, with the numbers of this country."""
    iso = d['iso']
    also = names.ALSO.get(iso)
    drinks = [known_for(d)] + [r for r in d['recipes'] if r is not known_for(d)]
    drinks = list(dict.fromkeys(re.sub(r'\s*\(.*?\)', '', r['n']).split(' / ')[0] for r in drinks if r))
    lead = f'Coffee in {names.the(iso)} ({also}): ' if also else names.coffee(iso) + ': '
    parts = [
        many(len(d['recipes']), 'recipe') + (f' ({", ".join(drinks[:2])})' if drinks else '') if d['recipes'] else '',
        many(len(d['places']), 'café or roaster', 'cafés and roasters'),
        many(len(d.get('regions', [])), 'growing region') if d.get('regions') else '',
        'customs' if d.get('customs') else '',
        'history' if d.get('history') else '',
        'coffee tools' if d['tools'] else '',
        'useful words' if d.get('words') else '',
        'festivals' if d.get('fests') else '',
    ]
    parts = [p for p in parts if p]
    while len(lead + listed(parts)) > 142 and len(parts) > 2:
        parts.pop()
    return lead + listed(parts) + '. With sources.'


def species(b):
    """'Robusta', 'C. liberica'. Arabica is not named, because most coffee is arabica."""
    t = b.get('sp') or ''
    if re.fullmatch(r'(coffea |c\. )?arabica', t, re.I):
        return ''
    if re.fullmatch(r'(coffea |c\. )?(canephora|robusta)( \(robusta\)| species)?|robusta / c\. canephora', t, re.I):
        return 'Robusta'
    return t.replace('Coffea ', 'C. ')


# ---- the parts of the page


def glance(d, p):
    iso, best = d['iso'], known_for(d)
    way, how = names.RITUAL[d['ritual']['k']]
    L = [('Grows coffee', esc(grows(d))), ('Typical way to brew', esc(f'{way}: {how}'))]
    if best:
        L.append(('Try first', link('#' + anchors(iso)['recipe', best['id']], best['n'], '')))
    each = latest(d, 'per_capita_consumption')
    if each:
        L.append(('Coffee per person', esc(f'{amount(each[1], "kg")} a year ({each[0]})')))
    say = d['r'].get('say') or {}
    if say.get('order'):
        L.append(('Order a coffee', esc(f'“{say["order"]}”')))
    elif say.get('hi'):
        L.append(('Say hello', esc(f'“{say["hi"]}”')))
    L.append(('In this guide', f'{many(len(d["recipes"]), "recipe")}, {many(len(d["places"]), "place")} to visit'))
    return pairs(L, 'glance')


def story(d, p):
    iso, s = d['iso'], d['r'].get('story') or {}
    first = p.told(d, s.get('story'), css='first')
    if not first:
        first = tag('p', f'{esc(sentence(d["culture"]))} {p.source(d.get("cultureSrc"))}', 'first')
    cards = ''
    for slot, head in (
        ('drink', 'The usual cup'),
        ('cafe', 'Where people drink it'),
        ('moment', 'A moment to look out for'),
    ):
        t = p.told(d, s.get(slot))
        if t:
            cards += f'<article>{p.painting(iso, slot)}<h3>{head}</h3>{t}</article>'
    facts = ''.join(p.told(d, s.get(k), 'li') for k in ('fact_1', 'fact_2', 'fact_3'))
    return section(
        'about',
        f'What is coffee like in {names.the(iso)}?',
        first,
        tag('div', cards, 'cards three'),
        facts and f'<h3>Worth knowing</h3><ul class="facts">{facts}</ul>',
    )


def recipe_data(d, p, r, picture):
    """A recipe for search engines. Only for drinks with a picture, because they ask for one."""
    x = drink(d, r)
    about = ' '.join(sentence(t) for t in (x.get('look'), x.get('taste')) if t)
    data = {
        '@type': 'Recipe',
        '@id': f'{p.url}#{anchors(d["iso"])["recipe", r["id"]]}',
        'url': f'{p.url}#{anchors(d["iso"])["recipe", r["id"]]}',
        'name': r['n'],
        'image': [atlas.site() + picture],
        'description': about or f'{r["n"]}, a coffee drink from {names.the(d["iso"])}.',
        'recipeCategory': 'Drink',
        'recipeCuisine': names.cuisine(d['iso']),
        'keywords': f'{names.coffee(d["iso"])}, coffee recipe, {r["n"]}',
        'recipeIngredient': ingredients(r),
        'recipeInstructions': [{'@type': 'HowToStep', 'text': t} for t in method(r)],
        'author': {'@type': 'Organization', 'name': 'Coffee Atlas', 'url': atlas.site()},
        'isBasedOn': r['src'] if good(r.get('src')) else None,
        'isPartOf': {'@id': p.url},
    }
    return {k: v for k, v in data.items() if v}


def recipes(d, p):
    if not d['recipes']:
        return ''
    iso, by = d['iso'], (atlas.paintings().get(d['iso']) or {}).get('by') or {}
    best, cards = known_for(d), ''
    for r in sorted(d['recipes'], key=lambda r: r is not best):
        x, slot = drink(d, r), by.get(r['id'])
        o = x.get('o') or {}
        shot = next((q for q in d['ph'] if q['k'] == 'recipe' and q.get('what') == r['n']), None)
        view = p.painting(iso, slot) if slot else p.photo(iso, shot) if shot else ''
        if slot:
            p.graph.append(recipe_data(d, p, r, p.pictures[-1][0]))
        beside = f'. Beside the cup: {listed(cups.beside(o))}' if cups.beside(o) else ''
        cup = f'{cups.svg(o)}<span>{esc(cups.words(o) + beside)}.</span>' if o else ''
        need = ''.join(tag('li', esc(i[0].upper() + i[1:])) for i in ingredients(r))
        steps = ''.join(tag('li', esc(t)) for t in method(r))
        more = [d['r']['src'][i] for i in x.get('s') or [] if i < len(d['r']['src'])]
        cards += (
            f'<article class="recipe" id="{anchors(iso)["recipe", r["id"]]}">{view}<h3>{esc(r["n"])}'
            f'</h3>{tag("p", cup, "in")}{text("p", x.get("look"))}{text("p", x.get("taste"))}<h4>You need</h4>'
            f'<ul>{need}</ul><h4>How to make it</h4><ol>{steps}</ol>'
            f'{p.source(r.get("src"), *more)}</article>'
        )
    return section(
        'recipes',
        names.of(iso, 'recipes'),
        f'<p>{many(len(d["recipes"]), "way").capitalize()} to make coffee as people do in {esc(names.the(iso))}. '
        f'Each drawing shows the cup cut open. In the game you can <a href="{p.root}#/{iso}/brew">brew all of them '
        'by hand</a>.</p>',
        tag('div', cards, 'cards'),
    )


def growing(d, p):
    iso, land = d['iso'], d['r'].get('land') or {}
    out = f'<p>{esc(sentence(d["growing"]))} {p.source(d.get("growingSrc"))}</p>'
    n = latest(d, 'production')
    if n:
        out += f'<p>In {n[0]} the harvest was about {n[1]:,.0f} tonnes of green coffee. {p.source(d.get("numSrc"))}</p>'
    out += p.told(d, (d['r'].get('story') or {}).get('beans'))
    if d['r'].get('arrival'):
        out += '<h3>How coffee arrived</h3>' + p.told(d, d['r']['arrival'])
    more = ''
    near = atlas.text(land.get('place')).split(',')[0]
    for k, head in (
        ('land_look', f'The land near {near}' if near else 'The land'),
        ('climate', 'The weather there'),
        ('harvest_look', 'The harvest'),
        ('terroir', 'Why it tastes the way it does'),
    ):
        t = p.told(d, land.get(k)) if d.get('regions') else ''
        more += t and f'<div><h3>{esc(head)}</h3>{t}</div>'
    view = p.painting(iso, 'farm') or p.painting(iso, 'beans')
    return section(
        'growing',
        f'Does {names.the(iso)} grow coffee?',
        f'<div class="side"><div>{out}</div>{view}</div>',
        tag('div', more, 'two'),
    )


def regions(d, p):
    if not d.get('regions'):
        return ''
    cards = ''
    for g in d['regions']:
        x = (d['r'].get('regions') or {}).get(g['id']) or {}
        shot = next((q for q in d['ph'] if q['k'] == 'region' and q.get('for') == g['id']), None)
        L = [
            ('Altitude', g.get('alt')),
            ('Harvest', g.get('harvest')),
            ('Varieties', g.get('vars')),
            ('Processing', g.get('proc')),
            ('In the cup', g.get('cup') or ', '.join((x.get('taste') or {}).get('notes') or [])),
            ('Visit', g.get('visit')),
        ]
        cards += (
            f'<article id="{anchors(d["iso"])["region", g["id"]]}">{p.photo(d["iso"], shot) if shot else ""}'
            f'<h3>{esc(g["n"])}</h3>{tag("p", esc(g.get("area")), "kind")}{text("p", atlas.text(x.get("look")))}'
            f'{pairs((a, esc(b)) for a, b in L if b)}{p.source(g.get("src"), *atlas.sources(d, x.get("look"))[:1])}'
            '</article>'
        )
    return section('regions', f'Coffee growing regions of {names.the(d["iso"])}', tag('div', cards, 'cards'))


def beans(d, p):
    L, taste = d.get('beans') or [], d['r'].get('beans') or {}
    if not L:
        return ''
    full = [b for b in L if b.get('note') or b.get('where') or (taste.get(b['n']) or {}).get('notes')]
    rows = ''
    for b in full:
        notes = (taste.get(b['n']) or {}).get('notes') or []
        cup = ', '.join(x if i == 0 or ':' in x else low(x) for i, x in enumerate(notes))
        rows += (
            f'<tr><th scope="row">{esc(atlas.TWIN.get(b["n"], b["n"]))}{tag("small", esc(species(b)))}</th><td '
            f'data-h="Where">{esc(b.get("where"))}</td>'
            f'<td data-h="Known">{esc(b.get("note"))} {p.source(b.get("src"))}</td><td data-h="Cup">{esc(cup)}</td>'
            '</tr>'
        )
    head = '<thead><tr><th>Variety</th><th>Where it grows</th><th>What is known</th><th>In the cup</th></tr></thead>'
    rest = [atlas.TWIN.get(b['n'], b['n']) for b in L if b not in full]
    rest = ', '.join(x for x in rest if not rows or x != 'Coffea arabica')
    return section(
        'beans',
        names.of(d['iso'], 'beans and varieties'),
        rows and f'<table>{head}<tbody>{rows}</tbody></table>',
        rest and f'<p>{"Also grown" if rows else "Grown"} here: {esc(rest)}.</p>',
    )


def place(d, p, x):
    links = [link(x['web'], 'Website')] if good(x.get('web')) else []
    if good(x.get('map')):
        links.append(link(x['map'], 'Map'))
    if good(x.get('src')) and host(x['src']) != host(x.get('web') or ''):
        links.append('Source: ' + link(x['src'], host(x['src'])))
    p.seen.update(u for u in (x.get('src'), x.get('web')) if good(u))
    kind = [x.get('kind') or KIND[x['t']]] + ([f'since {x["since"]}'] if x.get('since') else [])
    shot = next(
        (q for q in d['ph'] if q['k'] == 'venue' and (q.get('for') == x['id'] or q.get('what') == x['n'])), None
    )
    return (
        f'<li class="{x["t"]}">{p.photo(d["iso"], shot) if shot else ""}<h4>{esc(x["n"])}'
        f'{" (closed)" if x.get("closed") else ""}</h4>'
        f'{tag("p", esc(", ".join(kind)), "kind")}{text("p", x.get("why"))}'
        f'{tag("p", x.get("order") and "<b>Order:</b> " + esc(x["order"]))}'
        f'{tag("p", esc(" · ".join(w for w in (x.get("addr"), x.get("hours")) if w)), "where")}'
        f'{tag("p", x.get("caution") and "<b>Check first:</b> " + esc(x["caution"]), "warn")}'
        f'{tag("small", " · ".join(links), "src")}</li>'
    )


def towns(d):
    """[(town, places)], the towns with the most places first."""
    T = {}
    for x in d['places']:
        T.setdefault(x.get('city') or 'Elsewhere', []).append(x)
    return sorted(T.items(), key=lambda t: (t[0] == 'Elsewhere', -len(t[1]), names.fold(t[0])))


def places(d, p):
    if not d['places']:
        return ''
    T, shown, out = towns(d), 0, ''
    intro = many(len(d['places']), 'café, roastery or sight', 'cafés, roasteries, farms and sights')
    intro += f' in {many(len(T), "town")}. ' if len(T) > 1 else '. '
    old = [x for x in d['places'] if (x.get('since') or 2000) < 1950 and x['t'] != 'farm' and not x.get('closed')]
    if old:
        x = min(old, key=lambda x: x['since'])
        intro += f'The oldest in this list is {x["n"]} in {x["city"]}, open since {x["since"]}. '
    for t, L in T:
        # the best described ones first, closed ones last
        L = sorted(
            L, key=lambda x: (bool(x.get('closed')), not x.get('why'), bool(x.get('caution')), names.fold(x['n']))
        )
        out += (
            f'<details id="{anchors(d["iso"])["town", t]}"{" open" if shown < 12 else ""}><summary><h3>{esc(t)}</h3> '
            f'<small>{many(len(L), "place")}</small>'
            f'</summary><ul class="places">{"".join(place(d, p, x) for x in L)}</ul></details>'
        )
        shown += len(L)
    return section(
        'places',
        f'Where to drink coffee in {names.the(d["iso"])}',
        f'<p>{esc(intro)}Opening hours change, so check them before you go.</p>',
        out,
    )


def tools(d, p):
    if not d['tools']:
        return ''
    iso, by, cards = d['iso'], (atlas.paintings().get(d['iso']) or {}).get('by') or {}, ''
    for t in sorted(d['tools'], key=lambda t: t['n'] not in by):
        shot = next((q for q in d['ph'] if q['k'] == 'tool' and q.get('what') == t['n']), None)
        view = p.painting(iso, by[t['n']]) if t['n'] in by else p.photo(iso, shot) if shot else ''
        cards += (
            f'<article id="{anchors(iso)["tool", t["n"]]}">{view}<h3>{esc(t["n"])}</h3>{text("p", t["use"])}'
            f'{text("p", atlas.text(t.get("look")))}{p.source(t.get("src"), *atlas.sources(d, t.get("look"))[:1])}'
            '</article>'
        )
    about = p.told(d, (d['r'].get('story') or {}).get('tool'))
    return section('tools', f'Coffee tools used in {names.the(iso)}', about, tag('div', cards, 'cards'))


def seen_there(d, p, entries, k, kind=None):
    """Customs and festivals: what happens, and what one would see."""
    cards = ''
    for x in entries:
        see = (d['r'].get(k) or {}).get(x['n'])
        cards += (
            f'<article><h3>{esc(x["n"])}</h3>{tag("p", esc(kind(x)) if kind else "", "kind")}{text("p", x["d"])}'
            f'{text("p", atlas.text(see), "see")}{p.source(x.get("src"), *atlas.sources(d, see)[:1])}</article>'
        )
    return tag('div', cards, 'cards')


def customs(d, p):
    L = d.get('customs')
    return section('customs', f'Coffee customs in {names.the(d["iso"])}', seen_there(d, p, L, 'customs')) if L else ''


def festivals(d, p):
    L = d.get('fests')

    def when(x):
        return ', '.join(t for t in (x.get('when'), x.get('city')) if t)

    return (
        section('festivals', f'Coffee festivals in {names.the(d["iso"])}', seen_there(d, p, L, 'fests', when))
        if L
        else ''
    )


def words(d, p):
    say, L = d['r'].get('say') or {}, d.get('words') or []
    if not say and not L:
        return ''
    return section(
        'words',
        'How to order a coffee: useful words',
        pairs(((a, esc(say[k])) for k, a in SAY if say.get(k)), 'say'),
        pairs(
            ((w['n'], f'{esc(sentence(w["d"]))} {esc(sentence(w.get("use")))} {p.source(w.get("src"))}') for w in L),
            'words',
        ),
    )


def prices(d, p):
    rows = ''
    for x in d.get('prices') or []:
        at = ', '.join(str(a) for a in (x.get('city'), x.get('y')) if a)
        rows += (
            f'<tr><th scope="row">{esc(x["n"])}</th><td data-h="Price">{esc(x["p"])}</td>'
            f'<td data-h="Where">{esc(at)} {p.source(x.get("src"))}</td></tr>'
        )
    head = '<thead><tr><th>What</th><th>Price</th><th>Where and when</th></tr></thead>'
    return section('prices', 'What a coffee costs', f'<table>{head}<tbody>{rows}</tbody></table>') if rows else ''


def roasters(d, p):
    out = ''
    for x in sorted(d.get('roasters') or [], key=lambda x: names.fold(x['n'])):
        name = link(x['web'], x['n']) if good(x.get('web')) else esc(x['n'])
        town = f', {esc(x["city"])}' if x.get('city') else ''
        src = p.source(x.get('src')) if host(x.get('src') or '') != host(x.get('web') or '') else ''
        out += f'<li><b>{name}</b>{town}. {esc(sentence(x.get("d")))} {src}</li>'
    return section('roasters', 'Beans to take home: roasters', f'<ul class="roasters">{out}</ul>') if out else ''


def history(d, p):
    iso, out = d['iso'], ''
    for x in sorted(d.get('history') or [], key=lambda x: x.get('s') or 9999):
        out += (
            f'<li><b class="yr">{esc(x.get("y") or x.get("s"))}</b><div><h3>{esc(x["n"])}</h3>'
            f'<p>{esc(sentence(x["d"]))} {p.source(x.get("src"))}</p></div></li>'
        )
    if not out:
        return ''
    return section(
        'history',
        f'The history of coffee in {names.the(iso)}',
        f'<p>In the game, each of these moments <a href="{p.root}#/{iso}/time">stands up from the page of a pop-up '
        'book</a>.</p>',
        f'<ol class="time">{out}</ol>',
    )


def numbers(d, p):
    rows = ''
    for k, head, unit in NUMBERS:
        L = {}
        for y, v in (d.get('num') or {}).get(k, []):
            if v:
                L[str(y)[:4]] = (str(y), v)  # "2023-24" and "2023/24" are the same harvest
        cells = ''.join(
            f'<td>{amount(v, unit)} <small>{esc(y)}</small></td>' for y, v in reversed(sorted(L.values())[-4:])
        )
        rows += cells and f'<tr><th scope="row">{head}</th>{cells}</tr>'
    if not rows:
        return ''
    return section(
        'numbers',
        f'Coffee in {names.the(d["iso"])} in numbers',
        f'<div class="wide"><table class="num"><tbody>{rows}</tbody></table></div>',
        f'<p>t = tonnes of green coffee. {p.source(d.get("numSrc"))}</p>',
    )


SHOW = {'landmark', 'cafe', 'moment', 'drink', 'farm', 'beans', 'banner', 'page', 'region', 'recipe', 'tool', 'venue'}


def gallery(d, p):
    """Photographs that did not find a place beside a recipe, a café, a tool or a region."""
    used = {path for path, _ in p.pictures}
    L = [q for q in d['ph'] if q['k'] in SHOW and photo_path(d['iso'], q) not in used]
    out = ''.join(p.photo(d['iso'], q) for q in L[:9])
    return section('photographs', 'Photographs', tag('div', out, 'gallery')) if out else ''


def neighbours(d, p):
    L = [i for i in atlas.world()['order'] if i != d['iso'] and atlas.country(i)['sub'] == d['sub']]
    L.sort(key=lambda i: names.fold(names.name(i)))
    return section('more', f'More coffee countries in {d["sub"]}', p.lands(L)) if L else ''


def page(iso):
    d = atlas.country(iso)
    the = names.the(iso)
    also = names.ALSO.get(iso)
    big = [t for t, _ in towns(d) if t != 'Elsewhere'][:3]
    keywords = [
        names.coffee(iso),
        f'coffee in {the}',
        names.of(iso, 'recipes'),
        names.of(iso, 'beans'),
        f'coffee culture in {the}',
    ]
    keywords += [f'coffee in {also}'] if also else []
    keywords += [f'best cafés in {t}' for t in big] + [r['n'] for r in d['recipes'][:6]]
    p = Page(
        names.address(iso),
        title(d),
        description(d),
        f'Coffee in {the}',
        keywords=keywords,
        about=[{'@type': 'Country', 'name': names.name(iso), **({'alternateName': also} if also else {})}],
    )
    p.game, p.game_words, p.edit, p.mistake = (
        f'#/{iso}',
        f'Visit {the} in the game',
        f'data/countries/{iso}.json',
        names.name(iso),
    )
    p.crumb = names.name(iso)
    lead = atlas.text((d['r'].get('story') or {}).get('headline')) or atlas.sentences(d['culture'])[0]
    p.hero(iso, lead, p.flag(iso), also and 'Also known as ' + also, 'Visit in the game')
    parts = [
        ('about', 'About', story(d, p)),
        ('recipes', 'Recipes', recipes(d, p)),
        ('growing', 'Growing', growing(d, p)),
        ('regions', 'Regions', regions(d, p)),
        ('beans', 'Varieties', beans(d, p)),
        ('places', 'Cafés and sights', places(d, p)),
        ('tools', 'Tools', tools(d, p)),
        ('customs', 'Customs', customs(d, p)),
        ('words', 'Words', words(d, p)),
        ('festivals', 'Festivals', festivals(d, p)),
        ('prices', 'Prices', prices(d, p)),
        ('roasters', 'Roasters', roasters(d, p)),
        ('history', 'History', history(d, p)),
        ('numbers', 'Numbers', numbers(d, p)),
        ('photographs', 'Photographs', gallery(d, p)),
    ]
    parts = [x for x in parts if x[2]]
    p.add(glance(d, p))
    p.contents([(a, b) for a, b, _ in parts])
    p.add(
        *[x for _, _, x in parts],
        f'<p class="rests">This page rests on {many(len(p.seen), "source")}. The links stand next to the facts.</p>',
        neighbours(d, p),
    )
    return p
