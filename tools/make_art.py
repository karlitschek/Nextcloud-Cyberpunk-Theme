#!/usr/bin/env python3
"""Draws the README art in docs/art/. Needs fonttools, brotli and Pillow.

GitHub strips CSS from Markdown but shows animated SVG images, so the
look lives in these files. Text is converted to outlines.
"""
import base64, io, math, pathlib, random
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
ART = ROOT / 'docs' / 'art'
FONT = {w: TTFont(ROOT / 'src' / 'fonts' / f'chakra-petch-latin-{w}-normal.woff2') for w in (500, 600)}
HOT, COLD, SPARK, INK, TEXT, DIM = '#ff3f97', '#2fe3f2', '#ffc84a', '#07051a', '#eceafd', '#b3acdf'
STILL = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}'


def text(string, x, y, size, weight=600, anchor='start', gap=0):
    font = FONT[weight]
    glyphs, cmap, k = font.getGlyphSet(), font.getBestCmap(), size / font['head'].unitsPerEm
    names = [cmap[ord(c)] for c in string]
    width = sum(glyphs[n].width * k + gap for n in names) - gap
    x -= {'start': 0, 'middle': width / 2, 'end': width}[anchor]
    pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for name in names:
        glyphs[name].draw(TransformPen(pen, (k, 0, 0, -k, x, y)))
        x += glyphs[name].width * k + gap
    return pen.getCommands()


def city(palette, box, size, quality=62):
    image = Image.open(ROOT / 'src' / 'images' / f'city-{palette}.webp').crop(box).resize(size, Image.LANCZOS)
    out = io.BytesIO()
    image.save(out, 'WEBP', quality=quality, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode()


def whale(L):
    half = lambda u: L * .135 * math.sin(math.pi * u ** .62) ** .75 + L * .012 if 0 < u < 1 else L * .012
    spine = lambda u: math.sin(-u * 3.4) * L * .05 * u * u - math.sin(u * math.pi) * L * .02
    pts = [(i / 30 * L, spine(i / 30) - half(i / 30)) for i in range(31)]
    tx, ty = L, spine(1)
    pts += [(tx + L * .15, ty - L * .085), (tx + L * .075, ty), (tx + L * .15, ty + L * .07)]
    pts += [(i / 30 * L, spine(i / 30) + half(i / 30) * .86) for i in range(30, -1, -1)]
    line = lambda ps: 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in ps)
    ribs = ''.join(f'M{u * L:.1f} {spine(u) - half(u):.1f}Q{(u + .03) * L:.1f} {spine(u):.1f} {u * L:.1f} {spine(u) + half(u) * .86:.1f}' for u in [i / 20 for i in range(2, 20)])
    belly = ''.join(line([((.02 + i / 14 * .45) * L, spine(.02 + i / 14 * .45) + half(.02 + i / 14 * .45) * (.2 + k * .125)) for i in range(15)]) for k in range(1, 6))
    fx, fy = .3 * L, spine(.3) + half(.3) * .5
    fin = f'M{fx:.1f} {fy:.1f}Q{fx + L * .09:.1f} {fy + L * .12:.1f} {fx + L * .2:.1f} {fy + L * .15:.1f}Q{fx + L * .13:.1f} {fy + L * .05:.1f} {fx + L * .075:.1f} {fy:.1f}'
    eye = (.135 * L, spine(.135) + half(.135) * .12)
    return (f'<path d="{line(pts)}Z" fill="{COLD}" fill-opacity=".09" stroke="{COLD}" stroke-opacity=".25" stroke-width="8"/>'
            f'<path d="{line(pts)}Z" fill="none" stroke="{COLD}" stroke-width="1.8"/><path d="{ribs}" fill="none" stroke="{COLD}" stroke-opacity=".4"/>'
            f'<path d="{belly}" fill="none" stroke="{HOT}" stroke-opacity=".8"/><path d="{fin}" fill="{HOT}" fill-opacity=".2" stroke="{HOT}" stroke-width="1.8"/>'
            f'<circle cx="{eye[0]:.1f}" cy="{eye[1]:.1f}" r="3.6" fill="{SPARK}"/>')


def banner():
    random.seed(35)
    W, H = 1280, 520
    title = text('Neon Harbor', W / 2, 318, 150, anchor='middle')
    sub = text('A loud, living cyberpunk skin for Nextcloud 35', W / 2, 382, 30, 500, 'middle')
    rain = ''.join(f'M{x} {y}l{-l * .16:.1f} {l}' for x, y, l in ((random.randint(0, 1400), random.randint(0, H), random.randint(14, 46)) for _ in range(120)))
    cars = ''
    for i in range(9):
        y, d, c = 250 + i % 4 * 22 + random.randint(-6, 6), random.uniform(5, 13), (HOT, COLD, SPARK)[i % 3]
        way = 'normal' if i % 2 else 'reverse'
        cars += f'<g class="car" style="animation-duration:{d:.1f}s;animation-delay:-{random.uniform(0, d):.1f}s;animation-direction:{way}"><path d="M0 {y}h-58" stroke="{c}" stroke-width="2.6" stroke-opacity=".75"/><path d="M-2 {y}h5" stroke="#fff" stroke-width="3"/></g>'
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="Neon Harbor, a cyberpunk skin for Nextcloud 35">
<style>
.rain{{animation:fall 1.1s linear infinite}}@keyframes fall{{to{{transform:translate(-83px,{H}px)}}}}
.whale{{animation:swim 46s linear -17s infinite}}@keyframes swim{{from{{transform:translate(1330px,120px)}}to{{transform:translate(-700px,96px)}}}}
.bob{{animation:bob 5s ease-in-out infinite alternate}}@keyframes bob{{from{{transform:translateY(-9px)}}to{{transform:translateY(11px) rotate(1.2deg)}}}}
.car{{animation:drive linear infinite}}@keyframes drive{{from{{transform:translateX(-80px)}}to{{transform:translateX(1360px)}}}}
.beam{{transform-origin:50% 100%;transform-box:fill-box;animation:scan 9s ease-in-out infinite alternate}}@keyframes scan{{from{{transform:rotate(-20deg)}}to{{transform:rotate(24deg)}}}}
.a,.b{{opacity:0;animation:tear 5.5s steps(1) infinite}}.b{{animation-name:tear2}}
@keyframes tear{{0%,86%,100%{{opacity:0}}87%{{opacity:.95;transform:translate(-11px,2px)}}91%{{opacity:.95;transform:translate(8px,-3px)}}95%{{opacity:.9;transform:translate(-5px,0)}}}}
@keyframes tear2{{0%,86%,100%{{opacity:0}}87%{{opacity:.95;transform:translate(11px,-2px)}}91%{{opacity:.95;transform:translate(-9px,3px)}}95%{{opacity:.9;transform:translate(6px,0)}}}}
.run{{animation:run 3.2s linear infinite}}@keyframes run{{to{{stroke-dashoffset:-1200}}}}
{STILL}
</style>
<defs><clipPath id="c"><path d="M0 0H{W - 44}L{W} 44V{H}H44L0 {H - 44}Z"/></clipPath>
<linearGradient id="s" x2="0" y2="1"><stop stop-color="{INK}"/><stop offset=".62" stop-color="#5d1150"/><stop offset=".63" stop-color="{INK}"/></linearGradient>
<linearGradient id="v" x2="0" y2="1"><stop stop-color="{INK}" stop-opacity=".1"/><stop offset=".55" stop-color="{INK}" stop-opacity=".5"/><stop offset="1" stop-color="{INK}" stop-opacity=".15"/></linearGradient>
<linearGradient id="h" y1="1" x2="0" y2="0"><stop stop-color="{HOT}" stop-opacity=".5"/><stop offset="1" stop-color="{HOT}" stop-opacity="0"/></linearGradient>
<linearGradient id="k" y1="1" x2="0" y2="0"><stop stop-color="{COLD}" stop-opacity=".45"/><stop offset="1" stop-color="{COLD}" stop-opacity="0"/></linearGradient>
<filter id="g" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="13"/></filter>
<pattern id="l" width="4" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5h4" stroke="#000" stroke-opacity=".28"/></pattern></defs>
<g clip-path="url(#c)">
<rect width="{W}" height="{H}" fill="url(#s)"/>
<image href="{city('night', (0, 330, 2400, 1305), (W, H))}" width="{W}" height="{H}"/>
<path class="beam" d="M236 340L176 -120h120z" fill="url(#h)"/><path class="beam" style="animation-delay:-5s" d="M1052 340L992 -120h120z" fill="url(#k)"/>
<g class="whale"><g class="bob">{whale(560)}</g></g>
{cars}
<path class="rain" d="{rain}" stroke="#cfe6ff" stroke-opacity=".34" fill="none"/>
<g class="rain"><path transform="translate(83 -{H})" d="{rain}" stroke="#cfe6ff" stroke-opacity=".34" fill="none"/></g>
<rect width="{W}" height="{H}" fill="url(#v)"/>
<path d="{title}" fill="{HOT}" filter="url(#g)" opacity=".95"/>
<path class="a" d="{title}" fill="{HOT}"/><path class="b" d="{title}" fill="{COLD}"/>
<path d="{title}" fill="#fff"/>
<path d="{sub}" fill="{INK}" stroke="{INK}" stroke-width="7" stroke-linejoin="round" opacity=".75"/><path d="{sub}" fill="{TEXT}"/>
<rect width="{W}" height="{H}" fill="url(#l)"/>
</g>
<path d="M1.500 1.500H{W - 45}L{W - 1.5} 45V{H - 1.5}H45L1.500 {H - 45}Z" fill="none" stroke="{COLD}" stroke-width="3"/>
<path class="run" d="M1.500 1.500H{W - 45}L{W - 1.5} 45V{H - 1.5}H45L1.500 {H - 45}Z" fill="none" stroke="{HOT}" stroke-width="3" stroke-dasharray="300 900"/>
</svg>'''
    (ART / 'banner.svg').write_text(svg)


def divider():
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 26" role="img" aria-label="">
<style>.p{{animation:p 4s linear infinite}}@keyframes p{{from{{transform:translateX(-260px)}}to{{transform:translateX(1300px)}}}}{STILL}</style>
<defs><linearGradient id="a"><stop stop-color="{HOT}"/><stop offset=".5" stop-color="{COLD}"/><stop offset="1" stop-color="{SPARK}"/></linearGradient>
<linearGradient id="b"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
<clipPath id="c"><path d="M0 11H560L574 3H706L720 11H1280V15H718L704 23H576L562 15H0Z"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="1280" height="26" fill="url(#a)"/><rect class="p" y="0" width="240" height="26" fill="url(#b)"/></g></svg>'''
    (ART / 'divider.svg').write_text(svg)


def palettes():
    for name, label, note, colors in (
        ('night', 'Night', 'Hot pink and cyan', ('#0d0b1d', '#ff3f97', '#2fe3f2', '#ffc84a')),
        ('acid', 'Acid', 'Toxic green', ('#071314', '#b8ff3d', '#2deabf', '#fff08a')),
        ('ember', 'Ember', 'Furnace orange', ('#180c0e', '#ff8a3a', '#7fdcff', '#ffd75e')),
    ):
        chips = ''.join(f'<path d="M{24 + i * 44} 238h28l8 8v20h-28l-8-8z" fill="{c}" stroke="#fff" stroke-opacity=".35"/>' for i, c in enumerate(colors))
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 290" role="img" aria-label="{label} palette: {note}">
<style>.r{{animation:r 3s linear infinite}}@keyframes r{{to{{stroke-dashoffset:-600}}}}{STILL}</style>
<defs><clipPath id="c"><path d="M0 0H374L400 26V290H26L0 264Z"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="400" height="290" fill="{colors[0]}"/><image href="{city(name, (330, 560, 1230, 965), (400, 180), 68)}" width="400" height="180"/>
<path d="{text(label, 24, 215, 30)}" fill="{colors[1]}"/><path d="{text(note, 376, 213, 17, 500, 'end')}" fill="#fff" fill-opacity=".82"/>{chips}</g>
<path d="M1.500 1.500H373L398.500 27V288.500H27L1.500 263Z" fill="none" stroke="{colors[2]}" stroke-width="3"/><path class="r" d="M1.500 1.500H373L398.500 27V288.500H27L1.500 263Z" fill="none" stroke="{colors[1]}" stroke-width="3" stroke-dasharray="150 450"/></svg>'''
        (ART / f'palette-{name}.svg').write_text(svg)


def buttons():
    for name, label, fill in (('safari', 'Download for Safari', COLD), ('chrome', 'Download for Chrome', HOT)):
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 64" role="img" aria-label="{label}">
<style>.s{{animation:s 4s ease-in-out infinite}}@keyframes s{{0%,55%{{transform:translateX(-120px)}}100%{{transform:translateX(420px)}}}}{STILL}</style>
<defs><clipPath id="c"><path d="M0 0H314L330 16V64H16L0 48Z"/></clipPath></defs><g clip-path="url(#c)"><rect width="330" height="64" fill="{fill}"/>
<path class="s" d="M20 0h46L30 64h-46z" fill="#fff" fill-opacity=".55"/><path d="{text(label, 165, 41, 25, anchor='middle')}" fill="{INK}"/></g></svg>'''
        (ART / f'get-{name}.svg').write_text(svg)


if __name__ == '__main__':
    ART.mkdir(parents=True, exist_ok=True)
    banner(); divider(); palettes(); buttons()
    for file in sorted(ART.glob('*.svg')):
        print(file.name, file.stat().st_size // 1024, 'KB')
