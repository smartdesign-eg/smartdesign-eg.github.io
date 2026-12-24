# The show video, now with each slide's own life: Morph between every two slides (as before), and on each slide
# the shapes come in, spin, drift and loop the way the deck's animations say; animated GIFs play and videos run.
# Version 4: the deck's endless loops really run (see anim.walk), everything moves a quarter slower (SLOW), and a slide
# with nothing of its own that moves gets a living background: its photos breathe in their frames, a photo background
# drifts, and soft lights, thin turning arcs and small drifting dots in the slide's own colours move behind the content.
import sys, os, pickle, subprocess, math, zlib, numpy as np, cv2
from collections import OrderedDict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import morph2 as M2, anim
from morph2 import ease, smooth, match, lerp, carry, scaled, mode_of, VW, VH, FPS
from PIL import Image
SLOW = 1.25  # every motion a quarter slower than in version 3 (clips from the deck keep their own speed)
MOVE = 1.5 * SLOW; HOLD_MIN = 2.2 * SLOW; READ = 1.6 * SLOW; LIVE_MIN = 3.4 * SLOW; VIDEO_MAX = 7.0; END = .8 * SLOW

class Deck(M2.Deck):
    def __init__(self, pkl):
        super().__init__(pkl)
        d = pickle.load(open(pkl, 'rb')); self.raw = d['slides']
        self.gifs = OrderedDict(); self.gres = OrderedDict(); self.gb = 0; self.vids = {}
        self.tl = []; self.live = []
        for s, (objs, raw) in enumerate(zip(self.slides, self.raw)):
            # which drawn object carries which shape id (a group carries its members)
            owner = {}; boxes = {}; live = {}
            byi = {sh['i']: sh for sh in raw['shapes']}
            k = 0
            for sh in raw['shapes']:
                if not any(self.cuts[ci] is not None for ci, _ in sh['parts'].values()): continue
                o = objs[k]; o['ids'] = sh.get('ids', []); o['live'] = sh.get('live')
                for i in o['ids']: owner.setdefault(i, k)
                boxes[k] = o['box']
                if o['live']: live[k] = o['live']
                k += 1
            assert k == len(objs), (k, len(objs))
            self.tl.append(anim.Timeline(raw.get('timing'), owner, boxes, self.W, self.H))
            self.live.append(live)
        self.hold = []
        for s, T in enumerate(self.tl):
            h = max(HOLD_MIN, T.length * SLOW + READ)
            h = max(h, LIVE_MIN)  # every slide moves now (its own loops, or the living background): time to see it
            for ix, lv in self.live[s].items():
                if 'video' in lv: h = max(h, min(VIDEO_MAX, self.video_len(lv['video'])) + T.media_start.get(ix, .3) * SLOW + .6)
            self.hold.append(h)
    # ---- moving pictures ----
    def gif(self, path):
        if path in self.gifs: self.gifs.move_to_end(path)
        else:
            while self.gifs and sum(f.nbytes for v in self.gifs.values() for f in v[0]) > 500e6: self.gifs.popitem(last=False)
            im = Image.open(path); fr = []; du = []
            for i in range(im.n_frames):
                im.seek(i); f = np.asarray(im.convert('RGBA'))
                fr.append(f if f[..., 3].min() < 250 else np.ascontiguousarray(f[..., :3])); du.append(max(20, im.info.get('duration', 100) or 100) / 1000)
            self.gifs[path] = (fr, np.cumsum(du))
        return self.gifs[path]
    def gif_frame(self, path, clock, w, h, crop):
        fr, cum = self.gif(path); t = clock % cum[-1]; i = int(np.searchsorted(cum, t, side='right')) % len(fr)
        k = (path, i, w, h, crop)
        if k in self.gres: self.gres.move_to_end(k); return self.gres[k]
        f = fr[i]; H0, W0 = f.shape[:2]; l, t_, r, b = crop
        f = f[int(H0 * t_):max(int(H0 * t_) + 1, int(H0 * (1 - b))), int(W0 * l):max(int(W0 * l) + 1, int(W0 * (1 - r)))]
        g = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA if w < f.shape[1] else cv2.INTER_LINEAR)
        self.gres[k] = g; self.gb += g.nbytes
        while self.gb > 250e6 and len(self.gres) > 1:
            _, v = self.gres.popitem(last=False); self.gb -= v.nbytes
        return g
    def gif_moves(self, path, area):
        """Does this GIF really move? Enough of it changes from step to step, and over its loop a fair part of the slide."""
        if not hasattr(self, '_gm'): self._gm = {}
        if path not in self._gm:
            fr, cum = self.gif(path)
            if len(fr) < 2: self._gm[path] = (0.0, 0.0)
            else:
                sm = [cv2.resize(f, (192, 108), interpolation=cv2.INTER_AREA).astype(np.int16) for f in fr]
                step = float(np.mean([(np.abs(sm[k] - sm[k - 1]).max(2) > 12).mean() for k in range(1, len(sm))]))
                ever = float((np.max(np.stack([np.abs(x - sm[0]).max(2) for x in sm]), 0) > 16).mean())
                self._gm[path] = (step, ever)
        step, ever = self._gm[path]
        return step >= .02 and ever * area >= .05
    def video_len(self, path):
        try: return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip())
        except ValueError: return 0.0
    def video_frame(self, path, t, w, h):
        k = (path, w, h)
        if k not in self.vids:
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-t', str(VIDEO_MAX), '-i', path, '-vf', f'fps={FPS},scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                                 capture_output=True).stdout
            n = len(raw) // (w * h * 3); self.vids[k] = np.frombuffer(raw[:n * w * h * 3], np.uint8).reshape(n, h, w, 3) if n else None
        v = self.vids[k]
        if v is None: return None
        return v[min(len(v) - 1, max(0, int(t * FPS)))]
    def part_image(self, o, part, clock, t_media):
        """The part's picture at rest size, with this moment's GIF or video frame in the picture's place."""
        rgb, a = self.rgba(part['ci']); lv = o.get('live')
        if not lv or part is not o['P'].get('whole'): return rgb, a
        bx, by, bw, bh = o['box']; w, h = max(1, round(bw)), max(1, round(bh))
        if 'gif' in lv: g = self.gif_frame(lv['gif'], clock / SLOW, w, h, lv.get('crop', (0, 0, 0, 0)))
        elif t_media is not None and t_media >= 0: g = self.video_frame(lv['video'], t_media, w, h)
        else: g = None
        if g is None: return rgb, a
        out = rgb.copy(); x0, y0 = int(round(-part['dx'])), int(round(-part['dy']))
        X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(out.shape[1], x0 + w), min(out.shape[0], y0 + h)
        if X1 > X0 and Y1 > Y0:
            gg = g[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; out[Y0:Y1, X0:X1] = gg[..., :3]
            if gg.shape[2] == 4:  # a GIF with see-through parts: its own outline in every frame
                a = a.copy(); a[Y0:Y1, X0:X1] = gg[..., 3:].astype(np.float32) / 255
        return out, a

def resize_img(rgb, a, w, h, mode):
    H0, W0 = a.shape[:2]
    if (w, h) == (W0, H0): return rgb, a
    if mode == 'nine' and w > 8 and h > 8: return M2.nine(rgb, w, h), M2.nine(a, w, h)
    it = cv2.INTER_AREA if w < W0 and h < H0 else cv2.INTER_LINEAR
    return cv2.resize(rgb, (w, h), interpolation=it), cv2.resize(a, (w, h), interpolation=it).reshape(h, w, 1)

def place(D, o, part, now, mode, clock, t_media):
    """Where a part goes and how it looks, for its box at `now`: (rgb, alpha, x, y)."""
    bx, by, bw, bh = o['box']; nx, ny, nw, nh = now
    live = o.get('live') and part is o['P'].get('whole')
    def get(w, h, md):
        if live:
            rgb, a = D.part_image(o, part, clock, t_media); return resize_img(rgb, a, w, h, md)
        return D.resized(part['ci'], w, h, md)
    if mode == 'nine':
        w, h = max(1, round(part['w'] + nw - bw)), max(1, round(part['h'] + nh - bh))
        if w >= 4 and h >= 4:
            rgb, a = get(w, h, 'nine'); return rgb, a, nx + part['dx'], ny + part['dy']
        mode = 'scale'
    if mode == 'scale':
        sx, sy = nw / bw, nh / bh; w, h = max(1, round(part['w'] * sx)), max(1, round(part['h'] * sy))
        rgb, a = get(w, h, 'scale'); return rgb, a, nx + part['dx'] * sx, ny + part['dy'] * sy
    fx, fy = (part['dx'] + part['w'] / 2) / bw, (part['dy'] + part['h'] / 2) / bh
    rgb, a = get(part['w'], part['h'], 'scale')
    return rgb, a, nx + fx * nw - part['w'] / 2, ny + fy * nh - part['h'] / 2

REST = dict(vis=True, op=1.0, dx=0.0, dy=0.0, sx=1.0, sy=1.0, rot=0.0, wipe=None)

def put(cv, rgb, a, x, y, now, st, op):
    """Paint a placed part with the shape's animation on it: wipe, grow, spin, move, fade."""
    op = op * st['op']
    if op <= .003: return
    if st['wipe'] is not None:
        side, q = st['wipe']; nx, ny, nw, nh = now; h, w = a.shape[:2]; a = a.copy()
        if side == 'left': cut = int(round(nx + q * nw - x)); a[:, max(0, cut):] = 0
        elif side == 'right': cut = int(round(nx + (1 - q) * nw - x)); a[:, :max(0, min(w, cut))] = 0
        elif side == 'down': cut = int(round(ny + q * nh - y)); a[max(0, cut):] = 0
        else: cut = int(round(ny + (1 - q) * nh - y)); a[:max(0, min(h, cut))] = 0
    sx, sy, rot = st['sx'], st['sy'], st['rot']
    if abs(sx - 1) < 1e-3 and abs(sy - 1) < 1e-3 and abs(rot) % 360 < .05:
        M2.paint(cv, rgb, a, x + st['dx'], y + st['dy'], op); return
    if sx <= .01 or sy <= .01: return
    nx, ny, nw, nh = now; cx, cy = nx + nw / 2, ny + nh / 2
    th = math.radians(rot); c, s = math.cos(th), math.sin(th)
    A = np.array([[c * sx, -s * sy], [s * sx, c * sy]])  # scale first, then turn (clockwise on screen)
    off = np.array([cx + st['dx'], cy + st['dy']]) - A @ np.array([cx, cy])
    h, w = a.shape[:2]
    corners = np.array([[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) @ A.T + off
    X0, Y0 = np.floor(corners.min(0)).astype(int); X1, Y1 = np.ceil(corners.max(0)).astype(int)
    X0, Y0 = max(X0, -2), max(Y0, -2); X1, Y1 = min(X1, cv.shape[1] + 2), min(Y1, cv.shape[0] + 2)
    if X1 <= X0 or Y1 <= Y0: return
    # image pixel (u, v) sits at canvas (x+u, y+v): map it, then shift to the output box
    Mx = np.hstack([A, (A @ np.array([x, y]) + off - np.array([X0, Y0]))[:, None]]).astype(np.float32)
    four = np.dstack([rgb, a])
    out = cv2.warpAffine(four, Mx, (X1 - X0, Y1 - Y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    M2.paint(cv, out[..., :3], out[..., 3:], X0, Y0, op)

def draw(D, cv, o, now, st, op, clock, t_media, mode_for=None):
    if not st['vis']: return
    for p in ('frame', 'whole', 'text'):
        if p in o['P']:
            part = o['P'][p]; md = mode_for(p) if mode_for else mode_of(o, p)
            rgb, a, x, y = place(D, o, part, now, md, clock, t_media)
            put(cv, rgb, a, x, y, now, st, op)

def mix(sa, sb, e):
    if sa is sb: return sa
    out = dict(vis=sa['vis'] or sb['vis'], wipe=None)
    for k in ('op', 'dx', 'dy', 'sx', 'sy', 'rot'): out[k] = sa[k] + (sb[k] - sa[k]) * e
    if not sa['vis']: out['op'] = sb['op'] * e
    if not sb['vis']: out['op'] = sa['op'] * (1 - e)
    return out


# ---- a living background, for a slide with nothing of its own that moves ------------------------------------------
def breathe(t, hold, amp):
    """1 at the start and the end of the slide, 1+amp in the middle: a slow breath that never jumps at a Morph."""
    if t is None or hold <= 0: return 1.0
    x = min(1.0, max(0.0, t / hold)); return 1.0 + amp * math.sin(math.pi * x)

def lum(c): return .299 * c[0] + .587 * c[1] + .114 * c[2]

class Ambient:
    PHOTO_ZOOM, CUT_ZOOM, BG_ZOOM = .05, .025, .035
    def __init__(self, D, s, sl, deck):
        self.D, self.s, self.sl = D, s, sl; W, H = D.W, D.H; self.k = k = W / 1280
        self.hold = D.hold[s]; self.dir = 1 if s % 2 == 0 else -1
        bg = D.cuts[D.bgs[s]]['img']; bg8 = np.clip(bg, 0, 255).astype(np.uint8)
        # the slide's own background as seen: its background, then the full-slide shapes at the bottom (a photo, a tint)
        self.back = []
        for i, o in enumerate(sl.objs):
            if o['box'][2] * o['box'][3] >= .85 * W * H: self.back.append(i)
            else: break
        self.back_set = set(self.back)
        self.amb_z = sl.objs[self.back[-1]]['z'] if self.back else -1.0
        cvb = bg.astype(np.float32).copy()
        for i in self.back: o = sl.objs[i]; draw(D, cvb, o, o['box'], REST, 1, 0, None)
        back8 = np.clip(cvb, 0, 255).astype(np.uint8)
        cv = cvb.copy()
        for i, o in enumerate(sl.objs):
            if i not in self.back: draw(D, cv, o, o['box'], REST, 1, 0, None)
        comp = np.clip(cv, 0, 255).astype(np.uint8)
        bgl = lum(back8.reshape(-1, 3).mean(0)); self.dark = bgl < 115
        hsv = cv2.cvtColor(comp, cv2.COLOR_RGB2HSV); S, V = hsv[..., 1] / 255, hsv[..., 2] / 255
        m = (S > .35) & (V > .3)
        if m.mean() > .004:
            hb = (hsv[..., 0][m] // 10).astype(int); wts = (S * V)[m]
            top = np.bincount(hb, weights=wts, minlength=18).argmax()
            acc = np.median(comp[m][hb == top], 0)
        else: acc = np.array([255., 255., 255.]) if self.dark else np.array([90., 110., 140.])
        if not self.dark and lum(acc) > bgl - 45: acc = acc * .6
        if self.dark and lum(acc) < bgl + 40: acc = acc * .5 + 127
        self.acc = acc.astype(np.float32); white = np.array([255., 255., 255.], np.float32)
        if self.dark:
            self.c_dot = white * .7 + self.acc * .3; self.c_arc = self.acc * .75 + white * .25; self.c_light = self.acc
            self.a_dot, self.a_arc, self.a_light = (.5, .95), .42, .22
        else:
            self.c_dot = self.c_arc = self.c_light = self.acc
            self.a_dot, self.a_arc, self.a_light = (.42, .8), .38, .15
        # a photo background drifts; a flat or patterned one stays put (shapes may line up with it)
        g = cv2.cvtColor(bg8, cv2.COLOR_RGB2GRAY); lap = np.abs(cv2.Laplacian(g, cv2.CV_16S, ksize=3))
        self.kb_bg = (lap > 10).mean() > .2
        # photos breathe: a straight filled one moves inside its own border, a tilted, rounded or cut-out one as a whole;
        # a full-slide photo at the bottom drifts like a background
        self.photos = {}
        for i, o in enumerate(sl.objs):
            if o['kind'] != 'pic' or 'whole' not in o['P'] or o.get('live'): continue
            bx, by, bw, bh = o['box']
            if bw * bh < .04 * W * H: continue
            rgb, a = D.rgba(o['P']['whole']['ci']); g2 = cv2.cvtColor(np.clip(rgb, 0, 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
            opaque = float((a > .5).mean())
            tex = float((np.abs(cv2.Laplacian(g2, cv2.CV_16S, ksize=3)) > 10)[a[..., 0] > .5].mean()) if opaque > 0 else 0
            if tex < .08: continue
            if i in self.back: self.photos[i] = ('frame', 0, self.BG_ZOOM)
            elif opaque >= .97: self.photos[i] = ('frame', self.border(rgb), self.PHOTO_ZOOM)
            else: self.photos[i] = ('whole', 0, self.CUT_ZOOM)
        # the moving marks: the same for every slide of the deck, on the video's clock, so they go on through a Morph
        rng = np.random.default_rng(zlib.crc32(deck.encode()))
        n = 48; self.p = dict(x=rng.uniform(0, W, n), y=rng.uniform(0, H, n), r=rng.uniform(2.2, 5.2, n) * k, vy=rng.uniform(12, 26, n) * k,
                              sa=rng.uniform(8, 18, n) * k, sp=rng.uniform(4, 8, n), ph=rng.uniform(0, 6.3, n), tw=rng.uniform(2.5, 5, n),
                              al=rng.uniform(*self.a_dot, n))
        self.arcs = [((.06 * W, .94 * H), 200 * k, 140, 14.0, 0), ((-.02 * W, .22 * H), 280 * k, 95, -11.0, 30), ((.6 * W, 1.1 * H), 320 * k, 80, 9.0, 200),
                     ((.97 * W, .05 * H), 160 * k, 150, -16.0, 90), ((1.04 * W, .62 * H), 240 * k, 110, 12.0, 140), ((.36 * W, -.08 * H), 210 * k, 100, -10.0, 300)]
        R1, R2, R3 = int(.36 * W), int(.28 * W), int(.22 * W)
        self.lights = [(R1, self.sprite(R1), (.26, .2, 13.0), (.36, .16, 11.0)), (R2, self.sprite(R2), (.74, .17, 15.0), (.64, .18, 12.0)),
                       (R3, self.sprite(R3), (.5, .3, 17.0), (.5, .3, 14.0))]
        # now and then a soft band of light sweeps across the background
        self.sweep = (7.0, 3.2, int(170 * k))
        self.mask_d = np.zeros((H, W), np.uint8); self.mask_a = np.zeros((H, W), np.uint8)
        self.runs = None
    @staticmethod
    def border(rgb):
        """How thick a plain frame round a photo is, in pixels (0 when the picture runs to its edge)."""
        h, w = rgb.shape[:2]; m = rgb.astype(np.float32); ring = np.concatenate([m[:2].reshape(-1, 3), m[-2:].reshape(-1, 3), m[:, :2].reshape(-1, 3), m[:, -2:].reshape(-1, 3)])
        if ring.std(0).max() > 10: return 0
        c = ring.mean(0); lim = int(.12 * min(w, h)); b = 0
        for d in range(2, lim):
            rows = np.concatenate([m[d, w // 4:3 * w // 4], m[h - 1 - d, w // 4:3 * w // 4], m[h // 4:3 * h // 4, d], m[h // 4:3 * h // 4, w - 1 - d]])
            if np.abs(rows - c).max(1).mean() > 25: b = d; break
        return b + 1 if b else 0
    @staticmethod
    def sprite(R):
        y, x = np.mgrid[-R:R, -R:R].astype(np.float32); d2 = (x * x + y * y) / (R * R)
        return np.exp(-2.4 * d2).astype(np.float32)[..., None]
    def paint_motion(self, cv, clock, op=1.0):
        """Soft lights, thin turning arcs and small drifting dots, on the video's clock."""
        if op <= .003: return
        H, W = cv.shape[:2]; k = self.k; SH = 4; F = 1 << SH
        for R, sp, (bx, ax, px), (by, ay, py) in self.lights:
            cx = int(W * (bx + ax * math.sin(2 * math.pi * clock / px))); cy = int(H * (by + ay * math.cos(2 * math.pi * clock / py)))
            x0, y0, x1, y1 = cx - R, cy - R, cx + R, cy + R
            X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(W, x1), min(H, y1)
            if X1 <= X0 or Y1 <= Y0: continue
            reg = cv[Y0:Y1, X0:X1]; reg += (self.c_light - reg) * (sp[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] * (self.a_light * op))
        md, ma = self.mask_d, self.mask_a; md.fill(0); ma.fill(0)
        for (cx, cy), R, span, spd, a0 in self.arcs:
            ang = a0 + spd * clock; c = (int(cx * F), int(cy * F))
            cv2.ellipse(ma, c, (int(R * F), int(R * F)), ang, 0, span, int(255 * self.a_arc), max(1, round(3.5 * k)), cv2.LINE_AA, SH)
            cv2.ellipse(ma, c, (int((R + 18 * k) * F), int((R + 18 * k) * F)), -ang * .8, 0, span * .5, int(255 * self.a_arc * .75), max(1, round(1.8 * k)), cv2.LINE_AA, SH)
            cv2.ellipse(ma, c, (int((R - 22 * k) * F), int((R - 22 * k) * F)), ang * 1.3 + 40, 0, span * .3, int(255 * self.a_arc * .6), max(1, round(1.4 * k)), cv2.LINE_AA, SH)
        P = self.p; t = clock
        ys = (P['y'] - P['vy'] * t) % (H + 40) - 20
        xs = P['x'] + P['sa'] * np.sin(2 * np.pi * t / P['sp'] + P['ph'])
        al = P['al'] * (.55 + .45 * np.sin(2 * np.pi * t / P['tw'] + P['ph'] * 1.7))
        if self.dark:
            for x, y, r, a in zip(xs, ys, P['r'], al): cv2.circle(md, (int(x * F), int(y * F)), int(r * 2.6 * F), int(255 * a * .22), -1, cv2.LINE_AA, SH)
        for x, y, r, a in zip(xs, ys, P['r'], al): cv2.circle(md, (int(x * F), int(y * F)), int(r * F), int(255 * a), -1, cv2.LINE_AA, SH)
        md2 = cv2.GaussianBlur(md, (0, 0), .8 * k)
        for m, c in ((ma, self.c_arc), (md2, self.c_dot)):
            f = m.astype(np.float32) * (op / 255); cv += (c - cv) * f[..., None]
        per, run, bw = self.sweep; ph = (clock % per) / run
        if ph < 1:  # the band crosses from left to right, leaning, softly edged
            x = -bw * 2 + ph * (W + bw * 4); xs_ = np.arange(W, dtype=np.float32); ys_ = np.arange(H, dtype=np.float32)
            d = (xs_[None, :] - x - (ys_[:, None] - H / 2) * .35) / bw
            band = np.exp(-d * d * 2.2) * (math.sin(math.pi * ph) * (.16 if self.dark else .22) * op)
            cv += ((255 - cv) if self.dark else (self.c_light - cv)) * band[..., None].astype(np.float32)
    def zoom_bg(self, img, t):
        if not self.kb_bg or t is None: return img
        z = breathe(t, self.hold, self.BG_ZOOM)
        if z <= 1.0005: return img
        H, W = img.shape[:2]; px = self.dir * .01 * W * (z - 1) / self.BG_ZOOM
        M = np.float32([[z, 0, W / 2 * (1 - z) + px], [0, z, H / 2 * (1 - z)]])
        return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    def build_runs(self, idx):
        """The still shapes, in their order: neighbours with no breathing photo between them are kept as one ready layer."""
        D = self.D; H, W = D.H, D.W; runs = []; cur = []
        def close():
            if not cur: return
            blk = np.zeros((H, W, 3), np.float32); wht = np.full((H, W, 3), 255, np.float32)
            for i in cur:
                o = self.sl.objs[i]; draw(D, blk, o, o['box'], REST, 1, 0, None); draw(D, wht, o, o['box'], REST, 1, 0, None)
            A = 1 - (wht - blk).mean(2, keepdims=True) / 255
            ys, xs = np.nonzero(A[..., 0] > .002)
            if len(ys): y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; runs.append(('run', (y0, y1, x0, x1), blk[y0:y1, x0:x1].copy(), A[y0:y1, x0:x1].copy()))
            cur.clear()
        for i in idx:
            if i in self.photos: close(); runs.append(('photo', i))
            else: cur.append(i)
        close(); return runs
    def paint_base(self, cv, clock, t, S=None):
        """Background shapes, the moving marks above them, then the still shapes."""
        if self.runs is None:
            self.runs = self.build_runs([i for i in self.sl.base_ix if i not in self.back_set])
        for i in self.back:  # the background shapes, as they are at this moment (a GIF plays, a photo breathes)
            o = self.sl.objs[i]; st = S.get(i, REST) if S is not None else REST
            if i in self.photos: self.draw_photo(cv, i, st, t)
            else: draw(self.D, cv, o, o['box'], st, 1, clock, self.sl.media_t(i, t) if t is not None else None)
        self.paint_motion(cv, clock)
        for rr in (self.runs,):
            for r in rr:
                if r[0] == 'run':
                    _, (y0, y1, x0, x1), P_, A = r; reg = cv[y0:y1, x0:x1]; reg *= (1 - A); reg += P_
                else: self.draw_photo(cv, r[1], REST, t)
    def draw_photo(self, cv, i, st, t):
        D = self.D; o = self.sl.objs[i]
        if not st['vis']: return
        kind, b, amp = self.photos[i]; z = breathe(t, self.hold, amp)
        for p in ('frame', 'whole', 'text'):
            if p not in o['P']: continue
            part = o['P'][p]; rgb, a, x, y = place(D, o, part, o['box'], mode_of(o, p), 0, None)
            if p == 'whole' and z > 1.0005:
                h, w = a.shape[:2]
                if kind == 'frame':  # the picture inside its border moves; the border stays
                    bb = int(round(b * w / max(1, part['w']))); iw, ih = w - 2 * bb, h - 2 * bb
                    if iw > 8 and ih > 8:
                        px = self.dir * .012 * iw * (z - 1) / amp
                        M = np.float32([[z, 0, iw / 2 * (1 - z) + px], [0, z, ih / 2 * (1 - z)]])
                        rgb = rgb.copy(); rgb[bb:bb + ih, bb:bb + iw] = cv2.warpAffine(np.ascontiguousarray(rgb[bb:bb + ih, bb:bb + iw]), M, (iw, ih), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
                else:  # the whole picture, outline and all, grows a little and settles back
                    pad = int(w * (z - 1)) + 2; big = cv2.copyMakeBorder(np.dstack([rgb, a]), pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=0)
                    Wb, Hb = big.shape[1], big.shape[0]
                    M = np.float32([[z, 0, Wb / 2 * (1 - z)], [0, z, Hb / 2 * (1 - z)]])
                    big = cv2.warpAffine(big, M, (Wb, Hb), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
                    rgb, a = np.ascontiguousarray(big[..., :3]), big[..., 3:].copy(); x, y = x - pad, y - pad
            put(cv, rgb, a, x, y, o['box'], st, 1)

class Slide:
    """Everything needed to film one slide while it is on the screen."""
    def __init__(self, D, s, deck=''):
        self.D, self.s = D, s; self.objs = D.slides[s]; self.T = D.tl[s]; self.live = D.live[s]
        self.bggif = D.raw[s].get('bggif')
        busy = set(self.T.moving) | set(self.live)
        self.loops = (self.T.root is not None and self.T.root.loop) or bool(self.live) or bool(self.bggif)
        lowest = min([self.objs[i]['z'] for i in busy] or [9])
        self.base_ix = [i for i, o in enumerate(self.objs) if i not in busy and o['z'] < lowest]
        self.rest_ix = [i for i in range(len(self.objs)) if i not in self.base_ix]
        self._base = None; self.came = frozenset()
        # nothing of its own that moves while it is shown (no endless loop, no moving background, no clip or big GIF):
        # it gets a living background
        area = lambda i: self.objs[i]['box'][2] * self.objs[i]['box'][3] / (D.W * D.H)
        own = (self.T.root is not None and self.T.root.loop) or bool(self.bggif) or any('video' in lv or ('gif' in lv and area(i) >= .05 and D.gif_moves(lv['gif'], area(i))) for i, lv in self.live.items())
        self.amb = None if own else Ambient(D, s, self, deck)
        if self.amb is not None: self.loops = True
    def bg(self, clock, t=None):
        if self.bggif:
            return self.D.gif_frame(self.bggif['gif'], clock / SLOW, self.D.W, self.D.H, (0, 0, 0, 0)).astype(np.float32)
        img = self.D.cuts[self.D.bgs[self.s]]['img'].astype(np.float32)
        return img if self.amb is None else self.amb.zoom_bg(img, t)
    def base(self, clock, t=None, S=None):
        if self.amb is not None:
            cv = self.bg(clock, t); self.amb.paint_base(cv, clock, t, S); return cv
        if self.bggif:
            cv = self.bg(clock)
            for i in self.base_ix: draw(self.D, cv, self.objs[i], self.objs[i]['box'], REST, 1, clock, None)
            return cv
        if self._base is None:
            cv = self.bg(0)
            for i in self.base_ix: draw(self.D, cv, self.objs[i], self.objs[i]['box'], REST, 1, 0, None)
            self._base = cv
        return self._base.copy()
    def states(self, t, clock): return self.T.state(t / SLOW, clock / SLOW, self.came)
    def media_t(self, i, t):
        lv = self.live.get(i)
        if not lv or 'video' not in lv: return None
        return t - self.T.media_start.get(i, .3) * SLOW
    def frame(self, t, clock):
        S = self.states(t, clock); cv = self.base(clock, t, S)
        for i in self.rest_ix:
            o = self.objs[i]
            if self.amb is not None and i in self.amb.back_set: continue
            if self.amb is not None and i in self.amb.photos: self.amb.draw_photo(cv, i, S.get(i, REST), t); continue
            draw(self.D, cv, o, o['box'], S.get(i, REST), 1, clock, self.media_t(i, t))
        return cv
    def busy_at(self, t):
        return self.loops or t / SLOW <= self.T.length + .05

class Move:
    """Morph from slide s to slide s+1, while what loops on both keeps going."""
    def __init__(self, D, s, A, B):
        self.D = D; self.SA, self.SB = A, B; self.hA = D.hold[s]
        endA = A.states(self.hA, 0.0)
        self.goneA = {i for i, st in endA.items() if not st['vis']}
        self.waitB = set(B.T.hidden)
        ia = [i for i in range(len(A.objs)) if i not in self.goneA]; ib = list(range(len(B.objs)))
        # a shape that moves by itself (a spinning arc, a drifting dot) only pairs with its own kind by name or look
        def tag(o, busy): return dict(o, g='mov:' + o['name']) if busy else o
        busyA, busyB = set(A.T.moving) | set(A.live), set(B.T.moving) | set(B.live)
        sub = match([tag(A.objs[i], i in busyA) for i in ia], [tag(B.objs[j], j in busyB) for j in ib])
        # a shape that waits for its entrance still comes in with the Morph when the old slide has the very same shape
        # (same look or same name); then its entrance is not played again
        same = lambda a, b: a['look'] == b['look'] or (a['name'] and a['name'] == b['name'])
        self.pairs = [(ia[i], ib[j]) for i, j in sub if ib[j] not in self.waitB or same(A.objs[ia[i]], B.objs[ib[j]])]
        B.came = frozenset(j for _, j in self.pairs if j in self.waitB)
        ib = [j for j in ib if j not in self.waitB or j in B.came]
        ma = {i for i, _ in self.pairs}; mb = {j for _, j in self.pairs}
        self.items = [('pair', i, j) for i, j in self.pairs] + [('out', i, None) for i in ia if i not in ma] + [('in', None, j) for j in ib if j not in mb]
        self.lead = {}
        for kind, i, j in self.items:
            if kind == 'pair': continue
            S, o = (A.objs, A.objs[i]) if kind == 'out' else (B.objs, B.objs[j])
            ox, oy, ow, oh = o['box']; cx, cy = ox + ow / 2, oy + oh / 2; best = None
            for pi, pj in self.pairs:
                c = S[pi] if kind == 'out' else S[pj]; x, y, w, h = c['box']
                if c is o or not (x <= cx <= x + w and y <= cy <= y + h) or w * h < ow * oh * 1.2 or w * h > .6 * VW * VH or c['z'] > o['z']: continue
                if best is None or w * h < best[0]: best = (w * h, pi, pj)
            if best: self.lead[(kind, i, j)] = best[1:]
        # what comes in alone arrives in reading order (top first), spread over a short stagger
        ins = sorted((j for kind, _, j in self.items if kind == 'in'), key=lambda j: (B.objs[j]['box'][1], B.objs[j]['z']))
        self.order = {j: n / max(1, len(ins) - 1) for n, j in enumerate(ins)}
        bgA, bgB = D.bgs[s], D.bgs[s + 1]
        self.same_bg = bgA == bgB and not A.bggif and not B.bggif
        self.same_gif = A.bggif and B.bggif and A.bggif['gif'] == B.bggif['gif']
    def frame(self, u, clock):
        """u: 0..1 through the change."""
        D, A, B = self.D, self.SA, self.SB; e = ease(u)
        tA = self.hA + u * MOVE; tB = (u - 1) * MOVE
        if self.same_bg: cv = A.bg(clock)
        elif self.same_gif: cv = A.bg(clock)
        else:
            k = smooth(u, .2, .8); cv = A.bg(clock) * (1 - k) + B.bg(clock) * k
        SA, SB = A.states(tA, clock), B.states(tB, clock)
        kf = smooth(u, .2, .8)
        marks = sorted([(S_.amb.amb_z, S_.amb, op) for S_, op in ((A, 1 - kf), (B, kf)) if S_.amb is not None], key=lambda m: m[0])
        def z(it):
            kind, i, j = it
            if kind == 'pair': return A.objs[i]['z'] if u < .5 else B.objs[j]['z']
            return A.objs[i]['z'] if kind == 'out' else B.objs[j]['z']
        for it in sorted(self.items, key=z):
            while marks and marks[0][0] < z(it): _, am, op = marks.pop(0); am.paint_motion(cv, clock, op)
            kind, i, j = it
            if kind == 'pair':
                a, b = A.objs[i], B.objs[j]; now = lerp(a['box'], b['box'], e)
                st = mix(SA.get(i, REST), SB.get(j, REST), e)
                if a['look'] == b['look']:
                    draw(D, cv, a, now, st, 1, clock, A.media_t(i, tA)); continue
                cf = smooth(u, .3, .7); fo = 1 - smooth(u, .02, .46); fi = smooth(u, .5, .96)  # old words go before new words come: the move reads, not a muddle of both
                if a['g'] == 'text':
                    draw(D, cv, a, now, st, fo, clock, None, lambda p: 'text'); draw(D, cv, b, now, st, fi, clock, None, lambda p: 'text'); continue
                for p in ('frame', 'whole'):
                    pa, pb = a['P'].get(p), b['P'].get(p)
                    if pa and pb and pa['key'] == pb['key']: one(D, cv, a, p, now, st, 1, clock)
                    else:
                        if pa: one(D, cv, a, p, now, st, 1 - cf if pb else fo, clock)
                        if pb: one(D, cv, b, p, now, st, cf if pa else fi, clock)
                ta, tb = a['P'].get('text'), b['P'].get('text')
                if ta and tb and ta['key'] == tb['key']: one(D, cv, a, 'text', now, st, 1, clock)
                else:
                    if ta: one(D, cv, a, 'text', now, st, fo, clock)
                    if tb: one(D, cv, b, 'text', now, st, fi, clock)
            elif kind == 'out':
                k = smooth(u, 0, .55); o = A.objs[i]; L = self.lead.get(it)  # what leaves goes in the first half, shrinking and drifting away from the middle
                now = carry(o['box'], A.objs[L[0]]['box'], lerp(A.objs[L[0]]['box'], B.objs[L[1]]['box'], e)) if L else drift(o['box'], 1 - .16 * k, k)
                draw(D, cv, o, now, SA.get(i, REST), 1 - k, clock, A.media_t(i, tA))
            else:
                k = smooth(u, .42 + .12 * self.order.get(j, 0), 1); o = B.objs[j]; L = self.lead.get(it)  # what comes grows into place in the second half, one after another
                now = carry(o['box'], B.objs[L[1]]['box'], lerp(A.objs[L[0]]['box'], B.objs[L[1]]['box'], e)) if L else drift(o['box'], .84 + .16 * k, k - 1)
                draw(D, cv, o, now, SB.get(j, REST), k, clock, None)
        for _, am, op in marks: am.paint_motion(cv, clock, op)
        return cv

def drift(box, k, d):
    """A box scaled by k and pushed along the line from the slide's middle to its own middle (d: -1..1), so what leaves
    moves out and what comes moves in, instead of only fading."""
    x, y, w, h = scaled(box, k); cx, cy = x + w / 2 - VW / 2, y + h / 2 - VH / 2; n = max(1.0, (cx * cx + cy * cy) ** .5)
    return (x + cx / n * 70 * d, y + cy / n * 70 * d, w, h)

def one(D, cv, o, p, now, st, op, clock):
    if not st['vis'] or p not in o['P']: return
    part = o['P'][p]; md = 'text' if (p == 'text' or o['g'] == 'text') else mode_of(o, p)
    rgb, a, x, y = place(D, o, part, now, md, clock, None); put(cv, rgb, a, x, y, now, st, op)

def liven(D, S, deck):
    """A deck whose own motion is too small to notice (a typical slide moves under 1% of the picture once its shapes are in,
    such as a few small dots that pulse) gets the living background on every slide too; its own loops keep playing."""
    v = []; still = []
    for s, sl in enumerate(S):
        if sl.amb is not None: continue
        t1 = max(0.0, min(D.hold[s] - .7, D.tl[s].length * SLOW + .3)); t2 = t1 + .5
        a = M2.to_video_frame(D, sl.frame(t1, 20 + t1)); b = M2.to_video_frame(D, sl.frame(t2, 20 + t2))
        sa = cv2.resize(a, (320, 180), interpolation=cv2.INTER_AREA).astype(np.int16); sb = cv2.resize(b, (320, 180), interpolation=cv2.INTER_AREA).astype(np.int16)
        v.append(float((np.abs(sa - sb).max(2) > 10).mean()))
        if v[-1] < .004: still.append(s)
    weak = bool(v) and float(np.median(v)) < .01
    # a slide that would stand still at the end of its own motion gets the living background, whatever the others do
    for s in still:
        if S[s].amb is None: S[s].amb = Ambient(D, s, S[s], deck); S[s].loops = True
    if weak:
        for s, sl in enumerate(S):
            if sl.amb is None: sl.amb = Ambient(D, s, sl, deck); sl.loops = True
    return weak

def make(deck, out, stills=None, probe=()):
    D = Deck(os.path.join(os.environ.get('SHOW_WORK', '/home/claude/mo'), deck, 'layers.pkl'))
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{VW}x{VH}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    N = len(D.slides); S = [Slide(D, s, deck) for s in range(N)]; n_move = round(MOVE * FPS); f_all = 0
    if liven(D, S, deck): print(deck, 'own motion too small to see: living background on every slide', flush=True)
    def clock(): return f_all / FPS
    def emit(fr):
        nonlocal f_all; enc.stdin.write(fr.tobytes()); f_all += 1
    if stills: os.makedirs(stills, exist_ok=True)
    changes = []  # where each change between two slides sits in the video, for check.py
    for s in range(N):
        n_hold = round((D.hold[s] + (END if s == N - 1 else 0)) * FPS); last = None
        for f in range(n_hold):
            t = f / FPS
            if last is None or S[s].busy_at(t):
                last = M2.to_video_frame(D, S[s].frame(t, clock()))
            fr = last if s or f >= 15 else (last.astype(np.float32) * (f / 15)).astype(np.uint8)
            if (s, 'h', f) in probe: cv2.imwrite(f'/tmp/pr_{deck}_{s}_h{f}.png', cv2.cvtColor(fr, cv2.COLOR_RGB2BGR))
            emit(fr)
        if stills:
            cv2.imwrite(f'{stills}/{s + 1}.png', cv2.cvtColor(M2.to_video_frame(D, S[s].frame(D.hold[s], clock())), cv2.COLOR_RGB2BGR))
        if s + 1 == N: break
        mv = Move(D, s, S[s], S[s + 1]); changes.append([round(f_all / FPS, 2), round((f_all + n_move) / FPS, 2)])
        for f in range(1, n_move + 1):
            fr = M2.to_video_frame(D, mv.frame(f / (n_move + 1), clock()))
            if (s, f) in probe: cv2.imwrite(f'/tmp/pr_{deck}_{s}_{f}.png', cv2.cvtColor(fr, cv2.COLOR_RGB2BGR))
            emit(fr)
    enc.stdin.close(); enc.wait()
    import json; json.dump(changes, open(out + '.changes.json', 'w'))
    print(deck, N, 'slides', round(f_all / FPS, 1), 's', round(os.path.getsize(out) / 1024), 'KB', flush=True)

if __name__ == '__main__':
    make(sys.argv[1], sys.argv[2])
