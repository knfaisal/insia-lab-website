"""Render the one-page course-modules overview (tools/social/modules-page.html).

    python tools/social/render_modules.py

Writes vector A4 PDFs + 300-dpi PNGs (white and dark) to Social/INSIA-Academy/survey-form-final/.
The QR code opens the survey and is tracked as ?s=mod.
"""
import pathlib, cv2
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parents[1] / "Social" / "INSIA-Academy" / "survey-form-final"; OUT.mkdir(parents=True, exist_ok=True)
LINK = "https://www.insia-lab.com/join?s=mod"

m = cv2.QRCodeEncoder.create().encode(LINK)
m = cv2.copyMakeBorder(m, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=255)
big = cv2.resize(m, (m.shape[1] * 16, m.shape[0] * 16), interpolation=cv2.INTER_NEAREST)
cv2.imwrite(str(HERE / "qr-modules.png"), big)
assert cv2.QRCodeDetector().detectAndDecode(big)[0] == LINK

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge")
    for theme, tag in (("light", "WHITE"), ("dark", "DARK")):
        pg = b.new_page(viewport={"width": 794, "height": 1123}, device_scale_factor=2480 / 794)
        pg.goto(f"{(HERE / 'modules-page.html').as_uri()}?theme={theme}"); pg.evaluate("window.ready"); pg.wait_for_timeout(200)
        base = OUT / f"07-Course-Modules-One-Page-A4-{tag}"
        pg.screenshot(path=str(base) + ".png", clip={"x": 0, "y": 0, "width": 794, "height": 1123})
        pg.emulate_media(media="print")
        pg.pdf(path=str(base) + ".pdf", format="A4", print_background=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        pg.close()
        print("modules", base.name)
    b.close()
