#!/usr/bin/env python3
"""A show video made elsewhere (a screen recording of the deck, say) whose slides stand still between the changes:
each slide now drifts slowly closer while it is shown, a little to one side, and eases back during the change, where
the change itself hides it. Same length, same changes, nothing cut.

    python3 liven_video.py in.mp4 out.mp4
"""
import sys, subprocess, numpy as np, cv2, json

def ease(t):
    t = min(1.0, max(0.0, t)); return 4 * t ** 3 if t < .5 else 1 - (-2 * t + 2) ** 3 / 2

def probe(path):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,nb_frames', '-of', 'json', path], capture_output=True, text=True).stdout
    s = json.loads(o)['streams'][0]; a, b = s['r_frame_rate'].split('/')
    return s['width'], s['height'], float(a) / float(b)

def changes(path, fps):
    "frames where much of the picture changes, merged into stretches"
    W, H = 160, 90
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
    d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
    busy = np.convolve(d > 1.2, np.ones(int(fps * .3)), 'same') > 0
    out = []; i = 0; n = len(busy)
    while i < n:
        if busy[i]:
            j = i
            while j < n and busy[j]: j += 1
            if j - i >= fps * .4: out.append((i, j))
            i = j
        else: i += 1
    return out, len(f)

def main(src, dst, amp=.03):
    W, H, fps = probe(src); ch, n = changes(src, fps)
    # the drift's level (0 = as filmed, 1 = closest) for every frame: up through each still stretch, down through each change
    lvl = np.zeros(n); side = np.zeros(n); edges = [(0, 0)] + ch + [(n, n)]
    for k in range(len(edges) - 1):
        a, b = edges[k][1], edges[k + 1][0]  # a still stretch
        for i in range(a, b): lvl[i] = ease((i - a) / max(1, b - a)); side[i] = 1 if k % 2 else -1
        if k + 1 < len(edges) - 1:
            c, d = edges[k + 1]
            for i in range(c, d): lvl[i] = 1 - ease((i - c) / max(1, d - c)); side[i] = side[max(0, c - 1)]
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst], stdin=subprocess.PIPE)
    sz = W * H * 3; i = 0
    while True:
        b = dec.stdout.read(sz)
        if len(b) < sz: break
        fr = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        L = lvl[min(i, n - 1)]; s = 1 + amp * L; dx = side[min(i, n - 1)] * W * amp * .2 * L
        M = np.float32([[s, 0, (1 - s) * W / 2 + dx], [0, s, (1 - s) * H / 2]])
        enc.stdin.write(cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT).tobytes()); i += 1
    enc.stdin.close(); enc.wait(); dec.wait()
    print('changes', [(round(a / fps, 1), round(b / fps, 1)) for a, b in ch], 'frames', i)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
