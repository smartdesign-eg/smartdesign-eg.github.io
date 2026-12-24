#!/usr/bin/env python3
"""Watches a finished show video the way a person would: does anything stand still for a while, and does each change
between two slides move (shapes travelling), rather than only fading from one picture to the next?

    python3 check.py video.mp4 [changes.json]

changes.json (written by morph4.make): [[start s, end s], ...] for each change. Without it, only standing still is checked.
Prints one JSON line: {"still": [[at, for], ...], "fades": [change numbers that only fade], "flow": [...], "ok": bool}
"""
import sys, json, subprocess, numpy as np, cv2

FPS = 10; W, H = 320, 180


def frames(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps={FPS},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W)


def check(path, changes=None, still_for=.7, end_skip=1.2):
    f = frames(path); n = len(f)
    d = np.abs(np.diff(f.astype(np.int16), axis=0)).mean(axis=(1, 2))
    # standing still: under a twentieth of a grey level on average between two tenths of a second
    still = []; run = 0
    for i, x in enumerate(list(d) + [99]):
        if x < .05 and i < n - 1 - end_skip * FPS: run += 1
        else:
            if run >= still_for * FPS: still.append([round((i - run) / FPS, 1), round(run / FPS, 1)])
            run = 0
    if changes == 'auto':  # a video from somewhere else: its changes are the stretches where much of the picture changes
        changes = []; run = 0
        for i, x in enumerate(list(d) + [0]):
            if x > 1.5: run += 1
            else:
                if run >= 4: changes.append([(i - run) / FPS, i / FPS])
                run = 0
    fades = []; flow = []
    for c, (a, b) in enumerate(changes or []):
        i0, i1 = int(a * FPS), min(n - 1, int(b * FPS) + 1)
        mags = []
        for i in range(i0, i1):
            fl = cv2.calcOpticalFlowFarneback(f[i], f[i + 1], None, .5, 3, 15, 3, 5, 1.2, 0)
            m = np.hypot(fl[..., 0], fl[..., 1]); ch = np.abs(f[i + 1].astype(np.int16) - f[i]) > 3
            mags.append(float(np.percentile(m[ch], 90)) if ch.mean() > .002 else 0.0)
        top = float(np.mean(sorted(mags)[-3:])) if mags else 0.0
        flow.append(round(top, 2))
        if top < 1.5: fades.append(c + 1)  # under 1.5 px a tenth of a second at 320 px wide: nothing really travels
    return {'still': still, 'fades': fades, 'flow': flow, 'ok': not still and not fades}


if __name__ == '__main__':
    a = sys.argv[2] if len(sys.argv) > 2 else None; ch = 'auto' if a == 'auto' else json.loads(a) if a and a.startswith('[') else json.load(open(a)) if a else None
    print(json.dumps(check(sys.argv[1], ch)))
