"""
Tingujt e natyrës nga regjistrime të vërteta (Meti, 13 dhjetor: ato të sintetizuarat tingëllonin "cheap").

Burimi: radio aporee (archive.org), regjistrime në terren me shenjën Public Domain Mark 1.0: falas edhe për
përdorim tregtar, pa detyrim për emrin e autorit (emrat mbeten më poshtë si mirënjohje).

Për secilin: zgjidhet një copë ~100 s (e qetë dhe pa ndryshime të forta për zhurmat e njëtrajtshme; me sa më
shumë bubullima për stuhinë), hiqet gumëzhima nën 35 Hz, bëhet lak pa tegel (fundi shkrihet te fillimi për 4 s),
ngrihet zëri në një nivel të përbashkët dhe të fortë (Meti: "në max duket shumë i dobët") me kufizues të butë, dhe
ruhet si MP3 stereo 96 kbps te assets/sounds/<id>.mp3.

Përdorimi (soundfile dhe lameenc vetëm për këtë skript, jo për app-in):
  python scripts/prepare-real-sleep-sounds.py <dosja-e-shkarkimeve>
Skedarët shkarkohen vetë nëse s'janë në dosje.
"""
import os
import sys
import urllib.request

import lameenc
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "sounds")
UA = {"User-Agent": "sound-prep-script/1.0"}

# id: (identifikuesi në archive.org, skedari, autori, lloji)
SOURCES = {
    "rain": ("aporee_61123_70270", "smitirainbalcony.mp3", "alas23/sala", "steady"),
    "storm": ("aporee_38612_44125", "237242felixblumethunderstormandraininafieldinillin.mp3", "Felix Blume", "storm"),
    "fireplace": ("aporee_60408_69385", None, "Piotrek Zyla", "crackle"),
    "ocean": ("aporee_37577_43022", "MarenCaletaPortales.mp3", "Felix Blume", "waves"),
    "stream": ("aporee_21935_25485", "ZOOM0004BachamSchpfungspfad.mp3", "Matthes", "steady"),
    "crickets": ("aporee_32988_37901", "FunnyFarmlatenightinsects.mp3", "Matt Rogalsky", "steady"),
}

SR = 44100
LOOP_S = 100
XFADE_S = 4.0
TARGET_DB = {"steady": -17.0, "waves": -17.0, "storm": -21.0, "crackle": -20.0}


def fetch(ident: str, name: str | None, cache: str) -> str:
    import json

    if name is None:
        md = json.loads(urllib.request.urlopen(urllib.request.Request("https://archive.org/metadata/" + ident, headers=UA), timeout=60).read())
        name = next(f["name"] for f in md["files"] if f["name"].lower().endswith(".mp3"))
    path = os.path.join(cache, ident + ".mp3")
    if not os.path.exists(path):
        url = "https://archive.org/download/" + ident + "/" + urllib.request.quote(name)
        data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300).read()
        open(path, "wb").write(data)
    return path


def resample(x: np.ndarray, sr: int) -> np.ndarray:
    if sr == SR:
        return x
    n = int(round(len(x) * SR / sr))
    t = np.linspace(0, len(x) - 1, n)
    return np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(x.shape[1])], axis=1).astype(np.float32)


def highpass(x: np.ndarray, hz: float = 35.0) -> np.ndarray:
    spec = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    spec *= (1 / (1 + (hz / np.maximum(f, 1e-3)) ** 4))[:, None]
    return np.fft.irfft(spec, n=len(x), axis=0).astype(np.float32)


def env_db(x: np.ndarray, win: int) -> np.ndarray:
    m = x.mean(1)
    n = len(m) // win
    return 20 * np.log10(np.sqrt((m[: n * win].reshape(n, win) ** 2).mean(1)) + 1e-9)


def denoise(x: np.ndarray, keep: float = 0.22, over: float = 1.6) -> np.ndarray:
    """Heq zhurmën e njëtrajtshme (Meti, 14 dhjetor: oxhaku "ka shumë frymë"): për çdo frekuencë merret niveli i
    përhershëm (përqindja e 30-të në kohë) dhe zbritet; kërcitjet, që janë të shkurtra e të forta, mbeten. Nga sfondi
    mbetet vetëm `keep`, që zjarri të mos tingëllojë i prerë."""
    n, hop = 2048, 512
    w = np.hanning(n).astype(np.float32)
    pad = np.pad(x, ((n, n), (0, 0)))
    out = np.zeros_like(pad)
    norm = np.zeros(len(pad), np.float32)
    starts = range(0, len(pad) - n, hop)
    for ch in range(x.shape[1]):
        fr = np.stack([pad[i : i + n, ch] * w for i in starts])
        X = np.fft.rfft(fr, axis=1)
        mag = np.abs(X) + 1e-9
        noise = np.percentile(mag, 30, axis=0)
        g = np.clip(1 - over * noise / mag, keep, 1.0)
        # zbutet në kohë që të mos dalin "flluska" metalike
        for k in range(1, len(g)):
            g[k] = np.maximum(g[k], 0.6 * g[k - 1])
        y = np.fft.irfft(X * g, n=n, axis=1).astype(np.float32) * w
        for j, i in enumerate(starts):
            out[i : i + n, ch] += y[j]
            if ch == 0:
                norm[i : i + n] += w**2
    return (out / np.maximum(norm, 1e-6)[:, None])[n:-n]


def loop_len(x: np.ndarray) -> float:
    """100 s, ose më pak kur regjistrimi është i shkurtër (oxhaku: 84 s)."""
    return min(LOOP_S, len(x) / SR - XFADE_S - 12)


def pick_start(x: np.ndarray, kind: str) -> int:
    """Fillimi i copës (në mostra): 5 s larg skajeve të regjistrimit."""
    need = int((loop_len(x) + XFADE_S) * SR)
    half = SR // 2
    db = env_db(x, half)
    w = need // half
    lo, hi = min(10, (len(db) - w) // 2), len(db) - w - min(10, (len(db) - w) // 2)
    if hi <= lo:
        return max(0, (len(x) - need) // 2)
    best, best_score = lo, -1e9
    med = np.median(db)
    for s in range(lo, hi):
        seg = db[s : s + w]
        if kind == "storm":
            # sa më shumë bubullima (kërcime 8 dB mbi shiun), dhe skajet në shi të qetë (aty bëhet shkrirja)
            peaks = np.sum((seg[1:] - seg[:-1] > 4) & (seg[1:] > med + 8))
            edges = max(seg[:8].max(), seg[-8:].max()) - med
            score = peaks * 3 - max(0, edges) * 0.5
        else:
            score = -np.std(seg) - 0.5 * max(0, seg.max() - np.median(seg) - 6)
        if score > best_score:
            best, best_score = s, score
    return best * half


def seamless(seg: np.ndarray, loop_s: float) -> np.ndarray:
    n = int(loop_s * SR)
    xf = int(XFADE_S * SR)
    out = seg[:n].copy()
    t = np.linspace(0, np.pi / 2, xf)[:, None]
    # fundi i copës (pas n) shkrihet te fillimi: lidhja n-1 → 0 vazhdon natyrshëm si n-1 → n
    out[:xf] = seg[:xf] * np.sin(t) + seg[n : n + xf] * np.cos(t)
    return out


def loudness(x: np.ndarray, kind: str) -> np.ndarray:
    target = TARGET_DB[kind]
    if kind == "storm":
        # shiu (mediana) në nivelin e synuar; bubullimat ngrihen bashkë me të dhe i mban kufizuesi
        level = np.median(env_db(x, SR // 2))
    else:
        level = 20 * np.log10(np.sqrt((x**2).mean()) + 1e-9)
    y = x * (10 ** ((target - level) / 20))
    # kufizues i butë mbi 0.75
    a = np.abs(y)
    k = 0.75
    soft = np.where(a > k, k + (0.98 - k) * np.tanh((a - k) / (0.98 - k)), a)
    return (np.sign(y) * soft).astype(np.float32)


def encode(x: np.ndarray, path: str) -> None:
    enc = lameenc.Encoder()
    enc.set_bit_rate(96)
    enc.set_in_sample_rate(SR)
    enc.set_channels(2)
    enc.set_quality(2)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    open(path, "wb").write(enc.encode(pcm) + enc.flush())


def main() -> None:
    cache = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, ".sound-cache")
    os.makedirs(cache, exist_ok=True)
    only = set(filter(None, os.environ.get("ONLY", "").split(",")))
    for sid, (ident, name, author, kind) in SOURCES.items():
        if only and sid not in only:
            continue
        x, sr = sf.read(fetch(ident, name, cache), always_2d=True, dtype="float32")
        if x.shape[1] == 1:
            x = np.repeat(x, 2, axis=1)
        x = resample(x[:, :2], sr)
        x = x - x.mean(0)
        s = pick_start(x, kind)
        L = loop_len(x)
        seg = highpass(x[s : s + int((L + XFADE_S) * SR)])
        if kind == "crackle":
            # era në mikrofon (fryma e ulët me valë) hiqet; kërcitjet janë mbi 200 Hz
            seg = denoise(highpass(highpass(seg, 180.0), 180.0))
        out = loudness(seamless(seg, L), kind)
        encode(out, os.path.join(OUT, sid + ".mp3"))
        rms = 20 * np.log10(np.sqrt((out**2).mean()))
        print(f"{sid}: {author}, nga {s / SR:.0f}s, {L:.0f}s, RMS {rms:.1f} dB, mbi 0.75: {np.mean(np.abs(out) > 0.75) * 100:.3f}%")


if __name__ == "__main__":
    main()
