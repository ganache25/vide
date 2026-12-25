# Knowtail Deco · « Espresso Martini » · score, foley and mix (voice: voix/, the full ElevenLabs take). Run from the library root:  .venv/bin/python <project>/mix.py <project>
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

BPM = 96; b = 60 / BPM; bar = 4 * b
prog = [('F2', ['A3', 'C4', 'E4']), ('D2', ['F3', 'A3', 'C4']), ('G2', ['F3', 'Bb3', 'D4']), ('C2', ['E3', 'Bb3', 'D4']),
        ('F2', ['A3', 'C4', 'E4']), ('Bb1', ['Ab3', 'D4', 'F4']), ('A1', ['G3', 'C4', 'E4']), ('D2', ['F#3', 'C4', 'E4']),
        ('G2', ['F3', 'Bb3', 'D4']), ('C2', ['E3', 'Bb3', 'D4'])]
walk = {'F2': ['F2', 'A2', 'C3', 'E3'], 'D2': ['D2', 'F2', 'A2', 'C3'], 'G2': ['G2', 'Bb2', 'D3', 'F3'], 'C2': ['C2', 'E2', 'G2', 'Bb2'],
        'Bb1': ['Bb1', 'D2', 'F2', 'Ab2'], 'A1': ['A1', 'C#2', 'E2', 'G2']}
SC = [e['t'] + .35 for e in at('doors_close')]
def bed(t0, t1, vb=.55, vp=.30, vs=.12, quiet=()):
    t, i = t0, 0
    while t < t1:
        root, ch = prog[i % len(prog)]
        for k, n in enumerate(walk.get(root, walk['F2'])):
            tt = t + k * b
            if tt < t1: music.append((tt, 'jazz_bass', n, b * .9, vb, -.15))
        for k in (1, 3):
            tt = t + k * b
            if tt < t1:
                for j, n in enumerate(ch): music.append((tt + j * .012, 'piano', n, b * .7, vp, .1 + j * .05))
                if not any(a < tt < z for a, z in quiet): music.append((tt, 'snare', 'off', None, vs, .3))
        t += bar; i += 1
TECH = [e['t'] for e in at('doors_open')]
tech0 = [e['t'] for e in at('bulb') if e.get('step')][0] - 2.4
bed(3.05, 40.5)
bed(41.0, at('jingle_end')[0]['t'] - .5, .5, .26, .1, quiet=[(tech0, tech0 + 17.2)])

# a muted-trumpet turn in each gap between chapters
for e in at('fill'):
    for k, n in enumerate([['C5', 'A4', 'F4'], ['G4', 'A4', 'C5'], ['F4', 'G4', 'A4', 'C5'], ['D5', 'C5', 'A4']][e['i'] % 4]):
        music.append((e['t'] - .2 + k * .17, 'trumpet_mute', n, .2, .4, -.25))
# counted light: one note per lit bulb
for e in at('bulb'): music.append((e['t'], 'glockenspiel', e['note'], .5, e['v'], .1 * e['i'] - .2))
for e in at('title'):
    for n, v in [('F2', .4), ('C4', .3), ('E4', .28), ('A4', .28)]: music.append((e['t'], 'piano', n, 1.6, v, 0))
for e in at('badge'): music.append((e['t'] + .3, 'piano', 'C5', .8, .3, .2))
for e in at('row'): music.append((e['t'], 'piano', ['A4', 'C5', 'E5', 'G5'][e['i']], .6, .3, (e['i'] - 1.5) * .3))
for e in at('card'): music.append((e['t'], 'piano', 'A5', .6, .25, .3))
for e in at('cap'): music.append((e['t'], 'glockenspiel', 'E6', .6, .3, .2))
for e in at('swap'):
    for n, v in [('Bb1', .4), ('Bb2', .35), ('D4', .28), ('F4', .28), ('A4', .26)]: music.append((e['t'], 'piano', n, 1.8, v, 0))
    music.append((e['t'] + .05, 'glockenspiel', 'F6', .9, .32, .2))
for e in at('chime'): music.append((e['t'], 'glockenspiel', 'G5', 1.2, .4, .1)); music.append((e['t'], 'glockenspiel', 'C6', 1.2, .3, -.1))
for e in at('limit'): music.append((e['t'], 'glockenspiel', 'E6', .9, .35, 0))
for e in at('wedge'): music.append((e['t'], 'piano', ['F4', 'A4', 'C5', 'E5'][e['i']], .9, .2, (e['i'] - 1.5) * .3))
for e in at('book'): music.append((e['t'], 'piano', 'C5', .8, .3, 0)); music.append((e['t'] + .12, 'glockenspiel', 'G6', .6, .25, .2))
for e in at('glass_set'): music.append((e['t'], 'piano', 'E5', .5, .3, 0))
TAV = at('tav')[0]['t']
for n, v in [('F1', .45), ('F2', .4), ('A3', .3), ('C4', .3), ('E4', .3), ('A4', .28)]: music.append((TAV, 'piano', n, 2.4, v, 0))
music.append((TAV, 'clarinet', 'C5', 2.2, .3, .2))
music += jingle(at('jingle_end')[0]['t'], reverse=True)
LO = at('lights_out')[0]['t']
music.append((LO + .2, 'glockenspiel', 'F6', 1.0, .3, 0))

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
def clank(v):   # metal tins meeting
    d = .5; tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(820, 1), (1370, .6), (2210, .4), (3480, .25)]) * env_exp(d, .09); return norm(x + .3 * bp(noise(d), 1500, 6000) * env_exp(d, .02), v)
def tick(v): return norm(hp(click(1.6, 1.0), 1500), v)
for e in at('pour'): add(fx, pour_sound(e['dur'] + .15, .14), e['t'], 1, -.3)
for e in at('ice_drop'):
    for k in range(3): add(fx, clink(.24 - k * .04, 2600 + 420 * k), e['t'] + .2 + k * .07, 1, (k - 1) * .4)
for e in at('ice_out'):
    add(fx, whoosh(.35, .12), e['t'], 1, -.3)
    for k in range(3): add(fx, clink(.16, 2400 + 380 * k), e['t'] + .05 + k * .05, 1, -.4)
for e in at('garnish'): o = e['t']; add(fx, pop(.35), o, 1, -.1); add(fx, splash(.35, .2), o + .02, 1, 0)
for e in at('slide'): add(fx, whoosh(.3, .1), e['t'] - .1, 1, .3); add(fx, clink(.14, 3000), e['t'] + .25, 1, .3)
for e in at('pop'): add(fx, pop(.3), e['t'], 1, -.4)
for e in at('clink'): add(fx, clink(.16, 3400), e['t'] + .05, 1, .2)
for e in at('drain'): add(fx, splash(.6, .12), e['t'], 1, .2)
for e in at('join'): add(fx, clank(.3), e['t'], 1, .2)
for e in at('shake'):
    n = int(e['dur'] / .07)
    for k in range(n): add(fx, clink(.11 + .05 * (k % 2), 2300 + 600 * ((k * 7) % 5)), e['t'] + k * .07, 1, .3 * ((k % 2) * 2 - 1))
    add(fx, norm(bp(noise(e['dur']), 2000, 7000) * (.6 + .4 * np.sin(2 * np.pi * 7 * t_(e['dur']))), .06), e['t'], 1, .2)
for e in at('clock'):
    for k in range(int(e['dur'] / .1)): add(fx, tick(.1), e['t'] + k * .1, 1, .15)
for e in at('draw'): add(fx, whoosh(.25, .12), e['t'] - .05, 1, -.2)
for e in at('strike'): add(fx, whoosh(.22, .14), e['t'], 1, .3)
for e in at('wedge'): add(fx, whoosh(.3, .05), e['t'] - .05, 1, (e['i'] - 1.5) * .4)
for e in at('limit'): add(fx, norm(click(.7, 1), .2), e['t'], 1, 0)
for e in at('whoosh2'): add(fx, whoosh(.5, .16), e['t'], 1, 0)
for e in at('card'): add(fx, whoosh(.3, .08), e['t'], 1, .3)
add(fx, crash(.07), TAV, 1, 0)
for e in at('doors_close'): add(fx, whoosh(.4, .35), e['t'], 1, 0); add(fx, thump(.5, 60), e['t'] + .3, 1, 0)
for e in at('doors_open'): add(fx, whoosh(.5, .3), e['t'], 1, 0); add(fx, creak(.12), e['t'], 1, .2)
for e in at('bulb'): add(fx, norm(click(.7, 1), .12 if e['t'] < 11 else .2), e['t'], 1, .3)
for e in at('sheen'): add(fx, clink(.2, 4200), e['t'], 1, .3)
for e in at('glass_set'): add(fx, clink(.16, 3000), e['t'] + .3, 1, 0)
add(fx, clink(.22, 3600), 1.15, 1, .25)
for e in at('ice'): add(fx, clink(.25), e['t'] + .2, 1, .1); add(fx, clink(.18, 2700), e['t'] + .32, 1, -.1)
for e in at('leaves'):
    for k in range(10): add(fx, norm(bp(noise(.12), 1500, 6000) * env_exp(.12, .04), .035), e['t'] + k * .04 + .3, 1, .3 * ((k % 3) - 1))
for e in at('sugar'): add(fx, norm(hp(noise(.7), 4000) * np.sin(np.pi * t_(.7) / .7), .05), e['t'], 1, .1)
for e in at('fizz'):
    d = e['dur']; x = hp(noise(d), 3500) * (np.random.default_rng(3).random(int(d * SR)) > .985) * 3 + hp(noise(d), 6000) * .3
    add(fx, norm(x * np.exp(-t_(d) / (d * .7)), .07), e['t'], 1, .1)
for e in at('sea'):
    d = e['dur']; x = lp(noise(d), 700) * (.55 + .45 * np.sin(2 * np.pi * t_(d) / 2.6)); x *= np.minimum(1, t_(d) / .6) * np.minimum(1, (d - t_(d)) / .6)
    add(fx, norm(x, .12), e['t'], 1, 0); add(fx, creak(.08), e['t'] + 1.6, 1, -.3); add(fx, creak(.07), e['t'] + 3.4, 1, .3)
for e in at('book'): add(fx, thump(.35, 90), e['t'], 1, 0); add(fx, whoosh(.3, .08), e['t'] - .1, 1, .2)
for e in at('stir'):
    for k in range(int(e['dur'] / .24)): add(fx, clink(.07 + .03 * (k % 2), 3300 + 500 * (k % 3)), e['t'] + .1 + k * .24, 1, .2 * ((k % 2) * 2 - 1))
for e in at('muddle'):
    for k in range(3): add(fx, thump(.25, 120), e['t'] + k * e['dur'] / 3 + .2, 1, 0); add(fx, norm(bp(noise(.15), 800, 3000) * env_exp(.15, .05), .05), e['t'] + k * e['dur'] / 3 + .22, 1, 0)

for e in at('steam'):   # the machine's steam wand
    d = e['dur']; x = hp(noise(d), 2500) * np.minimum(1, t_(d) / .15) * np.minimum(1, (d - t_(d)) / .4); add(fx, norm(x, .07), e['t'], 1, .2)
for e in at('bean'): add(fx, pop(.22), e['t'], 1, (e['i'] - 1) * .3); add(fx, clink(.08, 1900 + 250 * e['i']), e['t'] + .02, 1, (e['i'] - 1) * .3)

# ---------------- voice ----------------
starts = json.load(open(f'{P}/voix/starts.json'))
voice = np.zeros((N, 2), np.float32)
for lid, t0 in starts.items():
    f = f'{P}/voix/{lid}.wav'
    vo, sr = sf.read(f, dtype='float32')
    assert sr == SR, sr
    if vo.ndim > 1: vo = vo.mean(1)
    vo = hp(vo, 80).astype(np.float32); vo = compress(vo, thr=.18, ratio=3.0)
    vo = vo / (np.sqrt(np.mean(vo[np.abs(vo) > .01] ** 2)) + 1e-9) * .14
    add(voice, vo, t0, 1, 0)

# duck music ~−13 dB under the voice 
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
