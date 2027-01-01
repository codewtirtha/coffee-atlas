"""The data of Coffee Atlas for the other tools.

country() joins the two layers of a country, data/countries and data/research, in the same way as
join() in src/country/research.js does it for the game. A change there belongs here as well.
Python's standard library is enough, nothing has to be installed.
"""

import json
import re
import unicodedata
from functools import cache
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
REPO = 'https://github.com/codewtirtha/coffee-atlas'
OWNER = '2026-2027 codewtirtha and the contributors to Coffee Atlas'


@cache
def _read(path):
    return (ROOT / path).read_text(encoding='utf-8')


def read(path):
    """A JSON file of the repository, freshly parsed, so that a caller may change it."""
    return json.loads(_read(path))


@cache
def world():
    return read('data/world.json')


@cache
def flags():
    return read('data/flags.json')


@cache
def paintings():
    return read('data/paintings.json')


@cache
def photos(iso):
    path = ROOT / 'assets/photos' / iso / 'photos.json'
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else []


@cache
def site():
    """The public address, taken from the canonical link of index.html. A fork changes it there."""
    return re.search(r'rel="canonical" href="([^"]+)"', _read('index.html')).group(1).rstrip('/') + '/'


# ---- licences: name in the data, name in the SPDX list, name for readers, address of its text

LICENCES = {
    'Public domain': ('CC-PDM-1.0', 'Public domain', 'https://creativecommons.org/publicdomain/mark/1.0/'),
    'CC0': ('CC0-1.0', 'CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'),
    'GFDL': (
        'GFDL-1.2-no-invariants-or-later',
        'GFDL 1.2 or later',
        'https://www.gnu.org/licenses/old-licenses/fdl-1.2.html',
    ),
    'OGL-om 1.0': (
        'LicenseRef-OGL-Oman-1.0',
        'Open Government Licence of Oman 1.0',
        'https://www.moheri.gov.om/userupload/Policy/Open%20Government%20Licence.pdf',
    ),
    'Attribution': (
        'LicenseRef-Attribution',
        'Free use with attribution',
        'https://commons.wikimedia.org/wiki/Template:Attribution_only_license',
    ),
    'No restrictions': (
        'LicenseRef-No-Known-Copyright-Restrictions',
        'No known copyright restrictions',
        'https://www.flickr.com/commons/usage/',
    ),
}
ON_SPDX_LIST = {'CC-BY-SA-3.0-DE', 'CC-BY-SA-3.0-IGO'}  # all other national versions need a LicenseRef


def licence(name):
    """('CC-BY-SA-2.0', 'CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/')"""
    if name in LICENCES:
        return LICENCES[name]
    m = re.fullmatch(r'CC (BY(?:-SA)?) (\d\.\d)(?: (\w+))?', name)
    if not m:
        raise ValueError(f'unknown licence: {name}')
    kind, version, land = m.groups()
    spdx = f'CC-{kind}-{version}' + (f'-{land.upper()}' if land else '')
    if land and spdx not in ON_SPDX_LIST:
        spdx = 'LicenseRef-' + spdx
    return spdx, name, f'https://creativecommons.org/licenses/{kind.lower()}/{version}/' + (f'{land}/' if land else '')


# ---- joining the two layers, step by step as in src/country/research.js


def _reword(r, f):
    """The corrected wording of what one sees there. An empty text means: not shown."""
    if not r or not f:
        return

    def put(o, k, t):
        if o and o.get(k):
            if t:
                o[k] = [t, *o[k][1:]]
            else:
                del o[k]

    for k, at in (('cafe', 'cafe_look'), ('craft', 'craft_look'), ('land', 'landscape_look')):
        if k in f:
            put(r.get('look'), at, f[k])
    for k in ('home', 'dress'):
        if k in f:
            put(r, k, f[k])
    for n, t in (f.get('c') or {}).items():
        put(r.get('customs'), n, t)
    for n, t in (f.get('f') or {}).items():
        put(r.get('fests'), n, t)


GAP = re.compile(
    r'\bnot (?:detailed|verified|named|stated|specified|listed)\b|\bno (?:public )?(?:tour|visit)s?\b[^;.]*\bstated\b',
    re.I,
)


def _plain(t, visit=False):
    """Leaves out notes of the researchers about gaps in their own work."""
    if not t or not GAP.search(t):
        return t
    parts = [x.strip() for x in re.split(r';\s+|(?<=[a-z\d)])\.\s+|\.\Z', t)]
    parts = [x for x in parts if x]
    keep = [x[:1].upper() + x[1:] + '.' for x in parts if not GAP.search(x)]
    if visit and any(GAP.search(x) and re.search('tour|visit', x, re.I) for x in parts):
        keep.append('We know of no public tours here.')
    return ' '.join(keep)


# one card, one name: as TWIN in src/country/research.js
TWIN = {
    'Flat White (Cimbali)': 'Flat White, by Cimbali',
    'Café Touba (traditional)': 'Café Touba, traditional',
    'Café de Olla (Larousse)': 'Café de Olla, by Larousse',
    'Arabusta (Coffea x arabusta)': 'Coffea × arabusta',
    'Arabica (Ethiopian & Kenyan stock)': 'Arabica, Ethiopian and Kenyan',
    'Catimor (T 5175, T 8667, LC 1662, P 86, P 88, P 90)': 'Catimor lines, T 5175 to P 90',
    'Catimor (Cardimo)': 'Catimor, or Cardimo',
    'Catimor (national target)': 'Catimor, national plan',
    'Ombligon (Monte Claro)': 'Ombligón, Monte Claro',
}
SPECIES = re.compile(r'(robusta|coffea canephora|c\. canephora)( coffee)?\s*([/(].*)?', re.I)


def _key(s):
    """A name without accents, spaces, dashes and brackets."""
    s = re.sub(r'\s*[(\[].*\Z', '', unicodedata.normalize('NFD', s), count=1)
    return re.sub(r'[^a-z0-9]', '', s.split(' / ')[0].lower())


def _empty(b):
    return not (b.get('note') or b.get('where') or b.get('src') or b.get('sp'))


def _join(d, r):
    for g in d.get('regions', []):
        for k in ('vars', 'proc', 'cup', 'harvest', 'alt'):
            if g.get(k):
                t = _plain(g[k])
                g[k] = t if t == g[k] else re.sub(r'\.\Z', '', t)
        if g.get('visit'):
            g['visit'] = _plain(g['visit'], True)
    d['r'] = r = r or {'src': []}
    f = r.get('fix') or {}
    for t in d.get('tools', []):
        a = (r.get('tools') or {}).get(t['n'])
        if a:
            t['look'] = a
    if f.get('capital'):
        d['capital'] = f['capital']
    drop = f.get('drop') or {}
    if drop.get('recipes'):
        d['recipes'] = [x for x in d.get('recipes', []) if x['id'] not in drop['recipes']]
    if drop.get('tools'):
        d['tools'] = [x for x in d.get('tools', []) if x['n'] not in drop['tools']]
    exact = ['city', 'neighbourhood', 'street', 'venue']
    for a, b in f.get('same', []):
        # one café on record twice: the fuller entry takes the better address, website and position
        x = next((p for p in d['places'] if p['id'] == a), None)
        y = next((p for p in d['places'] if p['id'] == b), None)
        if not x or not y:
            continue

        def fine(p):
            return exact.index(p['prec']) if p.get('prec') in exact else -1

        if not x.get('web') and y.get('web'):
            x['web'] = y['web']
        if len(y.get('addr') or '') > len(x.get('addr') or ''):
            x['addr'] = y['addr']
        if fine(y) > fine(x):
            for k in ('x', 'y', 'lat', 'lon', 'prec'):
                if k in y:
                    x[k] = y[k]
                else:
                    x.pop(k, None)
        d['places'] = [p for p in d['places'] if p is not y]
    if d.get('beans'):
        # an empty card goes where a full one for the same variety stands. What only it knew moves over
        full = [b for b in d['beans'] if not _empty(b)]
        species = any(SPECIES.fullmatch(b['n']) for b in full)
        taste = r.get('beans') or {}
        keep = []
        for b in d['beans']:
            if not _empty(b):
                keep.append(b)
                continue
            x = next((x for x in full if _key(x['n']) == _key(b['n'])), None)
            if not x:
                if not (species and SPECIES.fullmatch(b['n'])):
                    keep.append(b)
                continue
            if not x.get('par') and b.get('par'):
                x['par'] = b['par']
            if taste.get(b['n']) and not taste.get(x['n']):
                taste[x['n']] = taste[b['n']]
        d['beans'] = keep
    for x in d.get('recipes', []):
        n = (f.get('rename') or {}).get(x['id'])
        if n:
            x['n'], x['ing'], x['how'] = n
    if (f.get('add') or {}).get('recipes'):
        d['recipes'] = [*f['add']['recipes'], *d.get('recipes', [])]
    for k, entries in (r.get('new') or {}).items():
        into = d.setdefault(k, [])
        for e in entries:
            x = {a: b for a, b in e.items() if a not in ('s', 'yr', 'k', 'p')}
            if k == 'history':
                x['s'] = e.get('yr')
            at = (e.get('s') or [None])[0]
            if at is not None and at < len(r['src']):
                x['src'] = r['src'][at]
            x['fresh'] = 1
            into.append(x)
    if f.get('ritualk'):
        d['ritual']['k'] = f['ritualk']
    if f.get('ritual'):
        d['ritual']['recipe'] = f['ritual']
    return d


@cache
def country(iso):
    d = read(f'data/countries/{iso}.json')
    path = f'data/research/{iso}.json'
    r = read(path) if (ROOT / path).exists() else None
    _reword(r, read('data/look-around.json').get(iso))
    d = _join(d, r)
    d['ph'] = photos(iso)
    for k in ('lat', 'lon'):
        d.setdefault(k, world()['c'][iso].get(k))
    return d


# ---- texts


def text(a):
    """An answer of the research layer is [text, [numbers of its sources]]."""
    return a[0] if a else ''


def sources(d, a):
    return [d['r']['src'][i] for i in (a[-1] if a else []) if isinstance(i, int) and i < len(d['r']['src'])]


ABBR = re.compile(
    r'(?:^|[\s(“"‘\'])(?:(?:[A-ZÀ-Þ]\.)*[A-ZÀ-Þ]|Zr\.Ms|a\.m|p\.m|St|Ste|Mt|Dr|Mr|Mrs|Ms|Jr|Sr|No|Nos|vs|c|ca|e\.g|'
    r'i\.e|'
    r'etc|approx|Fr|Gen|Col|Capt|Lt|Prof|Inc|Ltd|Co|Bros|Ave|U\.S|U\.K|U\.N|D\.C|B\.C|A\.D)\.\Z'
)
STOP = re.compile(r'[.!?]+["”’)\]]*(?=\s+["“‘\'(\[¿¡]*[A-ZÀ-ÞĀ-Žʻ‘0-9])')


def sentences(t):
    """Whole sentences. "a.m.", "St." and initials do not end one."""
    out, a = [], 0
    for m in STOP.finditer(t or ''):
        x = t[a : m.end()]
        if m.group()[0] == '.' and ABBR.search(x):
            continue
        out.append(x.strip())
        a = m.end()
    if (t or '')[a:].strip():
        out.append(t[a:].strip())
    return out


# countries whose name takes an article: as THE in src/engine/core.js
THE = set('BS CF KM CG CD DO GM MV MH NL PH SC SB AE GB US'.split())


def the(iso):
    return ('the ' if iso in THE else '') + world()['c'][iso]['n']
