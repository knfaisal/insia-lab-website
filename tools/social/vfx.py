"""Per-frame camera effects for the promo (applied after each frame is captured).

cues: list of [t0, kind, dur, amount] from the page's window.VFX
    shake    amount = pixels          punch     amount = extra zoom (0.06 = 6 %)
    rgb      amount = channel split px glitch   amount = 1 (horizontal slice tears)
    flash    amount = 0..1 white      zoomblur  amount = zoom spread (0.12)
Always: vignette + fine film grain. Deterministic for a given frame index.
"""
import numpy as np, cv2

H, W = 1920, 1080
_yy, _xx = np.mgrid[0:H, 0:W].astype(np.float32)
_r = np.sqrt(((_xx - W / 2) / (W / 2)) ** 2 + ((_yy - H / 2) / (H / 2)) ** 2)
VIG = (1 - 0.3 * np.clip(_r - 0.55, 0, 1) ** 1.4)[..., None].astype(np.float32)


def _active(cues, t):
    out = {}
    for t0, kind, dur, amt in cues:
        d = t - t0
        if 0 <= d < dur:
            k = (1 - d / dur) ** 2
            out.setdefault(kind, []).append((amt * k, d))
    return out


def apply(frame, t, cues, idx, grain=2.6):
    a = _active(cues, t)
    f = frame.astype(np.float32)
    # geometry: punch zoom + shake
    s = 1 + sum(v for v, _ in a.get("punch", []))
    dx = dy = 0.0
    for v, d in a.get("shake", []):
        dx += v * (np.sin(d * 97 + idx * 0.7) * 0.7 + np.sin(d * 151) * 0.3)
        dy += v * (np.cos(d * 83 + idx * 1.3) * 0.7 + np.sin(d * 173) * 0.3)
    if s != 1 or dx or dy:
        M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, s); M[0, 2] += dx; M[1, 2] += dy
        f = cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    # zoom blur: average of progressively scaled copies
    zb = sum(v for v, _ in a.get("zoomblur", []))
    if zb > 0.004:
        acc = f.copy(); n = 6
        for i in range(1, n):
            sc = 1 + zb * i / n
            M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, sc)
            acc += cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        f = acc / n
    # RGB split (BGR order: shift red right, blue left)
    px = int(round(sum(v for v, _ in a.get("rgb", []))))
    if px:
        f[..., 2] = np.roll(f[..., 2], px, axis=1)
        f[..., 0] = np.roll(f[..., 0], -px, axis=1)
    # glitch: tear horizontal bands
    if a.get("glitch"):
        rng = np.random.default_rng(idx * 7919 + 13)
        for _ in range(9):
            y0 = int(rng.integers(0, H - 40)); h = int(rng.integers(12, 110))
            sh = int(rng.integers(-90, 90))
            f[y0:y0 + h] = np.roll(f[y0:y0 + h], sh, axis=1)
            if rng.random() < 0.5:                       # light colour fringe inside the tear
                f[y0:y0 + h, :, 2] = np.roll(f[y0:y0 + h, :, 2], 10, axis=1)
                f[y0:y0 + h, :, 0] = np.roll(f[y0:y0 + h, :, 0], -10, axis=1)
    # flash
    fl = min(1.0, sum(v for v, _ in a.get("flash", [])))
    if fl > 0:
        f = f + (255 - f) * fl
    # vignette + grain
    f *= VIG
    if grain:
        g = np.random.default_rng(idx // 2).standard_normal((H // 3, W // 3), dtype=np.float32) * grain   # coarse, every 2nd frame: keeps the file small
        f += cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)[..., None]
    return np.clip(f, 0, 255).astype(np.uint8)
