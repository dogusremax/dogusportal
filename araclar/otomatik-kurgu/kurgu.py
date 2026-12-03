#!/usr/bin/env python3
"""Otomatik kurgu: ham dikey konuşma videosundan Reels/TikTok tarzı hazır video.

Adımlar
  analiz  VIDEO  -d IS     → IS/norm.mp4, IS/plan.json (konuşma, kelimeler, kesimler, yüz)
  render  IS     -o OUT.mp4 → plan.json'a göre kurgulanmış video
  otomatik VIDEO -o OUT.mp4 → ikisi birden (plan elle düzenlenmeden)

plan.json elle (ya da Claude tarafından) düzenlenebilir: yanlış kelimeleri düzelt, kötü
çekimleri "sil": true yap, vurgu kelimeleri işaretle, başlık/kapanış yazısı, müzik seç.
"""
import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave

import numpy as np

KOK = os.path.dirname(os.path.abspath(__file__))
MODEL = os.environ.get("KURGU_MODEL", os.path.join(KOK, "modeller"))
FONT_DIZINI = os.path.join(KOK, "fontlar")
SFX = os.environ.get("KURGU_SFX", os.path.join(KOK, "..", "..", "assets", "video-edit", "sfx"))
W, H, FPS = 1080, 1920, 30

RENKLER = {  # ASS renkleri &HBBGGRR&
    "sari": "&H00E6FF&", "yesil": "&H6BFF3C&", "kirmizi": "&H3B30FF&", "mavi": "&HFFB43C&",
    "turuncu": "&H1E8CFF&", "pembe": "&HB45AFF&", "beyaz": "&HFFFFFF&",
}
VARSAYILAN = {
    "aktif_renk": "sari",       # konuşulan kelimenin rengi
    "kelime_sayisi": 3,         # ekranda aynı anda en fazla kelime
    "yazi_boyu": 92,
    "zoom": None,               # kesmelerde dönüşümlü zoom; None = yüz boyuna göre
    "sfx_seviye": 0.35,
    "muzik_seviye": 0.13,
    "muzik": "lofi",            # lofi | enerjik | sakin | dosya yolu | null
    "on_bosluk": 0.08,          # konuşmadan önce bırakılan pay (sn)
    "son_bosluk": 0.16,
    "birlestir": 0.32,          # bundan kısa sessizlikler kesilmez
}


def calistir(komut, sessiz=True):
    r = subprocess.run(komut, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-4000:])
        raise SystemExit(f"Komut başarısız: {' '.join(komut[:6])} ...")
    return r.stdout


def ffprobe(yol):
    return json.loads(calistir(["ffprobe", "-v", "error", "-print_format", "json",
                                "-show_streams", "-show_format", yol]))


# ---------------------------------------------------------------- hazırlık
def normalize(girdi, cikti):
    """Döndür, HDR→SDR, 1080x1920 / 30fps CFR, H.264 ara dosya."""
    bilgi = ffprobe(girdi)
    v = next(s for s in bilgi["streams"] if s["codec_type"] == "video")
    hdr = v.get("color_transfer") in ("arib-std-b67", "smpte2084")
    zincir = []
    if hdr:
        zincir.append("zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,"
                      "tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv")
    zincir.append(f"scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}")
    zincir.append(f"fps={FPS},format=yuv420p,setsar=1")
    calistir(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", girdi, "-vf", ",".join(zincir),
              "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-g", "15",
              "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", cikti])


def wav16(girdi, cikti):
    calistir(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", girdi, "-ac", "1", "-ar", "16000",
              "-c:a", "pcm_s16le", cikti])
    with wave.open(cikti) as w:
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768


# ---------------------------------------------------------------- konuşma
def konusma_bolgeleri(ses):
    import sherpa_onnx
    c = sherpa_onnx.VadModelConfig()
    c.silero_vad.model = os.path.join(MODEL, "silero_vad.onnx")
    c.silero_vad.threshold = 0.45
    c.silero_vad.min_silence_duration = 0.18
    c.silero_vad.min_speech_duration = 0.12
    c.silero_vad.max_speech_duration = 20
    c.sample_rate = 16000
    vad = sherpa_onnx.VoiceActivityDetector(c, buffer_size_in_seconds=600)
    pencere = c.silero_vad.window_size
    bolge = []
    for i in range(0, len(ses), pencere):
        vad.accept_waveform(ses[i:i + pencere])
        while not vad.empty():
            s = vad.front
            bolge.append([s.start / 16000, (s.start + len(s.samples)) / 16000])
            vad.pop()
    vad.flush()
    while not vad.empty():
        s = vad.front
        bolge.append([s.start / 16000, (s.start + len(s.samples)) / 16000])
        vad.pop()
    # VAD uçları biraz geç/erken keser; enerjiye göre ince ayar
    return [b for b in bolge if b[1] - b[0] >= 0.12]


def tanıyıcı():
    import sherpa_onnx
    m = os.path.join(MODEL, "sherpa-onnx-whisper-turbo")
    return sherpa_onnx.OfflineRecognizer.from_whisper(
        encoder=os.path.join(m, "turbo-encoder.int8.onnx"),
        decoder=os.path.join(m, "turbo-decoder.int8.onnx"),
        tokens=os.path.join(m, "turbo-tokens.txt"),
        language="tr", task="transcribe", num_threads=os.cpu_count() or 4)


def hece_agirligi(k):
    sesli = len(re.findall(r"[aeıioöuüAEIİOÖUÜâîû]", k))
    rakam = len(re.findall(r"\d", k)) * 2
    return max(1, sesli + rakam) + 0.15 * len(k)


def hizala(kel, ses):
    """Ardışık kelime sınırlarını ±0.14 sn içindeki en sessiz ana kaydır."""
    hop = 160  # 10 ms
    e = np.sqrt(np.convolve(ses[: len(ses) // hop * hop].reshape(-1, hop).__pow__(2).mean(1),
                            np.ones(3) / 3, "same"))
    for a, b in zip(kel, kel[1:]):
        if abs(a["son"] - b["bas"]) > 0.02:
            continue
        t = b["bas"]
        i0, i1 = int((t - 0.14) * 100), int((t + 0.14) * 100)
        lo = max(int(a["bas"] * 100) + 6, i0)
        hi = min(int(b["son"] * 100) - 6, i1)
        if hi - lo < 2 or hi > len(e):
            continue
        i = lo + int(np.argmin(e[lo:hi]))
        a["son"] = b["bas"] = round(i / 100, 3)


def yaz(ses, bolgeler):
    """Konuşma bölgelerini ≤12 sn'lik parçalarda toplayıp Whisper ile yazıya dök,
    kelimeleri parçadaki konuşma süresine hece ağırlığıyla dağıt."""
    r = tanıyıcı()
    gruplar, g = [], []
    for b in bolgeler:
        if g and (b[1] - g[0][0] > 12 or b[0] - g[-1][1] > 1.2):
            gruplar.append(g)
            g = []
        g.append(b)
    if g:
        gruplar.append(g)
    parcalar = []
    for g in gruplar:
        # sessizlikleri 0.15 sn'ye indirerek tek ses yap
        sesler = []
        for i, b in enumerate(g):
            sesler.append(ses[int(b[0] * 16000):int(b[1] * 16000)])
            if i < len(g) - 1:
                sesler.append(np.zeros(int(0.15 * 16000), np.float32))
        a = np.concatenate(sesler + [np.zeros(8000, np.float32)])
        s = r.create_stream()
        s.accept_waveform(16000, a)
        r.decode_stream(s)
        metin = s.result.text.strip()
        kelimeler = metin.split()
        if not kelimeler:
            continue
        toplam = sum(b[1] - b[0] for b in g)
        agir = [hece_agirligi(k) for k in kelimeler]
        oran = toplam / sum(agir)
        # kelimeleri konuşma bölgelerine sırayla yerleştir (bölge sınırında kelime bölünmez)
        kel = []
        bi, ic = 0, g[0][0]
        for k, a_ in zip(kelimeler, agir):
            d = a_ * oran
            if ic + d * 0.5 > g[bi][1] and bi < len(g) - 1:
                bi += 1
                ic = g[bi][0]
            bas = ic
            son = min(ic + d, g[bi][1] if bi == len(g) - 1 else max(ic + d, g[bi][1]))
            kel.append({"k": k, "bas": round(bas, 3), "son": round(max(son, bas + 0.08), 3)})
            ic = son
        hizala(kel, ses)
        parcalar.append({"bas": round(g[0][0], 3), "son": round(g[-1][1], 3), "metin": metin,
                         "sil": False, "kelimeler": kel})
    return parcalar


# ---------------------------------------------------------------- yüz
def yuz_bul(video):
    import cv2
    det = cv2.FaceDetectorYN.create(os.path.join(MODEL, "yunet.onnx"), "", (W // 3, H // 3), 0.7)
    cap = cv2.VideoCapture(video)
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 1
    yuzler = []
    for i in np.linspace(0, n - 1, 12).astype(int):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(i))
        ok, f = cap.read()
        if not ok:
            continue
        _, bul = det.detect(cv2.resize(f, (W // 3, H // 3)))
        if bul is not None and len(bul):
            x, y, w, h = max(bul, key=lambda r: r[2] * r[3])[:4]
            yuzler.append([(x + w / 2) * 3, (y + h / 2) * 3, w * 3, h * 3])
    if not yuzler:
        return {"x": W / 2, "y": H * 0.36, "boy": H * 0.16, "bulundu": False}
    m = np.median(np.array(yuzler), 0)
    return {"x": float(m[0]), "y": float(m[1]), "boy": float(m[3]), "bulundu": True}


# ---------------------------------------------------------------- plan
def otomatik_vurgu(parcalar):
    """Claude düzenlemediğinde: sayılar ve özel isimler vurgulanır."""
    for p in parcalar:
        for i, k in enumerate(p["kelimeler"]):
            sade = k["k"].strip(".,!?;:\"'")
            onceki = p["kelimeler"][i - 1]["k"] if i else "."
            if re.search(r"\d", sade) or (sade[:1].isupper() and len(sade) > 2
                                          and not onceki.endswith((".", "!", "?"))):
                k["vurgu"] = "sari"


def analiz(video, dizin):
    os.makedirs(dizin, exist_ok=True)
    norm = os.path.join(dizin, "norm.mp4")
    print("• video hazırlanıyor"); normalize(video, norm)
    ses = wav16(norm, os.path.join(dizin, "ses16.wav"))
    print("• konuşma bulunuyor"); bolgeler = konusma_bolgeleri(ses)
    print(f"• {len(bolgeler)} konuşma bölgesi, yazıya çevriliyor"); parcalar = yaz(ses, bolgeler)
    print("• yüz konumu"); yuz = yuz_bul(norm)
    otomatik_vurgu(parcalar)
    sure = len(ses) / 16000
    ilk = " ".join(parcalar[0]["metin"].split()[:5]) if parcalar else ""
    plan = {"kaynak": "norm.mp4", "sure": round(sure, 3), "yuz": yuz,
            "baslik": None, "kapanis": None, "ayar": dict(VARSAYILAN),
            "bolgeler": bolgeler, "parcalar": parcalar, "ek_sfx": []}
    with open(os.path.join(dizin, "plan.json"), "w") as f:
        json.dump(plan, f, ensure_ascii=False, indent=1)
    print("• metin:\n  " + "\n  ".join(p["metin"] for p in parcalar))
    return plan


# ---------------------------------------------------------------- kurgu zaman çizelgesi
def kesimler(plan):
    """Kalan konuşma bölgelerinden (kaynak_bas, kaynak_son) listesi."""
    a = plan["ayar"]
    silinen = [(p["bas"], p["son"]) for p in plan["parcalar"] if p.get("sil")]
    tut = []
    for b in plan["bolgeler"]:
        if any(s - 0.05 <= b[0] and b[1] <= e + 0.05 for s, e in silinen):
            continue
        tut.append([max(0, b[0] - a["on_bosluk"]), min(plan["sure"], b[1] + a["son_bosluk"])])
    # manuel kes aralıkları: {"kes": [[bas, son], ...]}
    for s, e in plan.get("kes", []):
        yeni = []
        for x, y in tut:
            if e <= x or s >= y:
                yeni.append([x, y])
            else:
                if s > x: yeni.append([x, s])
                if e < y: yeni.append([e, y])
        tut = yeni
    birles = []
    for x, y in sorted(tut):
        if birles and x - birles[-1][1] < a["birlestir"]:
            birles[-1][1] = max(birles[-1][1], y)
        else:
            birles.append([x, y])
    return [c for c in birles if c[1] - c[0] > 0.15]


def zaman_esle(kes):
    """kaynak zamanı → kurgu zamanı fonksiyonu."""
    def f(t):
        acc = 0.0
        for x, y in kes:
            if t < x:
                return acc
            if t <= y:
                return acc + (t - x)
            acc += y - x
        return acc
    return f


def planlar_cekim(kes, kelimeler, ayar):
    """Her kesimi çekimlere böl; uzun kesimlerde cümle sonlarında zoom değişimi (punch-in)."""
    cekim = []
    for x, y in kes:
        sinir = [x]
        son_sinir = x
        for k in kelimeler:
            gecen = k["son"] - son_sinir
            if x < k["son"] < y - 1.0 and gecen > 1.9 and (k["k"][-1:] in ".,!?;:" or gecen > 3.0):
                sinir.append(k["son"] + 0.05)
                son_sinir = k["son"]
        sinir.append(y)
        for a, b in zip(sinir, sinir[1:]):
            cekim.append([a, b])
    zl = ayar["zoom"]
    for i, c in enumerate(cekim):
        c.append(zl[i % len(zl)])
    return cekim


# ---------------------------------------------------------------- altyazı (ASS)
def tr_buyuk(s):
    def kelime(w):
        govde = w.split("'")[0]
        if any(c.isupper() for c in govde[1:]):  # D-Point, iPhone gibi yabancı adlar
            return w.upper()
        return w.replace("i", "İ").replace("ı", "I").upper()
    return " ".join(kelime(w) for w in s.split(" "))


def ass_zaman(t):
    t = max(0, t)
    cs = int(round(t * 100))
    return f"{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}"


def ass_kacis(s):
    return s.replace("\\", "").replace("{", "(").replace("}", ")")


def altyazi_gruplari(kel, n_max):
    gruplar, g = [], []
    for k in kel:
        uzun = sum(len(x["k"]) for x in g) + len(k["k"]) > 17
        if g and (len(g) >= n_max or uzun or k["bas"] - g[-1]["son"] > 0.45 or k.get("vurgu") and len(g) >= 2):
            gruplar.append(g)
            g = []
        g.append(k)
        if k["k"][-1:] in ".!?,;:" or k.get("vurgu"):
            gruplar.append(g)
            g = []
    if g:
        gruplar.append(g)
    return gruplar


def ass_yaz(plan, kurgu_kel, sure, yol):
    a = plan["ayar"]
    yuz = plan["yuz"]
    boy = a["yazi_boyu"]
    # altyazı çenenin altında, Instagram alt arayüzünün (≈ alt %20) üstünde
    alt_y = int(min(H * 0.70, max(H * 0.58, yuz["y"] + yuz["boy"] * 1.25)))
    ust_bosluk = yuz["y"] - yuz["boy"] * 0.75
    baslik_y = int(max(H * 0.13, ust_bosluk * 0.55)) if ust_bosluk > H * 0.2 else int(H * 0.50)
    aktif = RENKLER.get(a["aktif_renk"], a["aktif_renk"])
    satirlar = [
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}",
        "WrapStyle: 0", "ScaledBorderAndShadow: yes", "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, "
        "Alignment, MarginL, MarginR, MarginV, Encoding",
        f"Style: Alt,Montserrat Black,{boy},&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,7,4,5,60,60,0,1",
        f"Style: Kutu,Montserrat Black,{int(boy * 0.9)},&H00141414,&H00FFFFFF,&H00FFFFFF,&H00FFFFFF,0,0,0,0,100,100,0,0,3,22,0,5,90,90,0,1",
        "", "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]

    def olay(t0, t1, stil, metin, katman=1):
        satirlar.append(f"Dialogue: {katman},{ass_zaman(t0)},{ass_zaman(t1)},{stil},,0,0,0,,{metin}")

    sfx = []
    son_pop = -9
    gruplar = altyazi_gruplari(kurgu_kel, a["kelime_sayisi"])
    for gi, g in enumerate(gruplar):
        g_bas = g[0]["bas"]
        g_son = gruplar[gi + 1][0]["bas"] if gi + 1 < len(gruplar) else g[-1]["son"] + 0.4
        g_son = min(g_son, g[-1]["son"] + 0.7)
        tek_vurgu = len(g) == 1 and g[0].get("vurgu")
        for wi, k in enumerate(g):
            t0 = g_bas if wi == 0 else k["bas"]
            t1 = g[wi + 1]["bas"] if wi + 1 < len(g) else g_son
            if t1 - t0 < 0.02:
                continue
            parca = []
            for wj, k2 in enumerate(g):
                yazi = ass_kacis(tr_buyuk(k2["k"].strip(",;:")))
                renk = RENKLER.get(k2.get("vurgu"), aktif) if k2.get("vurgu") else None
                if wj == wi:
                    c = renk or aktif
                    olcek = 128 if k2.get("vurgu") else 112
                    parca.append(f"{{\\c{c}\\fscx{olcek}\\fscy{olcek}\\t(0,90,\\fscx{olcek - 12}\\fscy{olcek - 12})}}{yazi}")
                else:
                    c = renk or "&HFFFFFF&"
                    parca.append(f"{{\\c{c}\\fscx100\\fscy100}}{yazi}")
            giris = ""
            if wi == 0:  # grup girişi: pop
                giris = "\\fscx70\\fscy70\\t(0,110,\\fscx100\\fscy100)" if not tek_vurgu else \
                        "\\fscx40\\fscy40\\frz-6\\t(0,140,\\fscx100\\fscy100\\frz0)"
            metin = f"{{\\pos({W // 2},{alt_y}){giris}}}" + " ".join(parca)
            if wi == 0 and gi == len(gruplar) - 1:
                metin = metin.replace("}", "\\fad(0,150)}", 1)
            olay(t0, t1, "Alt", metin)
            if k.get("vurgu") and k["bas"] - son_pop > 2.2:
                sfx.append((k["bas"] - 0.03, "pop", 0.9))
                son_pop = k["bas"]
    # başlık (hook)
    if plan.get("baslik"):
        b = ass_kacis(tr_buyuk(plan["baslik"]))
        olay(0.05, min(3.0, sure), "Kutu",
             f"{{\\pos({W // 2},{baslik_y})\\fscx30\\fscy30\\frz-4\\t(0,180,\\fscx105\\fscy105\\frz2)"
             f"\\t(180,280,\\fscx100\\fscy100\\frz0)\\fad(0,200)}}{b}", katman=2)
        sfx.append((0.0, "whoosh", 0.8))
    if plan.get("kapanis"):
        b = ass_kacis(tr_buyuk(plan["kapanis"]))
        t0 = max(0, sure - 2.4)
        olay(t0, sure, "Kutu",
             f"{{\\pos({W // 2},{baslik_y})\\fscx30\\fscy30\\t(0,180,\\fscx100\\fscy100)}}{b}", katman=2)
        sfx.append((t0, "parilti", 0.6))
    with open(yol, "w", encoding="utf-8") as f:
        f.write("\n".join(satirlar) + "\n")
    return sfx


# ---------------------------------------------------------------- render
def render(dizin, cikti, onizleme=False):
    with open(os.path.join(dizin, "plan.json")) as f:
        plan = json.load(f)
    a = {**VARSAYILAN, **plan.get("ayar", {})}
    plan["ayar"] = a
    kaynak = os.path.join(dizin, plan["kaynak"])
    kes = kesimler(plan)
    esle = zaman_esle(kes)
    tum_kel = [k for p in plan["parcalar"] if not p.get("sil") for k in p["kelimeler"]]
    tum_kel.sort(key=lambda k: k["bas"])
    # kesilen aralığa düşen kelimeleri at
    def icerde(t):
        return any(x - 0.02 <= t <= y + 0.02 for x, y in kes)
    kurgu_kel = []
    for k in tum_kel:
        if not k.get("sil") and icerde((k["bas"] + k["son"]) / 2):
            kurgu_kel.append({**k, "bas": esle(k["bas"]), "son": esle(k["son"])})
    sure = sum(y - x for x, y in kes)
    if not a.get("zoom"):
        oran = plan["yuz"]["boy"] / H
        a["zoom"] = [1.0, 1.12] if oran > 0.09 else ([1.0, 1.25] if oran > 0.06 else [1.0, 1.4])
    cekim = planlar_cekim(kes, tum_kel, a)
    print(f"• {len(kes)} kesim, {len(cekim)} çekim, süre {plan['sure']:.1f} → {sure:.1f} sn")

    ass = os.path.join(dizin, "altyazi.ass")
    sfx = ass_yaz(plan, kurgu_kel, sure, ass)
    # kesim geçişlerinde (her 2. kesimde) hafif swipe
    t = 0
    for i, (x, y) in enumerate(kes[:-1]):
        t += y - x
        if i % 2 == 1:
            sfx.append((t - 0.12, "swipe", 0.35))
    for e in plan.get("ek_sfx", []):  # [{"t": kurgu_sn, "ses": "kasa", "seviye": 0.8}]
        sfx.append((e["t"], e["ses"], e.get("seviye", 0.8)))

    yuz = plan["yuz"]
    girdiler = ["-i", kaynak]
    fg = []
    n = len(cekim)
    fg.append(f"[0:v]split={n}" + "".join(f"[v{i}]" for i in range(n)))
    fg.append(f"[0:a]asplit={n}" + "".join(f"[a{i}]" for i in range(n)))
    for i, (x, y, z) in enumerate(cekim):
        cw, ch = int(W / z) // 2 * 2, int(H / z) // 2 * 2
        cx = min(max(0, yuz["x"] - cw / 2), W - cw)
        cy = min(max(0, yuz["y"] - ch * 0.40), H - ch)
        v = f"[v{i}]trim={x:.3f}:{y:.3f},setpts=PTS-STARTPTS"
        if z != 1.0:
            v += f",crop={cw}:{ch}:{int(cx)}:{int(cy)},scale={W}:{H}:flags=lanczos"
        if a.get("renk", True):
            v += ",eq=contrast=1.05:saturation=1.12:gamma=1.01,unsharp=5:5:0.35"
        fg.append(v + f",setsar=1[cv{i}]")
        fg.append(f"[a{i}]atrim={x:.3f}:{y:.3f},asetpts=PTS-STARTPTS,"
                  f"afade=t=in:d=0.012,afade=t=out:st={max(0, y - x - 0.02):.3f}:d=0.02[ca{i}]")
    fg.append("".join(f"[cv{i}][ca{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
    fontdir = FONT_DIZINI.replace(":", "\\:")
    fg.append(f"[vc]ass={ass}:fontsdir={fontdir},format=yuv420p[vout]")
    fg.append("[ac]highpass=f=75,afftdn=nf=-28,acompressor=threshold=-21dB:ratio=3:attack=4:release=90:makeup=2,"
              "alimiter=limit=0.95,asplit=2[ses][yan]")
    karisim = ["[ses]"]
    idx = 1
    for t0, ad, sev in sfx:
        yol = os.path.join(SFX, ad + ".mp3")
        if not os.path.exists(yol) or t0 > sure:
            continue
        girdiler += ["-i", yol]
        ms = int(max(0, t0) * 1000)
        fg.append(f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
                  f"volume={sev * a['sfx_seviye']:.3f},adelay={ms}|{ms}[s{idx}]")
        karisim.append(f"[s{idx}]")
        idx += 1
    muzik = a.get("muzik")
    if muzik:
        if muzik in ("lofi", "enerjik", "sakin"):
            yol = os.path.join(dizin, f"muzik_{muzik}.wav")
            calistir([sys.executable, os.path.join(KOK, "muzik.py"), yol, "--sure", str(sure + 1),
                      "--tur", muzik])
        else:
            yol = muzik if os.path.isabs(muzik) else os.path.join(dizin, muzik)
        girdiler += ["-stream_loop", "-1", "-i", yol]
        fg.append(f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:{sure:.3f},"
                  f"volume={a['muzik_seviye']:.3f},afade=t=out:st={max(0, sure - 1.5):.3f}:d=1.5[mz]")
        fg.append("[mz][yan]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[mzd]")
        karisim.append("[mzd]")
    else:
        fg.append("[yan]anullsink")
    fg.append("".join(karisim) + f"amix=inputs={len(karisim)}:normalize=0:duration=first,"
              "loudnorm=I=-14:TP=-1.2:LRA=9,aresample=48000[aout]")
    graf = os.path.join(dizin, "graf.txt")
    with open(graf, "w") as f:
        f.write(";\n".join(fg))
    komut = ["ffmpeg", "-nostdin", "-y", "-v", "error"] + girdiler + [
        "-filter_complex_script", graf, "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "veryfast" if onizleme else "medium", "-crf", "19",
        "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", f"{sure:.3f}", cikti]
    print("• render"); calistir(komut)
    print(f"✓ {cikti}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    alt = p.add_subparsers(dest="adim", required=True)
    a1 = alt.add_parser("analiz"); a1.add_argument("video"); a1.add_argument("-d", "--dizin", required=True)
    a2 = alt.add_parser("render"); a2.add_argument("dizin"); a2.add_argument("-o", "--cikti", required=True)
    a2.add_argument("--onizleme", action="store_true")
    a3 = alt.add_parser("otomatik"); a3.add_argument("video"); a3.add_argument("-o", "--cikti", required=True)
    a3.add_argument("-d", "--dizin")
    x = p.parse_args()
    if x.adim == "analiz":
        analiz(x.video, x.dizin)
    elif x.adim == "render":
        render(x.dizin, x.cikti, x.onizleme)
    else:
        d = x.dizin or os.path.splitext(x.cikti)[0] + "_is"
        analiz(x.video, d)
        render(d, x.cikti)


if __name__ == "__main__":
    main()
