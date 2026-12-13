"""
Tingujt e gjumit te Modaliteti i natës (assets/sounds/*.mp3), të krijuar këtu me matematikë: asnjë regjistrim i
huaj, ndaj s'ka të drejta autori për t'u shqetësuar. Melodive të ninullave (Brahms, "Twinkle") u ka skaduar e drejta
e autorit prej shekujsh; tingulli i tyre (kutia muzikore, piano) është sintetizuar po këtu.

Çdo skedar përsëritet pa u dëgjuar ku nis: zhurmat krijohen në spektër (FFT), që janë periodike vetiu, ngjarjet
(pikat, kërcitjet, valët) vendosen në rreth, dhe jehona (reverb) bëhet me konvolucion rrethor.

Përdorimi (vetëm në kompjuter, jo pjesë e app-it):
    python -m pip install --target <dosje> numpy lameenc
    PYTHONPATH=<dosje> python scripts/generate-sleep-sounds.py
"""
import os
import numpy as np
import lameenc

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sounds")
rng = np.random.default_rng(20261213)


# ── Mjetet ───────────────────────────────────────────────────────────────────

def freqs(n):
    return np.fft.rfftfreq(n, 1 / SR)


def shaped_noise(n, shape):
    """Zhurmë me spektrin `shape(f)`, periodike në gjatësinë n."""
    f = freqs(n)
    mag = shape(np.maximum(f, 1e-3))
    mag[0] = 0
    phase = rng.uniform(0, 2 * np.pi, len(f))
    x = np.fft.irfft(mag * np.exp(1j * phase), n)
    return x / (np.std(x) + 1e-12)


def filt(x, shape):
    """Filtër rrethor në spektër."""
    X = np.fft.rfft(x)
    f = freqs(len(x))
    return np.fft.irfft(X * shape(np.maximum(f, 1e-3)), len(x))


def bandpass(lo, hi, order=2):
    def s(f):
        h = 1 / np.sqrt(1 + (f / hi) ** (2 * order))
        l = 1 / np.sqrt(1 + (lo / f) ** (2 * order))
        return h * l
    return s


def lowpass(hi, order=2):
    return lambda f: 1 / np.sqrt(1 + (f / hi) ** (2 * order))


def highpass(lo, order=2):
    return lambda f: 1 / np.sqrt(1 + (lo / f) ** (2 * order))


def lfo(n, max_hz, lo=0.0, hi=1.0):
    """Lëkundje e ngadaltë, e rastësishme, periodike: vlera mes lo dhe hi."""
    x = shaped_noise(n, lambda f: (f < max_hz).astype(float))
    x = (x - x.min()) / (x.max() - x.min() + 1e-12)
    return lo + (hi - lo) * x


def place(buf, ev, pos, gain=1.0):
    """Vendos një ngjarje në rreth (ajo që del në fund vazhdon në fillim)."""
    n = len(buf)
    idx = (pos + np.arange(len(ev))) % n
    np.add.at(buf, idx, ev * gain)


def reverb(x, seconds=2.5, wet=0.3, damp=3000):
    """Jehonë e butë me konvolucion rrethor (pa prerje në fund të ciklit)."""
    n = len(x)
    m = int(seconds * SR)
    ir = rng.standard_normal(m) * np.exp(-np.arange(m) / (SR * seconds / 6.9))
    ir = filt(np.pad(ir, (0, max(0, n - m)))[:n], lowpass(damp)) if n >= m else ir[:n]
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-12
    y = np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir), n)
    return (1 - wet) * x + wet * y * (np.std(x) / (np.std(y) + 1e-12))


def env_ad(n, attack, decay):
    t = np.arange(n) / SR
    a = np.minimum(1, t / max(attack, 1e-4))
    return a * np.exp(-np.maximum(0, t - attack) / decay)


def midi(note):
    names = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    base = names[note[0]]
    rest = note[1:]
    if rest.startswith("#"):
        base += 1
        rest = rest[1:]
    elif rest.startswith("b"):
        base -= 1
        rest = rest[1:]
    return 440 * 2 ** ((base + 12 * (int(rest) + 1) - 69) / 12)


# ── Instrumentet ─────────────────────────────────────────────────────────────

def music_box(f, dur=2.2, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    tone = (np.sin(2 * np.pi * f * t) * np.exp(-t / 1.1)
            + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.5)
            + 0.12 * np.sin(2 * np.pi * 4.16 * f * t) * np.exp(-t / 0.18)
            + 0.05 * np.sin(2 * np.pi * 6.1 * f * t) * np.exp(-t / 0.08))
    return tone * np.minimum(1, t / 0.003) * vel


def soft_piano(f, dur=3.5, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    tone = np.zeros(n)
    for k, (a, d) in enumerate([(1, 2.2), (0.45, 1.4), (0.2, 0.9), (0.1, 0.6), (0.05, 0.4)], start=1):
        detune = 1 + 0.0007 * (k - 1) ** 2
        tone += a * np.sin(2 * np.pi * f * k * detune * t) * np.exp(-t / d)
    return tone * np.minimum(1, t / 0.008) * vel


def harp(f, dur=3.0, vel=1.0):
    """Karplus-Strong: tela e këputur, llogaritur periodë pas periode."""
    p = max(2, int(round(SR / f)))
    n = int(dur * SR)
    out = np.zeros(n + p + 1)
    out[:p] = filt(rng.uniform(-1, 1, p), lowpass(f * 6))
    i = p
    while i < n:
        j = min(i + p, n)
        prev = out[i - p:j - p]
        prev2 = out[i - p - 1:j - p - 1] if i - p - 1 >= 0 else np.concatenate([[0], out[i - p:j - p - 1]])
        out[i:j] = 0.4985 * (prev + prev2)
        i = j
    y = out[:n]
    return y / (np.max(np.abs(y)) + 1e-9) * vel


def bowl(f, dur=9.0, vel=1.0):
    """Tas tibetian: tone jo-harmonike me rrahje të ngadalta."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    tone = np.zeros(n)
    for ratio, a, d in [(1, 1, 6), (2.71, 0.5, 4), (5.13, 0.22, 2.5), (8.21, 0.08, 1.4)]:
        tone += a * np.sin(2 * np.pi * f * ratio * t) * (1 + 0.25 * np.sin(2 * np.pi * 0.7 * ratio * t)) * np.exp(-t / d)
    return tone * np.minimum(1, t / 0.02) * vel


def chime(f, dur=4.0, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    mod = 1.4 * np.exp(-t / 0.6) * np.sin(2 * np.pi * f * 3.5 * t)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t / 1.6) * np.minimum(1, t / 0.002) * vel


def pad_chord(fs, n, fade=1.5):
    """Akord i butë (sinuse pak të çakorduara), me hyrje e dalje të ngadaltë."""
    t = np.arange(n) / SR
    x = np.zeros(n)
    for f in fs:
        for det in (-0.12, 0, 0.12):
            ph = rng.uniform(0, 2 * np.pi)
            x += np.sin(2 * np.pi * (f + det) * t + ph) + 0.25 * np.sin(2 * np.pi * 2 * (f + det) * t + ph)
    e = np.minimum(1, np.minimum(t / fade, (t[-1] - t) / fade + 1e-9))
    return x * np.clip(e, 0, 1)


# ── Zhurmat e natyrës ────────────────────────────────────────────────────────

def white(n):
    return filt(shaped_noise(n, lambda f: np.ones_like(f)), lowpass(8000, 1))


def pink(n):
    return shaped_noise(n, lambda f: 1 / np.sqrt(f) * highpass(30)(f) * lowpass(9000, 1)(f))


def brown(n):
    return shaped_noise(n, lambda f: 1 / f * highpass(25)(f))


def rain_light(n):
    bed = shaped_noise(n, lambda f: bandpass(600, 7000, 1)(f) / f ** 0.3) * lfo(n, 0.15, 0.7, 1.0)
    drops = np.zeros(n)
    for _ in range(int(n / SR * 140)):
        d = int(rng.uniform(0.002, 0.008) * SR)
        ev = rng.standard_normal(d) * np.exp(-np.arange(d) / (d / 4))
        place(drops, ev, rng.integers(n), rng.pareto(2.5) * 0.4)
    drops = filt(drops, bandpass(1500, 9000))
    return bed + 0.6 * drops / (np.std(drops) + 1e-9)


def rain_storm(n):
    bed = shaped_noise(n, lambda f: bandpass(200, 8000, 1)(f) / f ** 0.25) * lfo(n, 0.2, 0.75, 1.0)
    thunder = np.zeros(n)
    for pos in (int(n * 0.18), int(n * 0.66)):
        d = int(7 * SR)
        rumble = filt(rng.standard_normal(d), lowpass(160, 3)) * env_ad(d, 0.8, 1.8)
        rumble *= 1 + 0.6 * lfo(d, 3)
        place(thunder, rumble / (np.std(rumble) + 1e-9), pos)
    return bed + 1.6 * thunder


def fireplace(n):
    roar = shaped_noise(n, lambda f: lowpass(500, 2)(f) / f ** 0.5) * lfo(n, 0.5, 0.5, 1.0)
    crack = np.zeros(n)
    t = 0
    while t < n:
        t += int(rng.exponential(0.16) * SR)
        burst = rng.integers(1, 4)
        for b in range(burst):
            d = int(rng.uniform(0.001, 0.006) * SR)
            ev = rng.standard_normal(d) * np.exp(-np.arange(d) / max(1, d / 3))
            place(crack, ev, t + b * int(rng.uniform(0.005, 0.03) * SR), rng.pareto(1.8) * 0.3)
    crack = filt(crack, bandpass(900, 8000))
    hiss = shaped_noise(n, bandpass(2500, 7000)) * lfo(n, 2, 0, 1) ** 4
    return 1.0 * roar + 0.6 * crack / (np.std(crack) + 1e-9) + 0.12 * hiss


def ocean(n):
    lo = shaped_noise(n, lambda f: lowpass(500, 1)(f) / f ** 0.5)
    hi = shaped_noise(n, bandpass(700, 6000, 1))
    env_lo = np.zeros(n)
    env_hi = np.zeros(n)
    pos = 0
    while pos < n:
        period = rng.uniform(7.5, 11) * SR
        rise, fall = 0.4 * period, 0.6 * period
        t = np.arange(int(period))
        e = np.where(t < rise, (t / rise) ** 2, np.exp(-(t - rise) / (fall / 3)))
        idx = (pos + t) % n
        env_lo[idx] = np.maximum(env_lo[idx], 0.25 + 0.75 * e)
        env_hi[idx] = np.maximum(env_hi[idx], e ** 1.8)
        pos += int(period)
    return lo * env_lo + 0.9 * hi * env_hi


def stream(n):
    bed = shaped_noise(n, bandpass(250, 3500, 1)) * lfo(n, 4, 0.6, 1.0)
    bub = np.zeros(n)
    for _ in range(int(n / SR * 35)):
        d = int(rng.uniform(0.02, 0.07) * SR)
        t = np.arange(d) / SR
        f0 = rng.uniform(350, 900)
        f = f0 * (1 + 3 * t / t[-1])
        ev = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) ** 2
        place(bub, ev, rng.integers(n), rng.uniform(0.2, 1))
    return bed + 0.35 * bub / (np.std(bub) + 1e-9)


def wind(n):
    x = np.zeros(n)
    for c in (180, 320, 520, 800):
        band = shaped_noise(n, bandpass(c * 0.8, c * 1.25, 3))
        x += band * lfo(n, 0.12, 0, 1) ** 2
    return x + 0.5 * shaped_noise(n, lambda f: lowpass(400)(f) / f ** 0.5) * lfo(n, 0.1, 0.3, 1)


def heartbeat_track(n, bpm=66, muffled=False):
    x = np.zeros(n)
    beats = max(1, round(n / SR * bpm / 60))
    step = n / beats
    for i in range(beats):
        for off, g in ((0, 1.0), (0.32, 0.65)):
            d = int(0.18 * SR)
            t = np.arange(d) / SR
            f = 55 * np.exp(-t / 0.08) + 38
            ev = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05) * np.minimum(1, t / 0.006)
            place(x, ev, int(i * step + off * SR), g)
    if muffled:
        x = filt(x, lowpass(120, 2))
    return x


def heartbeat(n):
    return heartbeat_track(n) / 0.25 + 0.06 * brown(n)


def womb(n):
    whoosh = shaped_noise(n, lambda f: lowpass(350, 2)(f) / f ** 0.5)
    hb = heartbeat_track(n, 72, muffled=True)
    swell = np.abs(filt(hb, lowpass(3)))
    swell = 0.6 + 0.4 * swell / (swell.max() + 1e-9)
    return whoosh * swell + 0.8 * hb / (np.std(hb) + 1e-9)


def shush(n):
    sh = shaped_noise(n, bandpass(1800, 6500, 2))
    period = n / max(1, round(n / SR / 1.7))
    t = (np.arange(n) % period) / period
    e = np.sin(np.pi * np.clip(t / 0.75, 0, 1)) ** 1.5
    return sh * (0.15 + 0.85 * e) + 0.15 * pink(n)


def fan(n):
    t = np.arange(n) / SR
    hum = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((50, 0.5), (100, 0.3), (150, 0.12)))
    body = shaped_noise(n, lambda f: lowpass(1200, 1)(f) / f ** 0.4)
    blade = 1 + 0.08 * np.sin(2 * np.pi * 12 * t)
    return body * blade + 0.25 * hum


def hair_dryer(n):
    t = np.arange(n) / SR
    tone = sum(a * np.sin(2 * np.pi * 185 * k * t) for k, a in ((1, 0.4), (2, 0.25), (3, 0.15), (4, 0.08)))
    air = shaped_noise(n, lambda f: bandpass(400, 7000, 1)(f))
    return air + 0.35 * tone


def car_ride(n):
    road = shaped_noise(n, lambda f: lowpass(300, 2)(f) / f ** 0.3) * lfo(n, 0.3, 0.8, 1.0)
    tyre = shaped_noise(n, bandpass(400, 1500, 1)) * 0.25
    t = np.arange(n) / SR
    engine = 0.12 * np.sin(2 * np.pi * 42 * t) + 0.06 * np.sin(2 * np.pi * 84 * t)
    return road + tyre + engine


def crickets(n):
    x = np.zeros(n)
    t_all = np.arange(n) / SR
    for f, rate, every in ((4300, 28, 0.9), (4700, 32, 1.3), (3900, 25, 1.1)):
        carrier = np.sin(2 * np.pi * f * t_all)
        gate = np.zeros(n)
        cycles = max(1, round(n / SR / every))
        step = n / cycles
        for c in range(cycles):
            for p in range(3):
                d = int(0.022 * SR)
                ev = np.sin(np.pi * np.arange(d) / d) ** 2
                place(gate, ev, int(c * step + p * SR / rate + rng.uniform(0, 0.02) * SR))
        x += carrier * gate * rng.uniform(0.5, 1)
    night = 0.25 * wind(n)
    return reverb(x, 1.2, 0.25, 6000) + night


# ── Muzika ───────────────────────────────────────────────────────────────────

def render_melody(notes, bpm, instrument, chords=None, chord_beats=3, octave_shift=0, tail_beats=2):
    beat = 60 / bpm
    total = sum(d for _, d in notes) + tail_beats
    n = int(total * beat * SR)
    x = np.zeros(n)
    pos = 0.0
    for name, d in notes:
        if name != "R":
            f = midi(name) * 2 ** octave_shift
            place(x, instrument(f), int(pos * beat * SR), 0.8)
        pos += d
    if chords:
        cb = int(chord_beats * beat * SR)
        for i, ch in enumerate(chords):
            fs = [midi(c) for c in ch]
            place(x, pad_chord(fs, cb, fade=0.6) * 0.05, i * cb)
    return x


BRAHMS = [
    ("E4", .5), ("E4", .5), ("G4", 1.5), ("E4", .5), ("E4", 1), ("G4", 2), ("E4", .5), ("G4", .5),
    ("C5", 1), ("B4", 1.5), ("A4", .5), ("A4", 1), ("G4", 1), ("D4", .5), ("E4", .5),
    ("F4", 1), ("D4", 1), ("D4", .5), ("E4", .5), ("F4", 2), ("D4", .5), ("F4", .5),
    ("B4", .5), ("A4", .5), ("G4", 1), ("B4", 1), ("C5", 2), ("C4", .5), ("C4", .5),
    ("C5", 2), ("A4", .5), ("F4", .5), ("G4", 2), ("E4", .5), ("C4", .5), ("F4", 1), ("G4", 1), ("A4", 1),
    ("G4", 2), ("C4", .5), ("C4", .5), ("C5", 2), ("A4", .5), ("F4", .5), ("G4", 2), ("E4", .5), ("C4", .5),
    ("F4", 1), ("E4", 1), ("D4", 1), ("C4", 3),
]

_tw = "C C G G A A G- F F E E D D C- G G F F E E D- G G F F E E D- C C G G A A G- F F E E D D C-"
TWINKLE = []
for tok in _tw.split():
    long = tok.endswith("-")
    TWINKLE.append((tok.rstrip("-") + "4", 2 if long else 1))

FRERE = []
for tok in ("C D E C C D E C E F G- E F G- G:.5 A:.5 G:.5 F:.5 E C G:.5 A:.5 G:.5 F:.5 E C C G3 C- C G3 C-").split():
    if ":" in tok:
        nm, d = tok.split(":")
        FRERE.append((nm + "4", float(d)))
    else:
        long = tok.endswith("-")
        nm = tok.rstrip("-")
        FRERE.append(((nm if nm[-1].isdigit() else nm + "4"), 2 if long else 1))


def brahms(_n):
    return reverb(render_melody(BRAHMS, 66, music_box, octave_shift=1), 2.5, 0.35)


def twinkle(_n):
    chords = [["C3", "E3", "G3"], ["F3", "A3", "C4"], ["C3", "E3", "G3"], ["G3", "B3", "D4"]] * 6
    return reverb(render_melody(TWINKLE, 70, music_box, chords=None, octave_shift=1), 2.5, 0.35)


def frere(_n):
    return reverb(render_melody(FRERE, 60, harp, octave_shift=0), 2.8, 0.4)


PROG = [["C3", "E3", "G3", "B3"], ["A2", "C3", "E3", "G3"], ["F2", "A2", "C3", "E3"], ["G2", "B2", "D3", "A3"]]


def piano_calm(n):
    x = np.zeros(n)
    bar = n // 16
    for i in range(16):
        ch = PROG[i % 4]
        base = i * bar
        pattern = [0, 2, 3, 1, 2, 3]
        for k, idx in enumerate(pattern):
            f = midi(ch[idx]) * 2
            place(x, soft_piano(f, vel=0.6 if k else 0.9), base + int(k * bar / len(pattern)))
        place(x, soft_piano(midi(ch[0]), 4.5, 0.5), base)
    return reverb(x, 3.0, 0.4, 2500)


def meditation(n):
    x = np.zeros(n)
    seg = n // 8
    for i in range(8):
        ch = PROG[i % 4]
        place(x, pad_chord([midi(c) for c in ch], int(seg * 1.4), fade=seg / SR * 0.5), i * seg)
    return reverb(filt(x, lowpass(1500)), 4.0, 0.5, 2000)


def bowls(n):
    x = np.zeros(n)
    notes = ["C3", "G3", "E3", "A2", "D3", "C3"]
    step = n // len(notes)
    for i, nm in enumerate(notes):
        place(x, bowl(midi(nm)), i * step + int(rng.uniform(0, 0.3) * SR), rng.uniform(0.7, 1))
    return reverb(x, 4.0, 0.35, 3500)


PENTA = ["C5", "D5", "E5", "G5", "A5", "C6", "D6", "E6"]


def music_box_dream(n):
    x = np.zeros(n)
    t = 0.0
    beat = 0.5
    total = n / SR
    while t < total - 0.1:
        if rng.random() < 0.8:
            place(x, music_box(midi(PENTA[rng.integers(len(PENTA))])), int(t * SR), rng.uniform(0.5, 0.9))
        t += beat * rng.choice([1, 1, 2])
    for i in range(int(total // 4)):
        place(x, soft_piano(midi(["C3", "A2", "F2", "G2"][i % 4]), 4, 0.35), int(i * 4 * SR))
    return reverb(x, 3.0, 0.4)


def harp_dream(n):
    x = np.zeros(n)
    bar = n // 12
    for i in range(12):
        ch = PROG[i % 4]
        notes = [midi(c) * 2 for c in ch] + [midi(ch[0]) * 4]
        for k, f in enumerate(notes):
            place(x, harp(f, 3.0, 0.7), i * bar + int(k * bar / 6))
    return reverb(x, 3.0, 0.45, 3000)


def stars(n):
    x = np.zeros(n)
    t = 0.0
    total = n / SR
    while t < total - 0.1:
        f = midi(PENTA[rng.integers(len(PENTA))]) * (2 if rng.random() < 0.3 else 1)
        place(x, chime(f), int(t * SR), rng.uniform(0.3, 0.8))
        t += rng.uniform(0.6, 1.8)
    return reverb(x + 0.3 * meditation(n), 4.0, 0.5, 4000)


def ocean_pad(n):
    o = ocean(n)
    m = meditation(n)
    return o / np.std(o) + 1.2 * m / np.std(m)


def rain_piano(n):
    r = rain_light(n)
    p = piano_calm(n)
    return 0.6 * r / np.std(r) + p / np.std(p)


# ── Lista: id, funksioni, sekonda (ninullat marrin gjatësinë e vet) ─────────────

SOUNDS = [
    ("white-noise", white, 40, "noise"),
    ("pink-noise", pink, 40, "noise"),
    ("brown-noise", brown, 40, "noise"),
    ("rain", rain_light, 60, "noise"),
    ("storm", rain_storm, 75, "noise"),
    ("fireplace", fireplace, 60, "noise"),
    ("ocean", ocean, 80, "noise"),
    ("stream", stream, 50, "noise"),
    ("wind", wind, 60, "noise"),
    ("heartbeat", heartbeat, 60, "noise"),
    ("womb", womb, 60, "noise"),
    ("shush", shush, 34, "noise"),
    ("fan", fan, 40, "noise"),
    ("hair-dryer", hair_dryer, 40, "noise"),
    ("car-ride", car_ride, 60, "noise"),
    ("crickets", crickets, 60, "noise"),
    ("brahms", brahms, 0, "music"),
    ("twinkle", twinkle, 0, "music"),
    ("frere-jacques", frere, 0, "music"),
    ("music-box", music_box_dream, 64, "music"),
    ("piano", piano_calm, 64, "music"),
    ("harp", harp_dream, 60, "music"),
    ("meditation", meditation, 64, "music"),
    ("bowls", bowls, 60, "music"),
    ("stars", stars, 60, "music"),
    ("ocean-calm", ocean_pad, 64, "music"),
    ("rain-piano", rain_piano, 64, "music"),
]


def finish(x, kind):
    x = x - np.mean(x)
    target = 0.11 if kind == "noise" else 0.09
    x = x * (target / (np.sqrt(np.mean(x ** 2)) + 1e-12))
    peak = np.max(np.abs(x))
    if peak > 0.89:
        # kufizues i butë: majat e rralla (kërcitjet, bubullimat) s'e prishin zërin e përgjithshëm
        x = np.tanh(x / 0.89) * 0.89
    return x


def encode(x, path):
    pcm = (np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()
    enc = lameenc.Encoder()
    enc.set_bit_rate(64)
    enc.set_in_sample_rate(SR)
    enc.set_channels(1)
    enc.set_quality(2)
    data = enc.encode(pcm) + enc.flush()
    with open(path, "wb") as fh:
        fh.write(data)


def main():
    os.makedirs(OUT, exist_ok=True)
    only = os.environ.get("ONLY")
    for sid, fn, secs, kind in SOUNDS:
        if only and sid not in only.split(","):
            continue
        n = int(secs * SR) if secs else 0
        x = finish(fn(n), kind)
        path = os.path.join(OUT, f"{sid}.mp3")
        encode(x, path)
        print(f"{sid:14s} {len(x) / SR:5.1f}s  {os.path.getsize(path) // 1024} KB")


if __name__ == "__main__":
    main()
