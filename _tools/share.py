"""Link pictures for each section (img/share/<section>.jpg, 1200x630) and the small pages that carry them
(<section>/index.html), so a section's link sent on WhatsApp or Facebook shows that section's own work.
Run from the site folder: python3 _tools/share.py   (needs Pillow with raqm, and node to read content.js)"""
import json, os, subprocess, sys, html
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SITE = "https://smartdesign-eg.github.io/"
W, H = 1200, 630

def content():
    js = ("const fs=require('fs');const vm=require('vm');const c={};vm.createContext(c);"
          "vm.runInContext(fs.readFileSync(process.argv[1],'utf8')+';this.out={WORKS,SECTIONS:typeof SECTIONS!=\"undefined\"?SECTIONS:[],VERSIONS:typeof VERSIONS!=\"undefined\"?VERSIONS:{}}',c);"
          "process.stdout.write(JSON.stringify(c.out))")
    return json.loads(subprocess.check_output(["node", "-e", js, os.path.join(ROOT, "content.js")]))

def font(name, size, wght=None):
    f = ImageFont.truetype(os.path.join(ROOT, "fonts", name + ".woff2"), size, layout_engine=ImageFont.Layout.RAQM)
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception: pass
    return f

def cover(w):
    d = os.path.join(ROOT, "img", "work", w["id"])
    for n in ("cover.webp", "mid.webp", "1.webp"):
        p = os.path.join(d, n)
        if os.path.exists(p): return Image.open(p).convert("RGB")
    src = w.get("src")
    if src and os.path.exists(os.path.join(ROOT, "img", "work", src, "1.webp")):
        return Image.open(os.path.join(ROOT, "img", "work", src, "1.webp")).convert("RGB")
    return None

def rounded(im, r):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.size[0] - 1, im.size[1] - 1), r, fill=255)
    out = im.convert("RGBA"); out.putalpha(m); return out

def card(im, box_h, angle, box_w=380):
    s = min(box_h / im.height, box_w / im.width)  # a tall page fits the height, a wide one the width
    im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    pad = 10
    fr = Image.new("RGB", (im.width + pad * 2, im.height + pad * 2), (245, 247, 246)); fr.paste(im, (pad, pad))
    fr = rounded(fr, 18)
    sh = Image.new("RGBA", (fr.width + 80, fr.height + 80), (0, 0, 0, 0))
    a = fr.split()[3].point(lambda v: v * 150 // 255)
    sh.paste((0, 0, 0, 255), (40, 52), a); sh = sh.filter(ImageFilter.GaussianBlur(18))
    sh.alpha_composite(fr, (40, 40))
    return sh.rotate(angle, resample=Image.BICUBIC, expand=True)

def make(sec, works):
    bg = Image.new("RGB", (W, H), (6, 27, 30)); d = ImageDraw.Draw(bg)
    for y in range(H):  # a soft vertical fade like the site's header
        t = y / H; d.line([(0, y), (W, y)], fill=(int(6 + 6 * t), int(27 + 20 * (1 - abs(t - .45) * 2)), int(30 + 18 * (1 - abs(t - .45) * 2))))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse((760, 40, 1180, 460), fill=(230, 185, 94, 60)); g.ellipse((-120, 160, 560, 760), fill=(63, 188, 176, 50))
    bg = Image.alpha_composite(bg.convert("RGBA"), glow.filter(ImageFilter.GaussianBlur(90)))
    # three of the section's own designs, fanned on the left
    ims = [c for c in (cover(w) for w in works[:3]) if c]
    spots = [(-7, 220, 330), (6, 450, 300), (-2, 335, 250)][:len(ims)]  # (angle, centre x, centre y); the first design lies on top
    for im, (ang, x, y) in zip(ims[::-1], spots[::-1]):
        c = card(im, 430, ang); bg.alpha_composite(c, (x - c.width // 2, y - c.height // 2))
    # the logo and the names on the right
    logo = Image.open(os.path.join(ROOT, "img", "logo.webp")).convert("RGBA").resize((200, 200), Image.LANCZOS)
    cx = 935
    bg.alpha_composite(logo, (cx - 100, 52))
    d = ImageDraw.Draw(bg)
    name = sec["ar"]
    f = font("alexandria", 64, 700)
    while d.textlength(name, font=f, direction="rtl") > 440 and f.size > 34: f = font("alexandria", f.size - 4, 700)
    d.text((cx, 330), name, font=f, fill=(242, 205, 128), anchor="mm", direction="rtl")
    # the site's own Cinzel holds only the letters the page uses, so the name is set in Lora here
    lf = ImageFont.truetype(os.path.join(ROOT, "_tools", "fonts", "Lora-Variable.ttf"), 46)
    try: lf.set_variation_by_axes([700])
    except Exception: pass
    d.text((cx, 410), "Smart Design", font=lf, fill=(236, 244, 242), anchor="mm")
    d.line((cx - 120, 452, cx + 120, 452), fill=(230, 185, 94), width=3)
    d.text((cx, 500), "اطلب تصميمك على واتساب", font=font("alexandria", 30, 500), fill=(160, 214, 206), anchor="mm", direction="rtl")
    d.text((cx, 572), "smartdesign-eg.github.io", font=font("alexandria", 24, 400), fill=(130, 165, 160), anchor="mm")
    return bg.convert("RGB")

PAGE = """<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{img}">
<meta property="og:image:secure_url" content="{img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{title}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Smart Design">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="ar_EG">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{to}">
<meta name="robots" content="noindex,follow">
<meta http-equiv="refresh" content="0;url={to}">
<script>location.replace("{to}")</script>
</head>
<body style="background:#061b1e;color:#ecf4f2;font-family:system-ui,sans-serif;text-align:center;padding:40px 16px">
<a href="{to}" style="color:#f2cd80">{title}</a>
</body>
</html>
"""

def main():
    D = content()
    secs = [s for s in D["SECTIONS"] if s.get("id") and not s.get("hidden")]
    os.makedirs(os.path.join(ROOT, "img", "share"), exist_ok=True)
    made = []
    for s in secs:
        k = s["id"]; works = [w for w in D["WORKS"] if w.get("cat") == k and not w.get("wait")]
        if not works: continue
        make(s, works).save(os.path.join(ROOT, "img", "share", k + ".jpg"), quality=84, optimize=True, progressive=True)
        n = len(works)
        desc = (s.get("descAr") or "") + (" · " if s.get("descAr") else "") + f"{n} من شغلنا في {s['ar']}. شوفه واطلب تصميمك على واتساب."
        v = str(int(os.path.getmtime(os.path.join(ROOT, "img", "share", k + ".jpg"))))
        page = PAGE.format(title=html.escape(f"{s['ar']} | Smart Design"), desc=html.escape(desc), img=f"{SITE}img/share/{k}.jpg?v={v}",
                           url=f"{SITE}{k}/", to=f"{SITE}#{k}")
        os.makedirs(os.path.join(ROOT, k), exist_ok=True)
        open(os.path.join(ROOT, k, "index.html"), "w", encoding="utf8").write(page)
        made.append(k)
    print(" ".join(made))

if __name__ == "__main__":
    main()
