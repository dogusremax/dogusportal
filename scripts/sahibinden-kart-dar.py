#!/usr/bin/env python3
"""Telefon uyumlu dar sahibinden kartı (350 px genişlik). kart.py'deki yardımcıları kullanır.
Çıktı: <id>.svg (vektör, her ekranda keskin), <id>.png (350 genişlik), <id>@3x.png (indirme için).
Kullanım: python3 dar.py <repo_kok> <cikti> [id ...]"""
import os, sys, json, cairosvg
from PIL import Image
import importlib.util as _u, os as _o
def _yukle(ad, dosya):
    s = _u.spec_from_file_location(ad, _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), dosya)); m = _u.module_from_spec(s); s.loader.exec_module(m); return m
K = _yukle("kart", "sahibinden-kart.py")

DW, DH = 350, 446
OUT_W = int(os.environ.get("KART_GEN", "390"))
OUT_H = round(DH * OUT_W / DW)

def qr_net(url, x, y, hedef):
    """Modüller 1x çıktıda tam piksele oturur (bulanık kenar olmaz)."""
    import segno, math
    sc = OUT_W / DW
    m = segno.make(url, error="m", micro=False).matrix
    n = len(m)
    pm = max(1, int(hedef * sc // n))          # modül başına tam piksel
    mod = pm / sc
    boy = mod * n
    ox = math.floor((x + (hedef - boy) / 2) * sc) / sc
    oy = math.floor((y + (hedef - boy) / 2) * sc) / sc
    p = []
    for r, sat in enumerate(m):
        c = 0
        while c < n:
            if sat[c]:
                b = c
                while c < n and sat[c]: c += 1
                p.append("M%.4f %.4fh%.4fv%.4fh-%.4fz" % (ox + b * mod, oy + r * mod, (c - b) * mod, mod, (c - b) * mod))
            else:
                c += 1
    return '<path d="%s" fill="%s" shape-rendering="crispEdges"/>' % ("".join(p), K.LACI)

OFIS_TEL = "0216 315 15 15"

def svg_dar(kok, k, logo_uri):
    kid, ad, soyad, cep, posta, ig, unvan = k
    UST, GOV_ALT, BILGI_ALT = 46, 256, 392
    o = ['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="%d" height="%d" viewBox="0 0 %d %d">' % (OUT_W, OUT_H, DW, DH)]
    o.append('<defs><linearGradient id="ust" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>'
             '<linearGradient id="alt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0E1C40"/><stop offset="1" stop-color="#08112A"/></linearGradient>'
             '<linearGradient id="pan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7E1D9"/><stop offset="1" stop-color="#D6CDC1"/></linearGradient></defs>' % (K.KIRMIZI, K.KIRMIZI_KOYU))
    o.append('<rect width="%d" height="%d" fill="%s"/>' % (DW, DH, K.ZEMIN))
    # çapraz panel
    x1, x2 = 214, 178
    o.append('<path d="M%d %d L%d %d L%d %d L%d %d Z" fill="url(#pan)"/>' % (x1, UST, DW, UST, DW, GOV_ALT, x2, GOV_ALT))
    o.append('<path d="M%d %d L%d %d" stroke="%s" stroke-width="1.4"/>' % (x1 - 9, UST, x2 - 9, GOV_ALT, K.KIRMIZI))
    # portre
    norm = os.environ.get("PORTRE_NORM", os.path.join(kok, "assets/sahibinden-kart/portre"))
    if norm and os.path.exists(os.path.join(norm, kid + ".png")):
        # ortak ölçek: göz-çene 26 px, göz çizgisi gövdenin 62 px altında, yüz x=268'de
        nim = Image.open(os.path.join(norm, kid + ".png")).convert("RGBA")
        o.append('<image x="173" y="%d" width="190" height="%d" xlink:href="%s"/>' % (UST, GOV_ALT - UST, K.png_uri(nim)))
    else:
        im, asp, _ = K.portre(kok, kid, 190, 200)
        ph = 200; pw = ph * asp
        if pw > 190: pw, ph = 190, 190 / asp
        px = 268 - pw / 2
        o.append('<image x="%.1f" y="%.1f" width="%.1f" height="%.1f" xlink:href="%s" preserveAspectRatio="xMidYMax meet"/>' % (px, GOV_ALT - ph, pw, ph, K.png_uri(im)))
    # üst bant
    o.append('<rect width="%d" height="%d" fill="url(#ust)"/>' % (DW, UST))
    lh = 25; lw = lh * 519 / 187
    o.append('<image x="16" y="%.1f" width="%.1f" height="%d" xlink:href="%s"/>' % ((UST - lh) / 2, lw, lh, logo_uri))
    cta = "DİĞER İLANLARIMIZ İÇİN TIKLAYIN"
    cf, bh = 9.4, 26
    alan = DW - 16 - (16 + lw + 14)
    while K.genislik(cta, "RHD-700.ttf", cf, 0.7) + 50 > alan and cf > 7.5: cf -= 0.1
    cw = K.genislik(cta, "RHD-700.ttf", cf, 0.7)
    bw = cw + 50
    bx, byy = DW - 16 - bw, (UST - bh) / 2
    global BUTON
    BUTON = (bx, byy, bw, bh)
    o.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%d" rx="%.1f" fill="#000000" fill-opacity="0.18" transform="translate(0 1.5)"/>' % (bx, byy, bw, bh, bh / 2))
    o.append('<rect x="%.1f" y="%.1f" width="%.1f" height="%d" rx="%.1f" fill="#FFFFFF"/>' % (bx, byy, bw, bh, bh / 2))
    o.append('<text x="%.1f" y="%.1f" font-family="Red Hat Display Bold" font-size="%.2f" letter-spacing="0.7" fill="%s">%s</text>' % (bx + 13, UST / 2 + cf * 0.36, cf, K.KIRMIZI, K.esc(cta)))
    okx = bx + bw - 15
    o.append('<g fill="%s"><circle cx="%.1f" cy="%.1f" r="7"/></g><path d="M%.1f %.1f l2.6 2.6 -2.6 2.6" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' % (K.KIRMIZI, okx, UST / 2, okx - 1, UST / 2 - 2.6))
    # isim
    sx, maxw = 16, 158
    ad_u, soy_u = K.tr_upper(ad), K.tr_upper(soyad)
    fs = 26.0
    while fs > 15 and max(K.genislik(ad_u, "RHD-300.ttf", fs, fs * 0.14), K.genislik(soy_u, "RHD-800.ttf", fs, fs * 0.08)) > maxw:
        fs -= 0.5
    ny = 88
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Display Light" font-size="%.1f" letter-spacing="%.2f" fill="%s">%s</text>' % (sx - 1, ny, fs, fs * 0.14, K.YAZI, K.esc(ad_u)))
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Display ExtraBold" font-size="%.1f" letter-spacing="%.2f" fill="%s">%s</text>' % (sx - 1, ny + fs * 1.06, fs, fs * 0.08, K.KIRMIZI, K.esc(soy_u)))
    # unvan
    uy = ny + fs * 1.06 + 18
    unv = K.tr_upper(unvan or "Gayrimenkul Danışmanı")
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Text Bold" font-size="7.9" letter-spacing="1.25" fill="%s">%s</text>' % (sx, uy, K.GRI, K.esc(unv)))
    # davet cümlesi (satır satır, sütun genişliğine sarılır)
    cumle = "Emlak Konut Yeni Fikirtepe\u2019deki tüm satılık ve kiralık seçenekler için beni arayabilirsiniz."
    cf, cs, cw_max = 10.8, 14.2, 152
    kelime, satirlar_c, s0 = cumle.split(" "), [], ""
    for w in kelime:
        t = (s0 + " " + w).strip()
        if K.genislik(t, "RHT-500.ttf", cf) <= cw_max: s0 = t
        else: satirlar_c.append(s0); s0 = w
    satirlar_c.append(s0)
    cy0 = uy + 19
    for n, t in enumerate(satirlar_c):
        o.append('<text x="%d" y="%.1f" font-family="Red Hat Text Medium" font-size="%.1f" fill="%s">%s</text>' % (sx, cy0 + n * cs, cf, K.YAZI, K.esc(t)))
    # slogan
    sy0 = GOV_ALT - 30
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Display Medium" font-size="12" fill="%s">Yeni Fikirtepe\u2019nin</text>' % (sx, sy0, K.YAZI))
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Display Bold" font-size="12" fill="%s">Gayrimenkul Merkezi</text>' % (sx, sy0 + 15, K.KIRMIZI))
    # bilgi bandı
    o.append('<rect x="0" y="%d" width="%d" height="%d" fill="#FFFFFF"/>' % (GOV_ALT, DW, BILGI_ALT - GOV_ALT))
    o.append('<rect x="0" y="%d" width="%d" height="1" fill="#E3DDD5"/>' % (GOV_ALT, DW))
    satir = [("posta", "%s@remaxdogus.com.tr" % posta), ("ig", "@" + ig), ("konum", K.ADRES)]
    for i, (t, m) in enumerate(satir):
        cy = GOV_ALT + 36 + i * 32
        ik = K.ikon(t, 0, 0)
        o.append('<g transform="translate(%.1f %.1f) scale(0.72)">%s</g>' % (sx + 10, cy, ik))
        f = 12.0
        while K.genislik(m, "RHT-500.ttf", f) > 186 and f > 10: f -= 0.25
        o.append('<text x="%d" y="%.1f" font-family="Red Hat Text Medium" font-size="%.2f" fill="%s">%s</text>' % (sx + 28, cy + f * 0.35, f, K.YAZI, K.esc(m)))
    # karekod
    qk, qx, qy = 96, DW - 16 - 96, GOV_ALT + 14
    o.append('<rect x="%d" y="%d" width="%d" height="%d" rx="4" fill="#FFFFFF" stroke="#E3DDD5" stroke-width="0.8"/>' % (qx, qy, qk, qk))
    o.append(qr_net("https://www.instagram.com/%s/" % ig, qx + 5, qy + 5, qk - 10))
    L = 9
    for (x0, y0, dx, dy) in [(qx - 3, qy - 3, 1, 1), (qx + qk + 3, qy - 3, -1, 1), (qx - 3, qy + qk + 3, 1, -1), (qx + qk + 3, qy + qk + 3, -1, -1)]:
        o.append('<path d="M%.1f %.1f v%.1f M%.1f %.1f h%.1f" stroke="%s" stroke-width="1.2" fill="none"/>' % (x0, y0, dy * L, x0, y0, dx * L, K.KIRMIZI))
    cap = "KAREKODU OKUTUN"
    cw = K.genislik(cap, "RHT-700.ttf", 7, 1.5)
    o.append('<text x="%.1f" y="%d" font-family="Red Hat Text Bold" font-size="7" letter-spacing="1.5" fill="%s">%s</text>' % (qx + qk / 2 - cw / 2, qy + qk + 14, K.KIRMIZI, cap))
    # alt bant
    o.append('<rect x="0" y="%d" width="%d" height="%d" fill="url(#alt)"/>' % (BILGI_ALT, DW, DH - BILGI_ALT))
    o.append('<rect x="0" y="%d" width="%d" height="1.5" fill="%s"/>' % (BILGI_ALT, DW, K.KIRMIZI))
    by = BILGI_ALT + (DH - BILGI_ALT) / 2 + 1
    web = OFIS_TEL
    wf = 16
    ww = K.genislik(web, "RHD-700.ttf", wf, 1.2)
    o.append('<text x="%.1f" y="%.1f" font-family="Red Hat Display Bold" font-size="%d" letter-spacing="1.2" fill="#FFFFFF">%s</text>' % ((DW - ww) / 2, by + wf * 0.35, wf, web))
    o.append('</svg>')
    return "".join(o), cw

def main():
    kok, cikti = sys.argv[1], sys.argv[2]
    sec = set(sys.argv[3:])
    os.makedirs(cikti, exist_ok=True)
    logo_uri = K.png_uri(Image.open(os.path.join(kok, "assets/dogus-logo.png")).convert("RGBA"))
    for k in K.KISILER:
        if sec and k[0] not in sec: continue
        svg, cw = svg_dar(kok, k, logo_uri)
        b = svg.encode()
        cairosvg.svg2svg(bytestring=b, write_to=os.path.join(cikti, k[0] + ".svg"))
        cairosvg.svg2png(bytestring=b, write_to=os.path.join(cikti, k[0] + ".png"), output_width=OUT_W, output_height=OUT_H)
        cairosvg.svg2png(bytestring=b, write_to=os.path.join(cikti, k[0] + "@2x.png"), output_width=OUT_W * 2, output_height=OUT_H * 2)
        print("ok", k[0], "cta", round(cw))

if __name__ == "__main__":
    main()
