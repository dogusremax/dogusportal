#!/usr/bin/env python3
"""sahibinden açıklama kartı üretici (RE/MAX Doğuş).

Her danışman için 766x694 (1x, sahibinden'de görünen boyut) ve 1532x1388 (2x) PNG üretir.
Kart tamamen vektör SVG olarak kurulur, cairosvg ile hedef boyutta doğrudan çizilir
(büyütme/küçültme yok, yazılar keskin kalır). Karekod, danışmanın Instagram adresine gider.

Kullanım: python3 kart.py <repo_kok> <cikti_klasoru> [id ...]
"""
import base64, io, json, os, sys
import segno, cairosvg
from PIL import Image, ImageFont

W, H = 766, 694
KIRMIZI = "#C8102E"
KIRMIZI_KOYU = "#9E0B22"
LACI = "#0B1633"
ZEMIN = "#F5F2EE"
YAZI = "#171A22"
GRI = "#5C616C"

FONT_DIR = os.path.expanduser("~/.local/share/fonts")

# id, ad, soyad, cep, e-posta kullanıcı adı, instagram, unvan
KISILER = [
    ("ozlem_varol", "Özlem", "Varol", "0533 624 85 98", "ozlem", "varol.ozlem", "Gayrimenkul Danışmanı"),
    ("gamze", "Gamze", "Yetkin", "0538 354 41 65", "gamze", "gamze.remaxdogus", "Gayrimenkul Danışmanı"),
    ("irem", "İrem Aleyna", "Tetik", "0546 281 91 77", "irem", "irem.remaxdogus", "Gayrimenkul Danışmanı"),
    ("aysegul_alpay", "Ayşegül", "Alpay", "0532 456 79 56", "aysegul", "aysegulalpay", "Gayrimenkul Danışmanı"),
    ("aysun", "Aysun", "Yılmaz", "0532 363 35 54", "aysun", "aysunorhanofficial", "Gayrimenkul Danışmanı"),
    ("orhan", "Orhan", "Özazman", "0533 436 19 95", "orhan", "aysunorhanofficial", "Gayrimenkul Danışmanı"),
    ("evsen", "Evşen", "Özazman", "0532 518 11 67", "evsen", "evsenremax", "Gayrimenkul Danışmanı"),
    ("gizem", "Gizem", "Gök", "0507 097 74 31", "gizem", "gizemmm.remaxdogus", "Gayrimenkul Danışmanı"),
    ("ismet", "İsmet", "Aydın", "0555 843 28 68", "ismet", "ismetaydintr", "Gayrimenkul Danışmanı"),
]

ADRES = "Nuhoğlu Yenitepe 2. Etap"
WEB = "yenifikirtepeburada.com"
UST_YAZI = "TÜM İLANLARIMIZ İÇİN LÜTFEN TIKLAYIN"


def tr_upper(s):
    return s.replace("i", "İ").replace("ı", "I").upper()


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


_fcache = {}
def font(fn, size):
    k = (fn, size)
    if k not in _fcache:
        _fcache[k] = ImageFont.truetype(os.path.join(FONT_DIR, fn), size)
    return _fcache[k]


def genislik(text, fn, size, ls=0.0):
    f = font(fn, 200)
    w = f.getlength(text) * size / 200.0
    return w + ls * max(len(text) - 1, 0)


def png_uri(im, fmt="PNG"):
    b = io.BytesIO()
    im.save(b, fmt, optimize=True)
    return "data:image/%s;base64,%s" % (fmt.lower(), base64.b64encode(b.getvalue()).decode())


# ── ikonlar (24x24 tasarım alanı; Material Icons yolları, Apache 2.0) ──
IK_TEL = "M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"
IK_POSTA = "M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"
IK_KONUM = "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"


def ikon(tur, cx, cy, r=14):
    """Kırmızı ince halka içinde kırmızı simge."""
    s = 0.6  # 24 → ~14.4 px simge
    o = '<circle cx="%.1f" cy="%.1f" r="%.1f" fill="#FFFFFF" stroke="%s" stroke-width="1.2"/>' % (cx, cy, r, KIRMIZI)
    tx, ty = cx - 12 * s, cy - 12 * s
    if tur == "ig":
        o += ('<g transform="translate(%.2f %.2f) scale(%.3f)" fill="none" stroke="%s" stroke-width="2.3">'
              '<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2"/><circle cx="12" cy="12" r="4.2"/>'
              '</g><circle cx="%.2f" cy="%.2f" r="%.2f" fill="%s"/>') % (tx, ty, s, KIRMIZI, tx + 17.3 * s, ty + 6.7 * s, 1.35 * s, KIRMIZI)
    else:
        d = {"tel": IK_TEL, "posta": IK_POSTA, "konum": IK_KONUM}[tur]
        o += '<path transform="translate(%.2f %.2f) scale(%.3f)" d="%s" fill="%s"/>' % (tx, ty, s, d, KIRMIZI)
    return o


def qr_svg(url, x, y, hedef):
    q = segno.make(url, error="m", micro=False)
    m = q.matrix
    n = len(m)
    mod = max(1, hedef // n)          # tam sayı modül → 1x'te keskin kenar
    boy = mod * n
    ox, oy = x + (hedef - boy) // 2, y + (hedef - boy) // 2
    parca = []
    for r, satir in enumerate(m):
        c = 0
        while c < n:
            if satir[c]:
                b = c
                while c < n and satir[c]:
                    c += 1
                parca.append("M%d %dh%dv%dh-%dz" % (ox + b * mod, oy + r * mod, (c - b) * mod, mod, (c - b) * mod))
            else:
                c += 1
    return '<path d="%s" fill="%s" shape-rendering="crispEdges"/>' % ("".join(parca), LACI)


def portre(kok, kid, kutu_w, kutu_h):
    yol = os.path.join(kok, "assets/ekip/%s.png" % kid)
    ozel = os.environ.get("PORTRE_DIR")
    if ozel and os.path.exists(os.path.join(ozel, "%s.png" % kid)):
        yol = os.path.join(ozel, "%s.png" % kid)
    im = Image.open(yol).convert("RGBA")
    bb = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    if bb:
        im = im.crop(bb)
    # yükseklik kutuya; çok genişse genişliğe sığdır
    oran = min(kutu_h / im.height, kutu_w / im.width)
    # 2x çizime yetecek çözünürlükte gömülür (kaynak izin verdiği kadar)
    hw, hh = int(im.width * oran * float(os.environ.get("PORTRE_KAT", "2"))), int(im.height * oran * float(os.environ.get("PORTRE_KAT", "2")))
    if hw < im.width:
        im = im.resize((hw, hh), Image.LANCZOS)
    return im, im.width / im.height, oran


def svg_kart(kok, k, logo_uri):
    kid, ad, soyad, cep, posta, ig, unvan = k
    UST_H, ALT_H = 72, 64
    gov_ust, gov_alt = UST_H, H - ALT_H
    o = ['<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="%d" height="%d" viewBox="0 0 %d %d">' % (W, H, W, H)]
    o.append('<defs>'
             '<linearGradient id="ust" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>'
             '<linearGradient id="alt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0E1C40"/><stop offset="1" stop-color="#08112A"/></linearGradient>'
             '<linearGradient id="kemer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6DFD6"/><stop offset="1" stop-color="#D3C9BC"/></linearGradient>'
             '<radialGradient id="isik" cx="0.22" cy="0.35" r="0.7"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.9"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>'
             '</defs>' % (KIRMIZI, KIRMIZI_KOYU))
    # zemin
    o.append('<rect width="%d" height="%d" fill="%s"/>' % (W, H, ZEMIN))
    o.append('<rect x="0" y="%d" width="%d" height="%d" fill="url(#isik)"/>' % (gov_ust, W, gov_alt - gov_ust))

    # portre arkası (KART_ARKA: lacivert | spot | capraz | kemer)
    kx, kw = 432, 300
    arka = os.environ.get("KART_ARKA", "capraz")
    if arka == "lacivert":
        # sağ yarı: kenardan kenara koyu lacivert alan, başın arkasında yumuşak ışık, ince kırmızı dikey çizgi
        bx = 410
        o.append('<defs><radialGradient id="spot" cx="0.5" cy="0.32" r="0.62"><stop offset="0" stop-color="#2C3E6E"/><stop offset="0.55" stop-color="#14224A"/><stop offset="1" stop-color="#0A1430"/></radialGradient></defs>')
        o.append('<rect x="%d" y="%d" width="%d" height="%d" fill="url(#spot)"/>' % (bx, gov_ust, W - bx, gov_alt - gov_ust))
        o.append('<rect x="%d" y="%d" width="3" height="%d" fill="%s"/>' % (bx, gov_ust, gov_alt - gov_ust, KIRMIZI))
        for i in range(7):
            yy = gov_ust + 40 + i * 74
            o.append('<path d="M%d %d h%d" stroke="#FFFFFF" stroke-opacity="0.045" stroke-width="1"/>' % (bx + 3, yy, W - bx))
    elif arka == "spot":
        # açık zemin, başın arkasında büyük yumuşak gri daire, sağ altta ince kırmızı çeyrek yay
        cx, cy = kx + kw / 2, 300
        o.append('<defs><radialGradient id="spot" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#E4DED6"/><stop offset="0.7" stop-color="#E9E4DD"/><stop offset="1" stop-color="#F5F2EE" stop-opacity="0"/></radialGradient></defs>')
        o.append('<circle cx="%.1f" cy="%.1f" r="250" fill="url(#spot)"/>' % (cx, cy))
        o.append('<circle cx="%.1f" cy="%.1f" r="196" fill="none" stroke="#D9D1C6" stroke-width="1"/>' % (cx, cy))
    elif arka == "capraz":
        # sağda eğik kesimli taş rengi panel, kesim boyunca ince kırmızı çizgi
        x1, x2 = 470, 400
        o.append('<defs><linearGradient id="pan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7E1D9"/><stop offset="1" stop-color="#D6CDC1"/></linearGradient></defs>')
        o.append('<path d="M%d %d L%d %d L%d %d L%d %d Z" fill="url(#pan)"/>' % (x1, gov_ust, W, gov_ust, W, gov_alt, x2, gov_alt))
        o.append('<path d="M%d %d L%d %d" stroke="%s" stroke-width="2.2"/>' % (x1 - 16, gov_ust, x2 - 16, gov_alt, KIRMIZI))
    else:
        ky = 112
        r = kw / 2
        kemer = "M%d %d V%.1f A%.1f %.1f 0 0 1 %d %.1f V%d Z" % (kx, gov_alt, ky + r, r, r, kx + kw, ky + r, gov_alt)
        o.append('<path d="%s" fill="url(#kemer)"/>' % kemer)
        ox = 12
        kemer2 = "M%d %d V%.1f A%.1f %.1f 0 0 1 %d %.1f V%d" % (kx + ox, gov_alt, ky - ox + r, r, r, kx + kw + ox, ky - ox + r, gov_alt)
        o.append('<path d="%s" fill="none" stroke="%s" stroke-width="1.1" stroke-opacity="0.55"/>' % (kemer2, KIRMIZI))

    im, asp, _ = portre(kok, kid, 380, gov_alt - 92)
    ph = gov_alt - 92
    pw = ph * asp
    if pw > 380:
        pw, ph = 380, 380 / asp
    px = kx + kw / 2 - pw / 2
    py = gov_alt - ph
    o.append('<image x="%.1f" y="%.1f" width="%.1f" height="%.1f" xlink:href="%s" preserveAspectRatio="xMidYMax meet"/>' % (px, py, pw, ph, png_uri(im)))

    # üst bant
    o.append('<rect width="%d" height="%d" fill="url(#ust)"/>' % (W, UST_H))
    lh = 42
    lw = lh * 519 / 187
    o.append('<image x="26" y="%.1f" width="%.1f" height="%d" xlink:href="%s"/>' % ((UST_H - lh) / 2, lw, lh, logo_uri))
    fs, ls = 14.5, 2.1
    tw = genislik(UST_YAZI, "RHD-700.ttf", fs, ls)
    # sağda ok işareti
    okx = W - 34
    o.append('<g fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'
             '<circle cx="%.1f" cy="%.1f" r="11" stroke-opacity="0.55" stroke-width="1.1"/>'
             '<path d="M%.1f %.1f l4 4 -4 4"/></g>' % (okx, UST_H / 2, okx - 1.5, UST_H / 2 - 4))
    o.append('<text x="%.1f" y="%.1f" font-family="Red Hat Display Bold" font-size="%.1f" letter-spacing="%.1f" fill="#FFFFFF">%s</text>'
             % (okx - 22 - tw, UST_H / 2 + fs * 0.36, fs, ls, esc(UST_YAZI)))

    # sol sütun
    sx = 46
    # karekod kutusu
    qy = 104
    qk = 144
    o.append('<rect x="%d" y="%d" width="%d" height="%d" rx="6" fill="#FFFFFF" stroke="#E3DDD5" stroke-width="1"/>' % (sx, qy, qk, qk))
    o.append(qr_svg("https://www.instagram.com/%s/" % ig, sx + 8, qy + 8, qk - 16))
    # köşe vurguları
    c, L = KIRMIZI, 14
    for (x0, y0, dx, dy) in [(sx - 5, qy - 5, 1, 1), (sx + qk + 5, qy - 5, -1, 1), (sx - 5, qy + qk + 5, 1, -1), (sx + qk + 5, qy + qk + 5, -1, -1)]:
        o.append('<path d="M%.1f %.1f v%.1f M%.1f %.1f h%.1f" stroke="%s" stroke-width="1.6" fill="none"/>' % (x0, y0, dy * L, x0, y0, dx * L, c))
    tx = sx + qk + 22
    o.append('<text x="%d" y="%d" font-family="Red Hat Text Bold" font-size="10.5" letter-spacing="2.6" fill="%s">KAREKODU OKUTUN</text>' % (tx, qy + 44, KIRMIZI))
    o.append('<text x="%d" y="%d" font-family="Red Hat Display SemiBold" font-size="17" fill="%s">Instagram\'da</text>' % (tx, qy + 68, YAZI))
    o.append('<text x="%d" y="%d" font-family="Red Hat Display SemiBold" font-size="17" fill="%s">takip edin</text>' % (tx, qy + 89, YAZI))

    # isim
    maxw = 330
    ad_u, soy_u = tr_upper(ad), tr_upper(soyad)
    fs = 42.0
    while fs > 26 and max(genislik(ad_u, "RHD-300.ttf", fs, fs * 0.17), genislik(soy_u, "RHD-800.ttf", fs, fs * 0.11)) > maxw:
        fs -= 1
    ny = 318
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Display Light" font-size="%.1f" letter-spacing="%.2f" fill="%s">%s</text>' % (sx - 2, ny, fs, fs * 0.17, YAZI, esc(ad_u)))
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Display ExtraBold" font-size="%.1f" letter-spacing="%.2f" fill="%s">%s</text>' % (sx - 2, ny + fs * 1.08, fs, fs * 0.11, KIRMIZI, esc(soy_u)))
    uy = ny + fs * 1.08 + 30
    o.append('<rect x="%d" y="%.1f" width="26" height="2" fill="%s"/>' % (sx, uy - 4.5, KIRMIZI))
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Text SemiBold" font-size="11.5" letter-spacing="3.2" fill="%s">%s</text>' % (sx + 38, uy, GRI, esc(tr_upper(unvan))))

    # iletişim
    satirlar = [("tel", cep), ("posta", "%s@remaxdogus.com.tr" % posta), ("ig", "@" + ig), ("konum", ADRES)]
    y0 = uy + 42
    for i, (t, metin) in enumerate(satirlar):
        cy = y0 + i * 38
        o.append(ikon(t, sx + 14, cy))
        fsz = 17
        while genislik(metin, "RHT-500.ttf", fsz) > maxw - 40 and fsz > 13:
            fsz -= 0.5
        o.append('<text x="%d" y="%.1f" font-family="Red Hat Text Medium" font-size="%.1f" fill="%s">%s</text>' % (sx + 40, cy + fsz * 0.35, fsz, YAZI, esc(metin)))

    # alt bant
    o.append('<rect x="0" y="%d" width="%d" height="%d" fill="url(#alt)"/>' % (gov_alt, W, ALT_H))
    o.append('<rect x="0" y="%d" width="%d" height="2" fill="%s"/>' % (gov_alt, W, KIRMIZI))
    my = gov_alt + ALT_H / 2 + 1
    o.append('<g fill="none" stroke="#FFFFFF" stroke-opacity="0.85" stroke-width="1.2">'
             '<circle cx="%.1f" cy="%.1f" r="8.5"/><ellipse cx="%.1f" cy="%.1f" rx="3.6" ry="8.5"/>'
             '<path d="M%.1f %.1f h17 M%.1f %.1f h15 M%.1f %.1f h15"/></g>'
             % (sx + 8.5, my, sx + 8.5, my, sx, my, sx + 1, my - 4.2, sx + 1, my + 4.2))
    o.append('<text x="%d" y="%.1f" font-family="Red Hat Display Medium" font-size="18" letter-spacing="0.6" fill="#FFFFFF">www.%s</text>' % (sx + 28, my + 6.3, WEB))
    sag = "RE/MAX DOĞUŞ  ·  KADIKÖY"
    sw = genislik(sag, "RHT-600.ttf", 10.5, 2.6)
    o.append('<text x="%.1f" y="%.1f" font-family="Red Hat Text SemiBold" font-size="10.5" letter-spacing="2.6" fill="#FFFFFF" fill-opacity="0.62">%s</text>' % (W - 34 - sw, my + 3.8, esc(sag)))
    o.append('</svg>')
    return "".join(o)


def main():
    kok, cikti = sys.argv[1], sys.argv[2]
    secim = set(sys.argv[3:])
    os.makedirs(cikti, exist_ok=True)
    logo = Image.open(os.path.join(kok, "assets/dogus-logo.png")).convert("RGBA")
    logo_uri = png_uri(logo)
    liste = []
    for k in KISILER:
        if secim and k[0] not in secim:
            continue
        svg = svg_kart(kok, k, logo_uri)
        cairosvg.svg2png(bytestring=svg.encode(), write_to=os.path.join(cikti, "%s.png" % k[0]), output_width=W, output_height=H)
        cairosvg.svg2png(bytestring=svg.encode(), write_to=os.path.join(cikti, "%s@2x.png" % k[0]), output_width=W * 2, output_height=H * 2)
        liste.append({"id": k[0], "ad": "%s %s" % (k[1], k[2]), "instagram": k[5]})
        print("ok", k[0])
    with open(os.path.join(cikti, "liste.json"), "w") as f:
        json.dump(liste, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
