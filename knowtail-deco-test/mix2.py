# Knowtail Deco · "Le Negroni" long cut · score, foley and mix (voice: voix4, the full ElevenLabs take). Run from the library root:  .venv/bin/python <project>/mix.py <project>
# Writes <project>/out/mix.wav (48 kHz stereo) and <project>/out/stems/*.wav. Times come from <project>/events.json.
import sys, os, json
import numpy as np, soundfile as sf
sys.path.insert(0, os.getcwd())
from core.audio import sampler as S
from core.audio.sfx import SR, add, limit, compress, hp, lp, bp, noise, t_, env_exp, click, whoosh, thump, pop, crash, creak, norm

P = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else f'{P}/out'
EV = json.load(open(f'{P}/events.json'))
DUR, ev = EV['dur'], EV['ev']
N = int(DUR * SR) + SR
S.seed(7)
at = lambda typ: [e for e in ev if e['type'] == typ]
# the Florence legend is inserted at INS: hard-coded times of the base cut after INS move by D
_ins = at('insert'); DL = _ins[0]['d'] if _ins else 0; INS = 11.8 if _ins else 1e9
# film2.js warps its timeline onto the words of the voice (voix4/warp.json): timeline time → film time
_wp = json.load(open(f'{P}/voix4/warp.json')); _wn, _wo = [p[0] for p in _wp], [p[1] for p in _wp]
minv = lambda t: float(np.interp(t, _wo, _wn))
sh = lambda t: minv(t if t < INS else t + DL)

# ---------------- the Knowtail jingle (STYLE.md §7: same notes at every open) ----------------
def jingle(t0, reverse=False):
    run = ['C4', 'D4', 'F4', 'G4', 'A4', 'C5']
    if reverse: run = run[::-1]
    e = [(t0 + .05, 'piano', 'F2', 2.4, .55, -.1), (t0 + .05, 'piano', 'A3', 2.4, .45, -.1), (t0 + .05, 'piano', 'D4', 2.4, .42, 0), (t0 + .05, 'piano', 'G4', 2.4, .40, .1)]
    for i, n in enumerate(run): e.append((t0 + .5 + i * .085, 'clarinet_stac', n, .12, .5 + i * .04, .2))
    e.append((t0 + 1.05, 'clarinet', 'F5' if not reverse else 'F4', 1.5, .5, .2))
    e += [(t0 + 2.35, 'piano', 'F2', 1.6, .5, -.1), (t0 + 2.35, 'piano', 'C4', 1.6, .4, 0), (t0 + 2.35, 'piano', 'E4', 1.6, .38, .05), (t0 + 2.35, 'piano', 'A4', 1.6, .36, .1)]
    return e

music = []
music += jingle(0.0)
music.append((1.15, 'glockenspiel', 'C7', .8, .45, .25))        # the glass "ting" as the coupe fills

# ---------------- the bed: slow foxtrot, 96 bpm, 3.05 s → 18.3 s, then silence before 1947 ----------------
BPM = 96; b = 60 / BPM; bar = 4 * b
prog = [('F2', ['A3', 'C4', 'E4']), ('D2', ['F3', 'A3', 'C4']), ('G2', ['F3', 'Bb3', 'D4']), ('C2', ['E3', 'Bb3', 'D4']),
        ('F2', ['A3', 'C4', 'E4']), ('Bb1', ['Ab3', 'D4', 'F4']), ('A1', ['G3', 'C4', 'E4']), ('D2', ['F#3', 'C4', 'E4']),
        ('G2', ['F3', 'Bb3', 'D4']), ('C2', ['E3', 'Bb3', 'D4'])]
walk = {'F2': ['F2', 'A2', 'C3', 'E3'], 'D2': ['D2', 'F2', 'A2', 'C3'], 'G2': ['G2', 'Bb2', 'D3', 'F3'], 'C2': ['C2', 'E2', 'G2', 'Bb2'],
        'Bb1': ['Bb1', 'D2', 'F2', 'Ab2'], 'A1': ['A1', 'C#2', 'E2', 'G2']}
t, i = 3.05, 0
while t < sh(18.3):
    root, ch = prog[i % len(prog)]
    for k, n in enumerate(walk.get(root, walk['F2'])):
        tt = t + k * b
        if tt < sh(18.3): music.append((tt, 'jazz_bass', n, b * .9, .55, -.15))
    for k in (1, 3):
        tt = t + k * b
        if tt < sh(18.3):
            for j, n in enumerate(ch): music.append((tt + j * .012, 'piano', n, b * .7, .30, .1 + j * .05))
    for k in range(4):
        tt = t + k * b
        if tt < sh(18.3) and k % 2: music.append((tt, 'snare', 'off', None, .12, .3))   # brushed backbeat
    t += bar; i += 1

# muted trumpet commentary, only in the gaps of the voice
for t0, ns in [(sh(7.86), ['C5', 'A4', 'F4'])]:
    for k, n in enumerate(ns): music.append((t0 + k * .2, 'trumpet_mute', n, .22 if k < len(ns) - 1 else .45, .45, -.25))

# counted light: one note per lit bulb (ml graduation, then P-A-R-I-S)
for e in at('bulb'): music.append((e['t'], 'glockenspiel', e['note'], .5, e['v'], .1 * e['i'] - .2))
# glasses on the bar: piano notes
for e in at('glass_set'): music.append((e['t'], 'piano', ['C5', 'E5', 'G5'][e['i']], .5, .4, (e['i'] - 1) * .4))
# 1947 lands: the band comes back on one chord
LAND = at('land')[0]['t']
for n, v in [('F1', .6), ('F2', .55), ('C4', .45), ('E4', .42), ('A4', .42), ('D5', .38)]: music.append((LAND, 'piano', n, 2.2, v, 0))
music.append((LAND, 'clarinet', 'A4', 2.0, .45, .2))
# the reveal: a rising piano arpeggio, then a soft pad to the close
R = at('reveal')[0]['t']
for k, n in enumerate(['F3', 'A3', 'C4', 'E4', 'G4', 'A4', 'C5']): music.append((R + k * .09, 'piano', n, 1.2, .32, -.2 + k * .06))
for k, (root, ch) in enumerate([('F2', ['A3', 'C4', 'E4']), ('Bb1', ['D4', 'F4', 'A4']), ('C2', ['E3', 'Bb3', 'D4'])]):
    tt = sh(20.9) + k * bar * .5
    music.append((tt, 'jazz_bass', root, bar * .5, .5, -.15))
    for j, n in enumerate(ch): music.append((tt + j * .015, 'piano', n, bar * .45, .26, .1))
music.append((sh(20.9), 'clarinet', 'C5', 2.4, .32, .2))
for k, (root, ch) in enumerate([('F2', ['A3', 'C4', 'E4']), ('D2', ['F3', 'A3', 'C4'])]):
    tt = sh(23.4) + k * bar * .5
    music.append((tt, 'jazz_bass', root, bar * .5, .45, -.15))
    for j, n in enumerate(ch): music.append((tt + j * .015, 'piano', n, bar * .45, .24, .1))

# ---------------- act 2: the same foxtrot, lighter (no snare under the technique, so the foley reads) ----------------
A2 = [sh(25.6), sh(70.6)]
t, i = A2[0], 0
while t < A2[1]:
    root, ch = prog[i % len(prog)]
    for k, n in enumerate(walk.get(root, walk['F2'])):
        tt = t + k * b
        if tt < A2[1]: music.append((tt, 'jazz_bass', n, b * .9, .5, -.15))
    for k in (1, 3):
        tt = t + k * b
        if tt < A2[1]:
            for j, n in enumerate(ch): music.append((tt + j * .012, 'piano', n, b * .7, .26, .1 + j * .05))
    for k in (1, 3):
        tt = t + k * b
        if tt < A2[1] and not (sh(43.95) < tt < sh(57.7)): music.append((tt, 'snare', 'off', None, .1, .3))
    t += bar; i += 1
# a muted-trumpet turn in each gap between chapters
for e in at('fill'):
    for k, n in enumerate([['C5', 'A4', 'F4'], ['G4', 'A4', 'C5'], ['F4', 'G4', 'A4', 'C5'], ['D5', 'C5', 'A4']][(e['i'] - 1) % 4]):
        music.append((e['t'] - .2 + k * .17, 'trumpet_mute', n, .2, .4, -.25))
# the clock lands on seven, the 10 cl bar lights, the wedges, the 26 %
for e in at('chime'): music.append((e['t'], 'glockenspiel', 'G5', 1.2, .4, .1)); music.append((e['t'], 'glockenspiel', 'C6', 1.2, .3, -.1))
for e in at('limit'): music.append((e['t'], 'glockenspiel', 'E6', .9, .35, 0))
for e in at('wedge'): music.append((e['t'], 'piano', ['F4', 'A4', 'C5'][e['i']], .9, .2, (e['i'] - 1) * .4))
for e in at('swap'):
    for n, v in [('Bb1', .4), ('Bb2', .35), ('D4', .28), ('F4', .28), ('A4', .26)]: music.append((e['t'], 'piano', n, 1.8, v, 0))
    music.append((e['t'] + .05, 'glockenspiel', 'F6', .9, .32, .2))
for e in at('card'): music.append((e['t'], 'piano', 'A5', .6, .25, .3))
TAV = at('tav')[0]['t']
for n, v in [('F1', .45), ('F2', .4), ('A3', .3), ('C4', .3), ('E4', .3), ('A4', .28)]: music.append((TAV, 'piano', n, 2.4, v, 0))
music.append((TAV, 'clarinet', 'C5', 2.2, .3, .2))
music += jingle(at('jingle_end')[0]['t'], reverse=True)
LO = at('lights_out')[0]['t']
music.append((LO + .2, 'glockenspiel', 'F6', 1.0, .3, 0))           # the last bulb

mus = S.render(music, dur=N / SR, master=False)
mus = S.room(mus, size=.42, mix=.2)

# ---------------- foley (synthesised) ----------------
fx = np.zeros((N, 2), np.float32)
def splash(d, v): x = bp(noise(d), 500, 4000) * env_exp(d, d * .5); return norm(x, v)
def pour_sound(d, v):
    x = bp(noise(d), 300, 2600) * (1 + .5 * np.sin(2 * np.pi * 9 * t_(d))); e = np.minimum(1, t_(d) / .05) * np.minimum(1, (d - t_(d)) / .12)
    return norm(lp(x * e, 3000), v)
def clink(v, f=3200):
    d = .35; tt = t_(d); x = (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 2.76 * tt)) * env_exp(d, .06); return norm(x, v)
def tick(v): return norm(hp(click(1.6, 1.0), 1500), v)
for e in at('pour'): add(fx, pour_sound(e['dur'] + .15, .14), e['t'], 1, -.3)
for e in at('ice'): add(fx, clink(.25), e['t'], 1, .1); add(fx, clink(.18, 2700), e['t'] + .14, 1, -.1)
for e in at('ice_drop'):
    for k in range(3): add(fx, clink(.24 - k * .04, 2600 + 420 * k), e['t'] + .24 + k * .07, 1, (k - 1) * .4)
for e in at('orange'): o = e['t']; add(fx, pop(.4), o + .05, 1, -.1); add(fx, splash(.35, .25), o + .07, 1, 0); add(fx, clink(.15, 2500), o + .12, 1, .2)
for e in at('stir'):
    for k in range(int(e['dur'] / .24)): add(fx, clink(.07 + .03 * (k % 2), 3300 + 500 * (k % 3)), e['t'] + .1 + k * .24, 1, .2 * ((k % 2) * 2 - 1))
for e in at('drain'): add(fx, splash(.6, .12), e['t'], 1, .1)
for e in at('clock'):
    for k in range(int(e['dur'] / .1)): add(fx, tick(.1), e['t'] + k * .1, 1, .15)
for e in at('draw'): add(fx, whoosh(.25, .12), e['t'] - .05, 1, -.2)
for e in at('wedge'): add(fx, whoosh(.3, .06), e['t'] - .05, 1, (e['i'] - 1) * .5)
for e in at('limit'): add(fx, norm(click(.7, 1), .2), e['t'], 1, 0)
for e in at('whoosh2'): add(fx, whoosh(.5, .16), e['t'], 1, 0)
for e in at('zest_off'): add(fx, whoosh(.25, .1), e['t'], 1, .4)
for e in at('card'): add(fx, whoosh(.3, .1), e['t'], 1, .3)
add(fx, crash(.07), TAV, 1, 0)
for e in at('doors_close'): add(fx, whoosh(.4, .35), e['t'], 1, 0); add(fx, thump(.5, 60), e['t'] + .3, 1, 0)
for e in at('doors_open'): add(fx, whoosh(.5, .3), e['t'], 1, 0); add(fx, creak(.12), e['t'], 1, .2)
for e in at('bulb'): add(fx, norm(click(.7, 1), .12 if e['t'] < 10 else .2), e['t'], 1, .3)                     # knife-switch chunk
add(fx, whoosh(.4, .3), at('whoosh')[0]['t'] - .2, 1, 0)
for k in range(int((LAND - at('whoosh')[0]['t']) / .12)): add(fx, tick(.12), at('whoosh')[0]['t'] + k * .12, 1, .15)   # the dial alone
add(fx, crash(.12), LAND, 1, 0)
for e in at('sheen'): add(fx, clink(.2, 4200), e['t'], 1, .3)
for e in at('glass_set'): add(fx, clink(.14, 2900 + 300 * e['i']), e['t'] + .3, 1, (e['i'] - 1) * .5)
add(fx, clink(.22, 3600), 1.15, 1, .25)

# ---------------- voice ----------------
starts = json.load(open(f'{P}/voix4/starts.json'))
voice = np.zeros((N, 2), np.float32)
for lid, t0 in starts.items():
    f = f'{P}/voix4/{lid}.wav'
    vo, sr = sf.read(f, dtype='float32')
    assert sr == SR, sr
    if vo.ndim > 1: vo = vo.mean(1)
    vo = hp(vo, 80).astype(np.float32); vo = compress(vo, thr=.18, ratio=3.0)
    vo = vo / (np.sqrt(np.mean(vo[np.abs(vo) > .01] ** 2)) + 1e-9) * .14
    add(voice, vo, t0, 1, 0)

# duck music ~−13 dB under the voice (deeper than STYLE.md §7: the synthetic voice masks more easily)
env = np.abs(voice[:, 0]); k = int(.03 * SR)
env = np.convolve(env, np.ones(k) / k, 'same'); env = np.convolve((env > .01).astype(np.float32), np.ones(int(.25 * SR)) / int(.25 * SR), 'same')
duck = (1 - .78 * np.clip(env, 0, 1))[:, None]
fxduck = (1 - .6 * np.clip(env, 0, 1))[:, None]
mix = mus * .6 * duck + fx * .7 * fxduck + voice
mix = limit(mix, .95)
os.makedirs(f'{OUT}/stems', exist_ok=True)
sf.write(f'{OUT}/mix.wav', mix, SR)
for n, x in [('music', mus * .6 * duck), ('fx', fx * .7 * fxduck), ('voice', voice)]: sf.write(f'{OUT}/stems/{n}.wav', x, SR)
print('mix', mix.shape[0] / SR, 's  peak', float(np.abs(mix).max()))
print('\n'.join(S.credits(['piano', 'clarinet', 'clarinet_stac', 'trumpet_mute', 'jazz_bass', 'snare', 'glockenspiel'])))
