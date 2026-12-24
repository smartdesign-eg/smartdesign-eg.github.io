# Cut every slide of a PowerPoint deck into its own pieces, the way PowerPoint sees them:
# one picture per shape (and, for a box with writing in it, the box and the writing apart),
# plus the slide's background. LibreOffice draws them all in one go from a deck of single-shape slides.
import sys, os, re, zipfile, hashlib, subprocess, shutil, copy, pickle, glob
from lxml import etree
import numpy as np, cv2

NS = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
      'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
      'mc': 'http://schemas.openxmlformats.org/markup-compatibility/2006',
      'rel': 'http://schemas.openxmlformats.org/package/2006/relationships',
      'ct': 'http://schemas.openxmlformats.org/package/2006/content-types',
      'p14': 'http://schemas.microsoft.com/office/powerpoint/2010/main'}
def q(t):
    a, b = t.split(':'); return '{%s}%s' % (NS[a], b)
SHAPES = {q('p:sp'), q('p:pic'), q('p:grpSp'), q('p:graphicFrame'), q('p:cxnSp'), q('mc:AlternateContent'), q('p:contentPart')}
FILLS = [q('a:noFill'), q('a:solidFill'), q('a:gradFill'), q('a:blipFill'), q('a:pattFill'), q('a:grpFill')]
STUDENT_ID = re.compile(r'(?<![\d.,/])(?:\d{7,10}|[23]\d{13})(?![\d,/]|\.\d)')
SLIDE_CT = 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml'
SLIDE_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide'
W = 1280

def top_xfrm(el):
    tag = etree.QName(el).localname
    if tag in ('sp', 'pic', 'cxnSp'): return el.find('p:spPr/a:xfrm', NS)
    if tag == 'grpSp': return el.find('p:grpSpPr/a:xfrm', NS)
    if tag == 'graphicFrame': return el.find('p:xfrm', NS)
    return None

def texts(el):
    out = []
    for p in el.iter(q('a:p')):
        s = ''.join(t.text or '' for t in p.iter(q('a:t')))
        if s.strip(): out.append(s)
    return out

def visible_box(sp):
    pr = sp.find('p:spPr', NS)
    if pr is None: return False
    fill = next((c for c in pr if c.tag in FILLS), None)
    st = sp.find('p:style', NS)
    if fill is not None and fill.tag != q('a:noFill'): return True
    if fill is None and st is not None:
        fr = st.find('a:fillRef', NS)
        if fr is not None and fr.get('idx', '0') != '0': return True
    ln = pr.find('a:ln', NS)
    if ln is not None:
        lf = next((c for c in ln if c.tag in FILLS), None)
        if lf is not None and lf.tag != q('a:noFill'): return True
        if lf is None and st is not None:
            lr = st.find('a:lnRef', NS)
            if lr is not None and lr.get('idx', '0') != '0': return True
    elif st is not None:
        lr = st.find('a:lnRef', NS)
        if lr is not None and lr.get('idx', '0') != '0': return True
    return False

def kind_of(el):
    tag = etree.QName(el).localname
    if tag == 'pic': return 'pic'
    if tag == 'grpSp': return 'group'
    if tag == 'graphicFrame': return 'frame'
    if tag == 'cxnSp': return 'line'
    if tag != 'sp': return 'other'
    pr = el.find('p:spPr', NS)
    if pr is not None and pr.find('a:blipFill', NS) is not None: return 'pic'
    g = pr.find('a:prstGeom', NS) if pr is not None else None
    if g is not None and g.get('prst') in ('line', 'straightConnector1'): return 'line'
    has_t = bool(texts(el)); box = visible_box(el)
    if has_t and box: return 'boxtext'
    if has_t: return 'text'
    if box: return 'box'
    return 'empty'

def strip_text(sp):
    tb = sp.find('p:txBody', NS)
    if tb is None: return
    for p in tb.findall('a:p', NS): tb.remove(p)
    etree.SubElement(tb, q('a:p'))

def strip_box(sp):
    pr = sp.find('p:spPr', NS)
    for c in list(pr):
        if c.tag in FILLS or c.tag in (q('a:ln'), q('a:effectLst'), q('a:effectDag')): pr.remove(c)
    # schema order: xfrm, geometry, fill, ln, effects
    k = 0
    for i, c in enumerate(pr):
        if c.tag in (q('a:xfrm'), q('a:custGeom'), q('a:prstGeom')): k = i + 1
    pr.insert(k, etree.fromstring('<a:noFill xmlns:a="%s"/>' % NS['a']))
    pr.insert(k + 1, etree.fromstring('<a:ln xmlns:a="%s"><a:noFill/></a:ln>' % NS['a']))
    pr.insert(k + 2, etree.fromstring('<a:effectLst xmlns:a="%s"/>' % NS['a']))

def swap_names(p, olds):
    """olds: names and IDs to hide in this paragraph. A name becomes Smart Design, an ID 12345678;
    pieces of one name that sit next to each other become one Smart Design."""
    ts = p.findall('.//a:t', NS); full = ''.join(t.text or '' for t in ts)
    if not full.strip(): return
    spans = []
    for o in sorted(olds, key=len, reverse=True):
        k = 0
        while (k := full.find(o, k)) >= 0:
            if not any(k < e and k + len(o) > s0 for s0, e, _ in spans):
                idd = re.search(r'\d{6,10}', o) is not None
                spans.append((k, k + len(o), re.sub(r'\d{6,10}', '12345678', o) if idd else 'Smart Design' + (',' if o.endswith(',') else '')))
            k += len(o)
    if not spans: return
    spans.sort(); merged = []
    for s0, e, new in spans:
        if merged and merged[-1][2].startswith('Smart Design') and new.startswith('Smart Design') and full[merged[-1][1]:s0].strip(' -') == '':
            merged[-1] = (merged[-1][0], e, new)
        else: merged.append((s0, e, new))
    out = full
    for s0, e, new in reversed(merged): out = out[:s0] + new + out[e:]
    # keep each run's look: rebuild run texts by walking the old ones
    pos = []; c = 0
    for t in ts: pos.append((c, c + len(t.text or ''))); c += len(t.text or '')
    newtexts = [t.text or '' for t in ts]
    for s0, e, new in reversed(merged):
        first = True
        for i, (a0, a1) in enumerate(pos):
            if a1 <= s0 or a0 >= e: continue
            lo, hi = max(s0, a0) - a0, min(e, a1) - a0
            newtexts[i] = newtexts[i][:lo] + (new if first else '') + newtexts[i][hi:]; first = False
    for t, x in zip(ts, newtexts): t.text = x
    if re.search('[\u0600-\u06FF]', full) and not re.search('[\u0600-\u06FF]', ''.join(newtexts)):
        # an Arabic name was right-aligned: Smart Design keeps the same right edge
        pPr = p.find('a:pPr', NS)
        if pPr is None: pPr = etree.Element(q('a:pPr')); p.insert(0, pPr)
        pPr.set('algn', 'r'); pPr.attrib.pop('rtl', None)

def spids(el):
    return [c.get('id') for c in el.iter(q('p:cNvPr')) if c.get('id')]

def moving(path):
    """An animated GIF: its frames and how long each one stays."""
    if not path.lower().endswith('.gif') or not os.path.exists(path): return None
    from PIL import Image
    try:
        im = Image.open(path)
        return dict(gif=path, frames=getattr(im, 'n_frames', 1)) if getattr(im, 'n_frames', 1) > 1 else None
    except Exception: return None

def live_media(el, tgt):
    """A picture that moves in the show: an animated GIF, or a video that plays."""
    vf = el.find('.//p:nvPr/a:videoFile', NS)
    if vf is not None:
        m = el.find('.//p:nvPr//p14:media', NS); r = (m.get(q('r:embed')) if m is not None else None) or vf.get(q('r:link'))
        path = tgt.get(r, '')
        if path and os.path.exists(path): return dict(video=path)
    b = el.find('.//a:blip', NS)
    if b is None or etree.QName(el).localname == 'grpSp': return None
    g = moving(tgt.get(b.get(q('r:embed')), ''))
    if g:
        sr = el.find('.//a:srcRect', NS)
        g['crop'] = tuple(int(sr.get(k, 0)) / 100000 for k in ('l', 't', 'r', 'b')) if sr is not None else (0, 0, 0, 0)
    return g

def canon_key(el, part, tgt):
    canon = copy.deepcopy(el)
    if part == 'frame': strip_text(canon)
    if part == 'text': strip_box(canon)
    for cc in canon.iter(q('p:cNvPr')):
        for at in ('id', 'name', 'descr', 'title'): cc.attrib.pop(at, None)
    cxf = top_xfrm(canon)
    if cxf is not None and cxf.find('a:off', NS) is not None: cxf.remove(cxf.find('a:off', NS))
    for e in canon.iter():
        for at in list(e.attrib):
            if at.startswith('{%s}' % NS['r']): e.set(at, tgt.get(e.get(at), e.get(at)))
    return hashlib.md5(etree.tostring(canon)).hexdigest()

def xbox(el, k):
    xf = top_xfrm(el); off = xf.find('a:off', NS) if xf is not None else None; ext = xf.find('a:ext', NS) if xf is not None else None
    if off is None or ext is None: return None
    return (int(off.get('x')) * k, int(off.get('y')) * k, int(ext.get('cx')) * k, int(ext.get('cy')) * k)

def units_of(shapes, k, merge_shadows):
    """Which shapes go together. A PDF brought back into slides draws a soft shadow as a picture right under
    its shape: the two travel as one."""
    out = []; i = 0
    while i < len(shapes):
        if merge_shadows and i + 1 < len(shapes) and etree.QName(shapes[i]).localname == 'pic':
            a, b = xbox(shapes[i], k), xbox(shapes[i + 1], k)
            if a and b and b[2] * b[3] > 0 and a[0] - 14 <= b[0] and a[1] - 14 <= b[1] and b[0] + b[2] <= a[0] + a[2] + 14 and b[1] + b[3] <= a[1] + a[3] + 14 \
                    and a[2] * a[3] <= 2.4 * b[2] * b[3]:
                out.append([i, i + 1]); i += 2; continue
        out.append([i]); i += 1
    return out

def build(deck, pptx, keep=None, names=None, merge_shadows=False):
    """keep: 1-based slide numbers to use, in order. names: {slide number: [names and IDs to hide]}."""
    root = os.path.join(os.environ.get('SHOW_WORK', '/home/claude/mo'), deck); x = root + '/x'
    shutil.rmtree(root, ignore_errors=True); os.makedirs(root)
    with zipfile.ZipFile(pptx) as z: z.extractall(x)
    pres = etree.parse(x + '/ppt/presentation.xml')
    sz = pres.find('.//p:sldSz', NS); CX, CY = int(sz.get('cx')), int(sz.get('cy')); H = round(W * CY / CX); k = W / CX
    prels = etree.parse(x + '/ppt/_rels/presentation.xml.rels')
    rid = {r.get('Id'): r.get('Target') for r in prels.getroot()}
    order = [rid[s.get(q('r:id'))] for s in pres.find('.//p:sldIdLst', NS)]
    keep = keep or list(range(1, len(order) + 1))
    rtl_master = any('rtl="1"' in open(f, encoding='utf-8', errors='ignore').read() for f in glob.glob(x + '/ppt/slideMasters/*.xml') + glob.glob(x + '/ppt/slideLayouts/*.xml'))
    variants = []; seen = {}; slides = []
    for n in keep:
        path = order[n - 1]; base = os.path.basename(path)
        tree = etree.parse(f'{x}/ppt/{path}'); sld = tree.getroot()
        rels_path = f'{x}/ppt/slides/_rels/{base}.rels'
        rels = etree.parse(rels_path).getroot() if os.path.exists(rels_path) else etree.Element(q('rel:Relationships'))
        tgt = {r.get('Id'): os.path.normpath(os.path.join(f'{x}/ppt/slides', r.get('Target'))) for r in rels if r.get('TargetMode') != 'External'}
        layout = next((tgt.get(r.get('Id')) for r in rels if r.get('Type', '').endswith('/slideLayout')), '')
        if names and n in names:
            for p in sld.iter(q('a:p')): swap_names(p, names[n])
        for p in sld.iter(q('a:p')):  # English writing in a right-to-left template keeps its own order ("1. Title", not "Title .1")
            s_ = ''.join(t.text or '' for t in p.iter(q('a:t')))
            if s_.strip() and not re.search('[\u0600-\u06FF]', s_):
                pPr = p.find('a:pPr', NS)
                if pPr is None: pPr = etree.Element(q('a:pPr')); p.insert(0, pPr)
                ts_ = [t for t in p.iter(q('a:t')) if t.text]
                if rtl_master and pPr.get('rtl') != '0' and ts_:  # keep the paragraph right to left (bullet on the right), the words left to right
                    ts_[0].text = '\u200e' + ts_[0].text; ts_[-1].text = ts_[-1].text + '\u200e'
        for t in sld.iter(q('a:t')):  # any student ID left on any slide
            if t.text and STUDENT_ID.search(t.text): t.text = STUDENT_ID.sub('12345678', t.text)
        for f in list(sld.iter(q('a:fld'))):  # page numbers and dates become plain writing, so each piece keeps its own slide's number
            t = f.find('a:t', NS)
            if f.get('type') == 'slidenum' and t is not None: t.text = str(n)
            f.tag = q('a:r')
            for at in list(f.attrib): del f.attrib[at]
            for c in list(f):
                if c.tag not in (q('a:rPr'), q('a:t')): f.remove(c)
        tm = sld.find('p:timing', NS); timing = etree.tostring(tm) if tm is not None else None
        bggif = None; bgb = sld.find('p:cSld/p:bg//a:blip', NS)
        if bgb is not None: bggif = moving(tgt.get(bgb.get(q('r:embed')), ''))
        for tag in ('p:transition', 'p:timing'):
            for e in sld.findall(tag, NS): sld.remove(e)
        for e in sld.findall('mc:AlternateContent', NS): sld.remove(e)
        cSld = sld.find('p:cSld', NS); tree_el = cSld.find('p:spTree', NS)
        shapes = [e for e in tree_el if e.tag in SHAPES]
        # the background: the slide with none of its own shapes
        bkey = hashlib.md5(etree.tostring(cSld.find('p:bg', NS)) if cSld.find('p:bg', NS) is not None else b'' ).hexdigest() + layout + str(sld.get('showMasterSp'))
        info = dict(n=n, bg=None, shapes=[], timing=timing, bggif=bggif)
        if bkey not in seen:
            t2 = copy.deepcopy(sld); st = t2.find('p:cSld/p:spTree', NS)
            for e in [e for e in st if e.tag in SHAPES]: st.remove(e)
            seen[bkey] = len(variants); variants.append((t2, rels, 'bg', None))
        info['bg'] = seen[bkey]
        for unit in units_of(shapes, k, merge_shadows):
            els = [shapes[i] for i in unit]; el = els[0]; i = unit[0]
            if len(unit) > 1:
                boxes = [xbox(e, k) for e in els]
                box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[0] + b[2] for b in boxes) - min(b[0] for b in boxes),
                       max(b[1] + b[3] for b in boxes) - min(b[1] for b in boxes))
                key = hashlib.md5((''.join(canon_key(e, 'whole', tgt) for e in els) + str([(round(b[0] - boxes[0][0]), round(b[1] - boxes[0][1])) for b in boxes])).encode()).hexdigest()
                pk = key + str(box) + str(n) + 'whole'
                if pk not in seen:
                    t2 = copy.deepcopy(sld); st = t2.find('p:cSld/p:spTree', NS)
                    for j, e in enumerate([e for e in st if e.tag in SHAPES]):
                        if j not in unit: st.remove(e)
                    seen[pk] = len(variants); variants.append((t2, rels, 'whole', (False, box)))
                info['shapes'].append(dict(ids=[d for e in els for d in spids(e)], live=None, i=i, name='', kind='group', box=box, center=False, key=key, media=sorted({tgt.get(b.get(q('r:embed')), '') for e in els for b in e.iter(q('a:blip'))}),
                                           text=' / '.join(t for e in els for t in texts(e)), parts={'whole': (seen[pk], key)}, ph=False))
                continue
            kd = kind_of(el)
            if kd == 'empty': continue
            c = el.find('.//p:cNvPr', NS); name = c.get('name', '') if c is not None else ''
            box = xbox(el, k)
            media = sorted({tgt.get(b.get(q('r:embed')), '') for b in el.iter(q('a:blip'))})
            center = box is not None and box[2] <= W and box[3] <= H and box[2] > 0 and box[3] > 0
            parts = ['frame', 'text'] if kd == 'boxtext' else ['whole']
            ids = {}; key = canon_key(el, 'whole', tgt)
            for part in parts:
                kp = canon_key(el, part, tgt); pk = (kp if center else kp + str(box) + str(n)) + part
                if pk not in seen:
                    t2 = copy.deepcopy(sld); st = t2.find('p:cSld/p:spTree', NS)
                    sh = [e for e in st if e.tag in SHAPES]
                    for j, e in enumerate(sh):
                        if j != i: st.remove(e)
                    me = sh[i]
                    if center:
                        ext = top_xfrm(me).find('a:ext', NS); o2 = top_xfrm(me).find('a:off', NS)
                        o2.set('x', str(int((CX - int(ext.get('cx'))) / 2))); o2.set('y', str(int((CY - int(ext.get('cy'))) / 2)))
                    if part == 'frame': strip_text(me)
                    if part == 'text': strip_box(me)
                    seen[pk] = len(variants); variants.append((t2, rels, part, (center, box)))
                ids[part] = (seen[pk], kp)
            info['shapes'].append(dict(i=i, name=name, kind=kd, box=box, center=center, key=key, media=media,
                                       text=' / '.join(texts(el)), parts=ids, ph=el.find('.//p:nvPr/p:ph', NS) is not None,
                                       ids=spids(el), live=live_media(el, tgt)))
        slides.append(info)
    # a deck of single-shape slides
    for color in ('FFFFFF', '000000'): write(root, x, variants, pres, prels, color)
    print(deck, len(keep), 'slides ->', len(variants), 'drawings', flush=True)
    procs = []
    for color in ('FFFFFF', '000000'):
        procs.append(subprocess.Popen(['soffice', '--headless', f'-env:UserInstallation=file:///tmp/lo_{deck}_{color}', '--convert-to', 'pdf', '--outdir', f'{root}/{color}', f'{root}/v{color}.pptx'],
                                      stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
    for p in procs: p.wait()
    procs = []
    for color in ('FFFFFF', '000000'):
        os.makedirs(f'{root}/png{color}')
        procs.append(subprocess.Popen(['pdftocairo', '-png', '-scale-to-x', str(W), '-scale-to-y', str(H), f'{root}/{color}/v{color}.pdf', f'{root}/png{color}/p'],
                                      stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
    for p in procs: p.wait()
    get = lambda c: sorted(glob.glob(f'{root}/png{c}/p-*.png'), key=lambda f: int(f.rsplit('-', 1)[1][:-4]))
    pw, pb = get('FFFFFF'), get('000000')
    assert len(pw) == len(pb) == len(variants), (len(pw), len(pb), len(variants))
    cuts = []
    for j in range(len(variants)):
        t2, rels, part, extra = variants[j]
        iw = cv2.cvtColor(cv2.imread(pw[j], cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)
        if part == 'bg': cuts.append(dict(img=iw)); continue
        ib = cv2.cvtColor(cv2.imread(pb[j], cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB)
        a = 255 - (iw.astype(np.int16) - ib.astype(np.int16)).mean(2)
        a = np.clip(a, 0, 255).astype(np.uint8)
        # the page edge is soft in both drawings: take the edge from just inside it
        e = 3; a[:e] = a[e]; a[-e:] = a[-e - 1]; a[:, :e] = a[:, e:e + 1]; a[:, -e:] = a[:, -e - 1:-e]
        ib[:e] = ib[e]; ib[-e:] = ib[-e - 1]; ib[:, :e] = ib[:, e:e + 1]; ib[:, -e:] = ib[:, -e - 1:-e]
        ys, xs = np.nonzero(a > 3)
        if len(xs) == 0: cuts.append(None); continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        aa = a[y0:y1, x0:x1].astype(np.float32)[..., None] / 255
        col = np.where(aa > 0.01, ib[y0:y1, x0:x1].astype(np.float32) / np.maximum(aa, 0.01), 0)
        rgba = np.dstack([np.clip(col, 0, 255).astype(np.uint8), a[y0:y1, x0:x1]])
        center, box = extra
        if center: ox, oy = (W - box[2]) / 2, (H - box[3]) / 2
        else: ox, oy = (box[0], box[1]) if box else (0, 0)
        cuts.append(dict(rgba=rgba, dx=x0 - ox, dy=y0 - oy))
    pickle.dump(dict(W=W, H=H, slides=slides, cuts=cuts), open(root + '/layers.pkl', 'wb'))
    for color in ('FFFFFF', '000000'): shutil.rmtree(f'{root}/png{color}')
    return root + '/layers.pkl'

def write(root, x, variants, pres, prels, color):
    pres = copy.deepcopy(pres); prels = copy.deepcopy(prels)
    out = f'{root}/v{color}.pptx'; ct = etree.parse(x + '/[Content_Types].xml'); ctr = ct.getroot()
    sl = pres.find('.//p:sldIdLst', NS)
    for e in list(sl): sl.remove(e)
    for e in pres.getroot().iter(q('p14:sectionLst')): e.getparent().remove(e)
    pr = prels.getroot()
    for r in list(pr):
        if r.get('Type') == SLIDE_REL: pr.remove(r)
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        for j, (t2, rels, part, _) in enumerate(variants):
            if part != 'bg':
                t2.set('showMasterSp', '0'); c2 = t2.find('p:cSld', NS); b = c2.find('p:bg', NS)
                if b is not None: c2.remove(b)
                c2.insert(0, etree.fromstring('<p:bg xmlns:p="%s" xmlns:a="%s"><p:bgPr><a:solidFill><a:srgbClr val="%s"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>' % (NS['p'], NS['a'], color)))
            z.writestr(f'ppt/slides/v{j}.xml', etree.tostring(t2, xml_declaration=True, encoding='UTF-8', standalone=True))
            r2 = copy.deepcopy(rels)
            for r in list(r2):
                if r.get('Type', '').endswith('/notesSlide'): r2.remove(r)
            z.writestr(f'ppt/slides/_rels/v{j}.xml.rels', etree.tostring(r2, xml_declaration=True, encoding='UTF-8', standalone=True))
            etree.SubElement(sl, q('p:sldId'), {'id': str(256 + j), q('r:id'): f'rIdV{j}'})
            etree.SubElement(pr, q('rel:Relationship'), {'Id': f'rIdV{j}', 'Type': SLIDE_REL, 'Target': f'slides/v{j}.xml'})
            etree.SubElement(ctr, q('ct:Override'), {'PartName': f'/ppt/slides/v{j}.xml', 'ContentType': SLIDE_CT})
        for f in [os.path.join(d, fn) for d, _, fs in os.walk(x) for fn in fs]:
            a = os.path.relpath(f, x)
            if a in ('ppt/presentation.xml', 'ppt/_rels/presentation.xml.rels', '[Content_Types].xml'): continue
            z.write(f, a)
        z.writestr('ppt/presentation.xml', etree.tostring(pres, xml_declaration=True, encoding='UTF-8', standalone=True))
        z.writestr('ppt/_rels/presentation.xml.rels', etree.tostring(prels, xml_declaration=True, encoding='UTF-8', standalone=True))
        z.writestr('[Content_Types].xml', etree.tostring(ct, xml_declaration=True, encoding='UTF-8', standalone=True))

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2])
