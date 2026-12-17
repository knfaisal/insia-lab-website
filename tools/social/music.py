"""Original, royalty-free soundtrack for the INSIA Academy reels (synthesised with numpy/scipy).

128 BPM, A minor, Am - F - C - G. Bar 1 is a filtered hook with an impact on beat 1; the beat drops on
bar 2 (kick, clap, hats, sidechained bass and pads, plucky arpeggio); a snare roll and riser lead into
the call-to-action drop; the last bar rises back into bar 1, and the reverb tail is wrapped to the start,
so the track loops seamlessly with the video.

    from music import compose
    compose(bars=8, cta_bar=6, path="out.wav")
"""
import numpy as np
from scipy.io import wavfile
from scipy import signal

SR = 48000
BPM = 128
BEAT = 60 / BPM
BAR = 4 * BEAT
rng = np.random.default_rng(42)

CHORDS = [  # pad voicing (MIDI), bass root
    ([57, 60, 64, 69], 45),   # Am
    ([53, 57, 60, 65], 41),   # F
    ([55, 60, 64, 67], 48),   # C
    ([55, 59, 62, 67], 43),   # G
]


def hz(m): return 440.0 * 2 ** ((m - 69) / 12)


def sos(kind, f, order=2):
    return signal.butter(order, f, btype=kind, fs=SR, output="sos")


def filt(x, kind, f, order=2): return signal.sosfilt(sos(kind, f, order), x)


def saw(f, n, harmonics=40):
    t = np.arange(n) / SR
    k = np.arange(1, max(2, min(harmonics, int(SR / 2 / f))) + 1)
    return (np.sin(2 * np.pi * f * np.outer(k, t)) / k[:, None]).sum(0) * (2 / np.pi)


def tri(f, n):
    t = np.arange(n) / SR
    k = np.arange(1, min(15, int(SR / 2 / f)) + 1, 2)
    return (((-1) ** ((k - 1) // 2))[:, None] * np.sin(2 * np.pi * f * np.outer(k, t)) / (k[:, None] ** 2)).sum(0) * (8 / np.pi ** 2)


def place(buf, x, at, gain=1.0):
    i = int(round(at * SR))
    if i >= len(buf): return
    x = x[: len(buf) - i].copy()
    f_in, f_out = min(len(x), int(0.001 * SR)), min(len(x), int(0.006 * SR))   # no clicks at note edges
    shp = (lambda v: v[:, None]) if x.ndim == 2 else (lambda v: v)
    if f_in: x[:f_in] *= shp(np.linspace(0, 1, f_in))
    if f_out: x[-f_out:] *= shp(np.linspace(1, 0, f_out))
    if buf.ndim == 2 and x.ndim == 1: x = np.stack([x, x], 1)
    buf[i:i + len(x)] += x * gain


def kick():
    n = int(0.38 * SR); t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t / 0.032)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.26)
    click = filt(rng.standard_normal(n), "highpass", 2500) * np.exp(-t / 0.004) * 0.35
    return np.tanh((body + click) * 1.6) * 0.95


def clap():
    n = int(0.35 * SR); t = np.arange(n) / SR
    nz = filt(rng.standard_normal(n), "bandpass", [900, 3200])
    env = sum(np.where(t >= d, np.exp(-(t - d) / 0.011), 0) for d in (0, 0.009, 0.019)) * 0.6 + np.exp(-t / 0.11) * 0.55
    return nz * env * 0.55


def hat(open_=False):
    n = int((0.16 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return filt(rng.standard_normal(n), "highpass", 7500) * np.exp(-t / (0.06 if open_ else 0.018)) * 0.22


def snare():
    n = int(0.2 * SR); t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.5
    nz = filt(rng.standard_normal(n), "bandpass", [1200, 6000]) * np.exp(-t / 0.07)
    return (tone + nz) * 0.45


def impact():
    n = int(1.6 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (44 + 40 * np.exp(-t / 0.08)) * t) * np.exp(-t / 0.75)
    nz = filt(rng.standard_normal(n), "lowpass", 1800) * np.exp(-t / 0.25) * 0.5
    return np.tanh((sub + nz) * 1.3) * 0.8


def riser(dur):
    n = int(dur * SR); t = np.arange(n) / SR; p = t / dur
    nz = rng.standard_normal(n)
    lo, hi = filt(nz, "bandpass", [300, 1200]), filt(nz, "bandpass", [2500, 9000])
    sweep = lo * (1 - p) + hi * p
    tone = np.sin(2 * np.pi * np.cumsum(260 + 900 * p ** 2) / SR) * 0.25
    return (sweep * 0.5 + tone) * (p ** 2.2) * 0.55


def pluck(m, dur=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    x = tri(hz(m), n) * 0.7 + saw(hz(m), n, 8) * 0.3
    return filt(x * np.exp(-t / 0.09), "lowpass", 4200) * 0.33


def pad_note(m, n):
    a = saw(hz(m) * 2 ** (7 / 1200), n, 24) + saw(hz(m) * 2 ** (-7 / 1200), n, 24)
    return a * 0.5


def reverb(x, secs=1.7, decay=0.45, seed=1):
    n = int(secs * SR); t = np.arange(n) / SR
    r = np.random.default_rng(seed)
    ir = np.stack([r.standard_normal(n), r.standard_normal(n)], 1) * np.exp(-t / decay)[:, None]
    ir[:, 0] = filt(ir[:, 0], "lowpass", 6000); ir[:, 1] = filt(ir[:, 1], "lowpass", 6000)
    ir /= np.sqrt((ir ** 2).sum(0))
    mono = x.mean(1) if x.ndim == 2 else x
    return np.stack([signal.fftconvolve(mono, ir[:, 0])[: len(mono)], signal.fftconvolve(mono, ir[:, 1])[: len(mono)]], 1)


# ---------- sound design one-shots for the promo (cue times come from promo.html window.SFX) ----------
def sfx_shot(kind, i=0):
    if kind == "tick":
        n = int(0.03 * SR); t = np.arange(n) / SR
        return (filt(rng.standard_normal(n), "highpass", 3000) * np.exp(-t / 0.002) * 0.6 + np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.006) * 0.5) * 0.16
    if kind == "click":
        n = int(0.05 * SR); t = np.arange(n) / SR
        return (filt(rng.standard_normal(n), "highpass", 2000) * np.exp(-t / 0.003) + np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.012) * 0.6) * 0.2
    if kind == "tap":
        n = int(0.18 * SR); t = np.arange(n) / SR
        return (filt(rng.standard_normal(n), "highpass", 2500) * np.exp(-t / 0.003) * 0.8 + np.sin(2 * np.pi * (180 + 300 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.05)) * 0.28
    if kind == "pop":
        n = int(0.12 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(320 + 500 * np.exp(-t / 0.015)) / SR) * np.exp(-t / 0.04) * 0.38
    if kind == "blip":
        n = int(0.07 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * hz(76 + [0, 3, 5, 7, 10, 12][i % 6]) * t) * np.exp(-t / 0.02) * 0.13
    if kind == "thump":
        n = int(0.22 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.07) + filt(rng.standard_normal(n), "bandpass", [400, 2500]) * np.exp(-t / 0.03) * 0.4) * 0.5
    if kind == "hit":
        n = int(0.7 * SR); t = np.arange(n) / SR
        sub = np.sin(2 * np.pi * (48 + 70 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.22)
        crack = filt(rng.standard_normal(n), "lowpass", 5000) * np.exp(-t / 0.05) * 0.7
        return np.tanh((sub + crack) * 1.6) * 0.75
    if kind == "whoosh":
        n = int(0.42 * SR); t = np.arange(n) / SR; p = t / (n / SR)
        nz = rng.standard_normal(n)
        bands = [filt(nz, "bandpass", [f, f * 2.2]) for f in (300, 800, 2000, 4500)]
        pos = p * 3                                           # 0..3 across the four bands
        sweep = sum(bd * np.clip(1 - np.abs(pos - j), 0, 1) for j, bd in enumerate(bands))
        env = np.sin(np.pi * np.clip(p / 0.9, 0, 1)) ** 2 * (p < 0.9)
        w = sweep * env * 1.5
        return np.stack([w * (1 - p * 0.7), w * (0.3 + p * 0.7)], 1)
    return np.zeros(1)


def place_sfx(buf, cues):
    counts = {}
    for at, kind in cues:
        i = counts.get(kind, 0); counts[kind] = i + 1
        place(buf, sfx_shot(kind, i), at, 1.0)


def compose(bars=8, cta_bar=6, path="music.wav", sfx=None):
    L = bars * BAR
    TAIL = 2.5
    N = int((L + TAIL) * SR)
    drums, bass, pads, arp, fx = (np.zeros((N, 2)) for _ in range(5))
    kicks = []

    for b in range(bars):
        t0 = b * BAR
        chord, root = CHORDS[b % 4]
        groove = b >= 1
        # drums
        for q in range(4):
            bt = t0 + q * BEAT
            if groove:
                place(drums, kick(), bt, 1.0); kicks.append(bt)
                if q in (1, 3): place(drums, clap(), bt, 0.9)
            place(drums, hat(open_=groove), bt + BEAT / 2, 0.9 if groove else 0.5)
            if groove:
                for s in (0.25, 0.75): place(drums, hat(), bt + s * BEAT, 0.35)
        # bass: 8ths on the root, octave pop on the last 8th
        if groove:
            for e in range(8):
                m = root + (12 if e == 7 else 0)
                n = int(BEAT / 2 * SR * 0.92); t = np.arange(n) / SR
                note = filt(saw(hz(m), n, 30), "lowpass", 520) * np.minimum(1, t / 0.004) * np.exp(-t / 0.16)
                place(bass, note, t0 + e * BEAT / 2, 0.5)
        # pad (whole bar)
        n = int(BAR * SR * 1.02); t = np.arange(n) / SR
        p = sum(pad_note(m, n) for m in chord) / len(chord)
        p *= np.minimum(1, t / 0.06) * np.minimum(1, (n / SR - t) / 0.08)
        bright = filt(p, "lowpass", 2600); dark = filt(p, "lowpass", 700)
        if b == 0:                       # intro filter opens across the hook bar
            k = np.clip(t / BAR, 0, 1) ** 1.5
            p = dark * (1 - k) + bright * k
        else:
            p = bright
        place(pads, p, t0, 0.22)
        # arpeggio: 16ths over the chord, an octave up
        notes = [m + 12 for m in chord]
        order = [0, 1, 2, 3, 2, 1, 2, 3]
        for s in range(16):
            place(arp, pluck(notes[order[s % 8]]), t0 + s * BEAT / 4, 0.55 if s % 4 == 0 else 0.4)

    # hook impact on beat 1, call-to-action drop, risers and snare roll
    place(fx, impact(), 0.0, 0.8)
    cta = cta_bar * BAR
    place(fx, riser(BAR), cta - BAR, 0.9)
    for s in range(8):                    # 16th-note snare roll over the last two beats before the drop
        place(drums, snare(), cta - 2 * BEAT + s * BEAT / 4, 0.25 + 0.6 * s / 7)
    place(fx, impact(), cta, 0.85)
    place(fx, riser(BAR), L - BAR, 0.75)  # rise back into the loop start (impact at 0)

    # sidechain pump from the kicks
    t = np.arange(N) / SR
    sc = np.ones(N)
    for k in kicks:
        i = int(k * SR); j = min(N, i + int(0.3 * SR))
        sc[i:j] = np.minimum(sc[i:j], 1 - 0.6 * np.exp(-(t[i:j] - k) / 0.11))
    bass *= sc[:, None]; pads *= sc[:, None]

    # stereo: arp ping-pong delay (3/16) and pad width
    d = int(0.75 * BEAT * SR)
    arp_d = np.zeros_like(arp); arp_d[d:, 0] = arp[:-d, 0] * 0.45; arp_d[2 * d:, 1] = arp[:-2 * d, 1] * 0.35
    arp = arp + arp_d
    pads[:, 1] = np.roll(pads[:, 1], int(0.012 * SR))

    mix = drums * 0.95 + bass * 1.0 + pads * 1.0 + arp * 0.75 + fx * 0.9
    if sfx:                               # sound design sits on top; music steps back a little
        sb = np.zeros((N, 2)); place_sfx(sb, sfx)
        mix = mix * 0.82 + sb * 1.25
    wet = reverb(pads * 0.6 + arp * 0.5 + drums * 0.12 + fx * 0.5)
    mix = mix + wet * 0.35

    # wrap the tail onto the start so the loop is seamless, then trim to length
    Ln = int(L * SR)
    mix[: N - Ln] += mix[Ln:]
    mix = mix[:Ln]
    mix[:, 0] = filt(mix[:, 0], "highpass", 28); mix[:, 1] = filt(mix[:, 1], "highpass", 28)

    # master: gentle glue + soft clip + peak normalise to -1 dBFS
    mix = mix / (np.abs(mix).max() + 1e-9)
    mix = np.tanh(mix * 1.4) / np.tanh(1.4)
    mix = mix * 10 ** (-1 / 20)
    wavfile.write(path, SR, (mix * 32767).astype(np.int16))
    rms = 20 * np.log10(np.sqrt((mix ** 2).mean()) + 1e-9)
    print(f"music {path}: {L:.2f}s, peak -1.0 dBFS, rms {rms:.1f} dBFS")
    return L


if __name__ == "__main__":
    compose(8, 6, "music-15s.wav")
