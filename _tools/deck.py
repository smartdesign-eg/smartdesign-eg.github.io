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
from PIL import Image, ImageOps, features

ID, PPTX, OPTF, ROOT, PATCH = sys.argv[1:6]
OPTS = json.load(open(OPTF)) if os.path.exists(OPTF) else {}
TOOLS = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(TOOLS, 'show'))
WORK = os.environ.setdefault('SHOW_WORK', tempfile.mkdtemp(prefix='show_'))
import layers  # noqa: E402
from layers import NS, q, swap_names  # noqa: E402

assert re.fullmatch(r'[a-z0-9][a-z0-9-]{0,60}', ID), 'bad id'
IDS = [re.compile(r'(?<!\d)2\d{8}(?!\d)'), re.compile(r'(?<!\d)[23]\d{13}(?!\d)')]  # student IDs, national IDs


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


def clean_copy(src, dst):
    "a copy of the deck with the names and IDs hidden everywhere they can show (slides, layouts, masters, notes) and no author"
    x = tempfile.mkdtemp(prefix='deck_')
    with zipfile.ZipFile(src) as z: z.extractall(x)
    for f in glob.glob(x + '/ppt/slides/slide*.xml') + glob.glob(x + '/ppt/slideLayouts/*.xml') + glob.glob(x + '/ppt/slideMasters/*.xml') + glob.glob(x + '/ppt/notesSlides/*.xml'):
        t = etree.parse(f); hide(t); t.write(f, xml_declaration=True, encoding='UTF-8', standalone=True)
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
    shutil.move(tmp, os.path.join(ROOT, 'video', ID + '.mp4'))
    print('video', round(time.time() - t0), 's', flush=True)
    # 4) what changes in content.js: the presentation shows, with its pages, cover and video
    stamp = int(time.time() * 1000)
    patch = {'versions': {ID: stamp}, 'works': {ID: {'set': {'pages': len(keep)}, 'unset': ['wait', 'show', 'use']}},
             'remove_pages': {ID: len(keep)}, 'floaters': [ID]}
    json.dump(patch, open(PATCH, 'w'))
    print('done in', round(time.time() - t0), 's')


if __name__ == '__main__':
    main()
