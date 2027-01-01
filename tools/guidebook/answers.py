"""Short answers to what people ask about coffee. Each stands on entries of the data and links to their sources."""

import atlas
from guidebook import names
from guidebook.countries import anchors, latest
from guidebook.page import esc, listed, tag


def entry(iso, field, name):
    """One entry of a country. An answer whose entry has gone is left out, see cards()."""
    return next(x for x in atlas.country(iso)[field] if x['n'] == name)


def past(*L):
    """Sources of history entries: (country, name)."""
    return [entry(iso, 'history', n)['src'] for iso, n in L]


def order():
    return atlas.world()['order']


def top(k, n):
    """The countries with the highest numbers: [(number, year, country)]."""
    L = []
    for iso in order():
        x = latest(atlas.country(iso), k)
        if x and int(x[0][:4]) > 2020:
            L.append((x[1], x[0], iso))
    return sorted(L, reverse=True)[:n]


def board():
    return [next(atlas.country(i)['numSrc'] for i in order() if atlas.country(i).get('numSrc'))]


def origin(p):
    d = atlas.country('ET')
    return (
        f'Arabica, the coffee most of us drink, is native to the south-west of {p.country("ET")}, where it still '
        'grows wild in the forests of Kaffa. The first reliable evidence that people brewed it as a drink comes '
        f'from {p.country("YE")}, in the 15th century.',
        past(('ET', 'Yemen cultivation'), ('ET', 'Kafa Biosphere Reserve'))
        + atlas.sources(d, d['r']['story']['beans'])[:1],
        ('history/', 'The history of coffee'),
    )


def discovery(p):
    return (
        'Nobody knows. Kaldi, the Ethiopian goatherd whose goats found the berries, is a legend and not a record. It '
        'was printed in a Latin treatise in 1671, when people had been drinking coffee for two centuries.',
        past(('ET', 'Kaldi legend'), ('ET', 'Nairon print'), ('YE', 'Sufi coffee use')),
        ('history/', 'The history of coffee'),
    )


def first_house(p):
    return (
        'Damascus had coffeehouses in 1530. In Istanbul, Hakem of Aleppo and Shems of Damascus opened theirs in '
        f'1554. {p.country("RS", "#history", "Belgrade")} claims an even earlier one, from 1522.',
        past(
            ('SY', 'Damascus coffeehouses'),
            ('TR', 'First Istanbul coffeehouses'),
            ('RS', 'First recorded Belgrade kafana'),
        ),
        ('history/', 'The history of coffee'),
    )


def europe(p):
    return (
        'Merchants brought a first large load to Venice in 1624. England’s first coffeehouse is traditionally placed '
        'in Oxford in 1650, London had one from 1652, and the Café Procope opened in Paris in 1686.',
        past(('IT', 'First major Venetian coffee load'), ('GB', 'Oxford coffeehouse'), ('FR', 'Café Procope opens')),
        ('history/#from-1600', 'Coffee in the 17th century'),
    )


def vienna(p):
    return (
        'No, though the sacks left behind in 1683 make a good story. The court of '
        f'{p.country("AT", "#history", "Vienna")} paid for coffee as early as 1645, and the first documented '
        'coffeehouse of the city opened on 17 January 1685.',
        past(('AT', 'Court coffee records'), ('AT', 'First Viennese coffeehouse'), ('TR', 'Coffee sacks at Vienna')),
        ('austria/#history', 'Coffee history of Austria'),
    )


def growers(p):
    L = top('production', 5)
    rest = listed(f'{p.country(i, "#numbers")} ({v / 1e6:.2f})' for v, _, i in L[1:])
    return (
        f'{p.country(L[0][2], "#numbers")}, with {L[0][0] / 1e6:.2f} million tonnes of green coffee in the harvest '
        f'of {esc(L[0][1])}. Behind it come {rest}.',
        board(),
        ('numbers/#grow', 'The twenty largest growers'),
    )


def drinkers(p):
    L = top('per_capita_consumption', 5)
    rest = listed(f'{p.country(i, "#numbers")} ({v:.1f})' for v, _, i in L[1:])
    return (
        f'In the tables of the Coffee Board of India it is {p.country(L[0][2], "#numbers")}, with {L[0][0]:.1f} '
        f'kilograms of green coffee per person in {esc(L[0][1])}. Then come {rest}.',
        board(),
        ('numbers/#drink', 'Coffee per person, by country'),
    )


def species(p):
    V = {v['k']: v for v in atlas.read('data/journal.json')['v']}
    return (
        'They are two species. Robusta, Coffea canephora, has bigger leaves, more caffeine and a taste for the hot '
        'lowlands. Arabica likes the mountains: its classic varieties want more than 1,300 metres, or 1,600 near the '
        'equator.',
        [V['robusta']['src'], V['bourbon']['src']],
        ('varieties/', 'Coffee varieties and processing'),
    )


def oldest(p):
    from guidebook.topics import old_cafes

    L = old_cafes()[:4]
    rest = listed(f'{esc(x["n"])} in {p.country(i, "#places", x["city"])} ({x["since"]})' for i, x in L[1:])
    i, x = L[0]
    return (
        f'Several claim it. {esc(x["n"])} in {p.country(i, "#places", x["city"])} goes back to {x["since"]}. {rest} '
        'are not much younger.',
        [x['src'] for _, x in L],
        ('cafes/', 'Historic cafés you can visit'),
    )


def turkish(p):
    r = entry('TR', 'recipes', 'Türk kahvesi')
    return (
        'Put very finely ground coffee, cold water and, if you like, sugar into a small pot, the cezve. Heat it '
        'slowly until it foams, without letting it boil, and pour it into a small cup with its foam.',
        [r['src']],
        (names.address('TR') + '/#' + anchors('TR')['recipe', r['id']], 'Türk kahvesi, step by step'),
    )


def please(p):
    L = ('IT', 'ES', 'FR', 'DE', 'TR', 'JP', 'BR', 'GR')
    say = listed(f'“{esc(atlas.country(i)["r"]["say"]["order"])}” in {p.country(i, "#words")}' for i in L)
    return f'{say}.', [], ('phrases/', 'The same in all countries')


QUESTIONS = {
    'origin': ('Where does coffee come from?', origin),
    'discovery': ('Who discovered coffee?', discovery),
    'first_house': ('Where was the first coffeehouse?', first_house),
    'europe': ('When did coffee come to Europe?', europe),
    'vienna': ('Did the siege of Vienna bring coffee to Europe?', vienna),
    'growers': ('Which country grows the most coffee?', growers),
    'drinkers': ('Which country drinks the most coffee?', drinkers),
    'species': ('Arabica or robusta: what is the difference?', species),
    'oldest': ('Which is the oldest café in the world?', oldest),
    'turkish': ('How do you make Turkish coffee?', turkish),
    'please': ('How do you say “a coffee, please”?', please),
}


def cards(p, *keys):
    """Questions with their answers. Where an entry has been renamed or removed, its answer is left out."""
    out = ''
    for k in keys:
        question, answer = QUESTIONS[k]
        try:
            words, sources, more = answer(p)
        except (StopIteration, KeyError) as e:
            print(f'answers.py: "{question}" is left out, its entry is missing in the data {e}')
            continue
        on = (
            ''
            if p.path and more[0].startswith(p.path + '/')
            else f'<p class="see"><a href="{p.guide}{more[0]}">{esc(more[1])}</a></p>'
        )
        out += f'<article><h3>{esc(question)}</h3><p>{words} {p.source(*sources)}</p>{on}</article>'
    return tag('div', out, 'cards')
