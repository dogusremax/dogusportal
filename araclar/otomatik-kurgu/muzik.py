#!/usr/bin/env python3
"""Telifsiz arka plan müziği üretir (tamamen sentezlenir, kimseye ait değildir).

Kullanım: python3 muzik.py CIKTI.wav [--sure 60] [--tur lofi|enerjik|sakin] [--tohum 1]
"""
import argparse
import wave

import numpy as np

SR = 44100

# Akor dizileri (MIDI notaları)
DIZILER = {
    "lofi":    [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]],   # Am7 Fmaj7 Cmaj7 G7
    "enerjik": [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],                   # Am F C G
    "sakin":   [[50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 59], [53, 57, 60, 64]],   # Dm7 Gm7 Cmaj7 Fmaj7
}
TEMPO = {"lofi": 84, "enerjik": 118, "sakin": 72}


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def zarf(n, a, d):
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    k = int(a * SR)
    if k > 0:
        e[:k] *= np.linspace(0, 1, k)
    return e


def piyano(f, sure, rng):
    n = int(sure * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for h, g in ((1, 1.0), (2, 0.42), (3, 0.18), (4, 0.08)):
        s += g * np.sin(2 * np.pi * f * h * t * (1 + rng.uniform(-0.0008, 0.0008)))
    return s * zarf(n, 0.006, 0.9)


def ped(f, sure):
    n = int(sure * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * (1 + d) * t) for d in (-0.003, 0, 0.003)) / 3
    e = np.minimum(1, t / 0.6) * np.minimum(1, (sure - t) / 0.6)
    return s * np.clip(e, 0, 1)


def davul(tur, n, rng):
    t = np.arange(n) / SR
    if tur == "kick":
        f = 50 + 90 * np.exp(-t / 0.04)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)
    if tur == "hat":
        x = rng.standard_normal(n)
        x = np.diff(x, prepend=0)  # tiz
        return x * np.exp(-t / 0.025) * 0.25
    if tur == "snare":
        x = rng.standard_normal(n) * np.exp(-t / 0.09) * 0.5
        return x + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.06)
    return np.zeros(n)


def uret(sure, tur, tohum):
    rng = np.random.default_rng(tohum)
    bpm = TEMPO[tur]
    vurus = 60 / bpm
    olcu = 4 * vurus
    dizi = DIZILER[tur]
    n = int((sure + 2) * SR)
    sol = np.zeros(n)
    sag = np.zeros(n)

    def ekle(sinyal, bas, pan=0.0, g=1.0):
        i = int(bas * SR)
        if i >= n:
            return
        sinyal = sinyal[: n - i] * g
        sol[i:i + len(sinyal)] += sinyal * (1 - max(0, pan))
        sag[i:i + len(sinyal)] += sinyal * (1 + min(0, pan))

    o = 0
    while o * olcu < sure + 1:
        akor = dizi[o % len(dizi)]
        bas = o * olcu
        for nota in akor:
            ekle(ped(hz(nota), olcu + 0.3), bas, g=0.05)
        ekle(ped(hz(akor[0] - 12), olcu + 0.2), bas, g=0.09)
        # piyano arpej / stab
        desen = [0, 1.5, 2, 3] if tur != "sakin" else [0, 2]
        for j, v in enumerate(desen):
            nota = akor[(j + o) % len(akor)] + 12
            ekle(piyano(hz(nota), 1.6, rng), bas + v * vurus + rng.uniform(0, 0.015),
                 pan=rng.uniform(-0.4, 0.4), g=0.11)
        if tur != "sakin":
            for b in range(4):
                tb = bas + b * vurus
                if b in (0, 2) or (tur == "enerjik"):
                    ekle(davul("kick", int(0.4 * SR), rng), tb, g=0.55)
                if b in (1, 3):
                    ekle(davul("snare", int(0.3 * SR), rng), tb, g=0.22 if tur == "lofi" else 0.3)
                for h in (0, 0.5):
                    salinim = 0.03 if (tur == "lofi" and h) else 0
                    ekle(davul("hat", int(0.08 * SR), rng), tb + (h + salinim) * vurus,
                         pan=0.25, g=0.5 if h == 0 else 0.35)
        o += 1

    st = np.stack([sol, sag], 1)[: int(sure * SR)]
    if tur == "lofi":  # hafif vinil hışırtısı
        st += rng.standard_normal(st.shape) * 0.002
    # yumuşak sıkıştırma + normalize
    st = np.tanh(st * 1.4)
    st /= max(1e-6, np.abs(st).max())
    st *= 0.7
    k = int(2.0 * SR)
    st[-k:] *= np.linspace(1, 0, k)[:, None]
    st[: int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR))[:, None]
    return st


def main():
    p = argparse.ArgumentParser()
    p.add_argument("cikti")
    p.add_argument("--sure", type=float, default=60)
    p.add_argument("--tur", default="lofi", choices=list(DIZILER))
    p.add_argument("--tohum", type=int, default=1)
    a = p.parse_args()
    st = uret(a.sure, a.tur, a.tohum)
    with wave.open(a.cikti, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    main()
