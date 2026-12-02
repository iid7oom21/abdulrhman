#!/usr/bin/env python3
"""Embed the design preview's existing assets, CSS and bundled JS in one HTML.

Usage: python3 scripts/export-microcases-preview.py BUNDLED_JS OUTPUT_HTML
The preview is deliberately offline and does not contain a provider credential.
"""
from pathlib import Path
import base64
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
NIGHT = ROOT / 'raven/late-night'


def data_url(path: Path, mime: str) -> str:
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def main() -> None:
    bundle, output = map(Path, sys.argv[1:3])
    source = (NIGHT / 'microcases-preview.html').read_text()
    css = (NIGHT / 'night-shell.css').read_text() + '\n' + (NIGHT / 'microcases/preview.css').read_text()
    for file, mime in [('ibm-plex-arabic.woff2', 'font/woff2'), ('cinzel.woff2', 'font/woff2')]:
        css = css.replace(f'../terminal-preview/assets/{file}', data_url(ROOT / 'raven/terminal-preview/assets' / file, mime))
    js = bundle.read_text()
    for name in ['memory-lift', 'darkroom-minute']:
        js = js.replace(f'./assets/photo/{name}.webp', data_url(NIGHT / 'assets/photo' / f'{name}.webp', 'image/webp'))
    # The shared shell's navigation remains real, not a broken file:// relative link.
    base = 'https://iid7oom21.github.io/abdulrhman/raven/late-night/'
    js = js.replace('new URL(path, location.href)', 'new URL(path, document.baseURI)')
    source = re.sub(r'<link rel="stylesheet"[^>]+>', '', source)
    source = re.sub(r'\s*<script[^>]*src="[^"]+"[^>]*></script>', '', source)
    source = source.replace('../assets/favicon.svg', data_url(ROOT / 'raven/assets/favicon.svg', 'image/svg+xml'))
    source = source.replace('</head>', f'<base href="{base}">\n<style>{css}</style>\n</head>')
    js = js.replace('</script', '<\\/script')
    source = source.replace('</body>', '<script type="module">\n' + js + '\n</script>\n</body>')
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(source)
    print(f'Exported offline preview: {output} ({output.stat().st_size} bytes)')


if __name__ == '__main__':
    main()
