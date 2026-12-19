# What each shape is doing at a moment of the show, read from the slide's own animation list (p:timing):
# entrances, exits, emphasis (spin, grow, pulse...), motion paths, and loops that never stop.
# Clicks are taken one after another without waiting, as in a show that runs by itself.
import re, math
from lxml import etree
P = '{http://schemas.openxmlformats.org/presentationml/2006/main}'
CLICK_GAP = .35

def ln(e): return etree.QName(e).localname

def tsec(v):
    if v is None: return None
    if v == 'indefinite': return math.inf
    try: return int(v) / 1000
    except ValueError: return None

def reps(v):
    if v is None: return 1.0
    if v == 'indefinite': return math.inf
    n = int(v)
    return n / 1000 if n >= 100 else float(n)  # some makers write 4 for four times instead of 4000

class Node:
    __slots__ = ('ecls', 'kind', 'delay', 'click', 'dur', 'rep', 'rev', 'acc', 'dec', 'fill', 'kids', 'beh', 'cls', 'loop', 'start', 'simple')
    def __init__(self): self.kids = []; self.beh = None; self.cls = None; self.loop = False; self.start = 0.0

def cond_delay(ctn):
    """When a node starts, from its parent's start: (delay, waits for a click)."""
    st = ctn.find(P + 'stCondLst')
    if st is None: return 0.0, False
    auto = []; click = False
    for c in st.findall(P + 'cond'):
        v, ev = c.get('delay'), c.get('evt')
        if ev not in (None, 'onBegin'): continue
        if v == 'indefinite':
            if ev is None: click = True
        elif v is not None: auto.append(int(v) / 1000)
        else: auto.append(0.0)
    if auto: return min(auto), False
    return 0.0, click

def build(el, ecls=None):
    """el: a p:par / p:seq / behaviour element. Returns a Node."""
    n = Node(); tag = ln(el)
    if tag in ('par', 'seq', 'excl'):
        ctn = el.find(P + 'cTn'); n.kind = tag
    else:
        cb = el.find(P + 'cBhvr'); ctn = cb.find(P + 'cTn') if cb is not None else el.find(P + 'cTn'); n.kind = 'beh'; n.beh = el
        if ctn is None: ctn = etree.Element(P + 'cTn')
    n.delay, n.click = cond_delay(ctn)
    n.dur = tsec(ctn.get('dur')); n.rep = reps(ctn.get('repeatCount')); n.rev = ctn.get('autoRev') in ('1', 'true')
    n.acc = int(ctn.get('accel', 0)) / 100000; n.dec = int(ctn.get('decel', 0)) / 100000; n.fill = ctn.get('fill')
    n.cls = ctn.get('presetClass'); n.ecls = n.cls or ecls
    if ctn.get('repeatDur') == 'indefinite': n.rep = math.inf
    if n.kind != 'beh':
        kl = ctn.find(P + 'childTnLst')
        if kl is not None:
            for k in kl:
                if ln(k) in ('par', 'seq', 'excl', 'set', 'anim', 'animEffect', 'animMotion', 'animRot', 'animScale', 'animClr', 'cmd', 'audio', 'video'):
                    n.kids.append(build(k, n.ecls))
        if tag == 'seq' and ctn.get('nodeType') != 'mainSeq': n.kids = []  # shows that wait for a click on a shape: not part of the run
    n.loop = n.rep == math.inf or any(k.loop for k in n.kids)
    return n

def simple_dur(n):
    """How long one pass of the node lasts (finite part only: a loop counts as one pass)."""
    if n.kind == 'beh':
        d = n.dur if n.dur not in (None, math.inf) else (0.001 if ln(n.beh) == 'set' else 0.5)
        if ln(n.beh) == 'cmd': d = 0.001
        return d
    if n.dur not in (None, math.inf): return n.dur
    if n.kind == 'seq':
        t = 0.0
        for k in n.kids:
            t = (t + CLICK_GAP if k.click and t > 0 else t) + k.delay; k.start = t; t += active(k)
        return t
    t = 0.0
    for k in n.kids:
        k.start = k.delay; t = max(t, k.delay + active(k))
    return t

LONG = 8.0
def active(n):
    """How long the node runs. Something that goes on for long (a slow spin, a drifting dot) is a loop of the
    background: it never holds up what comes next and runs for as long as the slide is shown."""
    d = simple_dur(n); n.simple = d
    r = n.rep if n.rep != math.inf else 1
    tot = d * (2 if n.rev else 1) * r
    if n.rep != math.inf and tot > LONG and (n.rep > 1 or n.cls in ('emph', 'path') or n.kind == 'beh') and d > 0: n.rep = math.inf
    if n.rep == math.inf: n.loop = True; return 0.0
    n.loop = any(k.loop for k in n.kids)
    return tot

def warp(x, acc, dec):
    """Progress with ease-in (accel) and ease-out (decel), as SMIL does it."""
    if acc + dec <= 0 or x <= 0 or x >= 1: return min(1, max(0, x))
    if acc + dec > 1: s = acc + dec; acc, dec = acc / s, dec / s
    r = 1 / (1 - acc / 2 - dec / 2)
    if x < acc: return r * x * x / (2 * acc)
    if x <= 1 - dec: return r * (x - acc / 2)
    tt = 1 - x; return 1 - r * tt * tt / (2 * dec)

def walk(n, t, shift, out, k, inloop=False):
    """t: time since this node began, on the slide's (sped-up) clock. shift: video clock minus slide clock.
    A loop that never ends runs on the video's own clock, so the same loop on two slides goes on without a jump."""
    if not inloop and n.rep == math.inf: t = shift + t / k; inloop = True
    if t < 0:
        if n.loop and not inloop:
            for c in n.kids: walk(c, t - c.start, shift, out, k, inloop)
        return
    d = n.simple; L = d * (2 if n.rev else 1); tot = L * n.rep if n.rep != math.inf else math.inf
    past = t >= tot
    if past:
        if n.fill == 'remove' and n.kind == 'beh': return
        if n.rep != math.inf and n.rep != int(n.rep) and L > 0: ti = (n.rep - int(n.rep)) * L
        else: ti = 0.0 if n.rev else d
        if n.rev and ti > d: ti = 2 * d - ti
    else:
        ti = t % L if L > 0 else 0.0
        if n.rev and ti > d: ti = 2 * d - ti
    if d > 0 and (n.acc or n.dec): ti = warp(ti / d, n.acc, n.dec) * d
    if n.kind == 'beh':
        out.append((n.beh, (ti / d) if d > 0 else 1.0, n)); return
    # a part that is over holds its children at their end, except the endless loops inside it: they keep their own time.
    # (an effect whose behaviour loops forever has no length of its own, so without this its loop would never move)
    for c in n.kids: walk(c, (t if past and c.loop else ti) - c.start, shift, out, k, inloop)

# ---- values -----------------------------------------------------------------------------------------
FUN = dict(sin=math.sin, cos=math.cos, tan=math.tan, asin=math.asin, acos=math.acos, atan=math.atan, sqrt=math.sqrt, abs=abs,
           ln=math.log, exp=math.exp, max=max, min=min, pi=math.pi, e=math.e, rand=lambda x=1: .5 * x, floor=math.floor, ceil=math.ceil)
def formula(s, base, dollar=None):
    s = s.strip()
    try: return float(s)
    except ValueError: pass
    x = s.replace('#ppt_x', 'X').replace('#ppt_y', 'Y').replace('#ppt_w', 'W').replace('#ppt_h', 'H').replace('#ppt_r', 'R')
    x = x.replace('ppt_x', 'X').replace('ppt_y', 'Y').replace('ppt_w', 'W').replace('ppt_h', 'H').replace('^', '**').replace('$', '_D')
    env = dict(FUN, X=base['x'], Y=base['y'], W=base['w'], H=base['h'], R=0.0, _D=dollar if dollar is not None else 0.0)
    try: return float(eval(x, {'__builtins__': {}}, env))
    except Exception: return None

def val(v, base):
    if v is None: return None
    for c in v:
        t = ln(c)
        if t in ('fltVal', 'intVal'): return float(c.get('val'))
        if t == 'strVal': return formula(c.get('val'), base)
        if t == 'boolVal': return 1.0 if c.get('val') in ('1', 'true') else 0.0
    return None

def tavs(an, p, base):
    lst = an.find(P + 'tavLst')
    if lst is None:
        f, to, by = an.get('from'), an.get('to'), an.get('by')
        fv = formula(f, base) if f else None; tv = formula(to, base) if to else None; bv = formula(by, base) if by else None
        return fv, tv, bv
    pts = []; tv = lst.findall(P + 'tav')
    for i, tav in enumerate(tv):
        tm = tav.get('tm'); tm = int(tm) / 100000 if tm not in (None, 'indefinite') else (i / max(1, len(tv) - 1))
        v = val(tav.find(P + 'val'), base)
        if tav.get('fmla') and v is not None:
            fv = formula(tav.get('fmla'), base, v); v = fv if fv is not None else v
        if v is not None: pts.append((tm, v))
    if not pts: return None, None, None
    if an.get('calcmode') == 'discrete':
        v = pts[0][1]
        for tm, vv in pts:
            if p >= tm: v = vv
        return v, v, None
    if p <= pts[0][0]: return pts[0][1], pts[0][1], None
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if p <= t1:
            k = (p - t0) / (t1 - t0) if t1 > t0 else 1; return v0 + (v1 - v0) * k, v0 + (v1 - v0) * k, None
    return pts[-1][1], pts[-1][1], None

def path_points(s):
    toks = re.findall(r'[A-Za-z]|-?\d*\.?\d+(?:[eE][-+]?\d+)?', s or ''); pts = []; cur = (0.0, 0.0); i = 0; cmd = 'M'; start = cur
    def num():
        nonlocal i; v = float(toks[i]); i += 1; return v
    while i < len(toks):
        if re.match('[A-Za-z]', toks[i]): cmd = toks[i]; i += 1
        if cmd in 'Ee': break
        if cmd in 'Zz': pts.append(start); cur = start; continue
        rel = cmd.islower(); C = cmd.upper()
        try:
            if C in 'ML':
                x, y = num(), num(); x, y = (cur[0] + x, cur[1] + y) if rel else (x, y)
                if C == 'M' and not pts: start = (x, y)
                pts.append((x, y)); cur = (x, y)
            elif C == 'C':
                a = [num() for _ in range(6)]
                if rel: a = [a[j] + cur[j % 2] for j in range(6)]
                p0 = cur
                for s_ in range(1, 13):
                    u = s_ / 12; v = 1 - u
                    pts.append((v ** 3 * p0[0] + 3 * v * v * u * a[0] + 3 * v * u * u * a[2] + u ** 3 * a[4],
                                v ** 3 * p0[1] + 3 * v * v * u * a[1] + 3 * v * u * u * a[3] + u ** 3 * a[5]))
                cur = (a[4], a[5])
            else: i += 1
        except (IndexError, ValueError): break
    if not pts: pts = [(0.0, 0.0)]
    L = [0.0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    return pts, L

def on_path(pl, p):
    pts, L = pl
    if len(pts) == 1 or L[-1] <= 0: return pts[0]
    s = p * L[-1]
    for j in range(1, len(pts)):
        if s <= L[j]:
            k = (s - L[j - 1]) / (L[j] - L[j - 1]) if L[j] > L[j - 1] else 1
            return (pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * k, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * k)
    return pts[-1]

# ---- one slide -------------------------------------------------------------------------------------
class Timeline:
    def __init__(self, timing_xml, owner, boxes, W, H, max_len=9.0):
        """owner: shape id -> index of the slide's shape that carries it. boxes: index -> (x, y, w, h) in pixels."""
        self.owner, self.boxes, self.W, self.H = owner, boxes, W, H
        self.root = None; self.paths = {}; self.k = 1.0; self.length = 0.0; self.hidden = set(); self.moving = set(); self.media_start = {}
        if not timing_xml: return
        tm = etree.fromstring(timing_xml); tl = tm.find(P + 'tnLst')
        par = tl.find(P + 'par') if tl is not None else None
        if par is None: return
        self.root = build(par); active(self.root)
        main = self.find_main(self.root)
        self.length = active(main) if main is not None else 0.0
        if self.length > max_len: self.k = self.length / max_len; self.length = max_len
        # who is hidden before its entrance: its first visibility change makes it visible
        first = {}
        out = []; self.collect(self.root, 0.0, out)
        for beh, start, node in sorted(out, key=lambda x: x[1]):
            ix = self.target(beh)
            if ix is None: continue
            self.moving.add(ix)
            if ln(beh) == 'set' and self.attr(beh) == 'style.visibility' and ix not in first:
                to = beh.find(P + 'to'); v = to.find(P + 'strVal').get('val') if to is not None and to.find(P + 'strVal') is not None else ''
                first[ix] = v
            if ln(beh) == 'cmd' and ix not in self.media_start: self.media_start[ix] = start / self.k
        self.hidden = {ix for ix, v in first.items() if v == 'visible'}
    def find_main(self, n):
        if n.kind == 'seq': return n
        for c in n.kids:
            m = self.find_main(c)
            if m is not None: return m
        return None
    def collect(self, n, t0, out):
        if n.kind == 'beh': out.append((n.beh, t0, n)); return
        for c in n.kids: self.collect(c, t0 + c.start, out)
    def target(self, beh):
        cb = beh.find(P + 'cBhvr'); te = cb.find(P + 'tgtEl') if cb is not None else beh.find(P + 'tgtEl')
        if te is None: return None
        sp = te.find(P + 'spTgt')
        if sp is None: return None
        return self.owner.get(sp.get('spid'))
    def attr(self, beh):
        cb = beh.find(P + 'cBhvr'); a = cb.find(P + 'attrNameLst') if cb is not None else None
        return a.find(P + 'attrName').text if a is not None and a.find(P + 'attrName') is not None else ''
    def state(self, t, clock, came=frozenset()):
        """t: seconds since the slide began (may be past its end, or before it). clock: the video's own clock.
        Returns {shape index: dict(vis, op, dx, dy, sx, sy, rot, wipe)} for shapes that are not at rest."""
        S = {ix: dict(vis=False, op=1.0, dx=0.0, dy=0.0, sx=1.0, sy=1.0, rot=0.0, wipe=None) for ix in self.hidden if ix not in came}
        if self.root is None: return S
        out = []; walk(self.root, t * self.k, clock - t, out, self.k)
        seen_par = {}
        for beh, p, node in out:
            ix = self.target(beh)
            if ix is None: continue
            if ix in came and node.ecls == 'entr': continue  # it came in with the Morph already
            # one box whose paragraphs come in one by one: the box follows its first paragraph's effect
            te = (beh.find(P + 'cBhvr') if beh.find(P + 'cBhvr') is not None else beh).find(P + 'tgtEl')
            sp = te.find(P + 'spTgt'); tx = sp.find(P + 'txEl')
            if tx is not None:
                key = (ix, ln(beh), self.attr(beh)); pr = tx.find(P + 'pRg'); rg = pr.get('st') if pr is not None else '0'
                if seen_par.setdefault(key, rg) != rg: continue
            s = S.setdefault(ix, dict(vis=ix not in self.hidden or ix in came, op=1.0, dx=0.0, dy=0.0, sx=1.0, sy=1.0, rot=0.0, wipe=None))
            self.apply(beh, p, ix, s)
        return S
    def apply(self, beh, p, ix, s):
        tag = ln(beh); x, y, w, h = self.boxes[ix]; W, H = self.W, self.H
        base = dict(x=(x + w / 2) / W, y=(y + h / 2) / H, w=w / W, h=h / H)
        if tag == 'set':
            a = self.attr(beh); to = beh.find(P + 'to')
            if a == 'style.visibility':
                sv = to.find(P + 'strVal') if to is not None else None
                if sv is not None: s['vis'] = sv.get('val') == 'visible'
            elif a == 'style.opacity':
                v = val(to, base)
                if v is not None: s['op'] = v
            return
        if tag == 'animEffect':
            filt = (beh.get('filter') or 'fade').lower(); inn = beh.get('transition', 'in') != 'out'
            q = p if inn else 1 - p
            m = re.match(r'(wipe|slide)\((left|right|up|down)\)', filt)
            if m and m.group(1) == 'wipe': s['wipe'] = (m.group(2), q)
            elif filt.startswith(('barn', 'blinds', 'box', 'checkerboard', 'circle', 'diamond', 'plus', 'randombar', 'strips', 'wedge', 'wheel', 'dissolve')) and filt != 'fade':
                s['op'] *= q; s['sx'] *= .9 + .1 * q; s['sy'] *= .9 + .1 * q
            else: s['op'] *= q
            return
        if tag == 'anim':
            a = self.attr(beh); f, v, by = tavs(beh, p, base)
            if v is None and f is not None and by is None: v = f
            if v is None:
                if by is not None: v = (dict(ppt_x=base['x'], ppt_y=base['y'], ppt_w=base['w'], ppt_h=base['h']).get(a, 0.0)) + by * p
                elif f is not None: v = f
                else: return
            elif f is not None and beh.find(P + 'tavLst') is None:
                v = f + (v - f) * p
            if a == 'ppt_x': s['dx'] += (v - base['x']) * W
            elif a == 'ppt_y': s['dy'] += (v - base['y']) * H
            elif a == 'ppt_w': s['sx'] *= v / base['w'] if base['w'] else 1
            elif a == 'ppt_h': s['sy'] *= v / base['h'] if base['h'] else 1
            elif a in ('style.rotation', 'r'): s['rot'] += v
            elif a == 'style.opacity': s['op'] *= max(0.0, min(1.0, v))
            return
        if tag == 'animScale':
            def pt(e, d):
                return (int(e.get('x')) / 100000, int(e.get('y')) / 100000) if e is not None else d
            fr = pt(beh.find(P + 'from'), (1.0, 1.0)); to = beh.find(P + 'to'); by = beh.find(P + 'by')
            if to is not None: tv = pt(to, (1, 1))
            elif by is not None: b = pt(by, (1, 1)); tv = (fr[0] * b[0], fr[1] * b[1])
            else: tv = fr
            s['sx'] *= fr[0] + (tv[0] - fr[0]) * p; s['sy'] *= fr[1] + (tv[1] - fr[1]) * p
            return
        if tag == 'animRot':
            if beh.get('by') is not None: s['rot'] += int(beh.get('by')) / 60000 * p
            else:
                f = int(beh.get('from', 0)) / 60000; to = int(beh.get('to', 0)) / 60000; s['rot'] += f + (to - f) * p
            return
        if tag == 'animMotion':
            key = beh.get('path')
            if key not in self.paths: self.paths[key] = path_points(key)
            ox, oy = on_path(self.paths[key], p); s['dx'] += ox * W; s['dy'] += oy * H
            return
