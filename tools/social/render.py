"""Render the INSIA Academy social creatives from tools/social/creative.html.

    python tools/social/render.py            # everything
    python tools/social/render.py posters    # posters only
    python tools/social/render.py video      # the 5-second short only

Output: Social/INSIA-Academy/ (git-ignored). Uses the installed Microsoft Edge through Playwright,
OpenCV's Windows Media Foundation backend for H.264 MP4, and OpenCV's QR encoder.
"""
import sys, pathlib, cv2, numpy as np
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / "tools" / "social" / "creative.html"
OUT = ROOT / "Social" / "INSIA-Academy"
OUT.mkdir(parents=True, exist_ok=True)
LINK = "https://www.insia-lab.com/join"

POSTERS = [  # name, w, h, theme, qr[, cover]
    ("01-square-post-1080x1080",        1080, 1080, "dark",  0),
    ("02-portrait-post-1080x1350",      1080, 1350, "dark",  0),
    ("03-story-1080x1920",              1080, 1920, "dark",  0),
    ("04-link-post-1200x628",           1200,  628, "dark",  0),
    ("05-facebook-cover-1640x624",      1640,  624, "dark",  0, 1),
    ("06-linkedin-banner-1584x396",     1584,  396, "dark",  0),
    ("07-print-poster-A4-dark",         2480, 3508, "dark",  1),
    ("08-print-poster-A4-light",        2480, 3508, "light", 1),
]


def make_qr():
    enc = cv2.QRCodeEncoder.create()
    m = enc.encode(LINK)                      # small grey-scale matrix, 0 = dark
    m = cv2.copyMakeBorder(m, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=255)   # quiet zone
    big = cv2.resize(m, (m.shape[1] * 20, m.shape[0] * 20), interpolation=cv2.INTER_NEAREST)
    cv2.imwrite(str(SRC.parent / "qr.png"), big)
    det = cv2.QRCodeDetector().detectAndDecode(big)[0]
    print("QR ->", det)
    assert det == LINK, "QR does not decode to the link"


def page_for(b, w, h, mode, theme="dark", qr=0, cover=0):
    pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
    pg.goto(f"{SRC.as_uri()}?w={w}&h={h}&mode={mode}&theme={theme}&qr={qr}&cover={cover}")
    pg.evaluate("window.ready")
    return pg


def posters(b):
    for name, w, h, theme, qr, *rest in POSTERS:
        pg = page_for(b, w, h, "poster", theme, qr, rest[0] if rest else 0)
        pg.evaluate("renderAt(2.2)")
        pg.wait_for_timeout(150)
        pg.locator("#stage").screenshot(path=str(OUT / f"{name}.png"))
        pg.close()
        print("poster", name)


def video(b, w=1080, h=1920, fps=30, seconds=5.0):
    pg = page_for(b, w, h, "video")
    path = OUT / "00-short-5s-1080x1920.mp4"
    vw = cv2.VideoWriter(str(path), cv2.CAP_MSMF, cv2.VideoWriter_fourcc(*"H264"), fps, (w, h))
    try:
        vw.set(cv2.VIDEOWRITER_PROP_QUALITY, 100)
    except Exception:
        pass
    assert vw.isOpened(), "H.264 writer did not open"
    n = int(fps * seconds)
    for i in range(n):
        t = i / fps
        pg.evaluate(f"renderAt({t})")
        png = pg.locator("#stage").screenshot()
        frame = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_COLOR)
        vw.write(frame)
        if i in (0, 12, 45, 75, 100, n - 1):
            cv2.imwrite(str(OUT / f"_frame-{i:03d}.png"), frame)
    vw.release()
    pg.close()
    print("video", path, path.stat().st_size // 1024, "KB")


if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "all"
    make_qr()
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge")
        if what in ("all", "posters"):
            posters(b)
        if what in ("all", "video"):
            video(b)
        b.close()
