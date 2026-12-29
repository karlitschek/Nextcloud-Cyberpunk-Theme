#!/usr/bin/env python3
"""Builds safari/, chrome/ and the zips in downloads/ from src/. Needs only Python 3.

Fonts and images are inlined into theme.css, because Nextcloud's content
security policy only allows same-origin and data: resources.
"""
import base64, json, pathlib, re, shutil, zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
RANGES = {
    'latin': 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215',
    'latin-ext': 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0',
}
FONTS = [
    ('NH Exo', 'exo-2', [(400, '100 500'), (600, '501 900')]),
    ('NH Chakra', 'chakra-petch', [(500, '100 550'), (600, '551 900')]),
]


def b64(path):
    return base64.b64encode(path.read_bytes()).decode()


def stylesheet():
    faces = ''.join(
        f"@font-face{{font-family:'{family}';font-weight:{weights};font-display:swap;unicode-range:{RANGES[subset]};"
        f"src:url(data:font/woff2;base64,{b64(SRC / 'fonts' / f'{slug}-{subset}-{weight}-normal.woff2')}) format('woff2')}}\n"
        for family, slug, files in FONTS for weight, weights in files for subset in RANGES)
    style = lambda name: (SRC / 'styles' / name).read_text()
    css = style('theme.css').replace('/*FONTS*/', faces).replace('/*APPS*/', style('apps.css')) + style('overdrive.css') + style('hyperdrive.css')
    return re.sub(r'/\*IMG:(\w+)\*/', lambda m: f"url(data:image/webp;base64,{b64(SRC / 'images' / f'city-{m[1]}.webp')})", css)


def build(browser, css):
    out = ROOT / browser
    shutil.rmtree(out, ignore_errors=True)
    (out / 'images').mkdir(parents=True)
    (out / 'licenses').mkdir()
    manifest = json.loads((SRC / 'manifests' / f'{browser}.json').read_text())
    (out / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
    (out / 'theme.css').write_text(css)
    files = ['settings.js', 'content.js', 'fx.js', 'hyper.js', 'sound.js', 'popup.html', 'popup.css', 'popup.js']
    if browser == 'chrome':
        files.append('background.js')
    for name in files:
        shutil.copy(SRC / name, out)
    images = {*manifest['icons'].values(), *manifest['action']['default_icon'].values()}
    for image in sorted(images | {f'images/city-{p}.webp' for p in ('night', 'acid', 'ember')}):
        shutil.copy(SRC / image, out / 'images')
    for text in (SRC / 'fonts').glob('*.txt'):
        shutil.copy(text, out / 'licenses')
    shutil.copy(ROOT / 'LICENSE', out / 'licenses' / 'LICENSE.txt')

    target = ROOT / 'downloads' / f'neon-harbor-{browser}.zip'
    target.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(p for p in out.rglob('*') if p.is_file()):
            # A fixed date keeps the zip identical when nothing changed.
            info = zipfile.ZipInfo(str(path.relative_to(out)), (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, path.read_bytes())
    print(f'{browser} {manifest["version"]}: {target.stat().st_size // 1024} KB')


if __name__ == '__main__':
    css = stylesheet()
    for browser in ('safari', 'chrome'):
        build(browser, css)
