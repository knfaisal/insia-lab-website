"""Render the INSIA Academy reels: beat-synced 1080x1920 video + original music, seamless loop.

    python tools/social/render_reel.py          # 15 s and 11.25 s versions
    python tools/social/render_reel.py 15       # one version

Needs: Microsoft Edge (via Playwright), ffmpeg with libx264 + aac (uses KMPlayer's bundled copy if
ffmpeg is not on PATH), numpy, scipy, opencv. Output: Social/INSIA-Academy/ (git-ignored).
"""
import sys, shutil, subprocess, pathlib, numpy as np, cv2
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from music import compose, BAR  # noqa: E402

ROOT = HERE.parents[1]
OUT = ROOT / "Social" / "INSIA-Academy"
OUT.mkdir(parents=True, exist_ok=True)
FFMPEG = shutil.which("ffmpeg") or r"C:\Program Files\KMPlayer 64X\LAVFilters64\ffmpeg.exe"
FPS, XF = 60, 0.5                      # 60 fps; last 0.5 s crossfades into the opening frame
SPECS = {   # page, bars, call-to-action bar, output name, cover time
    "15": dict(page="reel.html?len=15", bars=8, cta=6, out="reel-15s", cover=0.9),
    "11": dict(page="reel.html?len=11", bars=6, cta=4, out="reel-11s", cover=0.9),
    "promo": dict(page="promo.html", bars=8, cta=6, out="promo-15s", cover=1.35),
    # v2: face-free, 140 BPM trap/future-bass track (music2.py) + camera effects (vfx.py)
    # v3: paced 18.75 s version (128 BPM, 10 bars); sections and chords come from the page
    "promo3": dict(page="promo3.html", bars=10, cta=9, out="promo-v3-19s", cover=1.4, music="sections", bar=4 * 60 / 128, crf=18, xf=0.25),
    "promo2": dict(page="promo2.html", bars=8, cta=7, out="promo-v2-14s", cover=1.3, music="music2", bar=4 * 60 / 140, crf=18, xf=0.25),
}
VERSIONS = {15: (8, 6), 11: (6, 4)}    # kept for callers of grab_cover


def grab(pg):
    png = pg.screenshot(clip={"x": 0, "y": 0, "width": 1080, "height": 1920})
    return cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR)


def open_page(browser, spec):
    pg = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
    pg.goto((HERE / spec["page"].split("?")[0]).as_uri() + ("?" + spec["page"].split("?")[1] if "?" in spec["page"] else ""))
    pg.evaluate("window.ready")
    return pg


def render(key, browser):
    spec = SPECS[str(key)]
    bars, cta = spec["bars"], spec["cta"]
    L = bars * spec.get("bar", BAR)
    pg = open_page(browser, spec)
    sfx = pg.evaluate("window.SFX || null")              # sound-design cues defined next to the visuals
    cues = pg.evaluate("window.VFX || []")               # camera effects, applied per frame
    wav = OUT / f"_music-{spec['out']}.wav"
    if spec.get("music") == "music2":
        import music2; music2.compose(str(wav), sfx=sfx, bars=bars)
    elif spec.get("music") == "sections":
        import music2
        music2.compose_sections(str(wav), pg.evaluate("window.SECTIONS"), pg.evaluate("window.CHORDS"), pg.evaluate("window.BPM"), sfx=sfx)
    else:
        compose(bars, cta, str(wav), sfx=sfx)
    import vfx
    post = (lambda f, t, i: vfx.apply(f, t, cues, i)) if spec.get("music") in ("music2", "sections") else (lambda f, t, i: f)

    xf = spec.get("xf", XF); nx = int(xf * FPS)
    pre = []                            # frames at t = -0.5 ... -1/60: what the loop flows back into
    for k in range(nx):
        tp = -xf + k / FPS; pg.evaluate(f"renderAt({tp})"); pre.append(post(grab(pg), tp, 100000 + k).astype(np.float32))

    n = int(round(L * FPS))
    mp4 = OUT / f"{spec['out']}-1080x1920.mp4"
    ff = subprocess.Popen([FFMPEG, "-y", "-loglevel", "error",
                           "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", str(FPS), "-i", "-",
                           "-i", str(wav),
                           "-c:v", "libx264", "-preset", "slow", "-crf", str(spec.get("crf", 15)), "-profile:v", "high", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(mp4)],
                          stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS
        pg.evaluate(f"renderAt({t})")
        f = post(grab(pg), t, i)
        k = i - (n - nx)
        if k >= 0:                      # closed loop: crossfade into the pre-roll so frame n-1 flows into frame 0
            a = (k + 1) / nx; a = a * a * (3 - 2 * a)
            f = (f.astype(np.float32) * (1 - a) + pre[k] * a).astype(np.uint8)
        ff.stdin.write(f.tobytes())
    ff.stdin.close(); ff.wait()
    pg.close()
    pg = open_page(browser, spec); pg.evaluate(f"renderAt({spec['cover']})")
    cv2.imwrite(str(OUT / f"{spec['out']}-cover.png"), post(grab(pg), spec['cover'], 7)); pg.close()
    wav.replace(OUT / f"music-{spec['out']}.wav")
    print(f"{mp4.name}: {L:.2f}s, {n} frames, {mp4.stat().st_size // 1024} KB")


def grab_cover(browser, name, cta):
    """Thumbnail: the open-loop hook with "Here's the path", the most clickable frame on a profile grid."""
    pg = browser.new_page(viewport={"width": 1080, "height": 1920})
    pg.goto(f"{(HERE / 'reel.html').as_uri()}?len={name}"); pg.evaluate("window.ready")
    pg.evaluate("renderAt(0.9)")
    img = grab(pg); pg.close(); return img


if __name__ == "__main__":
    which = sys.argv[1:] or ["15", "11"]
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge")
        for v in which:
            render(v, b)
        b.close()
