"""Composes the music and makes every sound of the game. Needs only numpy:  python tools/make-sound.py
One slow waltz, eight parts of equal length. The game turns parts up as the house comes back to life.
Change MELODY or CHORDS and run again to hear your own tune."""
import wave, pathlib, sys
import numpy as np
OUT = pathlib.Path(__file__).resolve().parent.parent / 'godot' / 'sound'; SR = 24000; BEAT = 60 / 82; BARS = 16; N = int(BARS * 3 * BEAT * SR); R = np.random.default_rng(5)
CHORDS = 'F Am Dm Bb F C Bb C Dm Am Bb F Gm A Dm C'.split()
# note:beats, one line for every four bars
MELODY = '''A4:2 C5:1  E5:2 C5:1  D5:1 A4:1 F4:1  D5:2 Bb4:1
C5:2 A4:1  G4:3  Bb4:1 D5:1 F5:1  E5:2 G4:1
A4:1 D5:1 E5:1  C5:2 E5:1  D5:2 F5:1  A4:2 C5:1
Bb4:1 D5:1 G5:1  E5:1 C#5:1 A4:1  D5:3  G4:1 C5:1 G4:1'''
SECOND = '''C4:3  C4:2 B3:1  A3:3  Bb3:2 D4:1
F4:3  E4:2 C4:1  D4:3  C4:2 E4:1
F4:2 A4:1  E4:3  F4:2 D4:1  C4:3
D4:2 Bb3:1  C#4:3  D4:2 F4:1  E4:3'''
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def midi(n): return 12 * (int(n[-1]) + 1) + STEP[n[0]] + (n[1] == '#') - (n[1] == 'b' and len(n) == 3)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def line(text):
    t = 0
    for w in text.split(): n, b = w.split(':'); yield t, midi(n), float(b); t += float(b)
def chord(c): r = STEP[c[0]] - (c[1:2] == 'b'); return [r, r + (3 if c.endswith('m') else 4), r + 7]
def tt(d): return np.arange(int(d * SR)) / SR
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-t / d)
def hold(t, a, r): return np.clip(t / a, 0, 1) * np.clip((t[-1] - t) / r, 0, 1)
def put(buf, at, s, pan=0.0):
    i = (int(at * SR) + np.arange(len(s))) % len(buf)     # what rings past the end comes back at the start: a perfect loop
    np.add.at(buf, (i, 0), s * np.sqrt((1 - pan) / 2)); np.add.at(buf, (i, 1), s * np.sqrt((1 + pan) / 2))
def low(x, cut):                                           # a gentle filter in the frequency domain
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x, axis=0) * (1 / (1 + (f / cut) ** 2)).reshape(-1, *[1] * (x.ndim - 1)), len(x), axis=0)
def room(buf, wet=.3, length=1.8):
    n = len(buf); t = np.arange(min(n, int(length * 2 * SR))) / SR; ir = np.zeros((n, 2)); ir[:len(t)] = R.normal(size=(len(t), 2)) * np.exp(-t * 6.9 / length)[:, None] * np.clip(t / .02, 0, 1)[:, None]
    ir = low(ir, 2600); ir /= np.sqrt((ir ** 2).sum(0)); w = np.fft.irfft(np.fft.rfft(buf, axis=0) * np.fft.rfft(ir, axis=0), n, axis=0); return buf * (1 - wet * .4) + w * wet
def save(name, x, peak=.7):
    x = np.asarray(x); x = x / (np.abs(x).max() + 1e-9) * peak
    with wave.open(str(OUT / (name + '.wav')), 'wb') as w: w.setnchannels(1 if x.ndim == 1 else 2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())

def musicbox(f, d=2.6): t = tt(d); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / c) for k, a, c in [(1, 1, .9), (2.0, .25, .5), (3.93, .28, .22), (6.7, .1, .09)]) * np.minimum(1, t / .002)
def pluck(f, d=2.2, bright=.5):
    n = int(SR / f); x = low(R.uniform(-1, 1, n), 1500 + 5000 * bright); x -= x.mean(); out = np.empty(int(d * SR * 1.1) + n); i = 0                       # Karplus-Strong string, one period at a time
    while i < len(out): m = min(n, len(out) - i); out[i:i + m] = x[:m]; x = .996 * (.5 * x + .5 * np.roll(x, 1)); i += n
    return np.interp(np.arange(int(d * SR)) * f * (n + .5) / SR, np.arange(len(out)), out) * np.minimum(1, tt(d) / .002)   # the string is a whole number of samples long, so stretch it into tune
def reed(f, d):
    t = tt(d); v = 2 * np.pi * f * t + 5 * .004 * f / 5 * np.sin(2 * np.pi * 5 * t) * np.clip(t - .3, 0, 1); return hold(t, .09, .16) * sum(a * np.sin(k * v) for k, a in [(1, 1), (2, .06), (3, .34), (5, .13), (7, .05)])
def voice(f, d):
    t = tt(d); s = 0
    for det in (-.004, 0, .005):
        ph = 2 * np.pi * f * (1 + det) * t + .007 * f / 5.2 * np.sin(2 * np.pi * (5.2 + det * 60) * t + det * 900)
        s = s + sum(np.exp(-((f * k - 420) / 260) ** 2) * np.sin(k * ph) / k ** .3 + .12 * np.exp(-((f * k - 900) / 300) ** 2) * np.sin(k * ph) for k in range(1, 9))
    return s * hold(t, .5, .7)
def squeeze(f, d): t = tt(d); return hold(t, .03, .07) * sum(np.sin(2 * np.pi * f * k * t * (1 + dd)) / k ** 1.3 for k in range(1, 9) for dd in (0, .004))

def music():
    blank = lambda: np.zeros((N, 2)); part = {}
    b = blank(); [put(b, t * BEAT, musicbox(hz(m + 12)), .15) for t, m, d in line(MELODY)]; part['box'] = room(b, .45)
    b = blank()
    for i, c in enumerate(CHORDS):
        r, th, fi = chord(c); tones = [48 + r, 48 + fi, 60 + r, 60 + th, 60 + fi, 60 + th]
        for k, m in enumerate(tones): put(b, (i * 3 + k * .5) * BEAT + R.normal() * .008, pluck(hz(m)) * (1 if k == 0 else .62 + R.random() * .15), -.35 + k * .1)
    part['harp'] = room(b, .3)
    b = blank(); [put(b, t * BEAT, reed(hz(m), d * BEAT * .97), .25) for t, m, d in line(SECOND)]; part['clarinet'] = room(low(b, 2400), .35)
    b = blank()
    for i, c in enumerate(CHORDS):
        for k, m in enumerate(chord(c)): put(b, i * 3 * BEAT - .25, voice(hz(60 + (m if m < 8 else m - 12)), 3 * BEAT + .6), (k - 1) * .5)
    part['choir'] = room(b, .6, 2.8)
    b = blank()
    for i, c in enumerate(CHORDS):
        r, th, fi = chord(c); put(b, i * 3 * BEAT, pluck(hz(36 + r), .9, .1)); put(b, (i * 3 + 2) * BEAT, pluck(hz(36 + (fi if fi < 9 else fi - 12)), .5, .1) * .6)
    part['bass'] = room(low(b, 900), .15)
    b = blank()
    for i, c in enumerate(CHORDS):
        for k in range(3 if i % 4 == 3 else 1): put(b, (i * 3 + 1.5 + k * .5) * BEAT, musicbox(hz(84 + chord(c)[(k + i) % 3]), 3) * .5, (-1) ** k * .6)
    part['bells'] = room(b, .6, 2.6)
    b = blank()
    for i, c in enumerate(CHORDS):
        for bt in (1, 2):
            for k, m in enumerate(chord(c)): put(b, (i * 3 + bt) * BEAT, squeeze(hz(60 + (m if m < 8 else m - 12)), BEAT * .42), -.3 + .15 * k)
    part['accordion'] = room(low(b, 2200), .2)
    t = np.arange(N) / N; b = sum(np.sin(2 * np.pi * (round(f * N / SR) + d) * t + p) * (.6 + .4 * np.sin(2 * np.pi * (2 + d) * t + p)) for f in (73.4, 110, 146.8) for d, p in ((0, 0), (1, 2), (-2, 4)))
    part['drone'] = room(np.stack([b, np.roll(b, 900)], 1), .5, 2.8)
    for k, v in part.items(): save('music_' + k, v)

def ambience():
    n = SR * 12; f = np.fft.rfftfreq(n, 1 / SR)
    def noise(shape): s = shape(np.maximum(f, 1)) * np.exp(1j * R.uniform(0, 6.283, len(f))); x = np.fft.irfft(s, n); return x / x.std()
    t = np.arange(n) / n; slow = lambda k, p: .5 + .5 * np.sin(2 * np.pi * k * t + p); circ = lambda buf, at, s: np.add.at(buf, (int(at * SR) + np.arange(len(s))) % n, s)
    x = noise(lambda f: np.exp(-(np.log(f / 380) / .7) ** 2)) * (.25 + .75 * slow(1, 0) * slow(3, 1)); save('air_wind', x, .4)
    x = .12 * noise(lambda f: 1 / f ** .9) * (.8 + .2 * slow(5, 1))
    for _ in range(150): d = R.uniform(.004, .03); circ(x, R.uniform(0, 12), R.normal(size=int(d * SR)) * np.exp(-tt(d)[:int(d * SR)] / (d / 4)) * R.exponential(.5))
    save('air_fire', low(x, 4200), .55)
    x = .02 * noise(lambda f: np.exp(-(np.log(f / 500) / 1) ** 2))
    for _ in range(9):
        at, f0 = R.uniform(0, 12), R.uniform(2300, 4200)
        for k in range(R.integers(2, 6)): d = R.uniform(.06, .13); s = tt(d); circ(x, at + k * .15, np.sin(2 * np.pi * np.cumsum(f0 * (1 + .18 * np.sin(s / d * np.pi * R.uniform(1, 3)))) / SR) * np.sin(np.pi * s / d) ** 2 * R.uniform(.2, .6))
    save('air_birds', x, .3)
    x = .05 * noise(lambda f: np.exp(-(np.log(f / 300) / .8) ** 2))
    for k in range(20):
        for j in range(3): s = tt(.035); circ(x, k * .6 + j * .055, np.sin(2 * np.pi * 4300 * s) * np.sin(np.pi * s / .035) * .3)
    save('air_night', x, .25)
    x = noise(lambda f: np.exp(-(np.log(f / 900) / .8) ** 2)) * .25
    for _ in range(170): d = R.uniform(.02, .06); s = tt(d); f0 = R.uniform(500, 1500); circ(x, R.uniform(0, 12), np.sin(2 * np.pi * (f0 * s + f0 * 4 * s * s)) * np.exp(-s / (d / 3)) * R.uniform(.2, .8))
    save('air_water', low(x, 3500), .4)
    x = np.zeros(n); [circ(x, k * .75, low(R.normal(size=1200) * np.exp(-tt(.05) / .006), 1500 if k % 2 else 2300) * (1 if k % 2 else .8)) for k in range(16)]; save('air_clock', x, .3)

def effects():
    pad = lambda *p: (lambda L: [np.add.at(L[0], int(a * SR) + np.arange(len(s)), s) for a, s in p] and L[0])([np.zeros(int(max(a + len(s) / SR for a, s in p) * SR) + 10)])
    thud = lambda f, d, cut, k: low(R.normal(size=int(d * SR)) * np.exp(-tt(d) / (d / 6)), cut) * k + np.sin(2 * np.pi * f * tt(d)) * np.exp(-tt(d) / (d / 7))
    for i in range(3):
        save(f'step_wood{i}', thud(105 + 14 * i, .16, 900, 1.2), .28); save(f'step_stone{i}', thud(180 + 25 * i, .1, 2600, 2.4), .2); save(f'step_soft{i}', low(R.normal(size=4300) * np.sin(np.pi * np.arange(4300) / 4300) ** 2, 1500 + 200 * i), .16)
    up = lambda notes, gap, s=1.2: pad(*[(i * gap, musicbox(hz(midi(n)), s) * .7) for i, n in enumerate(notes.split())])
    save('pick', up('C5 G5', .07), .4); save('friend', up('F4 A4 C5 F5 A5', .13, 2), .5); save('gone', up('D5 Bb4 G4 D4', .24, 2), .45); save('bell', pad((0, musicbox(hz(88), 2.4)), (.16, musicbox(hz(88), 2.4))), .45); save('click', pad((0, thud(700, .05, 4000, .6)), (.07, thud(480, .06, 3000, .5))), .3)
    shimmer = pad(*[(i * .035 + R.random() * .02, musicbox(hz(72 + [0, 4, 7, 11, 12, 16, 19, 24][i % 8] + 5), .9) * (.3 + i * .03)) for i in range(16)]); save('spell', pad((0, shimmer), (0, low(R.normal(size=int(.9 * SR)), 5000) * np.sin(np.pi * tt(.9) / .9) ** 2 * .7)), .5)
    save('pour', pad(*[(i * .03 + R.random() * .02, (lambda s, f0: np.sin(2 * np.pi * (f0 * s + 2500 * s * s)) * np.exp(-s / .018))(tt(.07), 380 + i * 16 + R.uniform(-60, 60))) for i in range(26)]), .35)
    s = tt(.09); save('blip', np.sin(2 * np.pi * 300 * s) * np.sin(np.pi * s / .09) + .3 * np.sin(2 * np.pi * 600 * s) * np.sin(np.pi * s / .09) ** 2, .22)
    s = tt(.35); save('page', low(R.normal(size=len(s)), 5200) * np.sin(np.pi * s / .35) ** 3 * (1 + .6 * np.sin(2 * np.pi * 34 * s)), .25)
    s = tt(.4); creak = sum(np.sin(2 * np.pi * np.cumsum(330 + 130 * s / .4 + 25 * np.sin(2 * np.pi * 9 * s)) * k / SR) / k for k in range(1, 7)) * np.sin(np.pi * s / .4) ** 2; save('door', pad((0, creak * .35), (.34, thud(85, .25, 700, 1.4))), .32)
    s = tt(2.2); save('rain', low(R.normal(size=len(s)), 4500) * hold(s, .3, 1.2), .3)
if __name__ == '__main__':
    OUT.mkdir(exist_ok=True); want = sys.argv[1:] or ['music', 'ambience', 'effects']; [globals()[w]() for w in want]
    for f in sorted(OUT.glob('*.wav')):
        with wave.open(str(f)) as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768; print(f'{f.stem:16} {w.getnframes() / SR:5.1f}s  loudness {np.sqrt((x ** 2).mean()):.3f}')
