# V9 · Erzeugt die Stadiongeräusche in public/ton (22,05 kHz, mono, 16 Bit).
# Ausführen im Projektstamm:  python3 tools/stadion_ton.py
# Benötigt numpy und scipy. Alle Klänge sind synthetisch erzeugt, keine Fremdaufnahmen.
import numpy as np, scipy.signal as ss, wave, os
SR = 22050
rng = np.random.default_rng(1909)
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'ton')
VOW = {'a': (780, 1180, 2650), 'o': (520, 880, 2500), 'u': (360, 720, 2450), 'e': (470, 1850, 2550), 'i': (320, 2150, 2950), 'oe': (470, 1450, 2400)}

def save(name, x, peak=.85):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    print(name, round(len(x) / SR, 2), 's')

def T(d): return np.arange(int(d * SR)) / SR
def lowpass(x, f, o=2): return ss.sosfilt(ss.butter(o, f, 'low', fs=SR, output='sos'), x)
def band(x, lo, hi, o=2): return ss.sosfilt(ss.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def highpass(x, f, o=2): return ss.sosfilt(ss.butter(o, f, 'high', fs=SR, output='sos'), x)
def formants(x, v, gains=(1, .55, .25)):
    y = np.zeros_like(x)
    for f, g, bw in zip(VOW[v], gains, (110, 140, 220)):
        y += g * band(x, max(40, f - bw), min(SR / 2 - 200, f + bw))
    return y
def smooth_noise(n, rate):
    s = lowpass(rng.normal(0, 1, n), rate, 2)
    return s / (np.std(s) + 1e-9)
def reverb(x, secs=1.4, mix=.35, damp=3500):
    n = int(secs * SR); ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / (SR * secs / 6.5)); ir = lowpass(ir, damp); ir /= np.sqrt(np.sum(ir ** 2))
    wet = ss.fftconvolve(x, ir)[:len(x)]
    return x * (1 - mix) + wet * mix * (np.std(x) / (np.std(wet) + 1e-9))

def crowd(dur, n, f0lo, f0hi, vowels, env_fn, jitter=.025, glide=None):
    """Summe vieler Stimmen: Sägezahnquelle mit Vibrato, Hüllkurve je Stimme, Vokalformanten je Gruppe."""
    t = T(dur); groups = {v: np.zeros(len(t)) for v in vowels}
    keys = list(vowels); p = np.array([vowels[k] for k in keys]); p = p / p.sum()
    for i in range(n):
        f0 = rng.uniform(f0lo, f0hi)
        drift = 1 + jitter * np.sin(2 * np.pi * rng.uniform(3.5, 6.5) * t + rng.uniform(0, 6)) + .015 * smooth_noise(len(t), 1.5)
        if glide is not None: drift = drift * glide(t, i)
        ph = np.cumsum(f0 * drift / SR)
        src = 2 * (ph % 1) - 1
        groups[keys[rng.choice(len(keys), p=p)]] += src * env_fn(t, i)
    y = sum(formants(lowpass(g, 4200), v) for v, g in groups.items())
    return y

def loopify(x, fade=1.0):
    n = int(fade * SR); a = x[:n].copy(); b = x[-n:].copy(); w = np.linspace(0, 1, n)
    y = x[n:-n].copy() if len(x) > 2 * n else x
    head = b * (1 - w) + a * w
    return np.concatenate([head, x[n:-n]])

def murmur():
    d = 13
    def env(t, i):
        talk = np.clip(smooth_noise(len(t), rng.uniform(3, 5.5)) * .6 + .2, 0, None) ** 1.4
        spurt = np.clip(smooth_noise(len(t), .35) + .3, 0, 1)
        return talk * spurt * rng.uniform(.3, 1)
    y = crowd(d, 240, 90, 250, {'a': 3, 'e': 3, 'o': 2, 'i': 1, 'oe': 1}, env)
    bed = band(rng.normal(0, 1, len(y)), 180, 2400) * (.6 + .4 * np.clip(smooth_noise(len(y), .5), -1, 1))
    y = y / np.std(y) + bed / np.std(bed) * .55
    for k in range(7):  # einzelne Rufe
        s = int(rng.uniform(.5, d - 1.2) * SR); L = int(rng.uniform(.3, .7) * SR); tt = np.arange(L) / SR
        f0 = rng.uniform(150, 300); src = 2 * ((np.cumsum(np.full(L, f0) * (1 + .08 * np.sin(2 * np.pi * 4 * tt))) / SR) % 1) - 1
        e = np.clip(np.sin(np.pi * tt / tt[-1]), 0, 1) ** .6
        y[s:s + L] += formants(src * e, rng.choice(['a', 'e', 'o'])) / 3.5
    y = reverb(y, 1.6, .45)
    return loopify(highpass(y, 70))

def chant():
    bpm = 112; beat = 60 / bpm; bars = 4; d = bars * 4 * beat + 1.0
    t = T(d)
    def sung(on, length):  # Silbenhüllkurve
        e = np.zeros(len(t))
        for b in range(bars):
            s = b * 4 * beat + on; m = (t >= s) & (t < s + length)
            x = (t[m] - s) / length; e[m] = np.minimum(1, x * 10) * np.minimum(1, (1 - x) * 5)
        return e
    rhey = sung(0, beat * .85); dt = sung(beat, beat * .38)
    def env_r(tt, i): return np.roll(rhey, int(rng.normal(0, .012) * SR)) * rng.uniform(.5, 1)
    def env_d(tt, i): return np.roll(dt, int(rng.normal(0, .012) * SR)) * rng.uniform(.5, 1)
    glide = lambda tt, i: 1 + .03 * np.clip((tt % (4 * beat)) / beat, 0, 1)
    y = crowd(d, 170, 175, 245, {'e': 3, 'a': 1}, env_r, .012, glide) + .8 * crowd(d, 170, 165, 235, {'i': 2, 'e': 1}, env_d, .012)
    y = y / np.std(y)
    claps = np.zeros(len(t))
    for b in range(bars):
        for on in (2, 2.5, 3):
            c = b * 4 * beat + on * beat
            for k in range(140):
                s = int((c + rng.normal(0, .018)) * SR); L = int(.012 * SR)
                if 0 <= s < len(t) - L: claps[s:s + L] += rng.normal(0, 1, L) * np.exp(-np.arange(L) / (SR * .003)) * rng.uniform(.3, 1)
    claps = band(claps, 700, 3800)
    drum = np.zeros(len(t))
    for b in range(bars):
        for on in (0, 1, 2, 2.5, 3):
            s = int((b * 4 * beat + on * beat) * SR); L = int(.35 * SR); tt = np.arange(L) / SR
            hit = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-tt * 6) + 52) / SR) * np.exp(-tt * 9) + .25 * rng.normal(0, 1, L) * np.exp(-tt * 60)
            if s + L < len(t): drum[s:s + L] += hit * (1 if on in (0, 1) else .6)
    y = y + claps / np.std(claps) * .5 + lowpass(drum, 900) / (np.std(drum) + 1e-9) * .55
    y = reverb(y, 1.5, .45)
    n = int(bars * 4 * beat * SR); tail = y[n:]; y = y[:n].copy(); y[:len(tail)] += tail  # nahtlose Schleife
    return highpass(y, 60)

def roar():
    d = 5.6
    def env(t, i):
        on = rng.uniform(.03, .45); a = np.clip((t - on) / .25, 0, 1); dec = np.exp(-np.clip(t - 2.4 - rng.uniform(0, .8), 0, None) / 1.1)
        return a * dec * (1 + .25 * smooth_noise(len(t), 2)) * rng.uniform(.5, 1)
    glide = lambda t, i: 1 + .12 * np.clip(t / .5, 0, 1) - .1 * np.clip((t - 2.5) / 3, 0, 1)
    y = crowd(d, 360, 150, 420, {'o': 4, 'a': 3, 'e': 1}, env, .035, glide)
    y = y / np.std(y)
    t = T(d)
    clap = np.zeros(len(t))
    for k in range(1400):
        s = int(rng.uniform(.6, d - .2) ** 1.0 * SR); L = int(.012 * SR)
        if s + L < len(t): clap[s:s + L] += rng.normal(0, 1, L) * np.exp(-np.arange(L) / (SR * .003)) * np.exp(-(s / SR - .6) / 2.5)
    clap = band(clap, 700, 4000)
    wh = np.zeros(len(t))
    for k in range(6):
        s = int(rng.uniform(.4, 2.6) * SR); L = int(rng.uniform(.4, .9) * SR); tt = np.arange(L) / SR
        f = rng.uniform(2200, 3300) * (1 + .15 * np.sin(np.pi * tt / tt[-1]))
        wh[s:s + L] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) * .5
    y = y + clap / np.std(clap) * .35 + wh * .25
    return reverb(highpass(y, 80), 1.7, .4)

def groan(kind):
    if kind == 'oh':
        d = 2.0
        def env(t, i): on = rng.uniform(0, .15); return np.clip((t - on) / .18, 0, 1) * np.exp(-np.clip(t - .7, 0, None) / .45) * rng.uniform(.5, 1)
        y = crowd(d, 260, 150, 300, {'o': 4, 'u': 2}, env, .02, lambda t, i: 1 - .22 * np.clip(t / 1.4, 0, 1))
    else:
        d = 2.8
        def env(t, i): on = rng.uniform(0, .3); return np.clip((t - on) / .3, 0, 1) * np.exp(-np.clip(t - 1.6, 0, None) / .5) * (1 + .3 * smooth_noise(len(t), 3)) * rng.uniform(.5, 1)
        y = crowd(d, 260, 85, 175, {'u': 5, 'o': 1}, env, .02)
    return reverb(highpass(y, 70), 1.5, .45)

def applause(d=3.2):
    t = T(d); x = np.zeros(len(t))
    for k in range(2600):
        s = int(rng.uniform(0, d - .05) * SR); L = int(.014 * SR)
        x[s:s + L] += rng.normal(0, 1, L) * np.exp(-np.arange(L) / (SR * rng.uniform(.002, .005))) * rng.uniform(.3, 1)
    x = band(x, 600, 5000) * np.clip(t / .25, 0, 1) * np.exp(-np.clip(t - 1.4, 0, None) / .8)
    return reverb(x, 1.2, .35)

def whistle(d, f=2950):
    t = T(d); trill = .55 + .45 * np.sin(2 * np.pi * (42 + 6 * np.sin(2 * np.pi * 3 * t)) * t)
    tone = np.sin(2 * np.pi * f * t) + .6 * np.sin(2 * np.pi * (f * 1.045) * t) + .15 * np.sin(2 * np.pi * f * 2 * t)
    e = np.clip(t / .015, 0, 1) * np.clip((d - t) / .04, 0, 1)
    breath = band(rng.normal(0, 1, len(t)), 2000, 6000) * .12
    return (tone * trill + breath) * e

def kick():
    t = T(.26); f = 55 + 70 * np.exp(-t * 40)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)
    click = highpass(rng.normal(0, 1, len(t)), 1800) * np.exp(-t * 400) * .6
    pop = band(rng.normal(0, 1, len(t)), 250, 900) * np.exp(-t * 60) * .5
    return body + click + pop

def net():
    t = T(.8); x = band(rng.normal(0, 1, len(t)), 1800, 7500)
    e = np.exp(-t * 5) * (1 + .6 * np.sin(2 * np.pi * 17 * t) * np.exp(-t * 3))
    thump = np.sin(2 * np.pi * 95 * t) * np.exp(-t * 25) * .5
    return x * e + thump

def post():
    t = T(1.0); y = np.zeros(len(t))
    for f, dc, a in [(612, 1.8, 1), (1530, 2.6, .7), (2710, 3.8, .45), (3960, 5, .3), (5310, 6.5, .2)]:
        y += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * dc)
    return y + highpass(rng.normal(0, 1, len(t)), 2500) * np.exp(-t * 200) * .8

if __name__ == '__main__':
    save('stadion', murmur(), .7)
    save('gesang', chant(), .75)
    save('jubel', roar(), .9)
    save('oh', groan('oh'), .8)
    save('buh', groan('buh'), .8)
    save('applaus', applause(), .8)
    p = whistle(.42); save('pfiff', p, .8)
    gap = np.zeros(int(.16 * SR)); save('abpfiff', np.concatenate([whistle(.3), gap, whistle(.3), gap, whistle(1.15)]), .8)
    save('kick', kick(), .9)
    save('netz', net(), .8)
    save('pfosten', post(), .85)
