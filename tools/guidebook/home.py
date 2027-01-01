"""The first page of the guide: topics, all countries, questions and answers, and how the guide was made."""

import atlas
from guidebook import answers, recipes, topics
from guidebook.page import CC, Page, esc, link, section, tag
from guidebook.recipes import PARTS, continent


# address, heading, country and painting, one sentence
DOORS = [
    (
        'recipes',
        'Coffee recipes',
        'VN',
        'drink',
        '{recipes:,} drinks, sorted by what goes into the cup, with ingredients, steps and source.',
    ),
    (
        'varieties',
        'Coffee beans',
        'PA',
        'beans',
        'Geisha, Bourbon, Typica, robusta and hundreds more, and what washed, natural and honey mean.',
    ),
    ('growing-regions', 'Growing regions', 'VN', 'farm', '{regions:,} regions with altitude, harvest time and taste.'),
    (
        'cafes',
        'Historic cafés and coffee cities',
        'AT',
        'cafe',
        'The oldest coffee houses you can still visit, and the cities with the most addresses.',
    ),
    (
        'tools',
        'Coffee makers and tools',
        'ET',
        'tool',
        'Cezve, jebena, dallah, phin, coffee sock, moka pot: what each does and who uses it.',
    ),
    (
        'customs',
        'Coffee customs',
        'TR',
        'moment',
        'How to be a good guest, when to tip and what not to order after noon.',
    ),
    (
        'history',
        'History of coffee',
        'YE',
        'landmark',
        'From the Sufis of Yemen to the coffee bar around the corner, date by date.',
    ),
    ('phrases', 'How to order a coffee', 'IT', 'moment', '“A coffee, please” as people say it in {lands} countries.'),
    ('coffee-words', 'Coffee dictionary', 'FR', 'moment', 'What the words on the menu mean, from A to Z.'),
    ('festivals', 'Coffee festivals', 'CO', 'moment', '{fests} festivals, fairs and championships, month by month.'),
    ('numbers', 'Coffee in numbers', 'BR', 'farm', 'Who grows, sells, buys and drinks the most coffee.'),
    ('coffee-prices', 'Coffee prices', 'MX', 'moment', 'What a cup costs in {lands} countries, with town and year.'),
    ('museums-and-farms', 'Museums and farms', 'CR', 'farm', 'Coffee museums, and farms that let you in.'),
]


def page():
    total = {k: sum(1 for _ in topics.every(k)) for k in ('recipes', 'regions', 'fests', 'places')}
    lands = atlas.world()['order']
    p = Page(
        '',
        'Coffee around the world: a guide to 197 countries | Coffee Atlas',
        f'How {len(lands)} countries grow, brew and drink coffee: {total["recipes"]:,} recipes, {total["places"]:,} '
        'cafés and farms, bean varieties, tools, customs and history. Free and with sources.',
        'Coffee around the world',
        kind='CollectionPage',
        keywords=[
            'coffee around the world',
            'coffee by country',
            'coffee culture',
            'coffee guide',
            'coffee recipes',
            'coffee travel',
        ],
    )
    shot = 'docs/images/world-map.jpg'
    words = 'The world map of the game Coffee Atlas, drawn like an old atlas, with pins on the coffee countries'
    p.pictures.append((shot, words))
    view = f'<img class="map" src="{p.root}{shot}" alt="{words}" width="1600" height="900" fetchpriority="high">'
    p.hero(
        '',
        f'A guide to the coffee of {len(lands)} countries: recipes, beans, cafés, tools, customs and history',
        view=view,
    )
    p.contents(
        [('topics', 'Topics'), ('countries', 'Countries'), ('questions', 'Questions'), ('about', 'How it was made')]
    )
    doors = ''.join(
        f'<article>{p.painting(iso, slot)}<h3><a href="{path}/">{esc(head)}</a></h3>'
        f'<p>{esc(words.format(lands=len(lands), **total))}</p></article>'
        for path, head, iso, slot, words in DOORS
    )
    kinds = ''.join(f'<li><a href="{k}/">{esc(v[0])}</a></li>' for k, v in recipes.KINDS.items())
    p.add(
        section(
            'topics',
            'Coffee by topic',
            tag('div', doors, 'cards three doors'),
            '<h3>Recipes by kind</h3>',
            tag('ul', kinds, 'kinds'),
        ),
        '<section id="countries"><h2>Coffee by country</h2>'
        + ''.join(f'<h3>{esc(c)}</h3>' + p.lands(i for i in topics.order() if continent(i) == c) for c in PARTS)
        + '</section>',
        section(
            'questions',
            'Questions about coffee',
            answers.cards(
                p, 'origin', 'discovery', 'growers', 'drinkers', 'species', 'turkish', 'oldest', 'please', 'vienna'
            ),
        ),
        section(
            'about',
            'How this guide was made',
            '<div class="first"><p>The facts were gathered from public sources: ministries and statistical offices, '
            'museums, newspapers, growers, roasters, travel guides and the cafés themselves. Entries name the page '
            'they were taken from. What is not known is left out.</p>'
            '<p>Sources can be wrong, cafés close and prices rise. Where a visit depends on it, look at the source '
            'first. If you know better, because you live there or have been there, '
            f'{link(atlas.REPO + "/issues/new/choose", "tell us")} or '
            f'{link(atlas.REPO + "/blob/main/CONTRIBUTING.md", "correct it yourself")}. Every correction is '
            'welcome.</p>'
            '<p>The paintings are illustrations made for this atlas, many of them with an AI model. Photographs, old '
            'flags and coats of arms name their maker.</p>'
            f'<p>The texts are free for everybody under {link(CC, "CC BY-SA 4.0", "license noopener")}. The facts '
            f'behind these pages are also there as {link(atlas.REPO + "/tree/main/data", "JSON files")}, described '
            'field by field. Programs find a short overview in '
            f'<a href="{p.root}llms.txt">llms.txt</a>.</p></div>',
        ),
    )
    return p
