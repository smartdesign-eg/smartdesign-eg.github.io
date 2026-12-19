#!/usr/bin/env python3
"""The section pictures on the home page, drawn from the first designs of each section in the order set in the control panel.

Each picture is drawn again only when what it shows changed (the section's first designs, their order, their pictures,
the shape of the tile). A section whose picture was chosen by hand in the panel (pic: "own") keeps its own picture.
After drawing, content.js gets the new picture versions and index.html the home tiles, written with the panel's own code.

    python3 _tools/pictures.py <site folder> [--all] [--only=posters,slides]
"""
import json, os, sys, subprocess, hashlib, time, glob
from PIL import Image, ImageOps, ImageDraw, ImageFilter, features

ROOT = next((a for a in sys.argv[1:] if not a.startswith('--')), '.')
TOOLS = os.path.dirname(os.path.abspath(__file__))
HOME = os.path.join(ROOT, 'img/home')
STATE = os.path.join(TOOLS, 'state.json')
ALL = '--all' in sys.argv
ONLY = next((set(a[7:].split(',')) for a in sys.argv if a.startswith('--only=')), None)
DRAWING = 3  # change this number when the way pictures are drawn changes, so all of them are drawn again
AVIF = features.check('avif')

TEAL, DEEP, CREAM, MIST, SAND, PALE = '#1b5a5c', '#14474a', '#f4ecdb', '#dbe9e6', '#ead6ab', '#eef2f1'
BOARD = {'team': TEAL, 'posters': TEAL, 'research': CREAM, 'slides': DEEP, 'flyers': CREAM, 'brochures': MIST,
         'cards': SAND, 'labels': MIST, 'boxes': PALE, 'video': PALE, 'logos': TEAL}
SPARE = [MIST, CREAM, SAND, TEAL, DEEP]
USE_COVER = {'boxes', 'labels', 'video', 'logos'}


def node(cmd, patch=None):
    r = subprocess.run(['node', os.path.join(TOOLS, 'site.js'), cmd, ROOT], input=json.dumps(patch or {}).encode(),
                       capture_output=True)
    if r.returncode: sys.exit(r.stderr.decode())
    return r.stdout.decode()


D = json.loads(node('read'))
VER = D['VERSIONS']


# ---------- which pictures a section shows ----------
def refs(w):
    if w.get('parts'): l = [n for v in w['parts'].values() for n in v]
    else: l = w.get('use') or list(range(1, (w.get('pages') or 1) + 1))
    out = []
    for n in l:
        if isinstance(n, str): f, k = n.split('/'); out.append((f, int(k)))
        else: out.append((w.get('src') or w['id'], n))
    return out


def page_path(folder, n): return f'img/work/{folder}/{n}.webp'


def first_path(w, cat):
    c = f'img/work/{w["id"]}/cover.webp'
    if cat in USE_COVER and os.path.exists(os.path.join(ROOT, c)): return c, w['id']
    r = refs(w)
    if r and os.path.exists(os.path.join(ROOT, page_path(*r[0]))): return page_path(*r[0]), r[0][0]
    if os.path.exists(os.path.join(ROOT, c)): return c, w['id']
    return None, None


def team_paths(w):
    parts = w.get('parts') or {}
    out = []
    for k in ('poster', 'flyer', 'brochure', 'cards', 'photopoint', 'stickers'):
        l = parts.get(k)
        if not l: continue
        n = l[0]
        f, m = (n.split('/')[0], int(n.split('/')[1])) if isinstance(n, str) else (w.get('src') or w['id'], n)
        p = page_path(f, m)
        if os.path.exists(os.path.join(ROOT, p)): out.append((k, p, f))
    return out


# ---------- drawing (everything at twice the size, then made smaller, for soft clean edges) ----------
def board(w, h, bg): return Image.new('RGB', (w * 2, h * 2), bg)


def put(o, im, x, y, w, h=None, rot=0, r=10):
    "x, y: the centre; w: the width; h: keep only this much from the top (all in 1x units)"
    w = round(w * 2); k = w / im.width; im = im.resize((w, max(1, round(im.height * k))), Image.LANCZOS)
    if h: im = im.crop((0, 0, w, min(im.height, round(h * 2))))
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    cc = im.convert('RGBA'); cc.putalpha(m)
    if rot: cc = cc.rotate(rot, Image.BICUBIC, expand=True)
    X = round(x * 2 - cc.width / 2); Y = round(y * 2 - cc.height / 2)
    s = Image.new('L', o.size, 0); s.paste(cc.getchannel('A').point(lambda v: v * 85 // 255), (X, Y + 16))
    s = s.filter(ImageFilter.GaussianBlur(20))
    o.paste(Image.new('RGB', o.size, '#06201f'), (0, 0), s); o.paste(cc, (X, Y), cc)


def fit_h(im, w, hmax):
    "the width that keeps a picture inside hmax tall"
    return min(w, hmax * im.width / im.height)


# slots: (x, y, width, crop height or None, turn); drawn in this order, so the last one is in front.
# ORDER says which design sits in each slot: 0 is the section's first design (always in front).
def layout(W, Hh, ims, shape):
    n = len(ims)
    if shape == 'poster':  # very tall designs (posters 80×200)
        if Hh > W:  # the tall tile: three fanned out
            S = [(172, 540, 236, None, -5), (428, 540, 236, None, 5), (300, 505, 290, None, 0)]; O = [1, 2, 0]
        elif W > 1000:
            S = [(170, 222, 175, 360, -3), (1070, 222, 175, 360, 3), (400, 222, 185, 370, 2), (840, 222, 185, 370, -2), (620, 214, 205, 380, 0)]; O = [3, 4, 1, 2, 0]
        elif W >= 900:
            S = [(200, 430, 250, 700, -4), (760, 430, 250, 700, 4), (480, 410, 280, 740, 0)]; O = [1, 2, 0]
        else:
            k = W / 600
            S = [(110 * k, Hh / 2 + 22, 150 * k, Hh - 80, -3), (W - 110 * k, Hh / 2 + 22, 150 * k, Hh - 80, 3), (W / 2, Hh / 2, 165 * k, Hh - 60, 0)]; O = [1, 2, 0]
    elif shape == 'page':  # pages a bit taller than wide (A4 flyers, papers)
        if Hh > W:
            S = [(300, 250, 330, None, -4), (300, 770, 330, None, 4), (300, 510, 380, None, 0)]; O = [1, 2, 0]
        elif W > 1000:
            S = [(170, 222, 200, 330, -3), (1070, 222, 200, 330, 3), (395, 222, 210, 330, 2), (845, 222, 210, 330, -2), (620, 222, 238, 330, 0)]; O = [3, 4, 1, 2, 0]
        elif W >= 900:
            S = [(230, 430, 330, 640, -4), (730, 430, 330, 640, 4), (480, 410, 380, 700, 0)]; O = [1, 2, 0]
        else:
            k = W / 600
            S = [(150 * k, Hh / 2 + 18, 195 * k, Hh - 120, 4), (W - 150 * k, Hh / 2 + 18, 195 * k, Hh - 120, -4), (W / 2, Hh / 2 + 4, 222 * k, Hh - 90, 0)]; O = [1, 2, 0]
    else:  # wide designs (slides, cards, brochures, boxes, labels, logos)
        if Hh > W:
            S = [(300, 230, 480, None, -3), (300, 790, 480, None, 3), (300, 510, 520, None, 0)]; O = [1, 2, 0]
        elif W > 1000:
            if n >= 5: S = [(215, 150, 380, None, -4), (1030, 270, 380, None, 4), (330, 285, 380, None, 3), (920, 140, 380, None, -3), (620, 212, 500, None, 0)]; O = [4, 3, 2, 1, 0]
            elif n >= 3: S = [(300, 230, 440, None, -4), (940, 230, 440, None, 4), (620, 212, 520, None, 0)]; O = [1, 2, 0]
            else: S = [(420, 215, 520, None, -3), (820, 215, 520, None, 3)]; O = [1, 0]
        elif W >= 900:
            S = [(300, 260, 470, None, -3), (680, 280, 440, None, 3), (330, 600, 440, None, 3), (640, 580, 500, None, -2)]; O = [3, 2, 1, 0]
        elif W >= 700:  # the phone shape of a big tile
            S = [(215, 225, 330, None, -4), (545, 225, 330, None, 4), (380, 215, 380, None, 0)]; O = [1, 2, 0]
        else:
            if n >= 2: S = [(370, 145, 370, None, 3), (235, 275, 380, None, -3)]; O = [1, 0]
            else: S = [(300, 210, 470, None, -2)]; O = [0]
    pairs = [(s, ims[o]) for s, o in zip(S, O) if o < n]
    return pairs


def wide_fit(im, x, y, w, h, rot, Hh):
    "a wide picture placed by width: keep it inside the tile's height"
    return (x, y, fit_h(im, w, Hh * .78), h, rot)


def draw(W, Hh, bg, ims, shape):
    o = board(W, Hh, bg)
    for (x, y, w, h, rot), im in layout(W, Hh, ims, shape):
        if shape == 'wide' and not h: x, y, w, h, rot = wide_fit(im, x, y, w, h, rot, Hh)
        put(o, im, x, y, w, h, rot)
    return o


def draw_team(W, Hh, bg, parts):
    "a team package: the poster, the flyer, the brochure and the cards, as on a desk"
    o = board(W, Hh, bg); s = W / 960 if W >= 900 else .6; y0 = Hh / 2
    X = lambda v: W / 2 + (v - 480) * s
    slot = {'poster': (165, 0, 250, -2), 'flyer': (430, 30, 290, 2), 'brochure': (742, -150, 380, 3), 'cards': (742, 175, 370, -3)}
    spare = [(742, 175, 370, -3), (742, -150, 380, 3)]
    got = {k: im for k, im in parts}
    for k in ('photopoint', 'stickers'):
        if k in got and len([1 for q in ('brochure', 'cards') if q not in got]):
            q = next(q for q in ('cards', 'brochure') if q not in got); got[q] = got.pop(k)
    for k in ('brochure', 'cards', 'flyer', 'poster'):
        if k not in got: continue
        x, y, w, rot = slot[k]
        put(o, got[k], X(x), y0 + y * s, w * s, None, rot)
    return o


def draw_grid(W, Hh, ims):
    "medicine boxes: four boxes, each on its own soft colour"
    o = board(W, Hh, PALE)
    cols, rows = 2, 2; cw, ch = W * 2 // cols, Hh * 2 // rows
    for i, im in enumerate(ims[:4]):
        c = ImageOps.fit(im.convert('RGB'), (cw, ch), Image.LANCZOS, centering=(.5, .5))
        o.paste(c, ((i % cols) * cw, (i // cols) * ch))
    return o


def draw_video(W, Hh, ims):
    "a video: its picture with a play button on it"
    o = board(W, Hh, PALE); im = ims[0]
    w = min(W * .82, (Hh * .74) * im.width / im.height)
    put(o, im, W / 2, Hh / 2, w, None, 0, 18)
    r = round(min(W, Hh) * .095 * 2); cx, cy = W, Hh  # 2x centre
    s = Image.new('L', o.size, 0); ImageDraw.Draw(s).ellipse((cx - r, cy - r + 10, cx + r, cy + r + 10), fill=120); s = s.filter(ImageFilter.GaussianBlur(16))
    o.paste(Image.new('RGB', o.size, '#06201f'), (0, 0), s)
    g = Image.new('RGB', (2 * r, 2 * r)); gd = ImageDraw.Draw(g)
    for i in range(2 * r): gd.line((0, i, 2 * r, i), fill=tuple(round(a + (b - a) * i / (2 * r)) for a, b in zip((0xf7, 0xd9, 0x8c), (0xc4, 0x8c, 0x2c))))
    m = Image.new('L', (2 * r, 2 * r), 0); ImageDraw.Draw(m).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255)
    o.paste(g, (cx - r, cy - r), m)
    d = ImageDraw.Draw(o); t = r * .42
    d.polygon([(cx - t * .7, cy - t), (cx - t * .7, cy + t), (cx + t, cy)], fill='#1d1a12')
    return o


def load(p):
    im = Image.open(os.path.join(ROOT, p)); im.load()
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); bg = Image.new('RGB', im.size, '#ffffff'); bg.paste(im, (0, 0), im); return bg
    return im.convert('RGB')


def shape_of(ims):
    r = sum(im.width / im.height for im in ims) / len(ims)
    return 'poster' if r < .62 else 'page' if r < .95 else 'wide'


# the files each tile shape uses (the same names the panel's home tiles look for)
def plan(k, tile):
    if tile == 'big': return [(k, 960, 840), (k + '-wide', 760, 440)]
    if tile == 'tall': return [(k, 600, 420), (k + '-tall', 600, 1020)]
    if tile == 'long': return [(k, 600, 420), (k + '-long', 1240, 420)]
    return [(k, 600, 420)]


def save(o, name):
    o = o.resize((o.width // 2, o.height // 2), Image.LANCZOS)
    o.save(os.path.join(HOME, name + '.webp'), quality=80, method=6)
    a = os.path.join(HOME, name + '.avif')
    if AVIF: o.save(a, quality=58, speed=4)
    elif os.path.exists(a): os.remove(a)


def main():
    state = json.load(open(STATE)) if os.path.exists(STATE) else {}
    pics = state.setdefault('home', {})
    stamp = int(time.time() * 1000); changed = {}
    os.makedirs(HOME, exist_ok=True)
    for i, x in enumerate(D['SECTIONS']):
        k = x['id']
        if x.get('pic') == 'own': pics.pop(k, None); continue  # chosen by hand: drawn again only once it is set back to automatic
        if x.get('hidden'): continue
        if ONLY and k not in ONLY: continue
        tile = x.get('tile') or 'normal'
        works = [w for w in D['WORKS'] if w['cat'] == k and not w.get('wait')]
        bg = BOARD.get(k) or SPARE[sum(map(ord, k)) % len(SPARE)]
        if k == 'team' or (works and works[0].get('parts')):
            src = []
            for w in works:
                tp = team_paths(w)
                if tp: src = tp; break
            kind = 'team'
            used = [(p, VER.get(f)) for _, p, f in src]
        else:
            src = []
            for w in works:
                p, f = first_path(w, k)
                if p: src.append((p, f))
                if len(src) == 5: break
            kind = 'grid' if k == 'boxes' and len(src) >= 4 else 'video' if k == 'video' else 'fan'
            used = [(p, VER.get(f)) for p, f in src]
        if not src: continue
        sig = hashlib.sha1(json.dumps([DRAWING, tile, bg, kind, used]).encode()).hexdigest()[:16]
        names = [n for n, _, _ in plan(k, tile)]
        have = all(os.path.exists(os.path.join(HOME, n + '.webp')) for n in names)
        if not ALL and pics.get(k) == sig and have: continue
        if kind == 'team':
            parts = [(t, load(p)) for t, p, _ in src]
            for n, W, Hh in plan(k, tile):
                save(draw_team(W, Hh, bg, parts) if W > Hh else draw(W, Hh, bg, [im for _, im in parts][:3], 'wide'), n)
        else:
            ims = [load(p) for p, _ in src]
            shape = shape_of(ims)
            for n, W, Hh in plan(k, tile):
                if kind == 'grid' and W == 600 and Hh == 420: o = draw_grid(W, Hh, ims)
                elif kind == 'video': o = draw_video(W, Hh, ims)
                else: o = draw(W, Hh, bg, ims, shape)
                save(o, n)
        # variants this tile shape no longer uses
        for extra in ('-wide', '-tall', '-long'):
            if k + extra in names: continue
            for ext in ('webp', 'avif'):
                f = os.path.join(HOME, k + extra + '.' + ext)
                if os.path.exists(f): os.remove(f)
        pics[k] = sig; changed['home/' + k] = stamp
        print('drew', k, tile, kind, [p for p, _ in used], flush=True)
    if changed:
        node('write', {'versions': changed, 'tiles': True})
        json.dump(state, open(STATE, 'w'), indent=1, sort_keys=True)
    print('pictures:', len(changed), 'redrawn')


if __name__ == '__main__':
    main()
