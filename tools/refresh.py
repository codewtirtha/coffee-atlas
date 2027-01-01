#!/usr/bin/env python3
"""Renews everything that is written from the data: the reading pages, the sitemap and the licence lists.

    python3 tools/refresh.py

Run it after a change in data/, in assets/photos/ or in tools/, and commit what it changed together with your work.
The game itself does not need it, it reads the data directly.
"""

import atlas
import build_guide
import build_licences


def main():
    files = {**build_licences.build(), **build_guide.build()}
    n = build_guide.write(files)
    print(f'{len(files)} files looked at, {n} written.' if n else f'{len(files)} files looked at, all were up to date.')
    gone = sorted(
        str(f.relative_to(atlas.ROOT))
        for f in (atlas.ROOT / 'guide').rglob('index.html')
        if f.relative_to(atlas.ROOT).as_posix() not in files
    )
    if gone:
        print('These pages have no data any more. Delete them if that is right:\n  ' + '\n  '.join(gone))


if __name__ == '__main__':
    main()
