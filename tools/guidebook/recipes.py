"""All recipes, sorted by kind: one page for each kind, and one that leads to them."""

import functools
import re

import atlas
from guidebook import cups, names
from guidebook.countries import anchors, drink, known_for
from guidebook.page import Page, esc, listed, low, many, section, sentence, tag


ALCOHOL = (
    r'\b(rum|ron|whiske?y|(?<!red )(?<!yellow )(?<!pink )bourbon|brandy|cognac|grappa|vodka|tequila|mezcal|liqueurs?|'
    r'wine|aguardiente|aguardente|raki|rakı|rakija|'
    r'rakia|raksi|ouzo|tsipouro|schnapps|träsch|kirsch|slivovitz|amaretto|sambuca|baileys|gin|cachaça|pisco|singani|'
    r'arak|arrack|advocaat|'
    r'advocat|sherry|port|vermouth|kahl[uú]a|tia maria|curaçao|cointreau|orujo|calvados|pastis|a[kq]u?[av]+it|'
    r'brennivín|moonshine|soju|sake|'
    r'beer|stout|prosecco|drambuie|chartreuse|medronho|macieira|licor|clairin|guaro|amaro|spirits?|alcohol)\b'
)
SPICE = (
    r'\b(cardamom|cinnamon|cloves?|ginger|saffron|nutmeg|anise|aniseed|pepper|peppercorns|cumin|fennel|coriander|'
    r'spices?|djar|allspice|'
    r'mastic|rue|turmeric|chill?i(es)?|lemongrass|rose ?water|orange[ -]blossom|orange flower|hawaij|masala|mace|bay '
    r'leaf|juniper)\b'
)
COLD = r'\bice\b(?! cream)|\bice cubes\b|\b(iced|cold[ -]brew|frapp|freddo|frapuccino|granita|shakerato|eiskaffee)'
RICH = r'\b(eggs?|yolks?|(?<!peanut )butter|ghee|cheese|coconut oil|leipäjuusto)\b(?! liqueur)'
SWEET = r'\b(condensed|evaporated) milk\b|\bcreamer\b'
BEANLESS = r'\b(coffee|café|cafe|espresso|mocha|nescaf)\b(?! (leaf|leaves|husks?|hulls?|cherr|blossom|flower))'


@functools.cache
def all_recipes():
    return [(iso, r) for iso in atlas.world()['order'] for r in atlas.country(iso)['recipes']]


def kinds(iso, r):
    """Which kinds of drink this is. Many are more than one: an iced coffee can have condensed milk in it."""
    o = drink(atlas.country(iso), r).get('o') or {}
    need, name = re.sub(r'\boptional(ly)? [^;,.]*', '', r.get('ing') or '', flags=re.I), r['n']
    layers = ' '.join(x[2] for x in o.get('L', []) if len(x) > 2 and x[2])
    top = (o.get('t') or [''])[0]
    out = []
    if o.get('i') or re.search(COLD, f'{name} {need}', re.I):
        out.append('iced-coffee')
    if re.search(SPICE, need, re.I):
        out.append('spiced-coffee')
    if re.search(SWEET, f'{need} {layers}', re.I):
        out.append('coffee-with-condensed-milk')
    elif re.search(r'\b(milk|cream)\b', layers, re.I) or top in ('milk', 'cream', 'float', 'scoop'):
        out.append('milk-coffee')
    if re.search(ALCOHOL, need, re.I):
        out.append('coffee-with-alcohol')
    if re.search(RICH, need, re.I):
        out.append('coffee-with-egg-butter-or-cheese')
    if not re.search(r'coffee|espresso|bean', layers, re.I) and top != 'whip' and not re.search(BEANLESS, need, re.I):
        out.append('drinks-without-coffee-beans')
    return out or ['black-coffee']


# address: name in lists, heading, country whose banner is shown, search words, what it is
KINDS = {
    'black-coffee': (
        'Black coffee',
        'Black coffee recipes from around the world',
        'SE',
        'black coffee, how to make black coffee, strong coffee, espresso, boiled coffee',
        'Only coffee and water, often with sugar. What changes is the pot: an espresso machine, a cezve, a cloth '
        'sock, a clay jebena or an open pot on the fire.',
    ),
    'milk-coffee': (
        'Milk coffee',
        'Milk coffee recipes from around the world',
        'AU',
        'milk coffee, latte, cappuccino, flat white, café au lait, coffee with cream',
        'Coffee with fresh milk, foam or cream, from a spoonful on top to a bowl of milk with a little coffee in it.',
    ),
    'iced-coffee': (
        'Iced and cold coffee',
        'Iced coffee recipes from around the world',
        'TH',
        'iced coffee, iced coffee recipe, cold brew, frappé, cold coffee',
        'Poured over ice, shaken, blended or brewed cold for a night. Hot countries have their own ways, and so have '
        'some cold ones.',
    ),
    'spiced-coffee': (
        'Spiced coffee',
        'Spiced coffee recipes from around the world',
        'SA',
        'spiced coffee, cardamom coffee, cinnamon coffee, ginger coffee, Arabic coffee, café de olla',
        'Cardamom, cinnamon, cloves, ginger, saffron or pepper in the pot or in the cup. In some countries plain '
        'coffee is the exception.',
    ),
    'coffee-with-condensed-milk': (
        'Coffee with condensed milk',
        'Coffee with condensed milk: recipes from around the world',
        'VN',
        'coffee with condensed milk, Vietnamese coffee, café bombón, kopi',
        'Thick, sweet milk from a can keeps without a fridge. That made it the milk of choice wherever fresh milk '
        'was scarce.',
    ),
    'coffee-with-alcohol': (
        'Coffee with alcohol',
        'Coffee cocktails and coffee with a shot',
        'IE',
        'coffee cocktails, coffee with alcohol, Irish coffee, carajillo, espresso martini, coffee with rum',
        'A shot in the cup, a flame over the bowl or a cocktail from the shaker.',
    ),
    'coffee-with-egg-butter-or-cheese': (
        'Coffee with egg, butter or cheese',
        'Coffee with egg, butter or cheese',
        'FI',
        'egg coffee, butter coffee, cheese coffee, bulletproof coffee, kaffeost',
        'Whipped yolk on top, a slice of butter that melts, or cubes of cheese at the bottom of the cup.',
    ),
    'drinks-without-coffee-beans': (
        'Cups without coffee beans',
        'Coffee leaves, husks, roots and grains: cups without coffee beans',
        'EG',
        'coffee leaf tea, cascara, qishr, coffee substitute, chicory, barley coffee',
        'Teas from coffee leaves and husks, drinks of roasted roots, seeds and grains, and the hot chocolates, teas '
        'and milks that stand on the same menus.',
    ),
}
PARTS = {'Africa': 'Africa', 'Americas': 'the Americas', 'Asia': 'Asia', 'Europe': 'Europe', 'Oceania': 'Oceania'}


def continent(iso):
    return atlas.world()['c'][iso]['r']


def entry(p, iso, r):
    """One drink in a list: the cup, the name as a link, the country and what is in it."""
    x = drink(atlas.country(iso), r)
    o = x.get('o') or {}
    more = x.get('taste') or x.get('look') or ''
    return (
        f'<li>{cups.svg(o) if o else ""}<div><b>{p.country(iso, "#" + anchors(iso)["recipe", r["id"]], r["n"])}</b> '
        f'<i>{esc(names.name(iso))}</i><br>{esc(cups.words(o) + "." if o else "")} {esc(sentence(more))}</div></li>'
    )


def card(p, iso, r):
    """A drink with its painting."""
    slot = atlas.paintings()[iso]['by'][r['id']]
    x = drink(atlas.country(iso), r)
    return (
        f'<article>{p.painting(iso, slot)}<h3>{p.country(iso, "#" + anchors(iso)["recipe", r["id"]], r["n"])}</h3>'
        f'{tag("p", esc(names.name(iso)), "kind")}<p>{esc(sentence(x.get("look") or r["how"]))} '
        f'{esc(sentence(x.get("taste")))}</p></article>'
    )


def painted(L):
    """The drinks with a painting, the best known first, no two from one corner of the world."""
    out, seen = [], set()
    pictures = atlas.paintings()
    L = [(iso, r) for iso, r in L if r['id'] in (pictures.get(iso) or {}).get('by', {})]

    def order(x):
        iso, r = x
        hand = len(pictures[iso]['img'][pictures[iso]['by'][r['id']]]) > 4  # drawn by code: after the painted ones
        return hand, r is not known_for(atlas.country(iso)), -len(atlas.country(iso)['places'])

    for iso, r in sorted(L, key=order):
        part = atlas.country(iso)['sub']
        if part not in seen:
            seen.add(part)
            out.append((iso, r))
    return out


def kind_page(key):
    name, heading, banner, words, about = KINDS[key]
    L = [(iso, r) for iso, r in all_recipes() if key in kinds(iso, r)]
    lands = {iso for iso, _ in L}
    show = painted(L)[:6]
    show = show if len(show) == 6 else show[:3]
    known = show + sorted(L, key=lambda x: -len(atlas.country(x[0])['places']))
    examples = list(dict.fromkeys(f'{re.sub(r" *[(].*?[)]", "", r["n"])} from {names.the(iso)}' for iso, r in known))[
        :3
    ]
    p = Page(
        key,
        f'{heading if len(heading) < 50 else name + " around the world"} | Coffee Atlas',
        f'{len(L)} recipes from {len(lands)} countries with ingredients, steps and sources: {listed(examples)}.',
        heading,
        kind='CollectionPage',
        keywords=words.split(', '),
    )
    p.trail.append(('Recipes', '../recipes/'))
    p.crumb = name
    p.game_words = 'Brew them in the game'
    p.hero(banner, f'{many(len(L), "drink")} from {many(len(lands), "country", "countries")}', words='Play the game')
    parts = []
    for c in PARTS:
        M = sorted(
            ((iso, r) for iso, r in L if continent(iso) == c),
            key=lambda x: (names.fold(names.name(x[0])), names.fold(x[1]['n'])),
        )
        if M:
            head = f'{name} in {PARTS[c]}'
            parts.append(
                (
                    names.slug(c),
                    c,
                    section(names.slug(c), head, f'<ul class="drinks">{"".join(entry(p, *x) for x in M)}</ul>'),
                )
            )
    p.add(
        f'<section id="about"><p class="intro">{esc(about)} Each name leads to the ingredients, the steps and the '
        'source.</p>'
    )
    first = f'<h2>{"Six" if len(show) == 6 else "Three"} to try first</h2>'
    p.add(first + tag('div', ''.join(card(p, *x) for x in show), 'cards three') + '</section>')
    p.contents([(a, b) for a, b, _ in parts])
    p.add(*[x for *_, x in parts])
    p.add(section('kinds', 'Other kinds of coffee', other_kinds(p, key)))
    return p


def other_kinds(p, here=''):
    return (
        '<ul class="kinds">'
        + ''.join(f'<li><a href="../{k}/">{esc(v[0])}</a></li>' for k, v in KINDS.items() if k != here)
        + '</ul>'
    )


def overview():
    L, W = all_recipes(), atlas.world()
    p = Page(
        'recipes',
        f'Coffee recipes from around the world: {len(L):,} drinks | Coffee Atlas',
        f'{len(L):,} coffee recipes from {len(W["order"])} countries: Turkish coffee, Vietnamese egg coffee, café de '
        'olla, Irish coffee, freddo and more, with ingredients, steps and sources.',
        'Coffee recipes from around the world',
        kind='CollectionPage',
        keywords=[
            'coffee recipes',
            'how to make coffee',
            'coffee drinks',
            'types of coffee',
            'coffee around the world',
            'traditional coffee',
        ],
    )
    p.game_words, p.crumb = 'Brew them in the game', 'Recipes'
    p.hero('IT', f'{len(L):,} drinks, each with ingredients, steps and its source')
    rows, used = '', set()
    for key, (name, _, _, _, about) in KINDS.items():
        M = [(iso, r) for iso, r in L if key in kinds(iso, r)]
        show = [x for x in painted(M) if x[1]['id'] not in used][:3]
        used.update(r['id'] for _, r in show)
        rows += section(
            key,
            name,
            f'<p>{esc(about)}</p>',
            tag('div', ''.join(card(p, *x) for x in show), 'cards three'),
            f'<p class="all"><a href="../{key}/">{"All" if len(M) > 3 else "The"} {many(len(M), "recipe")}: '
            f'{esc(low(name))}</a></p>',
        )
    p.contents([(k, v[0]) for k, v in KINDS.items()] + [('countries', 'By country')])
    p.add(rows)

    def count(iso):
        return f' <small>{len(atlas.country(iso)["recipes"])}</small>'

    order = sorted(W['order'], key=lambda i: names.fold(names.name(i)))
    p.add(section('countries', 'Coffee recipes by country', p.lands(order, count, '#recipes')))
    return p
