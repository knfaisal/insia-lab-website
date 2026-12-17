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
VERSIONS = {15: (8, 6), 11: (6, 4)}    # name: (bars, call-to-action bar)


def grab(pg):
    png = pg.screenshot(clip={"x": 0, "y": 0, "width": 1080, "height": 1920})
    return cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR)


def render(name, browser):
    bars, cta = VERSIONS[name]
    L = bars * BAR
    wav = OUT / f"_music-{name}.wav"
    compose(bars, cta, str(wav))
    pg = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
    pg.goto(f"{(HERE / 'reel.html').as_uri()}?len={name}")
    pg.evaluate("window.ready")

    nx = int(XF * FPS)
    pre = []                            # frames at t = -0.5 ... -1/60: what the loop flows back into
    for k in range(nx):
        pg.evaluate(f"renderAt({-XF + k / FPS})"); pre.append(grab(pg).astype(np.float32))

    n = int(round(L * FPS))
    mp4 = OUT / f"reel-{'15s' if name == 15 else '11s'}-1080x1920.mp4"
    ff = subprocess.Popen([FFMPEG, "-y", "-loglevel", "error",
                           "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", str(FPS), "-i", "-",
                           "-i", str(wav),
                           "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-profile:v", "high", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(mp4)],
                          stdin=subprocess.PIPE)
    for i in range(n):
        t = i / FPS
        pg.evaluate(f"renderAt({t})")
        f = grab(pg)
        k = i - (n - nx)
        if k >= 0:                      # closed loop: crossfade into the pre-roll so frame n-1 flows into frame 0
            a = (k + 1) / nx; a = a * a * (3 - 2 * a)
            f = (f.astype(np.float32) * (1 - a) + pre[k] * a).astype(np.uint8)
        ff.stdin.write(f.tobytes())
        if i in (0, int(0.6 * FPS), int(2.4 * FPS), int((cta * BAR + 1.6) * FPS), n - 1):
            cv2.imwrite(str(OUT / f"_check-{name}-{i:04d}.png"), f)
    ff.stdin.close(); ff.wait()
    pg.close()
    if i == n - 1:
        cv2.imwrite(str(OUT / f"reel-{'15s' if name == 15 else '11s'}-cover.png"), grab_cover(browser, name, cta))
    print(f"reel {mp4.name}: {L:.2f}s, {n} frames, {mp4.stat().st_size // 1024} KB")


def grab_cover(browser, name, cta):
    """Thumbnail: the open-loop hook with "Here's the path", the most clickable frame on a profile grid."""
    pg = browser.new_page(viewport={"width": 1080, "height": 1920})
    pg.goto(f"{(HERE / 'reel.html').as_uri()}?len={name}"); pg.evaluate("window.ready")
    pg.evaluate("renderAt(0.9)")
    img = grab(pg); pg.close(); return img


if __name__ == "__main__":
    which = [int(a) for a in sys.argv[1:]] or [15, 11]
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge")
        for v in which:
            render(v, b)
        b.close()
