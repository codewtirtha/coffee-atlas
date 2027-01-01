#!/usr/bin/env python3
"""Looks for mistakes before they reach the players. Takes a few seconds and needs nothing but Python.

    python3 tools/check.py

It finds what a program can find: broken JSON, missing fields, lost ids, source numbers that lead nowhere, pictures
without a credit, file names with the wrong upper or lower case, links into the void. It cannot know whether a fact is
true or whether a screen looks good. Open the sources and play what you changed.

Mistakes end with exit code 1. Notes do not.
"""

import json
import os
import posixpath
import re
import subprocess
import sys
from urllib.parse import unquote

import atlas
import build_guide
import build_licences


ROOT = atlas.ROOT
mistakes, notes, done = [], [], []


def wrong(where, what):
    mistakes.append(f'{where}: {what}')


def finished(name, words):
    done.append(f'  {name:<11}{words}')


def all_files():
    """Every file as it is really spelled. A Mac would also find "et.json", GitHub Pages does not."""
    out = set()
    for folder, folders, files in os.walk(ROOT):
        folders[:] = [f for f in folders if f not in ('.git', 'node_modules', '__pycache__', '.venv')]
        here = os.path.relpath(folder, ROOT).replace(os.sep, '/')
        out.update(f if here == '.' else f'{here}/{f}' for f in files)
    return out


FILES = all_files()


def text(path):
    return (ROOT / path).read_text(encoding='utf-8')


# ---- JSON

_json = {}


def load(path, raw=None):
    """A JSON file, or None with a message. Two equal keys are a mistake too: the first one would be lost."""
    if raw is None and path in _json:
        return _json[path]

    def pairs(L):
        keys = [k for k, _ in L]
        for k in {k for k in keys if keys.count(k) > 1} if len(keys) != len(set(keys)) else ():
            wrong(path, f'the key "{k}" stands twice in the same object')
        return dict(L)

    try:
        d = json.loads(text(path) if raw is None else raw, object_pairs_hook=pairs)
    except json.JSONDecodeError as e:
        wrong(path, f'line {e.lineno}, column {e.colno}: {e.msg}. Often a comma is missing or one too many')
        d = None
    except (OSError, UnicodeDecodeError) as e:
        wrong(path, f'cannot be read ({e})')
        d = None
    if raw is None:
        _json[path] = d
    return d


# ---- data

# every list of a country: fields that must be there, fields that may be there. Described in data/README.md
LISTS = {
    'recipes': ('id n ing how src', ''),
    'tools': ('n use m src', 'std l'),
    'places': (
        'id n kind t src',
        'city addr why order x y lat lon prec hours web reach bus rail said saidSrc g map since caution closed local',
    ),
    'customs': ('n d src', ''),
    'words': ('n d src', 'use'),
    'fests': ('n d src', 'when m city x y'),
    'prices': ('n p src', 'y city'),
    'roasters': ('n', 'city d web src'),
    'history': ('n y d src', 's'),
    'beans': ('n shape', 'sp where note src par'),
    'regions': ('id n', 'x y area alt lo hi harvest months proc vars cup near lat lon visit src rough'),
}
KINDS = {'cafe', 'heritage', 'roastery', 'farm', 'museum', 'street'}
EXACT = {'venue', 'address', 'street', 'neighbourhood', 'city'}
LINKS = ('src', 'web', 'map', 'saidSrc')


def entry(path, field, x):
    """One recipe, place, custom …"""
    must, may = (set(t.split()) for t in LISTS[field])
    who = f'{field}, "{x.get("n") or x.get("id") or "without a name"}"'
    for k in sorted(must - {k for k, v in x.items() if v not in (None, '', [])}):
        wrong(path, f'{who}: the field "{k}" is missing')
    for k in sorted(set(x) - must - may):
        wrong(path, f'{who}: the field "{k}" is not known. A typing mistake? All fields stand in data/README.md')
    for k in LINKS:
        if x.get(k) and not re.fullmatch(r'https?://[^\s"<>]+', str(x[k])):
            wrong(path, f'{who}: "{k}" is not a complete link: {x[k]}')
    for k, v in x.items():
        if isinstance(v, str) and v != v.strip():
            wrong(path, f'{who}: blank space at the start or the end of "{k}"')
    if field == 'places':
        if x.get('t') not in KINDS:
            wrong(path, f'{who}: "t" must be one of {", ".join(sorted(KINDS))}')
        if x.get('prec') and x['prec'] not in EXACT:
            wrong(path, f'{who}: "prec" must be one of {", ".join(sorted(EXACT))}')
        if x.get('since') and not (isinstance(x['since'], int) and 1400 < x['since'] < 2100):
            wrong(path, f'{who}: "since" must be a year, without quotation marks')
    if field in ('places', 'regions'):
        for k, most in (('lat', 90), ('lon', 180)):
            if k in x and not (isinstance(x[k], (int, float)) and abs(x[k]) <= most):
                wrong(path, f'{who}: "{k}" must be a number between -{most} and {most}')


def numbers(path, x, n, at=''):
    """Answers of the research layer: [text, [numbers of sources]]. Every number must lead to a link."""
    if isinstance(x, dict):
        for k, v in x.items():
            if k != 'src':
                numbers(path, v, n, f'{at}.{k}' if at else k)
    elif isinstance(x, list):
        if (
            len(x) == 2
            and isinstance(x[0], str)
            and isinstance(x[1], list)
            and x[1]
            and all(isinstance(i, int) for i in x[1])
        ):
            for i in x[1]:
                if not 0 <= i < n:
                    wrong(path, f'{at}: source number {i} leads nowhere, the list "src" ends with {n - 1}')
        else:
            for i, v in enumerate(x):
                numbers(path, v, n, f'{at}[{i}]')


def data():
    for path in sorted(f for f in FILES if f.endswith('.json') and f.startswith(('data/', 'assets/'))):
        load(path)
    world = load('data/world.json')
    if not world:
        return
    ids, count = {}, {}
    if set(world['order']) != set(world['c']):
        wrong('data/world.json', '"order" and "c" do not name the same countries')
    pages = {}
    for iso in world['order']:
        page = world['c'][iso].get('page', '')
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', page) or page in pages:
            wrong('data/world.json', f'{iso}: "page" must be an address of its own, in small letters with hyphens')
        pages[page] = iso
        for folder in ('countries', 'research'):
            if f'data/{folder}/{iso}.json' not in FILES:
                wrong(f'data/{folder}/{iso}.json', 'is missing')
        path = f'data/countries/{iso}.json'
        for field in LISTS:
            for x in (load(path) or {}).get(field) or []:
                count[field] = count.get(field, 0) + 1
                entry(path, field, x)
                if x.get('id'):
                    if x['id'] in ids:
                        wrong(path, f'the id {x["id"]} is already used in {ids[x["id"]]}')
                    ids[x['id']] = path
        path = f'data/research/{iso}.json'
        r, base = load(path), load(f'data/countries/{iso}.json')
        if r:
            for i, url in enumerate(r.get('src') or []):
                if not re.fullmatch(r'https?://[^\s"<>]+', url or ''):
                    wrong(path, f'src[{i}] is not a complete link: {url}')
            numbers(path, r, len(r.get('src') or []))
            own = {x.get('id') for f in ('recipes', 'regions') for x in (base or {}).get(f) or []}
            own |= {
                x.get('id')
                for L in (r.get('new') or {}).values()
                if isinstance(L, list)
                for x in L
                if isinstance(x, dict)
            }
            own |= {
                x.get('id')
                for L in ((r.get('fix') or {}).get('add') or {}).values()
                if isinstance(L, list)
                for x in L
                if isinstance(x, dict)
            }
            for field in ('drinks', 'regions'):
                for k in r.get(field) or {} if base else ():
                    if k not in own:
                        wrong(path, f'{field}: there is no entry with the id {k}')
    lost()
    finished(
        'Data',
        f'{len(world["order"])} countries, {count.get("places", 0):,} places, {count.get("recipes", 0):,} recipes',
    )


def git(*args):
    try:
        r = subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', timeout=60)
        return r.stdout if r.returncode == 0 else None
    except (OSError, subprocess.SubprocessError):
        return None


def lost():
    """An id may never go: saved games and other files refer to it. Compares the changed files with the branch main."""
    base = next((b for b in ('upstream/main', 'origin/main') if git('rev-parse', '--verify', '--quiet', b)), None)
    # where this branch left main. What others have added to main since then is not missing here
    base = ((git('merge-base', 'HEAD', base) or base) if base else '').strip()
    changed = git('diff', '--name-only', base, '--', 'data/countries', 'data/research') if base else None
    if changed is None:
        notes.append('There is no branch origin/main to compare with, so lost ids were not looked for.')
        return

    def ids(d):
        found = set()
        if isinstance(d, dict):
            found |= {d['id']} if isinstance(d.get('id'), str) else set()
            d = list(d.values())
        for x in d if isinstance(d, list) else []:
            found |= ids(x)
        return found

    for path in changed.split():
        was = git('show', f'{base}:{path}')
        now = load(path) if path in FILES else {}
        if now is None:
            continue  # the file is broken, that is said already
        for x in sorted(ids(json.loads(was)) - ids(now)) if was else []:
            wrong(path, f'the id {x} is gone. An id must stay. For a café that has closed, write "closed": true')


# ---- pictures


def credit(where, maker, licence, url):
    if not maker:
        wrong(where, 'the maker is missing')
    try:
        atlas.licence(licence or '')
    except ValueError:
        wrong(where, f'the licence "{licence}" is not known. New ones belong into LICENCES in tools/atlas.py')
    if not re.match(r'https?://', url or ''):
        wrong(where, 'the link to the original is missing')


def pictures():
    world, flags, paintings = load('data/world.json'), load('data/flags.json'), load('data/paintings.json')
    if not (world and flags and paintings):
        return
    used, photos = set(), set()
    for iso in world['order']:
        path = f'assets/photos/{iso}/photos.json'
        for p in (load(path) or []) if path in FILES else []:
            file = posixpath.normpath(f'assets/photos/{iso}/{p.get("f")}')
            photos.add(file)
            if file not in FILES:
                wrong(path, f'there is no file {file}')
            credit(f'{path}, {p.get("f")}', p.get('by'), p.get('lic'), p.get('url'))
        for f in flags['then'].get(iso, []):
            used.add(f'assets/flags/past/{f[3]}.webp')
            credit(f'data/flags.json, {iso}, "{f[2]}"', f[4], f[5], f[6])
        if iso in flags['arms']:
            used.add(f'assets/coats-of-arms/{iso}.webp')
            credit(f'data/flags.json, arms of {iso}', *flags['arms'][iso])
        used.add(f'assets/flags/{iso}.webp')
        for p in ((paintings.get(iso) or {}).get('img') or {}).values():
            used.add(f'assets/paintings/{"code" if len(p) > 4 and p[4] == 2 else "ai"}/{iso}/{p[0].split("?")[0]}')
    used |= photos
    for f in sorted(used - FILES):
        wrong(f, 'is named in the data, but the file is missing. Look at upper and lower case as well')
    shown = ('assets/photos/', 'assets/flags/', 'assets/coats-of-arms/', 'assets/paintings/')
    for f in sorted(x for x in FILES - used if x.startswith(shown) and x.endswith(('.webp', '.jpg', '.png', '.svg'))):
        wrong(f, 'is not named in the data. A picture without a credit must not be published')
    old = {f[3] for L in flags['then'].values() for f in L}
    finished(
        'Pictures',
        f'{len(photos):,} photographs, {len(old)} old flags and {len(flags["arms"])} coats of arms with their credits',
    )


# ---- code

PATH = re.compile(
    r"""['"`(]((?:\.\./|\./)*(?:assets|data|styles|src|vendor|guide|docs)/[\w./@-]+\.\w{2,5})(?:\?[^'"`)]*)?['"`)]"""
)
IMPORT = re.compile(r"""(?:from|import)\s*\(?\s*['"](\.{1,2}/[^'"]+)['"]""")
OUTSIDE = re.compile(
    r"""fetch\(\s*['"`]https?:|<script[^>]+src=["']https?:|<link[^>]+stylesheet[^>]+https?:|"""
    r"""@import\b|url\(["']?https?:|<img[^>]+src=["']https?:""",
    re.I,
)
ABSOLUTE = re.compile(r"""(?:href|src)=["']/[^/]|fetch\(\s*['"`]/[^/]|url\(["']?/[^/]""")
HOME = re.compile(r'(?<![\w.-])/(?:Use' + r'rs|ho' + r'me)/\w+/|\b[A-Z]:\\\\?Use' + 'rs|fi' + 'le:///')
SECRET = re.compile(
    r'\b(?:sk-(?:or-v1|ant|proj)-[\w-]{20,}|sk-[A-Za-z0-9]{32,}|gh[pousr]_\w{20,}|AKIA[0-9A-Z]{16}|AIza[\w-]{30,})|'
    r'BEGIN [A-Z ]*PRIVATE' + ' KEY'
)


def quiet(path, t):
    """The text without its comments, line by line as before."""
    blank = lambda m: '\n' * m[0].count('\n')
    t = re.sub(r'/\*.*?\*/', blank, t, flags=re.S) if path.endswith(('.css', '.js')) else t
    return re.sub(r'^[ \t]*//.*$', '', t, flags=re.M) if path.endswith('.js') else t


def line(t, at):
    return t.count('\n', 0, at) + 1


def code():
    js = sorted(f for f in FILES if re.match(r'src/.*\.js\Z', f))
    for path in js + sorted(f for f in FILES if f.startswith('styles/')) + ['index.html']:
        t, folder = quiet(path, text(path)), posixpath.dirname(path)
        for m in PATH.finditer(t):
            # paths in fetch and <img> count from index.html, paths in a style sheet from the style sheet
            p = posixpath.normpath(posixpath.join(folder if path.startswith('styles/') else '', m[1]))
            if p not in FILES:
                wrong(f'{path}:{line(t, m.start())}', f'there is no file {m[1]}. Look at upper and lower case as well')
        for m in IMPORT.finditer(t) if path in js else ():
            if posixpath.normpath(posixpath.join(folder, m[1])) not in FILES:
                wrong(
                    f'{path}:{line(t, m.start())}', f'there is no module {m[1]}. Look at upper and lower case as well'
                )
        for m in OUTSIDE.finditer(t):
            wrong(f'{path}:{line(t, m.start())}', 'loads something from another website. The game must not do that')
        for m in ABSOLUTE.finditer(t):
            wrong(f'{path}:{line(t, m.start())}', 'a path that starts with "/" breaks the game on GitHub Pages')
    words = [
        f
        for f in FILES
        if f.endswith(('.js', '.css', '.html', '.md', '.json', '.py', '.toml', '.yml', '.cff', '.txt', '.xml'))
    ]
    for path in sorted(words):
        if path.startswith(('vendor/', 'LICENSES/')):
            continue
        t = text(path)
        for m in HOME.finditer(t):
            wrong(f'{path}:{line(t, m.start())}', 'the path of a folder on somebody’s own computer')
        for m in SECRET.finditer(t):
            wrong(
                f'{path}:{line(t, m.start())}',
                'this looks like a secret key. Take it out and make it invalid at its provider',
            )
    finished('Code', f'{len(js)} modules, {len(words):,} text files')


# ---- reading pages and documents


def guide():
    """The reading pages fit the data, and every link inside leads somewhere."""
    if mistakes:
        notes.append('The reading pages are only checked when the data has no mistakes.')
        return
    fresh = {**build_licences.build(), **build_guide.build()}
    old = [f for f in fresh if f not in FILES or text(f) != fresh[f]]
    gone = [f for f in FILES if f.startswith('guide/') and f not in fresh]
    if old or gone:
        n = len(old) + len(gone)
        notes.append(
            f'{n} written file{"s are" if n > 1 else " is"} older than the data, for example {(old + gone)[0]}. '
            'Run: python3 tools/refresh.py\n'
            '    If you edit on the GitHub website, leave it. Whoever merges your change will do it.'
        )
    pages = {f: t for f, t in fresh.items() if f.endswith('.html')}
    ids = {f: set(re.findall(r'\bid="([^"]+)"', t)) for f, t in pages.items()}
    titles = {}
    n = 0
    for f, t in pages.items():
        title = re.search(r'<title>(.*?)</title>', t)[1]
        if title in titles:
            wrong(f, f'has the same title as {titles[title]}')
        titles[title] = f
        for url in set(re.findall(r'\b(?:href|src)="([^"]+)"', t)):
            if re.match(r'https?:|data:|mailto:', url):
                continue
            n += 1
            path, _, at = url.replace('&amp;', '&').replace('&#x27;', "'").partition('#')
            to = posixpath.normpath(posixpath.join(posixpath.dirname(f), unquote(path))) if path else f
            to = 'index.html' if to == '.' else to + '/index.html' if path.endswith('/') else to
            if to not in FILES and to not in fresh:
                wrong(f, f'the link {url} leads nowhere')
            elif at and not at.startswith('/') and to in ids and unquote(at) not in ids[to]:
                wrong(f, f'there is no place called "{at}" behind the link {url}')
    finished('Guide', f'{len(pages)} pages, {n:,} links inside')


def anchor(heading):
    """The address GitHub gives to a heading."""
    t = re.sub(r'\[([^]]*)\]\([^)]*\)', r'\1', heading).replace('`', '').strip().lower()
    return re.sub(r'[^\w\- ]', '', t).replace(' ', '-')


def documents():
    L = [f for f in FILES if f.endswith('.md') and not f.startswith(('vendor/', 'guide/'))]
    heads = {f: {anchor(h) for h in re.findall(r'^#+ (.+)$', text(f), re.M)} for f in L}
    for f in sorted(L):
        t = text(f)
        links = re.findall(r'\]\(([^)\s]+)\)', re.sub(r'```.*?```', '', t, flags=re.S)) + re.findall(
            r'^\[[^]]+\]: (\S+)', t, re.M
        )
        for url in links:
            if re.match(r'https?:|mailto:|<', url):
                continue
            path, _, at = url.partition('#')
            to = posixpath.normpath(posixpath.join(posixpath.dirname(f), unquote(path))) if path else f
            if to not in FILES and not any(x.startswith(to + '/') for x in FILES):
                wrong(f, f'the link {url} leads nowhere')
            elif at and to in heads and at not in heads[to]:
                wrong(f, f'{to} has no heading for the link {url}')
    finished('Documents', f'{len(L)} files')


if __name__ == '__main__':
    for part in (data, pictures, code, documents, guide):
        part()
    print('\n'.join(done))
    for x in notes:
        print('\nNote: ' + x)
    if mistakes:
        print(f'\n{len(mistakes)} mistake{"s" if len(mistakes) > 1 else ""}:')
        seen = {}
        for x in mistakes:
            file = re.match(r'[^:,]+', x)[0]
            seen[file] = seen.get(file, 0) + 1
            if seen[file] <= 8:
                print('  ' + x)
        for file, n in seen.items():
            if n > 8:
                print(f'  … and {n - 8} more in {file}')
        sys.exit(1)
    print('\nNo mistakes found.')
