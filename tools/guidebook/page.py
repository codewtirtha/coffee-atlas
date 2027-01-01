"""The frame of a reading page, and the small parts that all pages share."""

import json
import re
from html import escape
from urllib.parse import quote, urlsplit

import atlas
from guidebook import names


BRAND = 'Coffee Atlas'
FULL = 'Coffee Atlas: World Origin'
DATE, DAY = '@@DATE@@', '@@DAY@@'  # build_guide.py puts the day of the last change here
CC = 'https://creativecommons.org/licenses/by-sa/4.0/'

# address, short name in the top bar, or '' for pages that are linked only from the guide's first page
TOPICS = {
    'recipes': 'Recipes',
    'varieties': 'Beans',
    'growing-regions': 'Regions',
    'cafes': 'Cafés',
    'tools': 'Tools',
    'customs': 'Customs',
    'history': 'History',
}

# A link to something inside a closed drawer opens the drawer. This is the only script of these pages.
OPEN = (
    '(onhashchange=()=>{let t=document.getElementById(decodeURIComponent(location.hash.slice(1)));'
    "if(t&&(t=t.closest('details'))){t.open=true;t.scrollIntoView()}})()"
)

# the same as in src/world/hub.js
EMBLEM = (
    '<svg class="emblem" viewBox="0 0 60 60" aria-hidden="true"><g fill="none" stroke="var(--brass-l)" '
    'stroke-width="1.6"><circle cx="30" cy="30" r="19"/><path d="M30 1l3.5 10h-7zM30 59l3.5-10h-7zM1 30l10-3.5v7zM59 '
    '30l-10-3.5v7z" fill="var(--brass)"/><path d="M10 10l7 5-2 2zM50 10l-7 5 2 2zM10 50l7-5-2-2zM50 50l-7-5 2-2z" '
    'fill="var(--brass)" stroke-width="1"/><path d="M11 30h38M30 11c10 9 10 29 0 38M30 11c-10 9-10 29 0 38M14 20q16 '
    '7 32 0M14 40q16-7 32 0" stroke-width="1" opacity=".8"/></g><ellipse cx="30" cy="30" rx="8.5" ry="12" '
    'transform="rotate(28 30 30)" fill="var(--brass)" stroke="var(--wood-d)" stroke-width="1.6"/><path d="M35 '
    '19.5c-6 7 1.5 12-6.5 21" stroke="var(--wood-d)" stroke-width="2" fill="none"/></svg>'
)


def esc(s):
    return escape(str(s if s is not None else ''), quote=True)


def sentence(t):
    """Starts with a capital and ends with a stop."""
    t = (t or '').strip()
    if not t:
        return ''
    t = t[0].upper() + t[1:]
    return t if re.search(r'[.!?…]["”’)]?\Z', t) else t + '.'


def low(t):
    """The same words in the middle of a sentence. "V60" and "AeroPress" stay as they are."""
    return t if t[1:2].isupper() or not t else t[0].lower() + t[1:]


def many(n, one, more=None):
    return f'{n:,} {one if n == 1 else more or one + "s"}'


def listed(L):
    """'a, b and c'"""
    L = list(L)
    return L[0] if len(L) == 1 else ', '.join(L[:-1]) + ' and ' + L[-1] if L else ''


def tag(name, inner, css='', id=''):
    """An element, or nothing if there is nothing to put into it."""
    if not inner:
        return ''
    more = (f' id="{id}"' if id else '') + (f' class="{css}"' if css else '')
    return f'<{name}{more}>{inner}</{name}>'


def section(name, heading, *inner):
    up = '<a class="up" href="#main" aria-label="Back to the top">↑</a>'
    return f'<section id="{name}">{up}<h2>{esc(heading)}</h2>{"".join(x for x in inner if x)}</section>'


def text(name, t, css=''):
    """An element with a whole sentence."""
    return tag(name, esc(sentence(t)), css)


def pairs(L, css=''):
    """A list of names and values. The values are HTML already."""
    return tag('dl', ''.join(f'<div><dt>{esc(a)}</dt><dd>{b}</dd></div>' for a, b in L if b), css)


def host(url):
    return re.sub(r'\Awww\.', '', urlsplit(url).hostname or '')


def good(url):
    return bool(re.match(r'https?://', url or '', re.I))


def link(url, words, rel='noopener'):
    more = f' rel="{rel}"' if rel else ''
    return f'<a href="{esc(url)}"{more}>{esc(words)}</a>'


class Page:
    """One page in guide/. path is '' for the first page, else the folder."""

    def __init__(self, path, title, description, heading, picture=None, kind='WebPage', keywords=(), about=()):
        self.path, self.title, self.description, self.heading = path, title, description, heading
        self.picture, self.kind, self.keywords, self.about = picture, kind, list(keywords), list(about)
        self.url = atlas.site() + 'guide/' + (path + '/' if path else '')
        self.root = '../../' if path else '../'
        self.guide = '../' if path else ''
        self.body, self.graph, self.pictures, self.seen = [], [], [], set()
        self.trail = [] if not path else [('Guide', '../')]
        self.game = '#/'
        self.game_words = 'Play the game'
        self.edit = None  # the data file behind the page
        self.mistake = None  # the country for the correction form
        self.crumb = heading  # the last of the breadcrumbs

    def add(self, *html):
        self.body += html

    # ---- sources

    def source(self, *urls, word='Source'):
        """'Source: unesco.org', each website once."""
        L, hosts = [], set()
        for u in urls:
            if good(u) and host(u) not in hosts:
                hosts.add(host(u))
                self.seen.add(u)
                L.append(link(u, host(u)))
        plural = 's' if len(L) > 1 and word == 'Source' else ''
        return f'<small class="src">{word}{plural}: {", ".join(L)}</small>' if L else ''

    def told(self, d, answer, name='p', css=''):
        """An answer of the research layer with its sources."""
        t = atlas.text(answer)
        return tag(name, f'{esc(sentence(t))} {self.source(*atlas.sources(d, answer))}', css) if t else ''

    # ---- pictures

    def painting(self, iso, slot, css='', eager=False, sizes=''):
        """A painting of the game. Returns '' where there is none."""
        p = atlas.paintings().get(iso, {}).get('img', {}).get(slot)
        if not p:
            return ''
        path = painting_path(iso, slot)
        self.pictures.append((path, p[1]))
        load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
        look = f' class="{css}"' if css else ''
        return f'<img{look} src="{self.root}{esc(path)}" alt="{esc(p[1])}" width="{p[2]}" height="{p[3]}" {load}>'

    def photo(self, iso, p):
        """A photograph with its maker, licence and original, as its licence asks."""
        path = photo_path(iso, p)
        title = p.get('t') or p.get('what') or p.get('o') or ''
        self.pictures.append((path, title))
        spdx, licence, terms = atlas.licence(p['lic'])
        url = atlas.site() + quote(path)
        if not any(g.get('contentUrl') == url for g in self.graph):
            maker = p['by'] if p['by'] != 'Unknown author' else 'Unknown author, Wikimedia Commons'
            self.graph.append(
                {
                    '@type': 'ImageObject',
                    'contentUrl': url,
                    'name': title,
                    'license': p.get('lu') or terms,
                    'acquireLicensePage': p['url'],
                    'creditText': maker,
                    'creator': {'@type': 'Person', 'name': maker},
                    'copyrightNotice': maker if spdx not in ('CC-PDM-1.0', 'CC0-1.0') else licence,
                }
            )
        credit = ', '.join(
            (
                'Photo: ' + esc(p['by']),
                link(p.get('lu') or terms, licence, 'license noopener'),
                link(p['url'], 'original'),
            )
        )
        return (
            f'<figure class="photo"><img src="{self.root}{esc(path)}" alt="{esc(title)}" width="{p["w"]}" '
            f'height="{p["h"]}" loading="lazy" decoding="async"><figcaption>{esc(title)} <small>{credit}</small>'
            '</figcaption></figure>'
        )

    def flag(self, iso, css='flag'):
        return (
            f'<img class="{css}" src="{self.root}assets/flags/{iso}.webp" alt="" width="64" '
            f'height="{flag_height(iso)}" loading="lazy" decoding="async">'
        )

    def country(self, iso, where='', words=None):
        """A link to the page of a country."""
        return f'<a href="{self.guide}{names.address(iso)}/{where}">{esc(words or names.name(iso))}</a>'

    def lands(self, L, more=None, where=''):
        """Countries as a row of flags and names. more(iso) adds something behind the name."""
        out = ''.join(f'<li>{self.flag(i)}{self.country(i, where)}{more(i) if more else ""}</li>' for i in L)
        return tag('ul', out, 'lands')

    def drawer(self, iso, small, inner):
        """A country that opens on a click. For lists that would be too long otherwise."""
        return (
            f'<details><summary>{self.flag(iso)}<h3>{esc(names.name(iso))}</h3> <small>{esc(small)}</small>'
            f'</summary>{inner}</details>'
        )

    def hero(self, iso, lead, flag='', also='', words='Play the game', view=''):
        """The banner painting, or another view, with the paper label and the way into the game."""
        view = view or self.painting(iso, 'banner', eager=True)
        self.picture = self.pictures[-1] if view else None
        self.add(
            f'<section class="hero{"" if view else " low"}">{view}<div class="label{"" if flag else " bare"}">{flag}'
            f'<h1>{esc(self.heading)}</h1>{tag("p", esc(lead), "lead")}{tag("p", esc(also), "also")}<a class="cta" '
            f'href="{self.root}{self.game}">{esc(words)}</a></div>'
            '</section>'
        )

    def contents(self, L):
        """Links to the parts of the page: [(id, words)]."""
        self.add(f'<nav class="toc" aria-label="On this page">{"".join(link("#" + a, b, "") for a, b in L)}</nav>')

    # ---- the whole page

    def crumbs(self):
        L = [(BRAND, self.root)] + self.trail + [(self.crumb, '')]
        here = atlas.site() + 'guide/'
        urls = (
            [atlas.site()]
            + [here] * len(self.trail[:1])
            + [here + u.replace('../', '') for _, u in self.trail[1:]]
            + [self.url]
        )
        self.graph.append(
            {
                '@type': 'BreadcrumbList',
                '@id': self.url + '#breadcrumb',
                'itemListElement': [
                    {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u}
                    for i, ((n, _), u) in enumerate(zip(L, urls))
                ],
            }
        )
        return (
            '<nav class="crumbs" aria-label="You are here"><ol>'
            + ''.join(
                f'<li><a href="{esc(u)}">{esc(n)}</a></li>' if u else f'<li aria-current="page">{esc(n)}</li>'
                for n, u in L
            )
            + '</ol></nav>'
        )

    def data(self):
        """Structured data: what this page is, for search engines and assistants."""
        site = atlas.site()
        page = {
            '@type': self.kind,
            '@id': self.url,
            'url': self.url,
            'name': self.title,
            'headline': self.heading,
            'description': self.description,
            'inLanguage': 'en',
            'isPartOf': {'@type': 'WebSite', '@id': site + '#website', 'name': FULL, 'url': site},
            'breadcrumb': {'@id': self.url + '#breadcrumb'},
            'about': [{'@type': 'Thing', 'name': 'Coffee', 'sameAs': 'https://www.wikidata.org/wiki/Q8486'}]
            + self.about,
            'keywords': self.keywords,
            'dateModified': DATE,
            'license': CC,
            'isAccessibleForFree': True,
            'publisher': {'@type': 'Organization', 'name': BRAND, 'url': site},
        }
        if self.picture:
            page['primaryImageOfPage'] = {'@type': 'ImageObject', 'url': site + quote(self.picture[0])}
        return {'@context': 'https://schema.org', '@graph': [page] + self.graph}

    def html(self):
        site, r = atlas.site(), self.root
        crumbs = self.crumbs() if self.path else ''
        picture = site + quote(self.picture[0]) if self.picture else site + 'docs/images/world-map.jpg'
        here = ' aria-current="page"'
        nav = ''.join(f'<a href="{self.guide}{k}/"{here if k == self.path else ""}>{v}</a>' for k, v in TOPICS.items())
        body = '\n'.join(x for x in self.body if x)
        issue = atlas.REPO + '/issues/new?template=1-correction.yml'
        if self.mistake:
            issue += f'&title={quote("[" + self.mistake + "] ")}&country={quote(self.mistake)}'
        first = self.guide or './'
        mend = link(issue, 'tell us')
        if self.edit:
            mend += ' or ' + link(f'{atlas.REPO}/edit/main/{self.edit}', 'correct it yourself')
        project = link(atlas.REPO, 'project on GitHub')
        script = f'<script>{OPEN}</script>\n' if '<details' in body else ''
        more = (
            f'<link rel="alternate" type="application/json" href="{r}{self.edit}" title="The facts behind this page">\n'
            if self.edit
            else ''
        )
        ld = json.dumps(self.data(), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
        return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(self.title)}</title>
<meta name="description" content="{esc(self.description)}">
<link rel="canonical" href="{self.url}">
{more}<meta name="robots" content="max-image-preview:large">
<meta name="theme-color" content="#38241a">
<meta property="og:type" content="article">
<meta property="og:site_name" content="{FULL}">
<meta property="og:title" content="{esc(self.title)}">
<meta property="og:description" content="{esc(self.description)}">
<meta property="og:url" content="{self.url}">
<meta property="og:image" content="{esc(picture)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{icon()}">
<link rel="preload" href="{r}assets/fonts/vollkorn-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{r}assets/fonts/asapc-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{r}styles/fonts.css">
<link rel="stylesheet" href="{r}styles/guide.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<a class="skip" href="#main">Skip to the text</a>
<header class="bar"><a class="logo" href="{r}">{EMBLEM}<span><b>{BRAND}</b><small>World Origin</small></span></a>
<nav class="topics" aria-label="The guide"><a href="{first}"{'' if self.path else here}>Countries</a>{nav}</nav>
<a class="play" href="{r}#/">Play the game</a></header>
<main id="main">
{crumbs}
{body}
</main>
<footer>
<div><h2>Found a mistake?</h2>
<p>A café has closed, a recipe is made differently at home? Please {mend}. You need no programming for it.</p></div>
<div><h2>Use this page</h2>
<p>The texts are free under <a href="{CC}" rel="license noopener">CC BY-SA 4.0</a>: name Coffee Atlas and link to it.
Photographs name their maker. The paintings are illustrations, not photographs.</p></div>
<div><h2>{FULL}</h2>
<p>A free browser game and an open guide to the coffee of 197 countries.
<a href="{r}{self.game}">{esc(self.game_words)}</a>, read <a href="{first}#about">how this guide was made</a>,
or see <a href="{self.guide}picture-credits/">all picture credits</a> and the {project}.</p></div>
<p class="date">Last changed on <time datetime="{DATE}">{DAY}</time></p>
</footer>
{script}</body>
</html>
'''


def painting_path(iso, slot):
    p = atlas.paintings()[iso]['img'][slot]
    return f'assets/paintings/{"code" if len(p) > 4 and p[4] == 2 else "ai"}/{iso}/{p[0].split("?")[0]}'


def photo_path(iso, p):
    return re.sub(r'\w+/\.\./', '', f'assets/photos/{iso}/{p["f"]}')


_sizes = {}


def flag_height(iso):
    """Height of a flag that is 64 wide. The size stands in the first bytes of the WebP file."""
    if iso not in _sizes:
        b = (atlas.ROOT / 'assets/flags' / f'{iso}.webp').read_bytes()[:30]
        kind = b[12:16]
        if kind == b'VP8 ':
            w, h = int.from_bytes(b[26:28], 'little') & 0x3FFF, int.from_bytes(b[28:30], 'little') & 0x3FFF
        elif kind == b'VP8L':
            n = int.from_bytes(b[21:25], 'little')
            w, h = (n & 0x3FFF) + 1, (n >> 14 & 0x3FFF) + 1
        else:
            w, h = int.from_bytes(b[24:27], 'little') + 1, int.from_bytes(b[27:30], 'little') + 1
        _sizes[iso] = round(64 * h / w)
    return _sizes[iso]


def icon():
    return re.search(r'rel="icon"\s+href="([^"]+)"', (atlas.ROOT / 'index.html').read_text(encoding='utf-8')).group(1)
