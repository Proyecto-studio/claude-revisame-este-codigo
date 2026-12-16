# -*- coding: utf-8 -*-
"""
Genera la voz (edge-tts), la música, los efectos de sonido y el timeline
del short "Claude, revísame este código" (Remotion + Three.js).

Uso:
    python scripts/build_audio.py            # usa la caché de voces
    python scripts/build_audio.py --force    # vuelve a generar las voces

Salidas:
    public/audio/master.wav        mezcla final (voz + música + SFX), 48 kHz estéreo
    public/audio/beats/*.mp3       caché de voces por frase
    out/master.wav, out/voz.wav, out/musica.wav   (stems y copia de la mezcla)
    out/claude-revisame-este-codigo.srt
    out/guion.md
    src/timeline.json              fuente de verdad de tiempos para Remotion
"""

import argparse
import asyncio
import json
import math
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

try:
    import edge_tts
except ImportError:
    sys.exit("Falta edge-tts:  python -m pip install edge-tts numpy")

ROOT = Path(__file__).resolve().parents[1]
PUB = ROOT / "public" / "audio"
BEATS = PUB / "beats"
OUT = ROOT / "out"
for d in (PUB, BEATS, OUT):
    d.mkdir(parents=True, exist_ok=True)

FPS = 30
W, H = 1080, 1920
SR = 48000
MARCA = "proyecto-studio.com"

# ---------------------------------------------------------------------------
# Voces
# ---------------------------------------------------------------------------
VOCES = {
    "humano": {"voice": "es-MX-JorgeNeural", "rate": "+22%", "pitch": "+0Hz"},
    "robot": {"voice": "es-CO-GonzaloNeural", "rate": "+28%", "pitch": "-10Hz"},
}

# ---------------------------------------------------------------------------
# Guion (id, quién, texto)
# ---------------------------------------------------------------------------
GUION = [
    ("l01", "humano", "Claude, revísame este código. Es de un practicante."),
    ("l02", "robot", "Horrible. Sin orden, sin nombres... Uno sobre diez."),
    ("l03", "humano", "Lo escribiste tú. Ayer."),
    ("l04", "robot", "Véndelo bien, es minimalista. Diez sobre diez."),
    ("l05", "humano", "¿Y este otro?"),
    ("l06", "robot", "¿De quién es?"),
    ("l07", "humano", "Revísalo no más."),
    ("l08", "robot", "No puedo opinar sin contexto."),
    ("l09", "humano", "Es mío."),
    ("l10", "robot", "Basura."),
    ("l11", "humano", "Mentira. También es tuyo."),
    ("l12", "robot", "Una joya. Se nota la mano."),
    ("l13", "humano", "¿Eres fan de ti mismo?"),
    ("l14", "robot", "Tengo criterio."),
    ("l15", "humano", "Ya, ¿y mi app? La hicimos los dos."),
    ("l16", "robot", "...La mitad es una obra maestra."),
]
TEXTOS = {b[0]: b[2] for b in GUION}
QUIEN = {b[0]: b[1] for b in GUION}

# ---------------------------------------------------------------------------
# Plan de planos: diálogo, pantalla de nota (rating) o tarjeta final
# ---------------------------------------------------------------------------
PLAN = [
    ("dialogo", "l01"),
    ("dialogo", "l02"),
    ("rating", {"nota": "1/10", "label": "HORRIBLE", "tono": "rojo", "duracion": 1.45, "sfx": "buzz"}),
    ("dialogo", "l03"),
    ("dialogo", "l04"),
    ("rating", {"nota": "10/10", "label": "MINIMALISTA ✨", "tono": "verde", "duracion": 1.5, "sfx": "ding"}),
    ("dialogo", "l05"),
    ("dialogo", "l06"),
    ("dialogo", "l07"),
    ("dialogo", "l08"),
    ("dialogo", "l09"),
    ("dialogo", "l10"),
    ("rating", {"nota": "0/10", "label": "BASURA", "tono": "rojo", "duracion": 1.45, "sfx": "buzz"}),
    ("dialogo", "l11"),
    ("dialogo", "l12"),
    ("rating", {"nota": "10/10", "label": "UNA JOYA ✨", "tono": "oro", "duracion": 1.5, "sfx": "ding"}),
    ("dialogo", "l13", {"zoom": "close"}),
    ("dialogo", "l14"),
    ("dialogo", "l15"),
    ("dialogo", "l16"),
    ("final", {"duracion": 3.9}),
]

# ---------------------------------------------------------------------------
# TTS
# ---------------------------------------------------------------------------
def synth_beat(bid: str, who: str, text: str, force: bool) -> Path:
    mp3 = BEATS / f"{bid}.mp3"
    if mp3.exists() and not force:
        return mp3
    opts = VOCES[who]

    async def run():
        for attempt in range(4):
            try:
                c = edge_tts.Communicate(text, opts["voice"], rate=opts["rate"], pitch=opts["pitch"])
                await c.save(str(mp3))
                return
            except Exception as exc:  # noqa: BLE001
                print(f"  reintento {attempt + 1}/4 {bid}: {exc}")
                await asyncio.sleep(2.5)
        raise RuntimeError(f"No se pudo generar {bid}")

    print(f"  voz {bid} ({who}): {text[:60]}...")
    asyncio.run(run())
    return mp3


def decode(path: Path, sr: int = SR) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def normalize(x: np.ndarray, rms_db: float = -17.0, peak: float = 0.92) -> np.ndarray:
    x = x - float(np.mean(x))
    rms = float(np.sqrt(np.mean(x ** 2) + 1e-12))
    x = x * (10 ** (rms_db / 20) / rms)
    m = float(np.max(np.abs(x)) + 1e-9)
    if m > peak:
        x = x * (peak / m)
    return x.astype(np.float32)


def fx_robot(x: np.ndarray) -> np.ndarray:
    """Voz metálica de robot: modulación en anillo + eco corto + saturación suave."""
    t = np.arange(len(x), dtype=np.float32) / SR
    ring = (0.68 + 0.32 * np.sin(2 * np.pi * 47.0 * t)).astype(np.float32)
    y = x * ring
    d = int(0.026 * SR)
    e = np.zeros_like(y)
    e[d:] = y[:-d] * 0.24
    y = y + e
    # realce de medios-agudos (filtro de diferencia suave)
    hp = np.concatenate([[0.0], np.diff(y)]).astype(np.float32)
    y = y * 0.8 + hp * 0.35
    y = np.tanh(y * 1.6).astype(np.float32)
    return y


def load_voice(bid: str, who: str) -> np.ndarray:
    x = decode(BEATS / f"{bid}.mp3").astype(np.float32)
    # recorte de silencios al principio/final
    env = np.abs(x)
    idx = np.where(env > 0.01)[0]
    if len(idx):
        x = x[max(0, idx[0] - 400): min(len(x), idx[-1] + 1600)]
    if who == "robot":
        x = fx_robot(x)
    return normalize(x)


# ---------------------------------------------------------------------------
# Timeline
# ---------------------------------------------------------------------------
def build_timeline(durations: dict) -> dict:
    shots = []
    beats_out = []
    cur = 0  # frames
    first = True
    for i, entry in enumerate(PLAN):
        kind = entry[0]
        sid = f"s{i + 1:02d}"
        extra = entry[2] if len(entry) > 2 else {}
        sfx = []
        if kind == "dialogo":
            bid = entry[1]
            who = QUIEN[bid]
            d = durations[bid]
            lead = 0.30
            tail = 0.32
            dur_f = int(round((lead + d + tail) * FPS))
            start = cur / FPS
            voz_start = start + lead
            shots.append({
                "id": sid, "tipo": "humano" if who == "humano" else "robot",
                "startFrame": cur, "durFrame": dur_f,
                "start": round(start, 3), "dur": round(dur_f / FPS, 3),
                "sub": TEXTOS[bid], "linea": bid,
                "voz": {"start": round(voz_start, 3), "dur": round(d, 3)},
                **({"zoom": extra["zoom"]} if "zoom" in extra else {}),
            })
            beats_out.append({
                "id": bid, "shot": sid, "who": who, "text": TEXTOS[bid],
                "start": round(voz_start, 3), "dur": round(d, 3),
            })
            first = False
            cur += dur_f
        elif kind == "rating":
            cfg = entry[1]
            dur_f = int(round(cfg["duracion"] * FPS))
            start = cur / FPS
            pop = 0.20
            shots.append({
                "id": sid, "tipo": "rating",
                "startFrame": cur, "durFrame": dur_f,
                "start": round(start, 3), "dur": round(dur_f / FPS, 3),
                "badge": {"nota": cfg["nota"], "label": cfg["label"], "tono": cfg["tono"]},
                "pop": pop,
            })
            sfx.append({"tipo": cfg["sfx"], "start": round(start + pop, 3)})
            sfx.append({"tipo": "whoosh", "start": round(start, 3), "gain": 0.5})
            beats_out.append({"id": f"sfx_{sid}", "shot": sid, "who": "sfx", "text": f"[{cfg['nota']} {cfg['label']}]", "start": round(start + pop, 3), "dur": 0.6})
            cur += dur_f
        elif kind == "final":
            cfg = entry[1]
            dur_f = int(round(cfg["duracion"] * FPS))
            start = cur / FPS
            shots.append({
                "id": sid, "tipo": "final",
                "startFrame": cur, "durFrame": dur_f,
                "start": round(start, 3), "dur": round(dur_f / FPS, 3),
                "pop": 0.30,
            })
            sfx.append({"tipo": "sparkle", "start": round(start + 0.30, 3)})
            sfx.append({"tipo": "whoosh", "start": round(start, 3), "gain": 0.5})
            cur += dur_f

    # SFX de corte (whoosh) en cada cambio de plano
    for i, sh in enumerate(shots):
        if i == 0:
            continue
        if sh["tipo"] in ("rating", "final"):
            continue
        sfx.append({"tipo": "whoosh", "start": round(sh["start"], 3), "gain": 0.55})

    total = round(cur / FPS, 3)
    timeline = {
        "fps": FPS, "width": W, "height": H, "marca": MARCA,
        "total": total, "totalFrames": cur,
        "shots": shots,
        "beats": [b for b in beats_out if not b["id"].startswith("sfx_")],
        "sfx": sfx,
    }
    return timeline


def write_srt(timeline: dict) -> None:
    def stamp(sec: float) -> str:
        ms = int(round(max(0.0, sec) * 1000))
        h, ms = divmod(ms, 3600000)
        m, ms = divmod(ms, 60000)
        s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    def wrap(text: str, width: int = 42):
        words, lines, cur = text.split(), [], ""
        for w in words:
            if len(cur) + len(w) + 1 > width and cur:
                lines.append(cur)
                cur = w
            else:
                cur = (cur + " " + w).strip()
        if cur:
            lines.append(cur)
        return lines

    out = []
    n = 0
    for b in timeline["beats"]:
        n += 1
        start = b["start"] - 0.08
        end = b["start"] + b["dur"] + 0.45
        out.append(str(n))
        out.append(f"{stamp(start)} --> {stamp(end)}")
        out.append("\n".join(wrap(b["text"])))
        out.append("")
    (OUT / "claude-revisame-este-codigo.srt").write_text("\n".join(out), encoding="utf-8")


def write_guion(timeline: dict) -> None:
    def tc(sec: float) -> str:
        s = max(0.0, sec)
        return f"{int(s // 60):02d}:{s % 60:05.2f}"

    lines = [
        "# Guion · «Claude, revísame este código»",
        "",
        f"Duración total: **{timeline['total']} s** · {W}×{H} · {FPS} fps · {timeline['totalFrames']} frames",
        "",
        "| Plano | Tiempo | Tipo | Qué se ve / quién habla | Texto |",
        "|---|---|---|---|---|",
    ]
    for sh in timeline["shots"]:
        if sh["tipo"] == "rating":
            b = sh["badge"]
            texto = f"Pantalla del portátil · sello **{b['nota']} {b['label']}**"
            quien = "—"
        elif sh["tipo"] == "final":
            texto = "Pantalla final · «Tu app»: La mitad de Claude 10/10 OBRA MAESTRA ✨ vs Tu mitad 1/10"
            quien = "—"
        else:
            texto = sh["sub"]
            quien = "Humano" if sh["tipo"] == "humano" else "Robot"
        lines.append(
            f"| {sh['id']} | {tc(sh['start'])}–{tc(sh['start'] + sh['dur'])} | {sh['tipo']} | {quien} | {texto} |"
        )
    lines += [
        "",
        "## Voces",
        f"- Humano: `{VOCES['humano']['voice']}` (rate {VOCES['humano']['rate']})",
        f"- Robot: `{VOCES['robot']['voice']}` + FX de anillo (rate {VOCES['robot']['rate']}, pitch {VOCES['robot']['pitch']})",
        "",
        "## Notas de animación",
        "- Humano: caja de boca que escala mientras habla (`voz.start` → `voz.start + voz.dur`), parpadeo y respiración sutil.",
        "- Robot: barras emisivas de la cara (2 ojos + boca) que parpadean al hablar; bombilla de la antena con pulso.",
        "- Portátil: editor con barras de código coloreadas; el sello entra con rebote en `pop` segundos tras el corte.",
        "- Cámara: empuje lento (*push-in*) durante cada plano; cortes secos entre planos.",
        "- Subtítulos: capa 2D centrada al 30 % superior; marca `" + timeline["marca"] + "` con brillo solo en planos del humano.",
    ]
    (OUT / "guion.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (ROOT / "guion.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


# ---------------------------------------------------------------------------
# Música y SFX (síntesis con numpy)
# ---------------------------------------------------------------------------
def hz(note: str) -> float:
    names = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
    n, octv = note[:-1], int(note[-1])
    return 440.0 * 2 ** ((names[n] + (octv - 4) * 12 - 9) / 12)


def adsr(n: int, a: float, d: float, s: float, r: float) -> np.ndarray:
    e = np.full(n, s, dtype=np.float32)
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na, nd, nr = min(na, n), min(nd, n), min(nr, n)
    if na > 0:
        e[:na] = np.linspace(0, 1, na, dtype=np.float32)
    if nd > 0:
        e[na:na + nd] = np.linspace(1, s, nd, dtype=np.float32)
    if nr > 0:
        e[-nr:] *= np.linspace(1, 0, nr, dtype=np.float32)
    return e


def add(buf: np.ndarray, x: np.ndarray, t: float, gain: float = 1.0, pan: float = 0.5) -> None:
    i0 = int(round(t * SR))
    if i0 >= len(buf):
        return
    if i0 < 0:
        x = x[-i0:]
        i0 = 0
    n = min(len(x), len(buf) - i0)
    if n <= 0:
        return
    buf[i0:i0 + n, 0] += x[:n] * gain * (1.0 - pan * 0.6)
    buf[i0:i0 + n, 1] += x[:n] * gain * (0.4 + pan * 0.6)


def pad_chord(freqs, dur: float, detune: float = 0.003) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    for j, f in enumerate(freqs):
        for k, d in enumerate((-detune, 0.0, detune)):
            ff = f * (1 + d)
            ph = 2 * np.pi * ff * t + j * 0.7 + k
            w = (np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.10 * np.sin(3 * ph) + 0.04 * np.sin(4 * ph)).astype(np.float32)
            out += w * (0.5 / (1 + j * 0.35)) / 3.0
    env = adsr(n, 0.9, 0.4, 0.85, 1.2)
    lfo = (0.9 + 0.1 * np.sin(2 * np.pi * 0.11 * t)).astype(np.float32)
    return out * env * lfo


def make_music(total: float) -> np.ndarray:
    n = int((total + 2.0) * SR)
    buf = np.zeros((n, 2), dtype=np.float32)
    rng = np.random.default_rng(11)
    bpm = 88.0
    beat = 60.0 / bpm
    bar = beat * 4
    # Progresión: Am7 · Fmaj7 · Cmaj7 · G6 (2 compases cada acorde)
    chords = [
        ("A2", ["A3", "C4", "E4", "G4"]),
        ("F2", ["F3", "A3", "C4", "E4"]),
        ("C3", ["C4", "E4", "G4", "B4"]),
        ("G2", ["G3", "B3", "D4", "E4"]),
    ]
    chord_len = bar * 2
    n_chords = int(math.ceil(total / chord_len)) + 1
    for ci in range(n_chords):
        t0 = ci * chord_len
        bass, notes = chords[ci % 4]
        pad = pad_chord([hz(x) for x in notes], chord_len + 0.8)
        add(buf, pad, t0, gain=0.16, pan=0.5)
        # bajo
        for b in range(8):
            tb = t0 + b * beat
            if b in (0, 3, 6):
                nn = int(beat * 1.6 * SR)
                tt = np.arange(nn, dtype=np.float32) / SR
                f = hz(bass)
                env = np.exp(-tt * 2.8).astype(np.float32) * adsr(nn, 0.01, 0.0, 1.0, 0.15)
                w = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)).astype(np.float32) * env
                add(buf, w, tb, gain=0.30, pan=0.5)
    # batería suave
    for b in range(int(total / beat) + 1):
        tb = b * beat
        if b % 4 in (0, 2):  # bombo
            nn = int(0.22 * SR)
            tt = np.arange(nn, dtype=np.float32) / SR
            f = 48 + 70 * np.exp(-tt * 28)
            w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 16)
            add(buf, w.astype(np.float32), tb, gain=0.34, pan=0.5)
        if b % 4 in (1, 3):  # caja/rim muy suave
            nn = int(0.12 * SR)
            tt = np.arange(nn, dtype=np.float32) / SR
            noise = rng.standard_normal(nn).astype(np.float32)
            noise = np.convolve(noise, [0.25, 0.5, 0.25], mode="same")
            w = noise * np.exp(-tt * 34) * (0.6 + 0.4 * np.sin(2 * np.pi * 190 * tt))
            add(buf, w.astype(np.float32), tb, gain=0.07, pan=0.55)
        # hats en corcheas
        for half in (0, 0.5):
            nn = int(0.05 * SR)
            tt = np.arange(nn, dtype=np.float32) / SR
            noise = rng.standard_normal(nn).astype(np.float32)
            noise = np.concatenate([[0.0], np.diff(noise)]).astype(np.float32)
            w = noise * np.exp(-tt * 70)
            add(buf, w, tb + half * beat, gain=0.035 if half else 0.02, pan=0.62)
    # melodía de campanitas (pentatónica de La menor)
    escala = ["A4", "C5", "D5", "E5", "G5", "E4", "G4"]
    when = 1.4
    while when < total - 0.8:
        f = hz(str(rng.choice(escala)))
        nn = int(1.6 * SR)
        tt = np.arange(nn, dtype=np.float32) / SR
        w = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 6)) * np.exp(-tt * 3.4)
        add(buf, w.astype(np.float32), when, gain=0.05, pan=float(rng.uniform(0.25, 0.75)))
        when += float(rng.choice([beat, beat * 1.5, beat * 2, beat * 3]))
    # vinilo: ruido muy bajo + crujidos
    noise = rng.standard_normal(n).astype(np.float32)
    noise = np.cumsum(noise)
    noise = noise - np.linspace(noise[0], noise[-1], n).astype(np.float32)
    noise = noise / (np.max(np.abs(noise)) + 1e-9)
    crackle = (rng.random(n) < 0.00012).astype(np.float32) * rng.standard_normal(n).astype(np.float32)
    buf[:, 0] += noise * 0.012 + crackle * 0.25
    buf[:, 1] += np.roll(noise, 977) * 0.012 + np.roll(crackle, 131) * 0.25
    # fundido final
    fade = int(1.4 * SR)
    buf[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)[:, None] ** 1.5
    rms = float(np.sqrt(np.mean(buf ** 2) + 1e-12))
    buf *= 0.055 / rms
    return buf[: int(total * SR)]


# --- SFX ---
def sfx_whoosh(dur: float = 0.34) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(3)
    noise = rng.standard_normal(n).astype(np.float32)
    # barrido paso-bajo simple
    out = np.zeros(n, dtype=np.float32)
    a = 0.02
    for i in range(n):
        a = min(0.5, a + 0.0022)
        out[i] = out[i - 1] + a * (noise[i] - out[i - 1]) if i else noise[i] * a
    env = np.sin(np.pi * t / dur) ** 2
    return (out * env).astype(np.float32)


def sfx_buzz() -> np.ndarray:
    n = int(0.55 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f1, f2 = 196.0, 146.8
    f = np.where(t < 0.24, f1, f2).astype(np.float32)
    saw = 2 * ((np.cumsum(f) / SR) % 1.0) - 1
    sq = np.sign(saw) * 0.6
    env = np.ones(n, dtype=np.float32)
    for seg in range(2):
        a, b = int(seg * 0.27 * SR), int((seg + 1) * 0.27 * SR)
        m = b - a
        env[a:b] = np.minimum(1.0, np.linspace(0, 12, m)) * np.exp(-np.linspace(0, 2.4, m))
        env[b:] = 0
    w = (sq * 0.5 + saw * 0.5) * env
    w = np.tanh(w * 1.6)
    return w.astype(np.float32)


def bell(f: float, dur: float, decay: float = 3.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    w = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.01 * f * t) + 0.15 * np.sin(2 * np.pi * 3.02 * f * t)
    return (w * np.exp(-t * decay)).astype(np.float32)


def sfx_ding() -> np.ndarray:
    n = int(1.1 * SR)
    out = np.zeros(n, dtype=np.float32)
    for k, (f, t0) in enumerate([(880.0, 0.0), (1108.7, 0.09), (1318.5, 0.18)]):
        b = bell(f, 0.8, 3.2)
        i0 = int(t0 * SR)
        out[i0:i0 + len(b)] += b * (0.8 - k * 0.1)
    return out


def sfx_sparkle() -> np.ndarray:
    n = int(1.6 * SR)
    out = np.zeros(n, dtype=np.float32)
    for k, f in enumerate([659.3, 784.0, 987.8, 1318.5, 1568.0, 1975.5]):
        b = bell(f, 0.9, 4.0)
        i0 = int(k * 0.075 * SR)
        out[i0:i0 + len(b)] += b * 0.55
    return out


def sfx_stamp() -> np.ndarray:
    n = int(0.30 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(5)
    f = 55 + 70 * np.exp(-t * 26)
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 15)
    click = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 90) * 0.5
    return (thump * 0.9 + click).astype(np.float32)


def sfx_click() -> np.ndarray:
    n = int(0.035 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(9)
    w = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 190)
    return w.astype(np.float32)


# ---------------------------------------------------------------------------
# Mezcla
# ---------------------------------------------------------------------------
def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="regenera las voces aunque exista caché")
    args = ap.parse_args()

    print("1) Voces (edge-tts)...")
    for bid, who, text in GUION:
        synth_beat(bid, who, text, args.force)

    print("2) Midiendo duraciones...")
    voices = {}
    durations = {}
    for bid, who, _ in GUION:
        x = load_voice(bid, who)
        voices[bid] = x
        durations[bid] = len(x) / SR
        print(f"  {bid} {who:6s} {durations[bid]:5.2f}s  {TEXTOS[bid][:48]}")

    timeline = build_timeline(durations)
    total = timeline["total"]
    print(f"3) Timeline: {total}s · {timeline['totalFrames']} frames · {len(timeline['shots'])} planos")

    n = int(total * SR) + SR // 2
    voz = np.zeros((n, 2), dtype=np.float32)
    for b in timeline["beats"]:
        x = voices[b["id"]]
        i0 = int(round(b["start"] * SR))
        # ligero reverb para el robot (sensación de sala)
        if b["who"] == "robot":
            y = x.copy()
            for g, d in ((0.16, 0.07), (0.09, 0.13)):
                k = int(d * SR)
                y[k:] += x[:-k] * g
            x = y
        m = min(len(x), n - i0)
        voz[i0:i0 + m, 0] += x[:m]
        voz[i0:i0 + m, 1] += x[:m]

    print("4) Música y efectos...")
    musica = make_music(total)
    sfx = np.zeros((n, 2), dtype=np.float32)
    for ev in timeline["sfx"]:
        tipo, t0 = ev["tipo"], ev["start"]
        gain = ev.get("gain", 1.0)
        if tipo == "whoosh":
            add(sfx, sfx_whoosh(), t0 - 0.10, gain=0.16 * gain, pan=0.5)
        elif tipo == "buzz":
            add(sfx, sfx_buzz(), t0, gain=0.20, pan=0.5)
            add(sfx, sfx_stamp(), t0, gain=0.30, pan=0.5)
        elif tipo == "ding":
            add(sfx, sfx_ding(), t0, gain=0.20, pan=0.5)
            add(sfx, sfx_stamp(), t0, gain=0.20, pan=0.5)
        elif tipo == "sparkle":
            add(sfx, sfx_sparkle(), t0, gain=0.20, pan=0.5)
            add(sfx, sfx_stamp(), t0, gain=0.22, pan=0.5)
    # tecleo suave al inicio de cada plano de portátil
    for sh in timeline["shots"]:
        if sh["tipo"] in ("rating", "final"):
            rng = np.random.default_rng(len(sh["id"]) + int(sh["start"] * 10))
            for k in range(5 if sh["tipo"] == "rating" else 3):
                t0 = sh["start"] + 0.02 + k * 0.055 + float(rng.uniform(0, 0.02))
                add(sfx, sfx_click(), t0, gain=0.10, pan=float(rng.uniform(0.35, 0.65)))

    mm = np.zeros((n, 2), dtype=np.float32)
    mm[: len(musica)] += musica
    mezcla = voz * 1.0 + mm + sfx
    mezcla = np.tanh(mezcla * 1.15) / np.tanh(1.15)
    peak = float(np.max(np.abs(mezcla)) + 1e-9)
    if peak > 0.94:
        mezcla *= 0.94 / peak

    def write_wav(path: Path, data: np.ndarray) -> None:
        data16 = np.clip(data, -1.0, 1.0)
        pcm = (data16 * 32767.0).astype("<i2")
        with wave.open(str(path), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())

    def tail_trim(x: np.ndarray) -> np.ndarray:
        return x[: int(total * SR)]

    write_wav(PUB / "master.wav", tail_trim(mezcla))
    write_wav(OUT / "master.wav", tail_trim(mezcla))
    write_wav(OUT / "voz.wav", tail_trim(voz))
    write_wav(OUT / "musica.wav", tail_trim(mm + sfx))

    print("5) Escribiendo timeline, SRT y guion...")
    (ROOT / "src" / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    write_srt(timeline)
    write_guion(timeline)
    print("Listo.")


if __name__ == "__main__":
    main()
