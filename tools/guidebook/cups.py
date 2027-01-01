"""A drink as a small drawing: the cup cut open, with its layers in their own colours.

Shapes and instructions are those of the game: the outlines stand in src/brewing/cups.js, and field "o"
of every drink in data/research/ says which vessel, which layers and what lies on top.
"""

GLASS, CHINA = 'glass', 'china'
# right half of the outline from the bottom up, handle (x, lower end, upper end, how far out),
# radius of the saucer, radius of the foot, material
VESSEL = {
    'finjan': ([(0.2, 0), (0.25, 0.04), (0.38, 0.25), (0.48, 0.55), (0.52, 0.76)], None, 0, 0, CHINA),
    'fincan': (
        [(0.22, 0), (0.28, 0.05), (0.42, 0.25), (0.47, 0.6), (0.51, 0.84)],
        (0.45, 0.24, 0.66, 0.24),
        0.94,
        0,
        CHINA,
    ),
    'demi': (
        [(0.24, 0), (0.3, 0.05), (0.46, 0.26), (0.51, 0.6), (0.53, 0.86)],
        (0.48, 0.24, 0.64, 0.26),
        0.98,
        0,
        CHINA,
    ),
    'small': (
        [(0.26, 0), (0.32, 0.05), (0.48, 0.26), (0.55, 0.6), (0.58, 0.92)],
        (0.52, 0.26, 0.7, 0.28),
        1.02,
        0,
        CHINA,
    ),
    'cup': (
        [(0.32, 0), (0.38, 0.05), (0.6, 0.34), (0.71, 0.76), (0.75, 1.05)],
        (0.68, 0.32, 0.82, 0.32),
        1.25,
        0,
        CHINA,
    ),
    'big': ([(0.38, 0), (0.46, 0.06), (0.74, 0.42), (0.9, 0.95), (0.94, 1.2)], (0.86, 0.4, 0.98, 0.36), 1.5, 0, CHINA),
    'bol': ([(0.42, 0), (0.44, 0.12), (0.8, 0.38), (1.08, 0.85), (1.16, 1.2)], None, 0, 0, CHINA),
    'mug': ([(0.58, 0), (0.64, 0.05), (0.66, 0.8), (0.66, 1.45)], (0.64, 0.34, 1.14, 0.42), 0, 0, CHINA),
    'enamel': ([(0.62, 0), (0.67, 0.05), (0.68, 1.22)], (0.66, 0.3, 0.98, 0.36), 0, 0, 'enamel'),
    'tin': ([(0.5, 0), (0.53, 0.04), (0.56, 0.95)], (0.54, 0.24, 0.74, 0.3), 0, 0, 'steel'),
    'clay': ([(0.4, 0), (0.56, 0.12), (0.67, 0.5), (0.57, 0.92), (0.62, 1.14)], (0.6, 0.3, 0.86, 0.34), 0, 0, 'clay'),
    'kulhad': ([(0.36, 0), (0.45, 0.28), (0.55, 0.75), (0.6, 1.02)], None, 0, 0, 'clay'),
    'short': ([(0.36, 0), (0.39, 0.05), (0.47, 1.05)], None, 0, 0, GLASS),
    'glass': ([(0.46, 0), (0.49, 0.06), (0.58, 1.45)], None, 0, 0, GLASS),
    'rocks': ([(0.6, 0), (0.64, 0.06), (0.68, 1.25)], None, 0, 0, GLASS),
    'tall': ([(0.43, 0), (0.47, 0.06), (0.63, 2.35)], None, 0, 0, GLASS),
    'highball': ([(0.49, 0), (0.53, 0.06), (0.55, 2.4)], None, 0, 0, GLASS),
    'istikan': ([(0.28, 0), (0.4, 0.08), (0.47, 0.34), (0.37, 0.78), (0.47, 1.36)], None, 0.86, 0, GLASS),
    'irish': ([(0.1, 0.52), (0.4, 0.7), (0.58, 1.2), (0.55, 2.25)], (0.55, 1.05, 1.75, 0.32), 0, 0.56, GLASS),
    'wine': ([(0.08, 1.15), (0.5, 1.38), (0.7, 1.85), (0.58, 2.55)], None, 0, 0.58, GLASS),
    'coupe': ([(0.06, 0.78), (0.48, 0.92), (0.9, 1.38)], None, 0, 0.55, GLASS),
    'footed': ([(0.12, 0.34), (0.44, 0.56), (0.68, 1.95)], None, 0, 0.56, GLASS),
    'handled': ([(0.52, 0), (0.56, 0.06), (0.6, 1.62)], (0.58, 0.36, 1.24, 0.38), 0, 0, GLASS),
    'holder': ([(0.5, 0), (0.54, 0.06), (0.57, 2.0)], (0.56, 0.4, 1.2, 0.36), 0, 0, GLASS),
    'paper': ([(0.36, 0), (0.4, 0.02), (0.52, 1.35)], None, 0, 0, 'paper'),
    'togo': ([(0.46, 0), (0.49, 0.02), (0.64, 1.75)], None, 0, 0, 'paper'),
    'plastic': ([(0.45, 0), (0.48, 0.04), (0.68, 2.1)], None, 0, 0, GLASS),
    'disp': ([(0.32, 0), (0.35, 0.03), (0.48, 0.98)], None, 0, 0, 'paper'),
    'steel': ([(0.4, 0), (0.42, 0.04), (0.46, 1.15), (0.56, 1.24)], None, 0, 0, 'steel'),
    'davara': ([(0.34, 0.06), (0.36, 0.1), (0.4, 1.05), (0.52, 1.12)], None, 0.74, 0, 'steel'),
    'shell': ([(0.12, 0.12), (0.62, 0.26), (0.92, 0.62), (1.0, 0.98)], None, 0, 0, 'shell'),
    'gourd': ([(0.12, 0.06), (0.62, 0.2), (0.88, 0.6), (0.82, 0.98)], None, 0, 0, 'gourd'),
    'grolla': ([(0.6, 0), (0.95, 0.16), (1.1, 0.5), (1.0, 0.82), (0.72, 0.98)], None, 0, 0, 'wood'),
    'bottle': ([(0.5, 0), (0.54, 0.06), (0.54, 1.75), (0.24, 2.35), (0.22, 2.7)], None, 0, 0, GLASS),
    'carafe': (
        [(0.6, 0), (0.74, 0.08), (0.78, 0.45), (0.58, 1.05), (0.5, 1.25), (0.56, 1.42)],
        (0.58, 0.4, 1.25, 0.42),
        0,
        0,
        GLASS,
    ),
}
WALL = {
    GLASS: '#eaf2ee',
    CHINA: '#fffaf0',
    'enamel': '#fbf8ef',
    'steel': '#cdd0cd',
    'clay': '#b5714a',
    'paper': '#f3ead6',
    'shell': '#7a5234',
    'gourd': '#c0935a',
    'wood': '#8e6038',
}
INK = '#4a2f1a'
# what lies on top, as the game calls it
TOP = {
    'milk': 'milk foam',
    'cream': 'whipped cream',
    'foam': 'foam',
    'crema': 'crema',
    'scoop': 'ice cream',
    'float': 'a layer of cream',
    'whip': 'whipped coffee',
    'butter': 'butter',
    'egg': 'whipped egg',
}
FRUIT = {'lemon': '#e9c73c', 'lime': '#9dbb45', 'orange': '#e08a2e'}


def _round(points):
    """Cuts the corners of a line once, for the layers inside."""
    out = [points[0]]
    for (a, b), (c, d) in zip(points, points[1:]):
        out += [(a * 0.75 + c * 0.25, b * 0.75 + d * 0.25), (a * 0.25 + c * 0.75, b * 0.25 + d * 0.75)]
    return out + [points[-1]]


def _num(v):
    return f'{v:.1f}'.replace('.0', '') if f'{v:.1f}'.endswith('.0') else f'{v:.1f}'


def _radius(line, y):
    for (r0, y0), (r1, y1) in zip(line, line[1:]):
        if y <= y1:
            return r0 if y1 == y0 else r0 + (r1 - r0) * max(0, y - y0) / (y1 - y0)
    return line[-1][0]


def svg(o):
    """The drawing for the instruction o. It is 120 wide and as high as it needs to be."""
    corners, handle, saucer, foot, stuff = VESSEL.get(o.get('v'), VESSEL['cup'])
    line = _round(corners) if len(corners) > 3 else corners
    top = line[-1][1]
    wide = max([r for r, _ in line] + [saucer, foot])
    k = min(46, 84 / (top + 0.16), 52 / wide)
    cx, base = (56 if handle else 60), 94
    lift = 0.06 if saucer else 0

    highest = [base]

    def at(x, y):
        y = base - (y + lift) * k
        highest[0] = min(highest[0], y)
        return f'{_num(cx + x * k)} {_num(y)}'

    def shape(pts):  # both halves of a cut
        return 'M' + 'L'.join([at(r, y) for r, y in pts] + [at(-r, y) for r, y in reversed(pts)]) + 'z'

    def outline():  # the same with round corners
        if len(corners) < 4:
            return shape(corners)
        half = [((a + c) / 2, (b + d) / 2) for (a, b), (c, d) in zip(corners, corners[1:])]
        up = [f'L{at(*half[0])}'] + [f'Q{at(*c)} {at(*h)}' for c, h in zip(corners[1:], half[1:])]
        down = [f'L{at(-half[-1][0], half[-1][1])}']
        down += [f'Q{at(-c[0], c[1])} {at(-h[0], h[1])}' for c, h in zip(corners[-2:0:-1], half[-2::-1])]
        (a, b), (c, d) = corners[0], corners[-1]
        return f'M{at(a, b)}{"".join(up)}L{at(c, d)}L{at(-c, d)}{"".join(down)}L{at(-a, b)}z'

    wall = o['c'] if o.get('c') and stuff in (CHINA, 'enamel', 'clay') else WALL[stuff]
    thick = 0.035 if stuff == GLASS else 0.06
    y0 = line[0][1] + 0.07
    share = o.get('f') or (0.86 if (o.get('t') or [''])[0] in ('scoop', 'cream', 'whip') else 0.9)
    level = y0 + (top - y0) * share
    out = []
    if saucer:
        out.append(
            f'<path d="M{at(-saucer, 0.1 - lift)}Q{at(-saucer * 0.6, -lift)} {at(-saucer * 0.45, -lift)}H'
            f'{cx + saucer * 0.45 * k:.1f}Q{at(saucer * 0.6, -lift)} {at(saucer, 0.1 - lift)}z" fill="{wall}" '
            f'stroke="{INK}"/>'
        )
    if foot:
        out.append(
            f'<path d="M{at(-foot, 0)}H{cx + foot * k:.1f}L{at(0.06, 0.1)}V{base - (line[0][1] + 0.03) * k:.1f}H'
            f'{cx - 0.06 * k:.1f}V{base - 0.1 * k:.1f}z" fill="{wall}" stroke="{INK}"/>'
        )
    if handle:
        x, low, high, far = handle
        d = f'M{at(x, high)}C{at(x + far * 1.35, high + 0.04)} {at(x + far * 1.2, low - 0.02)} {at(x, low)}'
        out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="5.4"/>')
        out.append(f'<path d="{d}" fill="none" stroke="{wall}" stroke-width="3.2"/>')
    out.append(f'<path d="{outline()}" fill="{wall}" stroke="{INK}"/>')
    # the layers
    total = sum(x[1] for x in o.get('L', [])) or 1
    a = y0
    for colour, part, *_ in o.get('L', []):
        b = a + (level - y0) * part / total
        ys = [a] + [y for _, y in line if a < y < b] + [b]
        out.append(f'<path d="{shape([(max(0.02, _radius(line, y) - thick), y) for y in ys])}" fill="{colour}"/>')
        a = b
    r = _radius(line, level) - thick
    if o.get('i'):  # ice
        side = min(r * 0.62, 0.34)
        for dx, dy, turn in ((-0.48, 0.3, -12), (0.4, 0.22, 14), (-0.05, 0.72, 6)):
            x, y = cx + dx * r * k, base - (level - dy * side * 1.5 + lift) * k
            s = side * k
            out.append(
                f'<rect x="{x - s / 2:.1f}" y="{y - s / 2:.1f}" width="{s:.1f}" height="{s:.1f}" rx="1.6" '
                f'fill="#fff" fill-opacity=".5" stroke="#fff" stroke-opacity=".85" transform="rotate({turn} {x:.1f} '
                f'{y:.1f})"/>'
            )
    t = o.get('t')
    if t:
        kind, colour = t[0], t[1]
        if kind in ('crema', 'float', 'foam', 'milk'):
            h = {'crema': 0.06, 'float': 0.08, 'foam': 0.1, 'milk': 0.16}[kind] * (
                0.6 + 0.4 * (t[2] if len(t) > 2 else 1)
            )
            ys = [level - 0.01, min(top, level + h)]
            out.append(f'<path d="{shape([(_radius(line, y) - thick, y) for y in ys])}" fill="{colour}"/>')
        elif kind == 'butter':
            y = base - (level + lift) * k - 5
            out.append(
                f'<rect x="{cx - 5}" y="{y:.1f}" width="10" height="6" rx="1" fill="{colour}" stroke="{INK}" '
                'stroke-width=".8"/>'
            )
        elif kind == 'scoop':
            q = r * 0.66
            y = at(0, level + q * 0.45).split()[1]
            at(0, level + q * 1.45)
            out.append(f'<circle cx="{cx}" cy="{y}" r="{q * k:.1f}" fill="{colour}" stroke="{INK}" stroke-width=".9"/>')
        else:  # cream, whipped coffee, egg: a soft hill over the rim
            w = r + thick * 0.4
            out.append(
                f'<path d="M{at(-w, level)}C{at(-w * 1.05, level + 0.24)} {at(-w * 0.5, level + 0.2)} '
                f'{at(-w * 0.42, level + 0.28)}C{at(-w * 0.2, level + 0.5)} {at(w * 0.24, level + 0.48)} '
                f'{at(w * 0.42, level + 0.27)}C{at(w * 0.55, level + 0.2)} {at(w * 1.05, level + 0.22)} '
                f'{at(w, level)}z" fill="{colour}" stroke="{INK}" stroke-width=".9"/>'
            )
    for n, (_, colour, *_) in enumerate(o.get('d') or []):  # dusted on top
        y = level + (0.34 if t and t[0] in ('cream', 'whip', 'egg') else 0.1)
        for i, (dx, dy) in enumerate(((-0.4, -0.06), (-0.16, 0.02), (0.1, -0.03), (0.34, 0.0), (0.0, 0.08))):
            if i % 2 == n % 2 or len(o['d']) == 1:
                x, z = at(dx * r, y + dy).split()
                out.append(f'<circle cx="{x}" cy="{z}" r="1.1" fill="{colour}"/>')
    for kind, _, *more in o.get('x') or []:
        x, y = at(_radius(line, top) * 0.86, top + 0.02).split()
        highest[0] = min(highest[0], float(y) - (17 if kind == 'stick' else 12))
        if kind in ('slice', 'zest'):
            c = FRUIT.get(more[0] if more else '', FRUIT['lemon'])
            out.append(
                f'<circle cx="{x}" cy="{y}" r="8" fill="#fdf3cf" stroke="{c}" stroke-width="2.4"/>'
                f'<path d="M{float(x) - 6:.1f} {y}h12M{x} {float(y) - 6:.1f}v12" stroke="{c}" stroke-width="1"/>'
            )
        elif kind in ('mint', 'leaf', 'rue'):
            d = f'M{x} {y}q-9-3-11-11q9 0 11 11q1-9 9-12q1 8-9 12z'
            out.append(f'<path d="{d}" fill="#7d9a4f" stroke="{INK}" stroke-width=".8"/>')
        elif kind == 'stick':
            out.append(f'<path d="M{x} {y}l9-17" stroke="#8a5330" stroke-width="3.4" stroke-linecap="round"/>')
    if stuff == GLASS:  # light on the glass
        a, b = y0 + 0.08, top - 0.08
        d = f'M{at(0.1 - _radius(line, a), a)}L{at(0.1 - _radius(line, b), b)}'
        out.append(f'<path d="{d}" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>')
    y = int(highest[0]) - 3
    return (
        f'<svg class="cup" viewBox="0 {y} 120 {98 - y}" width="120" height="{98 - y}" aria-hidden="true" '
        f'stroke-width="1.2" stroke-linejoin="round">{"".join(out)}</svg>'
    )


def words(o):
    """What the drawing shows, from the bottom up: "Milk, then coffee, topped with milk foam, over ice"."""
    parts = [x[2] for x in o.get('L', []) if len(x) > 2 and x[2]]
    text = ', then '.join(p if i == 0 else p[:1].lower() + p[1:] for i, p in enumerate(parts)) or 'The drink'
    top = [(o.get('tn') or TOP.get(o['t'][0], '')).lower()] if o.get('t') else []
    top += [x[2].lower() for x in o.get('d') or [] if len(x) > 2]
    top += [x[1].lower() for x in o.get('x') or [] if x[1]]
    top = [x for i, x in enumerate(top) if x and x not in top[:i]]
    if top:
        text += ', topped with ' + (' and '.join([', '.join(top[:-1]), top[-1]]) if len(top) > 1 else top[0])
    return text + (', over ice' if o.get('i') else '')


def beside(o):
    """What is served with it: ["cold water", "sugar"]."""
    L = [x[1] for x in o.get('w') or [] if len(x) > 1 and x[1]]
    return [x[:1].lower() + x[1:] if not x[1:2].isupper() else x for i, x in enumerate(L) if x not in L[:i]]
