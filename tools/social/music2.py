"""Hype soundtrack v2 for the INSIA Academy promo: trap / future-bass, 140 BPM, A minor, 8 bars (13.71 s).

Bar 1  hook: dark super-saw pad, impact + sub-drop at 0, tape-stop into bar 2
Bar 2  logo sting: "braam" + shimmer, reverse swell into it
Bar 3  proof: beat enters (kick, clap, hats, saturated 808), chord stabs
Bar 4  build: filter rising, snare roll 16ths -> 32nds, riser, silent drop gap on the last beat
Bar 5-6 DROP: full drums, 808 glides, wide super-saw stabs, lead motif + vocal chops, heavy sidechain
Bar 7  product: drop continues, a little lighter
Bar 8  CTA: impact, groove, riser + reverse swell back into bar 1 (seamless loop)

Sound-design cues (ticks, hits, whooshes, glitches...) come from the page's window.SFX.
Everything is synthesised here (numpy/scipy): original, no samples, no licence needed.
"""
import numpy as np
from scipy.io import wavfile
from scipy import signal
from music import filt, reverb, hz, sfx_shot, place as _place

SR = 48000
BPM = 140
BEAT = 60 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
rng = np.random.default_rng(140)

CHORDS = [  # super-saw voicing, 808 root
    ([57, 60, 64, 69, 72], 33),   # Am
    ([53, 57, 60, 65, 69], 29),   # F
    ([55, 60, 64, 67, 72], 36),   # C
    ([55, 59, 62, 67, 71], 31),   # G
]
PLAN = [0, 1, 2, 3, 0, 1, 2, 3]   # chord per bar


def place(buf, x, at, gain=1.0): _place(buf, x, at, gain)


def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "lowpass", fs=SR, output="sos"), x, axis=0)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, "highpass", fs=SR, output="sos"), x, axis=0)


def saw(f, n, ph=0.0):
    """Band-limited sawtooth (polyBLEP)."""
    f = np.broadcast_to(np.asarray(f, float), (n,))
    dt = f / SR
    p = (ph + np.cumsum(dt)) % 1.0
    y = 2 * p - 1
    m = p < dt; t = p[m] / dt[m]; y[m] -= t + t - t * t - 1
    m = p > 1 - dt; t = (p[m] - 1) / dt[m]; y[m] -= t * t + t + t + 1
    return y


def supersaw(freq, n, voices=7, cents=26, width=1.0):
    det = np.linspace(-1, 1, voices) * cents
    out = np.zeros((n, 2))
    for i, c in enumerate(det):
        s = saw(freq * 2 ** (c / 1200), n, rng.random())
        pan = 0.5 + 0.5 * width * (-1 if i % 2 else 1) * abs(c) / cents
        g = 1.0 if c == 0 else 0.7
        out[:, 0] += s * g * (1 - pan); out[:, 1] += s * g * pan
    return out / voices


def env(n, a=0.005, d=0.2, s=0.0, r=0.05, hold=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    dec = s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4))
    e = np.where(t > a, dec, e)
    if hold is not None:
        e *= np.clip((hold + r - t) / r, 0, 1)
    return e


def chord_stab(notes, dur, cutoff=5200, vol=0.5):
    n = int(dur * SR)
    x = sum(supersaw(hz(m), n) for m in notes) / len(notes)
    x = lp(x, cutoff) * env(n, 0.004, dur * 0.55, 0.35, 0.03, hold=dur * 0.9)[:, None]
    return x * vol


def pad(notes, dur, cutoff):
    n = int(dur * SR)
    x = sum(supersaw(hz(m), n, cents=18) for m in notes) / len(notes)
    return lp(x, cutoff) * env(n, 0.08, 9, 1, 0.08, hold=dur - 0.08)[:, None]


def k808(m_from, m_to, dur, glide=0.06):
    n = int(dur * SR); t = np.arange(n) / SR
    f = hz(m_to) + (hz(m_from) - hz(m_to)) * np.exp(-t / glide)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * env(n, 0.003, 0.9, 0.55, 0.04, hold=dur - 0.04)
    x = np.tanh(x * 4.5) * 0.7 + np.sin(2 * ph) * x * 0.25    # drive + 2nd harmonic = audible on phone speakers
    return lp(x, 2400)


def kick():
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 50 + 190 * np.exp(-t / 0.018)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.15)
    click = hp(rng.standard_normal(n), 3000) * np.exp(-t / 0.003) * 0.5
    return np.tanh((body + click) * 2.2) * 0.95


def clap():
    n = int(0.45 * SR); t = np.arange(n) / SR
    nz = signal.sosfilt(signal.butter(2, [1000, 4200], "bandpass", fs=SR, output="sos"), rng.standard_normal(n))
    e = sum(np.where(t >= d, np.exp(-(t - d) / 0.008), 0) for d in (0, 0.008, 0.017, 0.026)) * 0.55 + np.exp(-t / 0.16) * 0.6
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05) * 0.45
    return (nz * e + tone) * 0.6


def hat(open_=False, vel=1.0):
    n = int((0.22 if open_ else 0.045) * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 8000) + hp(np.sign(np.sin(2 * np.pi * 5400 * t)) * 0.3, 7000)
    return x * np.exp(-t / (0.08 if open_ else 0.014)) * 0.1 * vel


def snare(vel=1.0):
    n = int(0.22 * SR); t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 200 * t) * np.exp(-t / 0.04) * 0.5
    nz = signal.sosfilt(signal.butter(2, [1500, 7000], "bandpass", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.06)
    return (tone + nz) * 0.42 * vel


def lead(notes, bar_t, buf):
    """Mono super-saw lead with portamento; notes = [(16th index, midi, length in 16ths)]."""
    for k, (i, m, L) in enumerate(notes):
        prev = notes[k - 1][1] if k else m
        dur = L * S16; n = int(dur * SR); t = np.arange(n) / SR
        f = hz(m) + (hz(prev) - hz(m)) * np.exp(-t / 0.03)
        x = np.zeros((n, 2))
        for c in (-14, 0, 14):
            s = saw(f * 2 ** (c / 1200), n, rng.random())
            x[:, 0] += s * (0.6 if c <= 0 else 0.4); x[:, 1] += s * (0.6 if c >= 0 else 0.4)
        x = lp(x / 3, 3800) * env(n, 0.004, 0.25, 0.6, 0.03, hold=dur * 0.92)[:, None]
        place(buf, x, bar_t + i * S16, 0.62)
        # vocal chop an octave up on the longer notes: formant-filtered saw ("ah")
        if L >= 2:
            v = saw(hz(m + 12), n)
            for f0, g in ((800, 1.0), (1150, 0.6), (2600, 0.35)):
                v = v + signal.sosfilt(signal.butter(2, [f0 * 0.85, f0 * 1.15], "bandpass", fs=SR, output="sos"), v) * g
            v = hp(v, 500) * env(n, 0.006, 0.1, 0.2, 0.02, hold=min(dur, 0.18))
            place(buf, v * 0.11, bar_t + i * S16, 1.0)


def riser(dur, up=True):
    n = int(dur * SR); t = np.arange(n) / SR; p = t / dur
    nz = rng.standard_normal(n)
    bands = [signal.sosfilt(signal.butter(2, [f, f * 2.4], "bandpass", fs=SR, output="sos"), nz) for f in (300, 900, 2500, 6000)]
    pos = p * 3
    sweep = sum(b * np.clip(1 - np.abs(pos - j), 0, 1) for j, b in enumerate(bands))
    tone = saw(200 + 1600 * p ** 2, n) * 0.18
    x = (sweep * 0.6 + lp(tone, 6000)) * p ** 2.4
    return np.stack([x * (1 - 0.3 * p), x * (0.7 + 0.3 * p)], 1) * 0.6


def reverse_swell(dur):
    n = int(dur * SR); t = np.arange(n) / SR
    crash = hp(rng.standard_normal(n), 3500) * np.exp(-t / 0.5)
    x = reverb(np.stack([crash, crash], 1), 1.2, 0.5, seed=9)[:, 0] * 0.6 + crash * 0.4
    x = x[::-1] * np.linspace(0, 1, n) ** 1.5
    return np.stack([x, x[::-1] * 0 + x], 1) * 0.5


def impact(big=1.0):
    n = int(1.8 * SR); t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * np.cumsum(28 + 80 * np.exp(-t / 0.25)) / SR) * np.exp(-t / 0.9)
    boom = lp(rng.standard_normal(n), 900) * np.exp(-t / 0.18) * 0.8
    crash = hp(rng.standard_normal(n), 4000) * np.exp(-t / 0.6) * 0.12
    x = np.tanh((sub * 0.45 + boom) * 1.8) * 0.85 + crash
    return np.stack([x, x], 1) * big


def braam(root=45, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(supersaw(hz(m), n, cents=12) for m in (root, root + 7, root + 12)) / 3
    cut = 300 + 3200 * np.exp(-t / 0.25) * (1 - np.exp(-t / 0.03))
    lo = lp(x, 400); hi = lp(x, 3500)
    k = np.clip((cut - 300) / 3200, 0, 1)[:, None]
    y = (lo * (1 - k) + hi * k) * np.exp(-t / 0.9)[:, None]
    return np.tanh(y * 2.2) * 0.7


def shimmer(notes=(81, 88, 93), dur=1.2):
    n = int(dur * SR)
    x = sum(supersaw(hz(m), n, cents=9) for m in notes) / len(notes)
    return hp(x, 2000) * env(n, 0.002, 0.25, 0, 0.05)[:, None] * 0.35


def tape_stop(x, dur):
    """Slow a stereo clip to a halt over its length (pitch falls to zero)."""
    n = len(x); speed = np.linspace(1, 0, int(dur * SR)) ** 1.3
    pos = np.cumsum(speed); pos = pos[pos < n - 1]
    out = np.stack([np.interp(pos, np.arange(n), x[:, c]) for c in (0, 1)], 1)
    return out * np.linspace(1, 0, len(out))[:, None]


def extra_sfx(kind, i=0):
    n = None
    if kind == "glitch":            # stuttered digital burst
        seg = int(0.022 * SR); t = np.arange(seg) / SR
        g = np.sign(np.sin(2 * np.pi * (600 + 400 * (i % 3)) * t)) * 0.4 + hp(rng.standard_normal(seg), 2000) * 0.5
        g = np.round(g * 6) / 6 * np.exp(-t / 0.02)
        x = np.concatenate([g * (0.9 ** k) for k in range(6)]); return np.stack([x, x[::-1]], 1) * 0.45
    if kind == "subdrop":
        n = int(1.0 * SR); t = np.arange(n) / SR
        x = np.tanh(np.sin(2 * np.pi * np.cumsum(30 + 70 * np.exp(-t / 0.2)) / SR) * np.exp(-t / 0.6) * 2.5) * 0.8
        return x
    if kind == "sparkle":
        n = int(1.2 * SR); t = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * hz(84 + s) * t * (1 + 0.02 * t)) * np.exp(-(t - j * 0.05).clip(0) / 0.18) * (t >= j * 0.05)
                for j, s in enumerate((0, 7, 12, 16, 19, 24)))
        return reverb(np.stack([x, x], 1) * 0.08, 1.4, 0.5, seed=3) * 1.6 + np.stack([x, x], 1) * 0.06
    if kind == "zap":
        n = int(0.14 * SR); t = np.arange(n) / SR
        return np.sin(2 * np.pi * np.cumsum(3200 * np.exp(-t / 0.03) + 180) / SR) * np.exp(-t / 0.05) * 0.3
    if kind == "swish":
        x = sfx_shot("whoosh"); return x[::2] * 1.2                # shorter, faster whoosh
    if kind == "reverse":
        return reverse_swell(0.7)
    return sfx_shot(kind, i)


def master(mix):
    mix = hp(mix, 25, 4)
    # glue compressor (RMS detector, 3:1 above -16 dB)
    m = np.sqrt(signal.sosfilt(signal.butter(1, 12, "lowpass", fs=SR, output="sos"), (mix ** 2).mean(1)).clip(1e-12))
    db = 20 * np.log10(m / (np.abs(mix).max() + 1e-9) + 1e-9)
    over = np.maximum(0, db + 16)
    g = 10 ** (-(over * (1 - 1 / 3)) / 20)
    mix = mix * g[:, None]
    mix = mix / (np.abs(mix).max() + 1e-9)
    mix = np.tanh(mix * 2.4) / np.tanh(2.4) * 1.55                # saturation + make-up gain into the limiter
    # look-ahead peak limiter to -0.8 dBFS
    ceil = 10 ** (-0.8 / 20)
    peak = np.abs(mix).max(1)
    need = np.minimum(1, ceil / np.maximum(peak, 1e-9))
    w = int(0.004 * SR)
    need = np.minimum.reduce([np.roll(need, s) for s in range(-w, w + 1, max(1, w // 8))])   # look-ahead window
    gs = signal.sosfilt(signal.butter(1, 30, "lowpass", fs=SR, output="sos"), need)
    gs = np.minimum(gs, need * 1.02)
    mix = mix * gs[:, None]
    return np.clip(mix, -ceil, ceil)


def compose(path, sfx=None, bars=8):
    L = bars * BAR
    N = int((L + 3.0) * SR)
    drums, bass, music_, fx = (np.zeros((N, 2)) for _ in range(4))
    kicks = []

    for b in range(bars):
        t0 = b * BAR
        notes, root = CHORDS[PLAN[b]]
        drop = b in (4, 5, 6)
        # ---- harmony
        if b == 0:
            p = pad([m - 12 for m in notes[:3]] + notes[:2], BAR, 900)
            p = np.concatenate([p[: int((BAR - 0.3) * SR)], tape_stop(p[int((BAR - 0.3) * SR):], 0.3)])
            place(music_, p, t0, 0.42)
        elif b == 1:
            place(music_, braam(45), t0, 0.95); place(music_, shimmer(), t0 + BEAT * 0.5, 1.0)
            place(music_, pad(notes, BAR, 1400), t0, 0.2)
        else:
            cutoff = 2400 if b == 2 else (1600 if b == 3 else (5200 if b in (4, 5) else 3800))
            pattern = [0, 3, 6, 8, 11, 14] if b != 3 else list(range(0, 16, 2))
            for j, s in enumerate(pattern):
                if b == 3 and s >= 12: continue              # keep the drop gap silent
                c = cutoff if b != 3 else 900 + 4400 * (s / 15) ** 1.6      # build: filter opens across the bar
                place(music_, chord_stab(notes, S16 * (2.6 if b != 3 else 1.6), c), t0 + s * S16, 0.62 if drop else 0.5)
        # ---- drums
        if b >= 2:
            last = b == 3
            kick_steps = [0, 10] if b == 2 else ([0, 6, 10, 14] if drop else [0, 8] if b == 7 else [0, 4, 8])
            for s in kick_steps:
                if last and s >= 12: continue
                place(drums, kick(), t0 + s * S16, 1.0); kicks.append(t0 + s * S16)
            if not last:
                place(drums, clap(), t0 + 8 * S16, 0.95)
                for s in range(16):
                    vel = 1.0 if s % 4 == 2 else (0.75 if s % 2 == 0 else 0.5)
                    place(drums, hat(vel=vel), t0 + s * S16, 1.0 if drop else 0.8)
                if drop: place(drums, hat(True), t0 + 4 * S16, 0.6); place(drums, hat(True), t0 + 12 * S16, 0.6)
                if b == 5:                            # triplet hat roll at the end of the first drop pair
                    for k in range(6): place(drums, hat(vel=0.6 + 0.07 * k), t0 + 12 * S16 + k * BEAT / 6, 0.9)
            # 808
            if b in (2, 4, 5, 6, 7):
                seq = [(0, root, root, 6), (6, root, root, 4), (10, root + 12, root, 6)] if drop else [(0, root, root, 8), (10, root, root, 6)]
                for s, mf, mt, L16 in seq:
                    place(bass, k808(mf, mt, L16 * S16), t0 + s * S16, 0.75)
        # ---- lead motif in the drop
        if b == 4:
            lead([(0, 69, 2), (2, 72, 2), (4, 76, 2), (6, 74, 2), (8, 72, 3), (11, 76, 1), (12, 79, 4)], t0, music_)
        if b == 5:
            lead([(0, 81, 2), (2, 79, 2), (4, 76, 2), (6, 74, 2), (8, 72, 2), (10, 74, 2), (12, 76, 4)], t0, music_)

    # ---- build: snare roll + riser + drop gap
    t3 = 3 * BAR
    for s in range(8): place(drums, snare(0.35 + 0.06 * s), t3 + s * S16, 1.0)             # beats 1-2: 16ths
    for s in range(8): place(drums, snare(0.8 + 0.04 * s), t3 + BAR / 2 + s * S16 / 2, 1.0)   # beat 3: 32nds
    place(fx, riser(BAR - BEAT), t3, 1.0)                                                       # beat 4: silent gap
    place(fx, reverse_swell(0.7), 4 * BAR - 0.7, 1.0)
    # ---- impacts
    place(fx, impact(1.0), 0.0, 0.9)
    place(fx, reverse_swell(0.6), BAR - 0.6, 0.8)
    place(fx, impact(0.8), BAR, 0.8)
    place(fx, impact(1.0), 4 * BAR, 1.0)
    place(fx, impact(0.7), 7 * BAR, 0.8)
    place(fx, riser(BAR), 7 * BAR, 0.8)
    place(fx, reverse_swell(0.7), 8 * BAR - 0.7, 0.9)

    # ---- sidechain from kicks (and the impacts)
    t = np.arange(N) / SR
    sc = np.ones(N)
    for k in kicks:
        i = int(k * SR); j = min(N, i + int(0.35 * SR))
        sc[i:j] = np.minimum(sc[i:j], 1 - 0.65 * np.exp(-(t[i:j] - k) / 0.12))
    music_ *= sc[:, None]; bass *= np.sqrt(sc)[:, None]
    # width: Haas-delay the harmony on the right and add a quieter mid/side lift (kick and 808 stay centred)
    d = int(0.011 * SR)
    music_[d:, 1] = music_[:-d, 1].copy() * 0.92 + music_[d:, 1] * 0.08

    # ---- sound design from the page
    sb = np.zeros((N, 2)); counts = {}
    for at, kind in (sfx or []):
        i = counts.get(kind, 0); counts[kind] = i + 1
        place(sb, extra_sfx(kind, i), at, 1.0)

    wet = reverb(music_ * 0.5 + drums * 0.1 + fx * 0.4 + sb * 0.25, 1.8, 0.5)
    music_ = hp(music_, 140)                            # keep the low end for the kick and 808
    mix = drums * 0.62 + bass * 0.3 + music_ * 4.6 + fx * 0.55 + sb * 1.1 + wet * 0.4

    Ln = int(L * SR)                                  # wrap the tail for a seamless loop
    mix[: N - Ln] += mix[Ln:]
    mix = master(mix[:Ln])
    wavfile.write(path, SR, (mix * 32767).astype(np.int16))
    rms = 20 * np.log10(np.sqrt((mix ** 2).mean()) + 1e-9)
    print(f"music2 {path}: {L:.2f}s, rms {rms:.1f} dBFS")
    return L


if __name__ == "__main__":
    compose("music2-test.wav")


# ---------------------------------------------------------------------------------------------
# Section-driven arranger (any tempo / length). Used by the paced 18.75 s promo (promo3.html).
# sections: one role per bar, e.g. ["hook","sting","proof","path","build","drop","drop","drop","product","cta"]
# ---------------------------------------------------------------------------------------------
def set_tempo(bpm):
    global BPM, BEAT, BAR, S16
    BPM = bpm; BEAT = 60 / bpm; BAR = 4 * BEAT; S16 = BEAT / 4


def compose_sections(path, sections, chords, bpm=128, sfx=None):
    set_tempo(bpm)
    bars = len(sections); L = bars * BAR
    N = int((L + 3.0) * SR)
    drums, bass, music_, fx = (np.zeros((N, 2)) for _ in range(4))
    kicks = []
    drop_idx = 0
    for b, role in enumerate(sections):
        t0 = b * BAR
        notes, root = CHORDS[chords[b]]
        if role == "hook":
            p = pad([m - 12 for m in notes[:3]] + notes[:2], BAR, 900)
            p = np.concatenate([p[: int((BAR - 0.35) * SR)], tape_stop(p[int((BAR - 0.35) * SR):], 0.35)])
            place(music_, p, t0, 0.42)
            place(fx, impact(1.0), t0, 0.9)
            place(fx, reverse_swell(0.6), t0 + BAR - 0.6, 0.8)
        elif role == "sting":
            place(music_, braam(45), t0, 0.95); place(music_, shimmer(), t0 + BEAT * 0.5, 1.0)
            place(music_, pad(notes, BAR, 1400), t0, 0.22)
            place(fx, impact(0.8), t0, 0.8)
            for s in range(8, 16): place(drums, hat(vel=0.4 + 0.04 * s), t0 + s * S16, 0.7)   # hats creep in
        else:
            drop = role == "drop"
            build = role == "build"
            cutoff = {"proof": 2400, "path": 3000, "build": None, "drop": 5200, "product": 3800, "cta": 3400}[role]
            pattern = list(range(0, 16, 2)) if build else [0, 3, 6, 8, 11, 14]
            for s in pattern:
                if build and s >= 12: continue                 # silent gap on the last beat of the build
                c = (900 + 4400 * (s / 15) ** 1.6) if build else cutoff
                place(music_, chord_stab(notes, S16 * (1.6 if build else 2.6), c), t0 + s * S16, 0.62 if drop else 0.5)
            if role in ("proof", "path", "product", "cta"):      # keep melody alive between the big moments
                place(music_, pad(notes, BAR, 2200), t0, 0.16)
                arp = [notes[i] + 12 for i in (0, 2, 4, 2, 1, 3, 4, 3)]
                for k, s8 in enumerate(range(0, 16, 2)):
                    place(music_, chord_stab([arp[k]], S16 * 1.8, 4200, 0.9), t0 + s8 * S16, 0.62)
            kick_steps = {"proof": [0, 10], "path": [0, 8, 10], "build": [0, 4, 8], "drop": [0, 6, 10, 14], "product": [0, 8, 10], "cta": [0, 8]}[role]
            for s in kick_steps:
                place(drums, kick(), t0 + s * S16, 1.0); kicks.append(t0 + s * S16)
            if not build:
                place(drums, clap(), t0 + 8 * S16, 0.95)
                for s in range(16):
                    vel = 1.0 if s % 4 == 2 else (0.75 if s % 2 == 0 else 0.5)
                    place(drums, hat(vel=vel), t0 + s * S16, 1.0 if drop else 0.8)
                if drop:
                    place(drums, hat(True), t0 + 4 * S16, 0.6); place(drums, hat(True), t0 + 12 * S16, 0.6)
                seq = [(0, root, root, 6), (6, root, root, 4), (10, root + 12, root, 6)] if drop else [(0, root, root, 8), (10, root, root, 6)]
                for s, mf, mt, L16 in seq:
                    place(bass, k808(mf, mt, L16 * S16), t0 + s * S16, 0.75 if drop else 0.42)
            else:
                for s in range(8): place(drums, snare(0.35 + 0.06 * s), t0 + s * S16, 1.0)
                for s in range(8): place(drums, snare(0.8 + 0.04 * s), t0 + BAR / 2 + s * S16 / 2, 1.0)
                place(fx, riser(BAR - BEAT), t0, 1.0)
                place(fx, reverse_swell(0.7), t0 + BAR - 0.7, 1.0)
            if drop:
                if drop_idx == 0:
                    place(fx, impact(1.0), t0, 1.0)
                    lead([(0, 69, 2), (2, 72, 2), (4, 76, 2), (6, 74, 2), (8, 72, 3), (11, 76, 1), (12, 79, 4)], t0, music_)
                elif drop_idx == 1:
                    lead([(0, 81, 2), (2, 79, 2), (4, 76, 2), (6, 74, 2), (8, 72, 2), (10, 74, 2), (12, 76, 4)], t0, music_)
                else:
                    lead([(0, 69, 2), (2, 72, 2), (4, 76, 2), (6, 79, 2), (8, 81, 4), (12, 79, 2), (14, 76, 2)], t0, music_)
                    for k in range(6): place(drums, hat(vel=0.6 + 0.07 * k), t0 + 12 * S16 + k * BEAT / 6, 0.9)
                drop_idx += 1
            if role == "cta":
                place(fx, impact(0.7), t0, 0.8)
                place(fx, riser(BAR), t0, 0.8)
                place(fx, reverse_swell(0.7), t0 + BAR - 0.7, 0.9)

    t = np.arange(N) / SR
    sc = np.ones(N)
    for k in kicks:
        i = int(k * SR); j = min(N, i + int(0.35 * SR))
        sc[i:j] = np.minimum(sc[i:j], 1 - 0.65 * np.exp(-(t[i:j] - k) / 0.12))
    music_ *= sc[:, None]; bass *= np.sqrt(sc)[:, None]
    d = int(0.011 * SR)
    music_[d:, 1] = music_[:-d, 1].copy() * 0.92 + music_[d:, 1] * 0.08

    sb = np.zeros((N, 2)); counts = {}
    for at, kind in (sfx or []):
        i = counts.get(kind, 0); counts[kind] = i + 1
        place(sb, extra_sfx(kind, i), at, 1.0)

    wet = reverb(music_ * 0.5 + drums * 0.1 + fx * 0.4 + sb * 0.25, 1.8, 0.5)
    music_ = hp(music_, 140)
    mix = drums * 0.62 + bass * 0.3 + music_ * 4.6 + fx * 0.55 + sb * 1.1 + wet * 0.4
    Ln = int(L * SR)
    mix[: N - Ln] += mix[Ln:]
    mix = master(mix[:Ln])
    wavfile.write(path, SR, (mix * 32767).astype(np.int16))
    rms = 20 * np.log10(np.sqrt((mix ** 2).mean()) + 1e-9)
    print(f"music2 sections {path}: {L:.2f}s @ {bpm} BPM, rms {rms:.1f} dBFS")
    return L
