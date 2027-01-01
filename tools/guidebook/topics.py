"""The pages that look at one subject across all countries."""

import collections
import re

import atlas
from guidebook import answers, names
from guidebook.countries import amount, anchors, latest, species, towns
from guidebook.page import Page, esc, good, host, link, listed, low, many, pairs, section, sentence, tag, text
from guidebook.recipes import PARTS, continent


MONTHS = 'January February March April May June July August September October November December'.split()
# the words of the flavour wheel, as in the cupping lab
TASTE = {
    'choc': 'chocolate',
    'sugar': 'brown sugar',
    'citrus': 'citrus',
    'nut': 'nuts',
    'floral': 'flowers',
    'earth': 'earth',
    'caramel': 'caramel',
    'berry': 'berries',
    'spice': 'spice',
    'stone': 'stone fruit',
    'wine': 'wine',
    'tropical': 'tropical fruit',
    'honey': 'honey',
    'tea': 'tea',
    'apple': 'apple',
}


def order():
    """All countries by name."""
    return sorted(atlas.world()['order'], key=lambda i: names.fold(names.name(i)))


def every(field):
    """(country, entry) for one list of all countries."""
    for iso in order():
        for x in atlas.country(iso).get(field) or []:
            yield iso, x


def by_continent(p, name, build):
    """One section for each part of the world. build(iso) gives the lines of a country."""
    parts = []
    for c, the in PARTS.items():
        inner = ''.join(build(iso) for iso in order() if continent(iso) == c)
        if inner:
            parts.append((names.slug(c), c, section(names.slug(c), f'{name} in {the}', inner)))
    return parts


def town_link(p, iso, t):
    return p.country(iso, '#' + anchors(iso)['town', t], t) if t else ''


# ---- beans


def varieties():
    J = atlas.read('data/journal.json')
    grown, kind = collections.defaultdict(set), {}
    for iso, b in every('beans'):
        n = atlas.TWIN.get(b['n'], b['n'])
        grown[n].add(iso)
        kind[n] = kind.get(n) or species(b)
    p = Page(
        'varieties',
        'Coffee varieties: Geisha, Bourbon, Typica and more | Coffee Atlas',
        f'{len(J["v"])} coffee varieties explained, {len(grown):,} more from A to Z with the countries that grow '
        'them, and what washed, natural and honey processing do to the taste.',
        'Coffee beans: varieties and processing',
        kind='CollectionPage',
        keywords=[
            'coffee varieties',
            'types of coffee beans',
            'arabica vs robusta',
            'Geisha coffee',
            'Bourbon coffee',
            'coffee processing',
        ],
    )
    p.crumb = 'Beans'
    p.hero('PA', f'{len(J["v"])} family portraits, and {len(grown):,} names from A to Z')
    sorts = collections.Counter(
        k for iso in order() for k in {species(b) or 'Arabica' for b in atlas.country(iso).get('beans') or []}
    )
    cards = ''
    for v in J['v']:
        L = [
            ('Parents', esc(v.get('par'))),
            ('How it arose', esc(v.get('how'))),
            ('From', esc(', '.join(x for x in (v.get('frm'), v.get('yr')) if x))),
            ('Altitude', esc(', '.join(v.get('alt') or []))),
            ('Bean size', esc(v.get('size'))),
            ('Taste', esc(listed(TASTE.get(x, x) for x in v.get('notes') or []))),
            (
                'Grown in',
                f'{many(len(v["iso"]), "country", "countries")}, such as '
                + listed(p.country(i) for i in (v.get('top') or v['iso'])[:4]),
            ),
        ]
        cards += (
            f'<article id="{names.slug(v["n"])}"><h3>{esc(v["n"])}</h3>{text("p", v["say"])}{pairs(L)}'
            f'{p.source(v.get("src"))}</article>'
        )
    ways = ''
    words = {
        'wethull': 'Wet-hulled',
        'monsoon': 'Monsooned',
        'honey': 'Honey',
        'washed': 'Washed',
        'natural': 'Natural',
        'anaerobic': 'Anaerobic',
    }
    for w in J['proc']:
        where = listed(p.country(i) for i in w['iso'])
        ways += (
            f'<article id="{w["k"]}"><h3>{words[w["k"]]}</h3>{text("p", w["say"])}<p><b>In the cup:</b> '
            f'{esc(sentence(low(w["cup"])))}</p>'
            f'<p class="see">{many(w["n"], "growing region")} in this atlas, for example in '
            f'{where}.</p>{p.source(w.get("src"))}</article>'
        )
    letters = collections.defaultdict(list)
    for n in sorted(grown, key=names.fold):
        c = names.fold(n)[:1].upper()
        letters[c if c.isalpha() else '0–9'].append(n)
    az = ''
    for c, L in sorted(letters.items()):
        lines = ''.join(
            f'<li><b>{esc(n)}</b>{f" <i>{esc(kind[n])}</i>" if kind[n] else ""} '
            f'{", ".join(p.country(i, "#beans") for i in sorted(grown[n], key=names.name))}</li>'
            for n in L
        )
        az += f'<h3>{c}</h3><ul class="list">{lines}</ul>'
    p.contents([('portraits', 'Family portraits'), ('processing', 'Processing'), ('a-z', 'A to Z')])
    p.add(
        section(
            'portraits',
            'Coffee varieties and where they come from',
            f'<p>Most coffee is arabica: {sorts["Arabica"]} countries in this atlas grow it. Robusta is on record in '
            f'{sorts["Robusta"]}, and liberica and its relatives in a few more. Most names below are branches of the '
            'arabica family.</p>',
            answers.cards(p, 'species'),
            tag('div', cards, 'cards'),
        ),
        section(
            'processing',
            'Washed, natural or honey? How the fruit comes off the bean',
            '<p>The same harvest tastes different after each of these ways. '
            f'{p.source(*(w.get("src") for w in J["proc"]))}</p>',
            tag('div', ways, 'cards'),
        ),
        section(
            'a-z',
            f'{len(grown):,} coffee varieties from A to Z',
            '<p>With the countries where each is on record.</p>',
            az,
        ),
    )
    return p


def growing_regions():
    total = sum(1 for _ in every('regions'))
    lands = sum(1 for i in order() if atlas.country(i).get('regions'))
    p = Page(
        'growing-regions',
        f'Coffee growing regions of the world: {total:,} regions | Coffee Atlas',
        f'{total:,} coffee growing regions in {lands} countries with altitude, harvest time and taste, from '
        'Yirgacheffe and Huehuetenango to the Blue Mountains.',
        'Coffee growing regions of the world',
        kind='CollectionPage',
        keywords=[
            'coffee growing regions',
            'coffee belt',
            'where does coffee grow',
            'coffee origins',
            'single origin coffee',
            'coffee altitude',
        ],
    )
    p.crumb, p.game_words = 'Regions', 'Walk through a farm in the game'
    p.hero('CO', f'{total:,} regions in {lands} countries: altitude, harvest and taste')

    def rows(iso):
        out, L = '', atlas.country(iso).get('regions') or []
        for g in L:
            taste = ((atlas.country(iso)['r'].get('regions') or {}).get(g['id']) or {}).get('taste') or {}
            cup = g.get('cup') or ', '.join(taste.get('notes') or [])
            out += (
                f'<tr><th scope="row">{p.country(iso, "#" + anchors(iso)["region", g["id"]], g["n"])}</th><td '
                f'data-h="Altitude">{esc(g.get("alt"))}</td>'
                f'<td data-h="Harvest">{esc(g.get("harvest"))}</td><td data-h="Cup">{esc(cup)}</td></tr>'
            )
        head = '<thead><tr><th>Region</th><th>Altitude</th><th>Harvest</th><th>In the cup</th></tr></thead>'
        more = f'<p class="see">{p.country(iso, "#growing", f"Growing coffee in {names.the(iso)}")}</p>'
        return out and p.drawer(
            iso, many(len(L), 'region'), f'<table class="regions">{head}<tbody>{out}</tbody></table>{more}'
        )

    parts = []
    for c, the in PARTS.items():
        inner = ''.join(rows(iso) for iso in order() if continent(iso) == c)
        parts.append(
            (names.slug(c), c, section(names.slug(c), f'Coffee growing regions in {the}', tag('div', inner, 'folds')))
        )
    p.contents([(a, b) for a, b, _ in parts])
    p.add(
        '<p class="intro">Open a country to see where its coffee grows, how high, when it is picked and how it '
        'tastes.</p>'
    )
    p.add(*[x for *_, x in parts])
    return p


# ---- tools

# whose entry explains a tool best
HOME = {
    'cezve / ibrik': 'TR',
    'jebena': 'ET',
    'dallah': 'SA',
    'vietnamese phin': 'VN',
    'cloth filter (coffee sock)': 'CR',
    'moka pot': 'IT',
    'french press': 'FR',
    'espresso machine': 'IT',
    'hario v60': 'JP',
    'finjan (small handleless cup)': 'SA',
    'roasting pan': 'ET',
    'syphon': 'JP',
    'chemex': 'US',
    'davara and tumbler': 'IN',
    'mortar and pestle': 'SY',
}


def tool_page():
    G = collections.defaultdict(list)
    for iso, t in every('tools'):
        G[(t.get('std') or t['n']).casefold()].append((iso, t))
    shared = sorted((k for k in G if len({i for i, _ in G[k]}) > 2), key=lambda k: -len(G[k]))
    alone = [x for k in G if k not in shared for x in G[k]]
    total = sum(len(v) for v in G.values())
    p = Page(
        'tools',
        'Coffee makers of the world: cezve, jebena, phin | Coffee Atlas',
        f'{total} coffee tools from {len(order())} countries: cezve, jebena, dallah, phin, coffee sock, moka pot, '
        'V60 and more. What each is for and where people use it.',
        'Coffee makers and tools of the world',
        kind='CollectionPage',
        keywords=[
            'coffee makers',
            'coffee brewing methods',
            'how to use a cezve',
            'jebena',
            'phin filter',
            'moka pot',
            'coffee equipment',
        ],
    )
    p.crumb, p.game_words = 'Tools', 'Pick them up in the game'
    p.hero('TR', f'{total} pots, filters, mills and cups, and how people use them')
    cards = ''
    pictures = atlas.paintings()

    def rank(key, iso, t):
        """Which country shows the tool: its home, or else one with a painting and a description."""
        by = (pictures.get(iso) or {}).get('by') or {}
        return iso != HOME.get(key), t['n'] not in by, not t.get('look'), names.name(iso)

    for k in shared:
        iso, t = min(G[k], key=lambda x, key=k: rank(key, *x))
        by = (pictures.get(iso) or {}).get('by') or {}
        own = {}
        for i, x in G[k]:
            own.setdefault(i, x)
        local = [
            f'{x["n"]} ({names.name(i)})'
            for i, x in own.items()
            if names.fold(x['n']) not in names.fold(k) and names.fold(k) not in names.fold(x['n'])
        ]
        title = t.get('std') or t['n']
        where = ', '.join(p.country(i, '#' + anchors(i)['tool', x['n']]) for i, x in own.items())
        cards += (
            f'<article id="{names.slug(title)}">{p.painting(iso, by[t["n"]]) if t["n"] in by else ""}<h3>{esc(title)}'
            f'</h3>{text("p", t["use"])}{text("p", atlas.text(t.get("look")))}'
            f'{tag("p", esc("Also called: " + ", ".join(local[:8]) + ".") if local else "", "see")}'
            f'<p><b>{many(len(own), "country", "countries")}:</b> '
            f'{where}</p>{p.source(t.get("src"), *atlas.sources(atlas.country(iso), t.get("look"))[:1])}</article>'
        )
    lines = ''.join(
        f'<li><b>{p.country(i, "#" + anchors(i)["tool", t["n"]], t["n"])}</b> <i>{esc(names.name(i))}</i>'
        f'<br>{esc(sentence(t["use"]))}</li>'
        for i, t in sorted(alone, key=lambda x: names.fold(x[1]['n']))
    )
    p.contents([('shared', 'Used in many countries'), ('local', 'Found in one or two')])
    p.add(
        section('shared', 'Coffee makers used in many countries', tag('div', cards, 'cards')),
        section('local', 'Coffee tools found in one or two countries', f'<ul class="list">{lines}</ul>'),
    )
    return p


# ---- places


# the year in their entry belongs to the building, to the family's farm or to the brand, not to the café
YOUNGER = {
    'Langabúð Café',
    'Café le Louis Philippe',
    'Araku Coffee Museum',
    'COMMENCAL x COMA Coffee (The SPOT)',
    'Black Coffee by Cafe Younes',
    'All About Koffie by Kawisari',
    "Dja'r Fogo",
    'Bola de Oro',
    'Legatoria Prampolini',
    'Mavis Bank Coffee Factory (Jablum)',
    'Auction Rooms',
    'TAF Le Gourmet',
}


def old_cafes():
    """Cafés, tearooms and roasteries from before 1950, the oldest first."""
    L = [
        (iso, x)
        for iso, x in every('places')
        if x.get('since') and x['since'] < 1950 and x['t'] != 'farm' and not x.get('closed')
    ]
    return sorted((x for x in L if x[1]['n'] not in YOUNGER), key=lambda x: x[1]['since'])


def cafes():
    old = old_cafes()
    total = sum(1 for _, x in every('places') if x['t'] in ('cafe', 'heritage', 'roastery', 'street'))
    big = [(iso, t, len(L)) for iso in order() for t, L in towns(atlas.country(iso)) if len(L) > 9 and t != 'Elsewhere']
    big.sort(key=lambda x: (-x[2], x[1]))
    first = old[0]
    p = Page(
        'cafes',
        f'The oldest cafés in the world, and {len(big)} coffee cities | Coffee Atlas',
        f'{len(old)} historic cafés you can still visit, from {first[1]["n"]} ({first[1]["city"]}, '
        f'{first[1]["since"]}) to 1949, and the {len(big)} cities with the most addresses: {total:,} cafés and '
        'roasteries in all.',
        'Historic cafés and coffee cities',
        kind='CollectionPage',
        keywords=[
            'oldest café in the world',
            'historic cafés',
            'best coffee cities',
            'best cafés in the world',
            'coffee shops to visit',
        ],
    )
    p.crumb, p.game_words = 'Cafés', 'Visit them in the game'
    p.hero('AT', f'{len(old)} houses opened before 1950, and {len(big)} cities to drink your way through')
    parts = []
    for a, b, head in (
        (0, 1800, 'before 1800'),
        (1800, 1850, '1800 to 1849'),
        (1850, 1900, '1850 to 1899'),
        (1900, 1925, '1900 to 1924'),
        (1925, 1950, '1925 to 1949'),
    ):
        L = [(iso, x) for iso, x in old if a <= x['since'] < b]
        lines = ''.join(
            f'<li><b class="yr">{x["since"]}</b><div><h3>{esc(x["n"])}</h3><p '
            f'class="kind">{esc(x.get("kind") or "Café")}, {town_link(p, iso, x["city"])}, {p.country(iso)}</p>'
            f'<p>{esc(sentence(x.get("why")))}'
            f'{" <b>Order:</b> " + esc(sentence(x["order"])) if x.get("order") else ""} {p.source(x.get("src"))}</p>'
            '</div></li>'
            for iso, x in L
        )
        if L:
            parts.append(
                (
                    f'from-{a}' if a else 'first',
                    head.capitalize(),
                    section(f'from-{a}' if a else 'first', f'Cafés opened {head}', f'<ol class="time">{lines}</ol>'),
                )
            )
    cities = ''.join(f'<li>{p.flag(iso)}{town_link(p, iso, t)} <small>{n}</small></li>' for iso, t, n in big)
    p.contents([(a, b) for a, b, _ in parts] + [('cities', 'Coffee cities')])
    p.add(
        '<p class="intro">Cafés, tearooms, pastry shops and roasteries that still pour coffee. The year is the one '
        'their source gives. Old houses sometimes claim more than they can prove.</p>'
    )
    p.add(*[x for *_, x in parts])
    p.add(
        section(
            'cities',
            'Cities with the most coffee addresses',
            '<p>How many cafés, roasteries and sights this atlas knows in each. It is a list to choose from, not a '
            'ranking.</p>',
            tag('ul', cities, 'lands'),
        )
    )
    return p


def sights():
    M = [(iso, x) for iso, x in every('places') if x['t'] == 'museum' and not x.get('closed')]
    F = [(iso, x) for iso, x in every('places') if x['t'] == 'farm' and not x.get('closed')]
    p = Page(
        'museums-and-farms',
        f'Coffee museums and coffee farms to visit: {len(M) + len(F)} places | Coffee Atlas',
        f'{len(M)} coffee museums and museum cafés and {len(F)} farms and estates in {len({i for i, _ in M + F})} '
        'countries: where they are, what there is to see, and their websites.',
        'Coffee museums and farms to visit',
        kind='CollectionPage',
        keywords=['coffee museum', 'coffee farm tour', 'coffee plantation tour', 'coffee tourism', 'coffee travel'],
    )
    p.crumb, p.game_words = 'Museums and farms', 'Walk through a farm in the game'
    p.hero('CR', f'{len(M)} museums and museum cafés, {len(F)} farms and estates')

    def lines(L):
        out = ''
        for iso, x in L:
            links = [link(x['web'], 'Website')] if good(x.get('web')) else []
            if good(x.get('src')) and host(x['src']) != host(x.get('web') or ''):
                links.append('Source: ' + link(x['src'], host(x['src'])))
            warn = f' <span class="warn">Check first: {esc(x["caution"])}.</span>' if x.get('caution') else ''
            out += (
                f'<li><b>{esc(x["n"])}</b> <i>{town_link(p, iso, x["city"])}, {p.country(iso)}</i>'
                f'<br>{esc(sentence(x.get("why")))}{warn} '
                f'<small class="src">{" · ".join(links)}</small></li>'
            )
        return f'<ul class="list">{out}</ul>'

    p.contents([('museums', 'Museums'), ('farms', 'Farms and estates')])
    p.add(
        section('museums', f'{len(M)} coffee museums and museum cafés', lines(M)),
        section(
            'farms',
            f'{len(F)} coffee farms and estates that receive visitors',
            '<p>Most want you to book ahead.</p>',
            lines(F),
        ),
    )
    return p


# ---- customs and words

THEMES = [
    (
        'paying',
        'Paying and tipping',
        r'\b(tip|tips|tipping|pay|paying|paid|bill|round(ing)? up|service charge|cash|cover charge)\b',
    ),
    ('host', 'Host and guest', r'\b(guests?|hosts?|elders?|hospitality|someone.s home|offered|visit(ors?)? .* home)\b'),
    ('better-not', 'Better not', r'\b(never|do not|don.t|avoid|rude|impolite|refus\w*|frowned|taboo|offen[cs]\w*)\b'),
    (
        'with-food',
        'With something to eat',
        r'\b(cakes?|pastr(y|ies)|biscuits?|bread|dates|popcorn|cookies?|sweets|snacks?|dessert|buns?|kolo|lokum)\b',
    ),
    ('sugar-and-milk', 'Sugar, milk and spice', r'\b(sugar|sweet\w*|milk\w*|condensed|cardamom|spices?|salt|butter)\b'),
    (
        'time',
        'When people drink it',
        r'\b(morning|breakfast|noon|afternoon|evening|night|after (lunch|dinner|meals?)|sunday|friday|ramadan|'
        r'season|o.clock|hours?|[ap]\.?m\.?)\b',
    ),
    ('ordering', 'How to order', r'\b(order|ordering|ask|asking|say|menu|counter|takeaway|barista)\b'),
    (
        'together',
        'Sitting together',
        r'\b(linger\w*|slow\w*|talk\w*|conversation|social\w*|meet\w*|friends?|famil(y|ies)|gather\w*|newspaper|'
        r'chess|read\w*|together|shared?)\b',
    ),
]


def customs():
    G = collections.defaultdict(list)
    for iso, c in every('customs'):
        words = f'{c["n"]} {c["d"]}'
        G[next((k for k, _, r in THEMES if re.search(r, words, re.I)), 'more')].append((iso, c))
    total = sum(len(v) for v in G.values())
    p = Page(
        'customs',
        f'Coffee customs and etiquette in {len(order())} countries | Coffee Atlas',
        f'{total:,} coffee customs: how to be a good guest, when to tip, what never to order after noon, and how '
        'people drink coffee from Addis Ababa to Zurich.',
        'Coffee customs around the world',
        kind='CollectionPage',
        keywords=[
            'coffee customs',
            'coffee culture around the world',
            'coffee etiquette',
            'coffee traditions',
            'coffee ceremony',
        ],
    )
    p.crumb, p.game_words = 'Customs', 'Be the guest in the game'
    p.hero('ET', f'{total:,} habits, rules and small courtesies from {len(order())} countries')
    parts = []
    for k, head, _ in THEMES + [('more', 'More habits', '')]:
        lines = ''.join(
            f'<li><b>{esc(c["n"])}</b> <i>{p.country(iso, "#customs")}</i><br>{esc(sentence(c["d"]))} '
            f'{p.source(c.get("src"))}</li>'
            for iso, c in G[k]
        )
        parts.append((k, head, section(k, head, f'<ul class="list">{lines}</ul>')))
    p.contents([(a, b) for a, b, _ in parts])
    p.add(*[x for *_, x in parts])
    return p


def phrases():
    say = {iso: atlas.country(iso)['r'].get('say') or {} for iso in order()}
    with_order = [i for i in say if say[i].get('order')]
    p = Page(
        'phrases',
        f'How to order a coffee in {len(with_order)} countries | Coffee Atlas',
        f'“A coffee, please” as people say it in {len(with_order)} countries, with “hello”, “the bill, please” and '
        '“thank you”. Listen to the words in the game.',
        'How to say “a coffee, please”',
        keywords=[
            'how to order coffee',
            'how to say coffee in other languages',
            'a coffee please',
            'coffee phrases',
            'travel phrases',
        ],
    )
    p.crumb, p.game_words = 'Phrase book', 'Hear them in the game'
    p.hero('GR', f'The five words you need in {len(say)} countries')
    parts = []
    head = (
        '<thead><tr><th>Country</th><th>Hello</th><th>A coffee, please</th><th>The bill, please</th><th>Thank '
        'you</th></tr></thead>'
    )
    for c, the in PARTS.items():
        rows = ''.join(
            f'<tr><th scope="row">{p.country(i, "#words")}</th>'
            + ''.join(
                f'<td data-h="{h}">{esc(say[i].get(k))}</td>'
                for k, h in (
                    ('hi', 'Hello'),
                    ('order', 'A coffee, please'),
                    ('bill', 'The bill'),
                    ('thanks', 'Thank you'),
                )
            )
            + '</tr>'
            for i in say
            if continent(i) == c
        )
        parts.append(
            (
                names.slug(c),
                c,
                section(
                    names.slug(c),
                    f'Ordering coffee in {the}',
                    f'<table class="say-table">{head}<tbody>{rows}</tbody></table>',
                ),
            )
        )
    p.contents([(a, b) for a, b, _ in parts])
    p.add(*[x for *_, x in parts])
    p.add(
        section(
            'more',
            'More coffee words',
            '<p>What the names on the menu mean stands in the <a href="../coffee-words/">coffee dictionary</a>.</p>',
        )
    )
    return p


def dictionary():
    G = collections.defaultdict(list)
    for iso, w in every('words'):
        G[names.fold(w['n'])].append((iso, w))
    p = Page(
        'coffee-words',
        f'Coffee dictionary: {len(G):,} coffee words from A to Z | Coffee Atlas',
        f'What is a cortado, a piccolo, a long black or a café Touba? {len(G):,} coffee words from {len(order())} '
        'countries in one sentence each, and where you hear them.',
        'Coffee dictionary from A to Z',
        kind='CollectionPage',
        keywords=[
            'coffee dictionary',
            'coffee terms',
            'coffee words',
            'coffee names',
            'types of coffee drinks',
            'coffee glossary',
        ],
    )
    p.crumb = 'Coffee dictionary'
    p.hero('LB', f'{len(G):,} words that help you read the menu')
    letters = collections.defaultdict(str)
    for k in sorted(G):
        L = G[k]
        if len({i for i, _ in L}) > 3:  # the same word all over the world: one explanation is enough
            seen = [
                esc(sentence(L[0][1]['d']))
                + f' <i>{", ".join(p.country(i, "#words") for i in dict.fromkeys(i for i, _ in L))}</i>'
            ]
        else:
            seen, said = [], set()
            for iso, w in L:
                t = sentence(w['d'])
                if t not in said:
                    said.add(t)
                    seen.append(f'{esc(t)} <i>{p.country(iso, "#words")}</i>')
        c = k[:1].upper()
        letters[c if c.isascii() and c.isalpha() else 'Other'] += (
            f'<li><b>{esc(L[0][1]["n"])}</b><br>{" ".join(seen)}</li>'
        )
    L = sorted(letters, key=lambda c: (len(c) > 1, c))
    p.contents([(c.lower(), c) for c in L])
    p.add(*[f'<section id="{c.lower()}"><h2>{c}</h2><ul class="list">{letters[c]}</ul></section>' for c in L])
    return p


def festivals():
    L = list(every('fests'))
    p = Page(
        'festivals',
        f'Coffee festivals of the world by month: {len(L)} events | Coffee Atlas',
        f'{len(L)} coffee festivals, fairs, harvest feasts and barista championships in {len({i for i, _ in L})} '
        'countries, month by month.',
        'Coffee festivals, month by month',
        kind='CollectionPage',
        keywords=[
            'coffee festival',
            'coffee festivals calendar',
            'International Coffee Day',
            'barista championship',
            'coffee events',
        ],
    )
    p.crumb = 'Festivals'
    p.hero('BR', f'{len(L)} festivals, fairs and championships through the year')
    parts = []
    for m in range(1, 14):
        M = [(iso, f) for iso, f in L if (f.get('m') or 13) == m]
        lines = ''.join(
            f'<li><b>{esc(f["n"])}</b> <i>{esc(f.get("city") or "")}{", " if f.get("city") else ""}'
            f'{p.country(iso, "#festivals")}</i><br>{esc(sentence(f["d"]))}'
            f'{" " + esc(sentence(f["when"])) if f.get("when") else ""} {p.source(f.get("src"))}</li>'
            for iso, f in M
        )
        if M:
            head = MONTHS[m - 1] if m < 13 else 'Other dates'
            parts.append(
                (
                    head.split()[0].lower(),
                    head,
                    section(
                        head.split()[0].lower(),
                        f'Coffee festivals in {head}' if m < 13 else 'On changing dates',
                        f'<ul class="list">{lines}</ul>',
                    ),
                )
            )
    p.contents([(a, b) for a, b, _ in parts])
    p.add('<p class="intro">Dates move from year to year. Ask the organisers before you book a flight.</p>')
    p.add(*[x for *_, x in parts])
    return p


# ---- history and numbers


def history():
    L = sorted(((x['s'], iso, x) for iso, x in every('history') if x.get('s')), key=lambda x: (x[0], names.name(x[1])))
    p = Page(
        'history',
        f'The history of coffee: a timeline in {len(L):,} dates | Coffee Atlas',
        f'How coffee went round the world: {len(L):,} dated events from {len({i for _, i, _ in L})} countries, from '
        'the Sufis of Yemen and the first coffee houses to today, with sources.',
        'The history of coffee, year by year',
        kind='CollectionPage',
        keywords=[
            'history of coffee',
            'who discovered coffee',
            'where does coffee come from',
            'Kaldi legend',
            'first coffee house',
            'coffee timeline',
        ],
    )
    p.crumb, p.game, p.game_words = 'History', '#/world/time', 'Travel through time in the game'
    p.hero('YE', f'{len(L):,} dates from {len({i for _, i, _ in L})} countries', words='Travel through time')
    ages = [
        (0, 1600, 'Before 1600', 'Coffee before 1600'),
        (1600, 1700, '17th century', 'Coffee in the 17th century'),
        (1700, 1800, '18th century', 'Coffee in the 18th century'),
        (1800, 1850, '1800 to 1849', 'Coffee from 1800 to 1849'),
        (1850, 1900, '1850 to 1899', 'Coffee from 1850 to 1899'),
        (1900, 1950, '1900 to 1949', 'Coffee from 1900 to 1949'),
        (1950, 2000, '1950 to 1999', 'Coffee from 1950 to 1999'),
        (2000, 2100, 'Since 2000', 'Coffee since 2000'),
    ]

    def event(s, iso, x):
        words = f'{esc(sentence(x["d"]))} <i>{p.country(iso, "#history")}</i> {p.source(x.get("src"))}'
        return f'<li><b class="yr">{esc(x.get("y") or s)}</b><div><h3>{esc(x["n"])}</h3><p>{words}</p></div></li>'

    parts = []
    for a, b, short, head in ages:
        lines = ''.join(event(*x) for x in L if a <= x[0] < b)
        if a >= 1800:  # the later ages are long: one drawer for each part of the world
            lines = ''
            for c in PARTS:
                inner = ''.join(event(*x) for x in L if a <= x[0] < b and continent(x[1]) == c)
                n = sum(1 for x in L if a <= x[0] < b and continent(x[1]) == c)
                if inner:
                    lines += (
                        f'<details><summary><h3>{c}</h3> <small>{many(n, "date")}</small></summary><ol '
                        f'class="time">{inner}</ol></details>'
                    )
        if lines:
            k = f'from-{a}' if a else 'first'
            parts.append((k, short, section(k, head, lines if a >= 1800 else f'<ol class="time">{lines}</ol>')))
    p.contents([('questions', 'In short')] + [(a, b) for a, b, _ in parts])
    p.add(
        section(
            'questions',
            'The history of coffee in short',
            answers.cards(p, 'discovery', 'origin', 'first_house', 'europe', 'vienna', 'oldest'),
        )
    )
    p.add(*[x for *_, x in parts])
    return p


def ranking(p, k, unit, n=20):
    """A table with bars: the countries with the highest numbers in their last year on record."""
    L = []
    for iso in order():
        x = latest(atlas.country(iso), k)
        if x and int(x[0][:4]) > 2020:
            L.append((x[1], x[0], iso))
    L.sort(reverse=True)
    top = L[0][0]
    rows = ''.join(
        f'<tr><td class="rank">{i + 1}</td><th scope="row">{p.country(iso, "#numbers")}</th><td class="bar-cell"><i '
        f'style="width:{max(0.6, 100 * v / top):.1f}%"></i></td>'
        f'<td class="r">{amount(v, unit)}</td><td><small>{esc(y)}</small></td></tr>'
        for i, (v, y, iso) in enumerate(L[:n])
    )
    return L, f'<div class="wide"><table class="num ranking"><tbody>{rows}</tbody></table></div>'


def numbers():
    src = next(atlas.country(i)['numSrc'] for i in order() if atlas.country(i).get('numSrc'))
    p = Page(
        'numbers',
        'Which country grows and drinks the most coffee? | Coffee Atlas',
        '',
        'Coffee in numbers',
        kind='CollectionPage',
        keywords=[
            'largest coffee producers',
            'which country drinks the most coffee',
            'coffee production by country',
            'coffee consumption per capita',
            'coffee statistics',
        ],
    )
    p.crumb = 'Numbers'
    grow, grow_table = ranking(p, 'production', 't')
    sell, sell_table = ranking(p, 'exports', 't', 15)
    buy, buy_table = ranking(p, 'imports', 't', 15)
    cup, cup_table = ranking(p, 'per_capita_consumption', 'kg')
    three = listed(names.the(x[2]) for x in grow[:3])
    p.description = (
        f'{names.name(grow[0][2])} grows the most coffee, {grow[0][0] / 1e6:.2f} million tonnes in {grow[0][1]}, '
        f'ahead of {listed(names.the(x[2]) for x in grow[1:3])}. Tables of growers, sellers, buyers and drinkers by '
        'country.'
    )
    p.hero('KE', 'Who grows it, who sells it, who buys it and who drinks it')
    p.contents([('grow', 'Growers'), ('sell', 'Sellers'), ('buy', 'Buyers'), ('drink', 'Drinkers')])
    p.add(
        section(
            'grow',
            'Which country grows the most coffee?',
            f'<p class="intro">{esc(names.name(grow[0][2]))}, by far: {grow[0][0]:,.0f} tonnes of green coffee in '
            f'the harvest of {esc(grow[0][1])}. {esc(three)} are the three largest growers. {p.source(src)}</p>',
            grow_table,
        ),
        section(
            'sell',
            'Which country sells the most coffee abroad?',
            f'<p>Exports in tonnes of green coffee. {p.source(src)}</p>',
            sell_table,
        ),
        section(
            'buy',
            'Which country buys the most coffee?',
            f'<p>Imports in tonnes of green coffee. {p.source(src)}</p>',
            buy_table,
        ),
        section(
            'drink',
            'Which country drinks the most coffee per person?',
            '<p>Kilograms of green coffee for each inhabitant in a year, as published by the Coffee Board of India. '
            f'{p.source(src)}</p>',
            cup_table,
        ),
    )
    return p


def prices():
    L = list(every('prices'))
    p = Page(
        'coffee-prices',
        f'What a coffee costs around the world: {len(L)} prices | Coffee Atlas',
        f'{len(L)} prices of a cup or a bag of coffee in {len({i for i, _ in L})} countries, each with town, year '
        'and source.',
        'What a coffee costs around the world',
        keywords=[
            'coffee prices around the world',
            'how much is a coffee in',
            'price of a cappuccino',
            'price of an espresso',
            'coffee price by country',
        ],
    )
    p.crumb = 'Prices'
    p.hero('MX', f'{len(L)} prices from {len({i for i, _ in L})} countries, as they stood on the menu')

    def rows(iso):
        out = ''.join(
            f'<tr><th scope="row">{esc(x["n"])}</th><td data-h="Price">{esc(x["p"])}</td><td '
            f'data-h="Where">{esc(", ".join(str(a) for a in (x.get("city"), x.get("y")) if a))} '
            f'{p.source(x.get("src"))}</td></tr>'
            for x in atlas.country(iso).get('prices') or []
        )
        head = '<thead><tr><th>What</th><th>Price</th><th>Where and when</th></tr></thead>'
        n = len(atlas.country(iso).get('prices') or [])
        more = f'<p class="see">{p.country(iso, "", f"More about coffee in {names.the(iso)}")}</p>'
        return out and p.drawer(
            iso, many(n, 'price'), f'<table class="regions">{head}<tbody>{out}</tbody></table>{more}'
        )

    parts = []
    for c, the in PARTS.items():
        inner = ''.join(rows(iso) for iso in order() if continent(iso) == c)
        parts.append((names.slug(c), c, section(names.slug(c), f'Coffee prices in {the}', tag('div', inner, 'folds'))))
    p.contents([(a, b) for a, b, _ in parts])
    p.add(*[x for *_, x in parts])
    return p


ALL = [
    varieties,
    growing_regions,
    tool_page,
    cafes,
    sights,
    customs,
    phrases,
    dictionary,
    festivals,
    history,
    numbers,
    prices,
]
