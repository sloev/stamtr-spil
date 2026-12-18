#!/usr/bin/env python3
"""Cut a seamless mono loop out of a long field recording for SPOR's audio engine.

    python3 tools/make_loop.py SOURCE.mp3 docs/audio/sfx/NAME.mp3 [--len 24] [--fade 3]
                               [--start SECONDS] [--rms -22]

Picks the steadiest stretch of --len seconds (lowest spread of loudness, so no
door slams or voices) unless --start is given, crossfades its tail into its
head so it loops without a click, levels it to --rms dBFS and writes a mono
64 kbit/s MP3. Mono on purpose: the engine places every sound in 3D with an
HRTF panner, which wants a point source, not a stereo mix.
Needs ffmpeg and numpy.
"""
import argparse, subprocess, sys
import numpy as np

SR = 44100


def decode(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def steadiest(x, n, skip):
    win = SR // 2
    rms = np.sqrt(np.convolve(x * x, np.ones(win) / win, mode="valid")[::win] + 1e-12)
    db = 20 * np.log10(rms)
    k = n // win
    best, at = None, skip
    for i in range(skip // win, len(db) - k):
        seg = db[i:i + k]
        score = seg.std() + max(0, seg.max() - np.median(seg) - 6)   # steady, and no sudden peaks
        if best is None or score < best:
            best, at = score, i * win
    return at


def limit(x, ceiling, block=64, release=0.04):
    """Peak limiter: per-block gain that holds each peak under the ceiling,
    applied with a short look-ahead (the gain drops before the peak) and a
    smooth release, so transients are tamed rather than clipped."""
    n = len(x) // block * block
    pk = np.abs(x[:n]).reshape(-1, block).max(1)
    g = np.minimum(1.0, ceiling / np.maximum(pk, 1e-9))
    g = np.minimum(g, np.concatenate([g[1:], g[-1:]]))          # one block of look-ahead
    k = np.exp(-block / (SR * release))
    out = g.copy()
    for i in range(1, len(out)):                                 # release: recover slowly after a peak
        out[i] = min(g[i], k * out[i - 1] + (1 - k) * g[i]) if g[i] >= out[i - 1] else g[i]
    gain = np.repeat(out, block)
    gain = np.concatenate([gain, np.full(len(x) - n, out[-1])])
    gain = np.convolve(gain, np.ones(block) / block, mode="same")   # no steps between blocks
    y = x * gain
    return np.clip(y, -1, 1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--len", type=float, default=24); ap.add_argument("--fade", type=float, default=3)
    ap.add_argument("--start", type=float); ap.add_argument("--rms", type=float, default=-22)
    a = ap.parse_args()
    x = decode(a.src)
    n, f = int(a.len * SR), int(a.fade * SR)
    if len(x) < n + f + SR:
        sys.exit("source is too short for that loop length")
    s = int(a.start * SR) if a.start is not None else steadiest(x, n + f, int(min(5, len(x) / SR / 10) * SR))
    seg = x[s:s + n + f].copy()
    # equal-power crossfade: the extra tail fades out over the head
    t = np.linspace(0, 1, f)
    head = seg[:f] * np.sin(t * np.pi / 2) + seg[n:n + f] * np.cos(t * np.pi / 2)
    loop = np.concatenate([head, seg[f:n]])
    # level to the target loudness; a peak limiter keeps crackles and clicks
    # (a fire's crest factor is 30 dB) under full scale without turning the
    # whole loop down to fit them
    for _ in range(3):
        loop *= 10 ** (a.rms / 20) / (np.sqrt(np.mean(loop ** 2)) + 1e-12)
        loop = limit(loop, 0.89)
    pcm = loop.astype(np.float32).tobytes()
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-c:a", "libmp3lame", "-b:a", "64k", a.out], input=pcm, check=True)
    print(f"{a.out}: {a.len:.0f} s from {s / SR:.1f} s, rms {a.rms} dBFS")


if __name__ == "__main__":
    main()
