"""Render the survey-launch posters and the link-preview image from tools/social/survey-poster.html.

    python tools/social/render_survey.py

Output: Social/INSIA-Academy/survey/ (posters) and assets/img/og/survey-1200x630.jpg (published:
the WhatsApp / Facebook / LinkedIn link-preview card for insia-lab.com/join).
"""
import pathlib, cv2
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SRC = HERE / "survey-poster.html"
OUT = ROOT / "Social" / "INSIA-Academy" / "survey"; OUT.mkdir(parents=True, exist_ok=True)
OG = ROOT / "assets" / "img" / "og"; OG.mkdir(parents=True, exist_ok=True)
QR_LINK = "https://www.insia-lab.com/join?s=qr"          # printed posters: tracked as "qr"

POSTERS = [  # name, w, h, theme, qr
    ("survey-01-portrait-1080x1350", 1080, 1350, "dark", 0),
    ("survey-02-square-1080x1080",   1080, 1080, "dark", 0),
    ("survey-03-story-1080x1920",    1080, 1920, "dark", 0),
    ("survey-04-link-1200x630",      1200,  630, "dark", 0),
    ("survey-01-portrait-1080x1350-white", 1080, 1350, "light", 0),
    ("survey-02-square-1080x1080-white",   1080, 1080, "light", 0),
    ("survey-03-story-1080x1920-white",    1080, 1920, "light", 0),
    ("survey-04-link-1200x630-white",      1200,  630, "light", 0),
    ("survey-05-print-A4-dark",      2480, 3508, "dark", 1),
    ("survey-06-print-A4-light",     2480, 3508, "light", 1),
]


def make_qr():
    m = cv2.QRCodeEncoder.create().encode(QR_LINK)
    m = cv2.copyMakeBorder(m, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=255)
    big = cv2.resize(m, (m.shape[1] * 20, m.shape[0] * 20), interpolation=cv2.INTER_NEAREST)
    cv2.imwrite(str(HERE / "qr-survey.png"), big)
    assert cv2.QRCodeDetector().detectAndDecode(big)[0] == QR_LINK
    print("QR ->", QR_LINK)


if __name__ == "__main__":
    make_qr()
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge")
        for name, w, h, theme, qr in POSTERS:
            pg = b.new_page(viewport={"width": w, "height": h})
            pg.goto(f"{SRC.as_uri()}?w={w}&h={h}&mode=poster&theme={theme}&qr={qr}")
            pg.evaluate("window.ready"); pg.evaluate("renderAt(2.4)"); pg.wait_for_timeout(150)
            path = OUT / f"{name}.png"
            pg.locator("#stage").screenshot(path=str(path)); pg.close()
            if name == "survey-04-link-1200x630":           # link-preview card: small JPEG for WhatsApp
                img = cv2.imread(str(path))
                cv2.imwrite(str(OG / "survey-1200x630.jpg"), img, [cv2.IMWRITE_JPEG_QUALITY, 86])
            print("poster", name)
    print("og", (OG / "survey-1200x630.jpg").stat().st_size // 1024, "KB")
