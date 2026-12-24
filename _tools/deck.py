#!/usr/bin/env python3
"""A PowerPoint added from the control panel becomes a presentation on the site, like the others:
its slides as pages (names written as Smart Design, student IDs as 12345678), a cover, and the show video
(the slides with their own animations, Morph between them, a living background where a slide has no motion).

    python3 _tools/deck.py <id> <deck.pptx> <options.json> <out folder> <patch.json>

The new files go to <out folder> (laid on the site later by save.py), the changes for content.js to <patch.json>.

options: {"names": ["names to hide", ...], "skip": [slide numbers left out]}
"""
import json, os, re, sys, shutil, subprocess, tempfile, time, zipfile, glob
from lxml import etree
from PIL import Image, ImageOps, ImageFont, features

ID, PPTX, OPTF, ROOT, PATCH = sys.argv[1:6]
OPTS = json.load(open(OPTF)) if os.path.exists(OPTF) else {}
TOOLS = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(TOOLS, 'show'))
WORK = os.environ.setdefault('SHOW_WORK', tempfile.mkdtemp(prefix='show_'))
import layers  # noqa: E402
from layers import NS, q, swap_names  # noqa: E402

assert re.fullmatch(r'[a-z0-9][a-z0-9-]{0,60}', ID), 'bad id'
IDS = [re.compile(r'(?<![\d.,/])(?:\d{7,10}|[23]\d{13})(?![\d,/]|\.\d)')]  # student IDs (7 to 10 digits alone), national IDs; the panel's rule


def variants(names):
    out = set()
    for n in names:
        n = re.sub(r'\s+', ' ', str(n)).strip()
        if len(n) < 3: continue
        out |= {n, n.title(), n.upper(), n.lower(), n.capitalize()}
    return sorted(out, key=len, reverse=True)


NAMES = variants(OPTS.get('names') or [])


def slide_order(x):
    pres = etree.parse(x + '/ppt/presentation.xml')
    rels = etree.parse(x + '/ppt/_rels/presentation.xml.rels')
    rid = {r.get('Id'): r.get('Target') for r in rels.getroot()}
    return [rid[s.get(q('r:id'))] for s in pres.find('.//p:sldIdLst', NS)]


def hide(tree):
    "names become Smart Design, IDs 12345678, in every paragraph"
    for p in tree.iter(q('a:p')):
        if NAMES: swap_names(p, NAMES)
        for t in p.iter(q('a:t')):
            if t.text:
                for r in IDS: t.text = r.sub('12345678', t.text)


AR = re.compile('[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]')
FONTS = os.path.join(TOOLS, 'fonts')
_arabic_ok = {}


def speaks_arabic(face):
    "is this font installed here with Arabic letters in it? (most Office fonts are not, on the builder)"
    if not face or face.startswith('+'): return False
    if face not in _arabic_ok:
        r = subprocess.run(['fc-list', face.replace(':', ' ') + ':charset=0627', 'family'], capture_output=True, text=True)
        _arabic_ok[face] = bool(r.stdout.strip())
    return _arabic_ok[face]


_tw = {}


def tw(weight, pt):
    k = (weight, round(pt * 2) / 2)
    if k not in _tw:
        f = os.path.join(FONTS, {'Tajawal Medium': 'Tajawal-500.ttf', 'Tajawal ExtraBold': 'Tajawal-800.ttf'}.get(weight, 'Tajawal-700.ttf'))
        _tw[k] = ImageFont.truetype(f, max(1, int(k[1] * 10)), layout_engine=ImageFont.Layout.RAQM if features.check('raqm') else ImageFont.Layout.BASIC)
    return _tw[k]


def arabic_fonts(tree):
    """Arabic writing in a font the builder lacks (Palatino, Arial, Canva fonts…) would fall back to a plain font:
    it is written in Tajawal instead, the weight kept, and a box whose writing then no longer fits is made a little smaller,
    the way the older presentations were fixed by hand. Returns how many runs changed."""
    n = 0
    for sp in tree.iter(q('p:sp')):
        body = sp.find('p:txBody', NS)
        if body is None: continue
        changed = False
        for r in body.iter(q('a:r')):
            t = r.find('a:t', NS)
            if t is None or not t.text or not AR.search(t.text): continue
            pr = r.find('a:rPr', NS)
            if pr is None: pr = etree.SubElement(r, q('a:rPr')); r.remove(pr); r.insert(0, pr)
            faces = [e.get('typeface') for e in (pr.find('a:latin', NS), pr.find('a:cs', NS)) if e is not None]
            if any(speaks_arabic(f) for f in faces): continue
            heavy = any(re.search(r'black|heavy|extra ?bold|ultra', f or '', re.I) for f in faces)
            bold = pr.get('b') == '1' or heavy or any(re.search(r'bold|semi', f or '', re.I) for f in faces)
            face = 'Tajawal ExtraBold' if heavy else 'Tajawal' if bold else 'Tajawal Medium'
            for tag in ('latin', 'cs'):
                e = pr.find('a:' + tag, NS)
                if e is None:
                    e = etree.Element(q('a:' + tag))
                    # the schema order inside rPr: ln, fills, effects, highlight, … latin, ea, cs, sym, hlinkClick …
                    after = [x for x in pr if etree.QName(x).localname in ('ln', 'noFill', 'solidFill', 'gradFill', 'blipFill', 'pattFill', 'grpFill', 'effectLst', 'effectDag', 'highlight', 'uLnTx', 'uLn', 'uFillTx', 'uFill', 'latin', 'ea')]
                    if after: after[-1].addnext(e)
                    else: pr.insert(0, e)
                e.set('typeface', face)
            n += 1; changed = True
        if changed: fit_box(sp, body)
    return n


def fit_box(sp, body):
    ext = sp.find('p:spPr/a:xfrm/a:ext', NS)
    if ext is None: return
    pr = body.find('a:bodyPr', NS)
    ins = lambda k, d: int(pr.get(k, d)) / 12700 if pr is not None else d / 12700
    bw = int(ext.get('cx')) / 12700 - ins('lIns', 91440) - ins('rIns', 91440)
    bh = int(ext.get('cy')) / 12700 - ins('tIns', 45720) - ins('bIns', 45720)
    grows = pr is not None and pr.find('a:spAutoFit', NS) is not None
    if bw <= 10: return
    paras = []; lead = []
    for p in body.findall('a:p', NS):
        sp_ = p.find('a:pPr/a:lnSpc/a:spcPts', NS); pc = p.find('a:pPr/a:lnSpc/a:spcPct', NS)
        lead.append(('pt', int(sp_.get('val')) / 100) if sp_ is not None else ('k', int(pc.get('val')) / 100000) if pc is not None else ('k', 1.0))
        runs = []
        for r in p.findall('a:r', NS):
            t = r.find('a:t', NS); pr2 = r.find('a:rPr', NS)
            if t is None or not t.text: continue
            sz = int(pr2.get('sz')) / 100 if pr2 is not None and pr2.get('sz') else None
            cs = pr2.find('a:cs', NS) if pr2 is not None else None
            runs.append((t.text, sz, cs.get('typeface') if cs is not None else 'Tajawal'))
        if runs: paras.append(runs)
        else: lead.pop()
    if not paras or any(sz is None for runs in paras for _, sz, _ in runs): return  # sizes from the layout: leave it

    def need(k):
        h = 0; wide = 0
        for runs, (kind, v) in zip(paras, lead):
            sz = max(s for _, s, _ in runs) * k; face = runs[0][2]
            words = ''.join(x for x, _, _ in runs).split(' '); cur = ''; lines = 1
            for w in words:
                wide = max(wide, tw(face, sz).getlength(w) / 10)
                t2 = (cur + ' ' + w).strip()
                if tw(face, sz).getlength(t2) / 10 > bw * .92 and cur: lines += 1; cur = w  # LibreOffice breaks a little before the edge
                else: cur = t2
            h += lines * (v * k if kind == 'pt' else sz * 1.22 * v)
        return h, wide

    k = 1.0
    while k > .6:
        h, wide = need(k)
        # a box that grows with its writing still has the height its designer gave it: one line stays one line
        if wide <= bw * 1.02 and h <= bh * 1.04 + (2 if grows else 0): break
        k -= .02
    if k < .999:
        for r in body.iter(q('a:rPr')):
            if r.get('sz'): r.set('sz', str(int(int(r.get('sz')) * k)))
        for e in body.iter(q('a:spcPts')):
            if e.getparent() is not None and etree.QName(e.getparent()).localname == 'lnSpc': e.set('val', str(int(int(e.get('val')) * k)))


def clean_copy(src, dst):
    "a copy of the deck with the names and IDs hidden everywhere they can show (slides, layouts, masters, notes) and no author"
    x = tempfile.mkdtemp(prefix='deck_')
    with zipfile.ZipFile(src) as z: z.extractall(x)
    for f in glob.glob(x + '/ppt/slides/slide*.xml') + glob.glob(x + '/ppt/slideLayouts/*.xml') + glob.glob(x + '/ppt/slideMasters/*.xml') + glob.glob(x + '/ppt/notesSlides/*.xml'):
        t = etree.parse(f); hide(t)
        if '/notesSlides/' not in f: arabic_fonts(t)
        t.write(f, xml_declaration=True, encoding='UTF-8', standalone=True)
    core = x + '/docProps/core.xml'
    if os.path.exists(core):
        t = etree.parse(core)
        for el in t.getroot():
            if etree.QName(el).localname in ('creator', 'lastModifiedBy', 'title', 'subject', 'keywords', 'description'): el.text = 'Smart Design' if etree.QName(el).localname in ('creator', 'lastModifiedBy') else ''
        t.write(core, xml_declaration=True, encoding='UTF-8', standalone=True)
    for f in glob.glob(x + '/ppt/comments/*.xml'): os.remove(f)
    with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as z:
        # [Content_Types].xml first, as Office writes it
        files = [os.path.join(d, f) for d, _, fs in os.walk(x) for f in fs]  # os.walk, not glob: glob skips _rels/.rels
        for f in sorted(files, key=lambda f: (not f.endswith('[Content_Types].xml'), f)): z.write(f, os.path.relpath(f, x))
    order = slide_order(x)
    shutil.rmtree(x, ignore_errors=True)
    return len(order)


def site_save(im, p, landscape=True):
    lim = 1200 if landscape else 900
    k = min(1, lim / im.width, (1.9e6 / (im.width * im.height)) ** .5)
    if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(p, quality=78, method=6)


def main():
    t0 = time.time()
    clean = os.path.join(WORK, ID + '.pptx')
    n = clean_copy(PPTX, clean)
    skip = {int(s) for s in OPTS.get('skip') or [] if str(s).isdigit()}
    keep = [k for k in range(1, n + 1) if k not in skip] or list(range(1, n + 1))
    print(ID, n, 'slides, keeping', keep, flush=True)
    # 1) the pages: the whole deck drawn once by LibreOffice
    pdfdir = os.path.join(WORK, 'pdf'); os.makedirs(pdfdir, exist_ok=True)
    subprocess.run(['soffice', '--headless', f'-env:UserInstallation=file://{WORK}/lo_pages', '--convert-to', 'pdf', '--outdir', pdfdir, clean],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)
    pdf = os.path.join(pdfdir, ID + '.pdf')
    png = os.path.join(WORK, 'png'); os.makedirs(png, exist_ok=True)
    subprocess.run(['pdftocairo', '-png', '-scale-to', '1800', pdf, png + '/p'], check=True, timeout=900)
    shots = sorted(glob.glob(png + '/p-*.png'), key=lambda f: int(f.rsplit('-', 1)[1][:-4]))
    assert len(shots) == n, (len(shots), n)
    out = os.path.join(ROOT, 'img/work', ID); os.makedirs(out, exist_ok=True)
    for i, k in enumerate(keep, 1):
        im = Image.open(shots[k - 1]).convert('RGB'); site_save(im, f'{out}/{i}.webp', im.width >= im.height)
    # 2) the cover: the first slide, the size of a card
    first = Image.open(shots[keep[0] - 1]).convert('RGB')
    cov = ImageOps.fit(first, (600, 338), Image.LANCZOS, centering=(.5, 0))
    cov.save(out + '/cover.webp', quality=76, method=6)
    if features.check('avif'): cov.save(out + '/cover.avif', quality=54, speed=4)
    elif os.path.exists(out + '/cover.avif'): os.remove(out + '/cover.avif')
    print('pages and cover', round(time.time() - t0), 's', flush=True)
    # 3) the show video: the deck cut into its pieces, then filmed with Morph between the slides
    names = {k: NAMES for k in keep} if NAMES else None
    layers.build(ID, clean, keep=keep, names=names)
    import morph4
    os.makedirs(os.path.join(ROOT, 'video'), exist_ok=True)
    tmp = os.path.join(WORK, ID + '.mp4')
    morph4.make(ID, tmp)
    # watched like a person would: a stretch that stands still gets the slow drift; a change that only fades is reported
    import check, liven_video
    seen = check.check(tmp, json.load(open(tmp + '.changes.json')))
    if seen['still']:
        print('still stretches', seen['still'], '-> slow drift added', flush=True)
        liven_video.main(tmp, tmp + '.live.mp4'); os.replace(tmp + '.live.mp4', tmp)
        seen = check.check(tmp, json.load(open(tmp + '.changes.json')))
    print('check', json.dumps(seen), flush=True)
    shutil.move(tmp, os.path.join(ROOT, 'video', ID + '.mp4'))
    print('video', round(time.time() - t0), 's', flush=True)
    # 4) what changes in content.js: the presentation shows, with its pages, cover and video
    stamp = int(time.time() * 1000)
    # what the check found goes with the work, so the control panel can say it (and is taken off once a run is clean)
    bad = []
    if seen['still']: bad.append('still:' + ','.join(f'{a}s' for a, _ in seen['still']))
    if seen['fades']: bad.append('fade:' + ','.join(str(c) for c in seen['fades']))
    work = {'set': {'pages': len(keep)}, 'unset': ['wait', 'show', 'use']}
    if bad: work['set']['chk'] = ' '.join(bad)
    else: work['unset'].append('chk')
    patch = {'versions': {ID: stamp}, 'works': {ID: work},
             'remove_pages': {ID: len(keep)}, 'floaters': [ID]}
    json.dump(patch, open(PATCH, 'w'))
    print('done in', round(time.time() - t0), 's')


RATIO = {'team': 10 / 7, 'posters': 1 / 2, 'flyers': 3 / 4, 'brochures': 24 / 17, 'cards': 4 / 3, 'labels': 4 / 3, 'boxes': 4 / 3, 'slides': 16 / 9,
         'research': 10 / 13, 'video': 8 / 5, 'logos': 8 / 5}  # the cards' shapes, as the control panel has them


def card_cover(img, cat):
    "the card's picture, made the way the control panel makes it (the first page, filling the card from its top; a very wide one on a soft board)"
    r = RATIO.get(cat, 4 / 3); W = 640 if r >= 1 else 420; H = round(W / r); ir = img.width / img.height
    if ir > r * 1.3:
        cv = Image.new('RGB', (W, H), '#cfe4ec'); w = int(W * .92); h = int(w / ir)
        cv.paste(img.resize((w, h), Image.LANCZOS), ((W - w) // 2, (H - h) // 2)); return cv
    k = max(W / img.width, H / img.height); im = img.resize((round(img.width * k), round(img.height * k)), Image.LANCZOS)
    x = (im.width - W) // 2; return im.crop((x, 0, x + W, H))


def main_doc():
    "a Word file: its pages (names already written over on the phone; IDs once more here), the card's picture, no video"
    t0 = time.time(); cat = OPTS.get('cat') or 'research'
    x = tempfile.mkdtemp(prefix='doc_')
    with zipfile.ZipFile(PPTX) as z: z.extractall(x)
    W_ = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
    for f in glob.glob(x + '/word/*.xml'):
        t = etree.parse(f); ch = False
        for e in t.iter('{%s}t' % W_):
            if e.text:
                n = e.text
                for r in IDS: n = r.sub('12345678', n)
                if n != e.text: e.text = n; ch = True
        if ch: t.write(f, xml_declaration=True, encoding='UTF-8', standalone=True)
    clean = os.path.join(WORK, ID + '.docx')
    with zipfile.ZipFile(clean, 'w', zipfile.ZIP_DEFLATED) as z:
        files = [os.path.join(d, f) for d, _, fs in os.walk(x) for f in fs]
        for f in sorted(files, key=lambda f: (not f.endswith('[Content_Types].xml'), f)): z.write(f, os.path.relpath(f, x))
    shutil.rmtree(x, ignore_errors=True)
    pdfdir = os.path.join(WORK, 'pdf'); os.makedirs(pdfdir, exist_ok=True)
    subprocess.run(['soffice', '--headless', f'-env:UserInstallation=file://{WORK}/lo_pages', '--convert-to', 'pdf', '--outdir', pdfdir, clean],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)
    png = os.path.join(WORK, 'png'); os.makedirs(png, exist_ok=True)
    subprocess.run(['pdftocairo', '-png', '-scale-to', '2000', os.path.join(pdfdir, ID + '.pdf'), png + '/p'], check=True, timeout=900)
    shots = sorted(glob.glob(png + '/p-*.png'), key=lambda f: int(f.rsplit('-', 1)[1][:-4])); n = len(shots)
    skip = {int(s) for s in OPTS.get('skip') or [] if str(s).isdigit()}
    keep = [k for k in range(1, n + 1) if k not in skip] or list(range(1, n + 1))
    out = os.path.join(ROOT, 'img/work', ID); os.makedirs(out, exist_ok=True)
    for i, k in enumerate(keep, 1):
        im = Image.open(shots[k - 1]).convert('RGB'); s_ = min(1, 1400 / im.width, 3400 / im.height)  # the panel's size for a page
        if s_ < 1: im = im.resize((round(im.width * s_), round(im.height * s_)), Image.LANCZOS)
        im.save(f'{out}/{i}.webp', quality=82, method=6)
    cov = card_cover(Image.open(shots[keep[0] - 1]).convert('RGB'), cat)
    cov.save(out + '/cover.webp', quality=80, method=6)
    k_ = min(1, 300 / max(cov.size)); cov.resize((round(cov.width * k_), round(cov.height * k_)), Image.LANCZOS).save(out + '/orb.webp', quality=82, method=6)
    k_ = min(1, 440 / cov.height); (cov.resize((round(cov.width * k_), round(cov.height * k_)), Image.LANCZOS) if k_ < 1 else cov).save(out + '/mid.webp', quality=82, method=6)
    if os.path.exists(out + '/cover.avif'): os.remove(out + '/cover.avif')
    print(ID, n, 'pages, keeping', keep, round(time.time() - t0), 's', flush=True)
    patch = {'versions': {ID: int(time.time() * 1000)}, 'works': {ID: {'set': {'pages': len(keep)}, 'unset': ['wait', 'use', 'chk']}},
             'remove_pages': {ID: len(keep)}, 'floaters': [ID]}
    json.dump(patch, open(PATCH, 'w'))


if __name__ == '__main__':
    if PPTX.lower().endswith('.docx') or OPTS.get('kind') == 'docx': main_doc()
    else: main()
