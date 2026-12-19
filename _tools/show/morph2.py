# Show videos with PowerPoint's Morph between every two slides, built from the deck's own shapes:
# a shape that is on both slides glides and resizes into its new place (its writing fades into the new writing),
# a shape that only the old slide has fades out, a shape that only the new slide has fades in.
import sys, os, pickle, subprocess, numpy as np, cv2
from collections import OrderedDict
from scipy.optimize import linear_sum_assignment
FPS = 30; HOLD = 2.0; MOVE = 1.5; VW, VH = 1280, 720
GROUP = {'pic': 'pic', 'box': 'box', 'boxtext': 'box', 'text': 'text', 'line': 'line', 'group': 'group', 'frame': 'frame', 'other': 'other'}

def ease(t):  # slow start, slow finish, like Morph
    t = min(1.0, max(0.0, t)); return 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2
def smooth(t, a, b):
    x = min(1.0, max(0.0, (t - a) / (b - a))); return x * x * (3 - 2 * x)

class Deck:
    def __init__(self, pkl):
        d = pickle.load(open(pkl, 'rb')); self.W, self.H = d['W'], d['H']; self.cuts = d['cuts']
        self.slides = [self.objects(s) for s in d['slides']]; self.bgs = [s['bg'] for s in d['slides']]
        self.f = OrderedDict(); self.rs = OrderedDict(); self.fb = self.rb = 0
    def objects(self, s):
        out = []; n = max(1, len(s['shapes']))
        for z, sh in enumerate(s['shapes']):
            P = {}
            for p, (ci, key) in sh['parts'].items():
                c = self.cuts[ci]
                if c is None: continue
                P[p] = dict(ci=ci, key=key, dx=c['dx'], dy=c['dy'], w=c['rgba'].shape[1], h=c['rgba'].shape[0])
            if not P: continue
            box = sh['box']
            if box is None:  # a placeholder that takes its place from the layout: its drawing tells where it is
                p0 = next(iter(P.values())); box = (p0['dx'], p0['dy'], p0['w'], p0['h'])
                for p in P.values(): p['dx'] -= box[0]; p['dy'] -= box[1]
            box = (box[0], box[1], max(box[2], 1.0), max(box[3], 1.0))
            if 'whole' in P and sh['kind'] == 'box': P = {'frame': P['whole']}
            look = tuple(sorted((k, v['key']) for k, v in P.items()))
            out.append(dict(name=sh['name'], kind=sh['kind'], g=GROUP.get(sh['kind'], 'other'), box=box, P=P, z=z / n, look=look,
                            media=tuple(sh['media']), text=sh['text']))
        return out
    def rgba(self, ci):
        if ci in self.f: self.f.move_to_end(ci); return self.f[ci]
        c = self.cuts[ci]['rgba']; r = (c[..., :3].astype(np.float32), c[..., 3:].astype(np.float32) / 255)
        self.f[ci] = r; self.fb += r[0].nbytes + r[1].nbytes
        while self.fb > 500e6 and len(self.f) > 1:
            _, v = self.f.popitem(last=False); self.fb -= v[0].nbytes + v[1].nbytes
        return r
    def resized(self, ci, w, h, mode):
        k = (ci, w, h, mode)
        if k in self.rs: self.rs.move_to_end(k); return self.rs[k]
        rgb, a = self.rgba(ci); H0, W0 = a.shape[:2]
        if (w, h) == (W0, H0): r = (rgb, a)
        elif mode == 'nine' and w > 8 and h > 8:
            r = (nine(rgb, w, h), nine(a, w, h))
        else:
            it = cv2.INTER_AREA if w < W0 and h < H0 else cv2.INTER_LINEAR
            r = (cv2.resize(rgb, (w, h), interpolation=it), cv2.resize(a, (w, h), interpolation=it)[..., None])
        self.rs[k] = r; self.rb += r[0].nbytes + r[1].nbytes
        while self.rb > 300e6 and len(self.rs) > 1:
            _, v = self.rs.popitem(last=False); self.rb -= v[0].nbytes + v[1].nbytes
        return r

def nine(im, w, h):
    """Resize a box keeping its rounded corners and edges as they are."""
    H0, W0 = im.shape[:2]; c = int(min(28, W0 // 3, H0 // 3, w // 3, h // 3))
    if c < 2: return cv2.resize(im, (w, h), interpolation=cv2.INTER_LINEAR).reshape(h, w, -1)
    out = np.empty((h, w) + im.shape[2:], np.float32)
    xs = [(0, c, 0, c), (c, W0 - c, c, w - c), (W0 - c, W0, w - c, w)]; ys = [(0, c, 0, c), (c, H0 - c, c, h - c), (H0 - c, H0, h - c, h)]
    for sy0, sy1, dy0, dy1 in ys:
        for sx0, sx1, dx0, dx1 in xs:
            src = im[sy0:sy1, sx0:sx1]
            if src.size == 0 or dy1 <= dy0 or dx1 <= dx0: continue
            out[dy0:dy1, dx0:dx1] = cv2.resize(src, (dx1 - dx0, dy1 - dy0), interpolation=cv2.INTER_LINEAR).reshape(dy1 - dy0, dx1 - dx0, -1)
    return out

def paint(cv, rgb, a, x, y, op):
    if op <= .003: return
    h, w = a.shape[:2]; x, y = int(round(x)), int(round(y))
    x0, y0, x1, y1 = max(0, x), max(0, y), min(cv.shape[1], x + w), min(cv.shape[0], y + h)
    if x1 <= x0 or y1 <= y0: return
    al = a[y0 - y:y1 - y, x0 - x:x1 - x]
    if op < 1: al = al * op
    reg = cv[y0:y1, x0:x1]; reg += (rgb[y0 - y:y1 - y, x0 - x:x1 - x] - reg) * al

def dist(a, b):
    ax, ay, aw, ah = a['box']; bx, by, bw, bh = b['box']
    return (((ax + aw / 2) - (bx + bw / 2)) ** 2 + ((ay + ah / 2) - (by + bh / 2)) ** 2) ** .5 / (VW ** 2 + VH ** 2) ** .5
def size(a, b):
    return abs(np.log(a['box'][2] / b['box'][2])) + abs(np.log(a['box'][3] / b['box'][3]))

def match(A, B):
    pairs = []; ua = list(range(len(A))); ub = list(range(len(B)))
    def run(cost, thr):
        if not ua or not ub: return
        C = np.full((len(ua), len(ub)), 1e6)
        for i, ia in enumerate(ua):
            for j, jb in enumerate(ub):
                c = cost(A[ia], B[jb])
                if c is not None: C[i, j] = c
        r, c = linear_sum_assignment(C); took = [(ua[i], ub[j]) for i, j in zip(r, c) if C[i, j] < thr]
        pairs.extend(took)
        for ia, jb in took: ua.remove(ia); ub.remove(jb)
    # the very same shape, wherever it went
    run(lambda a, b: dist(a, b) + (0 if a['name'] == b['name'] else .25) if a['look'] == b['look'] else None, 50)
    # a shape with the same name (how PowerPoint pairs shapes for Morph)
    run(lambda a, b: dist(a, b) + size(a, b) * .3 if a['name'] and a['name'] == b['name'] and a['g'] == b['g'] else None, 50)
    # the same picture
    run(lambda a, b: dist(a, b) if a['g'] == 'pic' == b['g'] and a['media'] and a['media'] == b['media'] else None, 50)
    # any other shape of the same kind that is not too far and not too different in size
    run(lambda a, b: dist(a, b) + size(a, b) * .35 if a['g'] == b['g'] else None, .85)
    return pairs

def lerp(p, q, e): return tuple(u + (v - u) * e for u, v in zip(p, q))

def draw_part(D, cv, part, rest, now, mode, op):
    if op <= .003: return
    bx, by, bw, bh = rest; nx, ny, nw, nh = now
    if mode == 'scale':
        sx, sy = nw / bw, nh / bh; w, h = max(1, round(part['w'] * sx)), max(1, round(part['h'] * sy))
        rgb, a = D.resized(part['ci'], w, h, 'scale'); paint(cv, rgb, a, nx + part['dx'] * sx, ny + part['dy'] * sy, op)
    elif mode == 'nine':
        w, h = max(1, round(part['w'] + nw - bw)), max(1, round(part['h'] + nh - bh))
        if w < 4 or h < 4:
            return draw_part(D, cv, part, rest, now, 'scale', op)
        rgb, a = D.resized(part['ci'], w, h, 'nine'); paint(cv, rgb, a, nx + part['dx'], ny + part['dy'], op)
    else:  # writing keeps its size and keeps its place inside the moving box
        fx, fy = (part['dx'] + part['w'] / 2) / bw, (part['dy'] + part['h'] / 2) / bh
        rgb, a = D.resized(part['ci'], part['w'], part['h'], 'scale')
        paint(cv, rgb, a, nx + fx * nw - part['w'] / 2, ny + fy * nh - part['h'] / 2, op)

def mode_of(o, p):
    if p == 'text' or o['g'] == 'text': return 'text'
    if p == 'frame': return 'nine'
    return 'scale'

def draw_obj(D, cv, o, now, op):
    for p in ('frame', 'whole', 'text'):
        if p in o['P']: draw_part(D, cv, o['P'][p], o['box'], now, mode_of(o, p), op)

def draw_pair(D, cv, a, b, t, e):
    now = lerp(a['box'], b['box'], e)
    if a['look'] == b['look']:
        return draw_obj(D, cv, a, now, 1)
    cf = smooth(t, .35, .65); fo = 1 - smooth(t, .05, .5); fi = smooth(t, .5, .95)
    if a['g'] == 'text':
        draw_part(D, cv, a['P']['whole'], a['box'], now, 'text', fo); draw_part(D, cv, b['P']['whole'], b['box'], now, 'text', fi); return
    for p in ('frame', 'whole'):
        pa, pb = a['P'].get(p), b['P'].get(p)
        if pa and pb and pa['key'] == pb['key']: draw_part(D, cv, pa, a['box'], now, mode_of(a, p), 1)
        else:
            if pa: draw_part(D, cv, pa, a['box'], now, mode_of(a, p), 1 - cf if pb else fo)
            if pb: draw_part(D, cv, pb, b['box'], now, mode_of(b, p), cf if pa else fi)
    ta, tb = a['P'].get('text'), b['P'].get('text')
    if ta and tb and ta['key'] == tb['key']: draw_part(D, cv, ta, a['box'], now, 'text', 1)
    else:
        if ta: draw_part(D, cv, ta, a['box'], now, 'text', fo)
        if tb: draw_part(D, cv, tb, b['box'], now, 'text', fi)

def carry(box, frm, to):
    x, y, w, h = box; fx, fy, fw, fh = frm; tx, ty, tw, th = to; sx, sy = tw / fw, th / fh
    return (tx + (x - fx) * sx, ty + (y - fy) * sy, w * sx, h * sy)

def scaled(box, k):
    x, y, w, h = box; return (x + w * (1 - k) / 2, y + h * (1 - k) / 2, w * k, h * k)

class Move:
    def __init__(self, D, s):
        self.D = D; self.A, self.B = D.slides[s], D.slides[s + 1]; self.pairs = match(self.A, self.B)
        self.bgA, self.bgB = D.bgs[s], D.bgs[s + 1]
        ma = {i for i, _ in self.pairs}; mb = {j for _, j in self.pairs}
        self.items = [('pair', i, j) for i, j in self.pairs] + [('out', i, None) for i in range(len(self.A)) if i not in ma] + \
                     [('in', None, j) for j in range(len(self.B)) if j not in mb]
        # what does not move and sits under everything that does is drawn once
        def still(it): return it[0] == 'pair' and self.A[it[1]]['look'] == self.B[it[2]]['look'] and self.A[it[1]]['box'] == self.B[it[2]]['box']
        zs = lambda it: (self.A[it[1]]['z'] if it[1] is not None else 2, self.B[it[2]]['z'] if it[2] is not None else 2)
        moving = [it for it in self.items if not still(it)]
        floor = min([min(zs(it)) for it in moving] or [9])
        self.base_items = sorted([it for it in self.items if still(it) and max(zs(it)) < floor], key=lambda it: self.A[it[1]]['z'])
        self.rest = [it for it in self.items if it not in self.base_items]
        self.base = None if self.bgA != self.bgB else self.compose_base(self.bgA)
        # a shape with no partner that sits inside one that has a partner travels with it
        self.lead = {}
        for kind, i, j in self.items:
            if kind == 'pair': continue
            S, o = (self.A, self.A[i]) if kind == 'out' else (self.B, self.B[j])
            ox, oy, ow, oh = o['box']; cx, cy = ox + ow / 2, oy + oh / 2; best = None
            for pi, pj in self.pairs:
                c = S[pi] if kind == 'out' else S[pj]; x, y, w, h = c['box']
                if c is o or not (x <= cx <= x + w and y <= cy <= y + h) or w * h < ow * oh * 1.2 or w * h > .6 * VW * VH or c['z'] > o['z']: continue
                if best is None or w * h < best[0]: best = (w * h, pi, pj)
            if best: self.lead[(kind, i, j)] = best[1:]
    def compose_base(self, bg):
        cv = self.D.cuts[bg]['img'].astype(np.float32)
        for _, i, j in self.base_items: draw_obj(self.D, cv, self.A[i], self.A[i]['box'], 1)
        return cv
    def frame(self, t):
        e = ease(t)
        if self.base is not None: cv = self.base.copy()
        else:
            k = smooth(t, .2, .8); cv = self.D.cuts[self.bgA]['img'].astype(np.float32) * (1 - k) + self.D.cuts[self.bgB]['img'].astype(np.float32) * k
            for _, i, j in self.base_items: draw_obj(self.D, cv, self.A[i], self.A[i]['box'], 1)
        def z(it):  # the old slide's stacking until halfway, the new slide's after: what sits on a box stays on it
            kind, i, j = it
            if kind == 'pair': return self.A[i]['z'] if t < .5 else self.B[j]['z']
            return self.A[i]['z'] if kind == 'out' else self.B[j]['z']
        for it in sorted(self.rest, key=z):
            kind, i, j = it
            if kind == 'pair': draw_pair(self.D, cv, self.A[i], self.B[j], t, e)
            elif kind == 'out':
                k = smooth(t, 0, .5); o = self.A[i]; L = self.lead.get(it)
                now = carry(o['box'], self.A[L[0]]['box'], lerp(self.A[L[0]]['box'], self.B[L[1]]['box'], e)) if L else scaled(o['box'], 1 - .06 * k)
                draw_obj(self.D, cv, o, now, 1 - k)
            else:
                k = smooth(t, .5, 1); o = self.B[j]; L = self.lead.get(it)
                now = carry(o['box'], self.B[L[1]]['box'], lerp(self.A[L[0]]['box'], self.B[L[1]]['box'], e)) if L else scaled(o['box'], .94 + .06 * k)
                draw_obj(self.D, cv, o, now, k)
        return cv

def still_frame(D, s):
    cv = D.cuts[D.bgs[s]]['img'].astype(np.float32)
    for o in D.slides[s]: draw_obj(D, cv, o, o['box'], 1)
    return cv

def to_video_frame(D, cv):
    f = np.clip(cv + .5, 0, 255).astype(np.uint8)
    if f.shape[:2] != (VH, VW):
        k = min(VW / f.shape[1], VH / f.shape[0]); f = cv2.resize(f, (round(f.shape[1] * k), round(f.shape[0] * k)), interpolation=cv2.INTER_AREA)
        c = np.full((VH, VW, 3), 255, np.uint8); y, x = (VH - f.shape[0]) // 2, (VW - f.shape[1]) // 2; c[y:y + f.shape[0], x:x + f.shape[1]] = f; f = c
    return f

def make(deck, out, probe=()):
    D = Deck(os.path.join(os.environ.get('SHOW_WORK', '/home/claude/mo'), deck, 'layers.pkl'))
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{VW}x{VH}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    n_hold, n_move = round(HOLD * FPS), round(MOVE * FPS); N = len(D.slides)
    for s in range(N):
        still = to_video_frame(D, still_frame(D, s))
        if probe: cv2.imwrite(f'/tmp/pr_{deck}_{s}_hold.png', cv2.cvtColor(still, cv2.COLOR_RGB2BGR))
        for f in range(n_hold + (round(.8 * FPS) if s == N - 1 else 0)):
            fr = still if s or f >= 12 else (still.astype(np.float32) * (f / 12)).astype(np.uint8)
            enc.stdin.write(fr.tobytes())
        if s + 1 == N: break
        M = Move(D, s)
        for f in range(1, n_move + 1):
            t = f / (n_move + 1); fr = to_video_frame(D, M.frame(t)); enc.stdin.write(fr.tobytes())
            if (s, f) in probe: cv2.imwrite(f'/tmp/pr_{deck}_{s}_{f}.png', cv2.cvtColor(fr, cv2.COLOR_RGB2BGR))
    enc.stdin.close(); enc.wait()
    print(deck, N, 'slides', round(os.path.getsize(out) / 1024), 'KB', flush=True)

if __name__ == '__main__':
    make(sys.argv[1], sys.argv[2])
