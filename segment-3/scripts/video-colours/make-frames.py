# Scene pictures taken from the scene videos (18 December 2026), so the picture
# under a video looks like the video (same sharpness, same colours) and nothing
# changes when a clip ends and the picture is seen again.
#
#   python3 scripts/video-colours/make-frames.py      (after node scripts/make-scene-videos.mjs)
#
# Needs ffmpeg, numpy and opencv-python.
# - The scene picture is a frame of the scene's video (lined up and colour
#   matched by make-scene-videos.mjs).
# - The "puzzled" picture (the learner or Ananya looking puzzled) is that frame
#   with only the parts that are drawn differently (the face, the question mark)
#   taken from the painted puzzled picture, softened to the video's sharpness.
# - Ananya's practice picture is the last frame of her video, so her question
#   ends on the very picture that stays.
import subprocess, os, sys, numpy as np, cv2
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
V = os.path.join(ROOT, 'src/assets/video')
W, H = 1280, 720

def frame(video, last=False):
    tmp = os.path.join(ROOT, '_frame.png')
    args = ['ffmpeg', '-v', 'error', '-y'] + (['-sseof', '-0.08'] if last else []) + ['-i', os.path.join(V, video), '-frames:v', '1', tmp]
    subprocess.run(args, check=True)
    im = cv2.imread(tmp); os.remove(tmp)
    return im

def load(path):
    im = cv2.imread(path)
    if im is None:  # webp through ffmpeg
        tmp = os.path.join(ROOT, '_load.png'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, tmp], check=True); im = cv2.imread(tmp); os.remove(tmp)
    return cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)

def softness(still, video):
    # the blur that makes the painted picture as soft as the video (on edges both share)
    g = lambda im: cv2.Laplacian(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), cv2.CV_64F).var()
    target = g(video)
    best = min((abs(g(cv2.GaussianBlur(still, (0, 0), s)) - target), s) for s in np.arange(0.3, 2.01, 0.1))
    return best[1]

def save(im, path):
    cv2.imwrite(path, im, [cv2.IMWRITE_WEBP_QUALITY, 90])
    print('wrote', os.path.relpath(os.path.normpath(path), os.path.normpath(ROOT)), f'{os.path.getsize(path) // 1024} KB')

def puzzled(base_frame, still, puzzled_still, sigma):
    d = np.abs(puzzled_still.astype(int) - still.astype(int)).max(2).astype(np.uint8)
    m = (d > 22).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= 60: keep[lab == i] = 1   # real changes, not noise
    keep = cv2.dilate(keep, np.ones((15, 15), np.uint8))
    a = cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 5)[..., None]
    soft = cv2.GaussianBlur(puzzled_still, (0, 0), sigma)
    print(f'  puzzled parts: {keep.mean() * 100:.1f}% of the picture')
    return (soft * a + base_frame * (1 - a)).astype(np.uint8)

jobs = [
    ('bus', 'bus-clear.mp4', 'assets/bus-conductor/scene.png', 'assets/bus-conductor/scene-puzzled.webp', 'assets/bus-conductor'),
    ('market', 'market-clear.mp4', 'assets/market-shopkeeper/scene.png', 'assets/market-shopkeeper/scene-puzzled.webp', 'assets/market-shopkeeper'),
]
for name, video, still_p, puz_p, out in jobs:
    f = frame(video); s = load(os.path.join(ROOT, still_p)); p = load(os.path.join(ROOT, puz_p))
    sigma = softness(s, f); print(name, 'video softness: blur', round(sigma, 1))
    save(f, os.path.join(ROOT, out, 'scene-frame.webp'))
    save(puzzled(f, s, p, sigma), os.path.join(ROOT, out, 'scene-puzzled-frame.webp'))

ART = os.path.join(ROOT, 'src/assets/art/stage2')
f = frame('stage2/senior-clear.mp4'); s = load(os.path.join(ART, 'talk.webp')); p = load(os.path.join(ART, 'asks.webp'))
sigma = softness(s, f); print('corridor video softness: blur', round(sigma, 1))
save(f, os.path.join(ART, 'talk-frame.webp'))
save(puzzled(f, s, p, sigma), os.path.join(ART, 'asks-frame.webp'))
save(frame('stage2/ananya-ask.mp4', last=True), os.path.join(ART, 'asks-end-frame.webp'))
