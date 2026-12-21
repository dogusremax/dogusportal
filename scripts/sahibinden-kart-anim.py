#!/usr/bin/env python3
"""Dar karta fare tıklama animasyonu (APNG, .png uzantılı). Kullanım: python3 anim.py <repo_kok> <cikti> [id ...]"""
import io, os, sys, math, cairosvg
from PIL import Image
import importlib.util as _u, os as _o
def _yukle(ad, dosya):
    s = _u.spec_from_file_location(ad, _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), dosya)); m = _u.module_from_spec(s); s.loader.exec_module(m); return m
K = _yukle("kart", "sahibinden-kart.py")
D = _yukle("dar", "sahibinden-kart-dar.py")

FPS = 25
N = 62

def ease(t): return 1 - (1 - t) ** 3

OK = "M0 0 L0 17 L4.3 13.2 L7.3 20 L10.2 18.8 L7.2 12.2 L12.6 12.2 Z"

def katman(t, i, bx, by, bw, bh, sc_out):
    """i: kare no. SVG katmanı (şeffaf), tasarım koordinatlarında."""
    tx, ty = bx + bw * 0.58, by + bh * 0.62          # tıklama noktası
    sx, sy = bx + bw * 0.30, by + 74                 # başlangıç
    o = []
    # konum
    if i < 16:
        e = ease(i / 15.0); cx, cy = sx + (tx - sx) * e, sy + (ty - sy) * e
    else:
        cx, cy = tx, ty
    bas = 16 <= i <= 20
    s = 0.86 if bas else 1.0
    # buton basılma gölgesi
    if bas:
        o.append('<rect x="%.2f" y="%.2f" width="%.2f" height="%.2f" rx="%.2f" fill="#7A0A1C" fill-opacity="0.14"/>' % (bx, by, bw, bh, bh / 2))
    # dalga
    if 17 <= i <= 40:
        p = (i - 17) / 23.0
        r = 3 + 34 * ease(p)
        a = 0.55 * (1 - p)
        o.append('<circle cx="%.2f" cy="%.2f" r="%.2f" fill="none" stroke="#C8102E" stroke-width="%.2f" stroke-opacity="%.3f"/>' % (tx, ty, r, 1.6 + 1.2 * (1 - p), a))
        o.append('<circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s" fill-opacity="%.3f"/>' % (tx, ty, r * 0.55, K.KIRMIZI, 0.18 * (1 - p)))
    # imleç saydamlığı
    if i < 4: op = i / 4.0
    elif i > 46: op = max(0.0, 1 - (i - 46) / 8.0)
    else: op = 1.0
    if op > 0:
        o.append('<g transform="translate(%.2f %.2f) scale(%.3f)" opacity="%.3f">'
                 '<path d="%s" transform="translate(0.8 1.4)" fill="#000000" fill-opacity="0.28"/>'
                 '<path d="%s" fill="#101522" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/></g>' % (cx, cy, 0.95 * s, op, OK, OK))
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d">%s</svg>'
            % (D.OUT_W, D.OUT_H, D.DW, D.DH, "".join(o)))

def main():
    kok, cikti = sys.argv[1], sys.argv[2]
    sec = set(sys.argv[3:])
    os.makedirs(cikti, exist_ok=True)
    logo_uri = K.png_uri(Image.open(os.path.join(kok, "assets/dogus-logo.png")).convert("RGBA"))
    for k in K.KISILER:
        if sec and k[0] not in sec: continue
        svg, _ = D.svg_dar(kok, k, logo_uri)
        taban = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=svg.encode(), output_width=D.OUT_W, output_height=D.OUT_H))).convert("RGBA")
        bx, by, bw, bh = D.BUTON
        kareler, sure = [], []
        for i in range(N):
            ust = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=katman(0, i, bx, by, bw, bh, 1).encode(), output_width=D.OUT_W, output_height=D.OUT_H))).convert("RGBA")
            f = taban.copy(); f.alpha_composite(ust)
            kareler.append(f.convert("RGB"))
            sure.append(1000 // FPS)
        sure[-1] = 900
        yol = os.path.join(cikti, k[0] + ".png")
        kareler[0].save(yol, save_all=True, append_images=kareler[1:], duration=sure, loop=0, optimize=True, default_image=False)
        print("ok", k[0], os.path.getsize(yol))

if __name__ == "__main__":
    main()
