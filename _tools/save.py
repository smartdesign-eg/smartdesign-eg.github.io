#!/usr/bin/env python3
"""Puts the automatic builder's work on the site.

Each try starts from the newest site on GitHub, lays the new files on it, writes the changes into content.js with the
control panel's own code, redraws the section pictures that need it, and pushes. If someone published in the meantime
(from the panel, say), the push is refused and it starts again from their version, so nobody's change is lost.

    python3 _tools/save.py <site folder> --msg "..." [--overlay DIR] [--patch FILE] [--pictures] [--need-work ID]
"""
import argparse, json, os, shutil, subprocess, sys, time

ap = argparse.ArgumentParser()
ap.add_argument('site'); ap.add_argument('--msg', required=True); ap.add_argument('--overlay'); ap.add_argument('--patch')
ap.add_argument('--pictures', action='store_true'); ap.add_argument('--need-work')
A = ap.parse_args()
SITE = os.path.abspath(A.site)
TOOLS = os.path.dirname(os.path.abspath(__file__))


def git(*a, check=True):
    return subprocess.run(['git', '-C', SITE, *a], check=check, capture_output=True, text=True)


def has_work(i):
    r = subprocess.run(['node', os.path.join(TOOLS, 'site.js'), 'read', SITE], capture_output=True, text=True, check=True)
    return any(w['id'] == i for w in json.loads(r.stdout)['WORKS'])


git('config', 'user.name', 'Smart Design builder')
git('config', 'user.email', '41898282+github-actions[bot]@users.noreply.github.com')
for attempt in range(1, 9):
    git('fetch', '-q', 'origin', 'main')
    git('reset', '-q', '--hard', 'origin/main')
    if A.need_work and not has_work(A.need_work):
        if attempt < 8:
            print('the presentation is not in content.js yet, waiting', flush=True); time.sleep(25); continue
        print('the presentation was removed from the site meanwhile: nothing to publish'); sys.exit(0)
    if A.overlay:
        for d, _, fs in os.walk(A.overlay):
            for f in fs:
                src = os.path.join(d, f); dst = os.path.join(SITE, os.path.relpath(src, A.overlay))
                os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(src, dst)
    if A.patch:
        P = json.load(open(A.patch))
        for i, n in P.get('remove_pages', {}).items():  # pages an older version of this presentation had beyond the new last page
            d = os.path.join(SITE, 'img/work', i)
            for f in os.listdir(d) if os.path.isdir(d) else []:
                if f[:-5].isdigit() and f.endswith('.webp') and int(f[:-5]) > n: os.remove(os.path.join(d, f))
        r = subprocess.run(['node', os.path.join(TOOLS, 'site.js'), 'write', SITE], stdin=open(A.patch), capture_output=True, text=True)
        if r.returncode: sys.exit(r.stderr)
    if A.pictures:
        subprocess.run([sys.executable, os.path.join(TOOLS, 'pictures.py'), SITE], check=True)
        # each design's own link page and its picture (a failure here never stops the publish)
        subprocess.run([sys.executable, os.path.join(TOOLS, 'share.py'), SITE, '--designs'], check=False)
    git('add', '-A', '--', 'img', 'video', 'content.js', 'index.html', '_tools/state.json', 'd')
    if git('diff', '--cached', '--quiet', check=False).returncode == 0:
        print('nothing changed'); sys.exit(0)
    git('commit', '-q', '-m', A.msg)
    r = git('push', '-q', 'origin', 'HEAD:main', check=False)
    if r.returncode == 0:
        print('published on try', attempt); sys.exit(0)
    print('the site changed meanwhile, trying again:', r.stderr.strip()[:200], flush=True)
    time.sleep(5 * attempt)
sys.exit('could not publish')
