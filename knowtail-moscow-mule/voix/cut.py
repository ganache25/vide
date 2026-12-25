# Cuts the ElevenLabs take (vo.wav) and the two re-recorded lines (retake.wav) into phrases, and places them in film time.
import soundfile as sf, numpy as np, json, os
P = os.path.dirname(os.path.abspath(__file__))
src = {'v': sf.read(f'{P}/vo.wav')[0], 'r': sf.read(f'{P}/retake.wav')[0]}; SR = 48000
W = {'v': json.load(open(f'{P}/words_source.json')), 'r': json.load(open(f'{P}/words_retake.json'))}
# id, source, first word, next word (or None = end), gap before (s)
SEG = [('A1','v',0,1.8,0),('A2','v',1.8,2.76,.45),('A3','v',2.76,4.4,.45),
 ('B1','r',0,2.73,.75),('B2','r',2.73,4.226,.3),
 ('C1','v',8.14,10.82,1.15),('C2','v',10.82,14.42,.3),('D1','v',14.42,17.54,.6),('D2','v',17.54,20.06,.3),
 ('E1','v',20.06,24.34,.6),('F1','v',24.34,25.52,1.35),('F2','v',25.52,26.98,.4),('F3','v',26.98,28.58,.25),
 ('G1','v',28.58,33.18,.85),('G2','v',33.18,36.34,.35),
 ('H1','v',36.34,37.96,1.25),('H2','v',37.96,40.08,.4),('I1','v',40.08,41.38,1.25),('I2','v',41.38,42.64,.4),
 ('J1','r',4.226,5.584,1.25),('J2','r',5.584,None,.35),
 ('K1','v',46.34,48.0,1.25),('K2','v',48.0,52.36,.4),('L1','v',52.36,56.54,.45),
 ('M1','v',56.54,57.42,1.35),('M2','v',57.42,58.86,.3),('M3','v',58.86,60.1,.3),('M4','v',60.1,61.22,.3),
 ('N1','v',61.22,65.54,.75),('O1','v',65.54,66.28,1.9),('O2','v',66.28,None,.35)]
def rms(x, n=int(.008*SR)): return np.sqrt(np.convolve(x**2, np.ones(n)/n, 'same'))
R = {k: rms(x) for k, x in src.items()}
def near(k, t): return min(range(len(W[k])), key=lambda i: abs(W[k][i]['t0']-t))
def cut(k, t):   # quietest instant around the join
    if t is None: return len(src[k])/SR
    if t <= 0: return 0.
    i = near(k, t); a = int((W[k][i]['t0']-.28)*SR); b = int((W[k][i]['t0']+.14)*SR)
    j = a+int(np.argmin(np.convolve(R[k][a:b], np.ones(480)/480, 'same')[240:-240]))+240
    return j/SR
out, starts, end = {}, {}, 3.6
for n, k, a, b, gap in SEG:
    c0, c1 = cut(k, a), cut(k, b); s = src[k][int(c0*SR):int(c1*SR)].copy(); f = int(.006*SR)
    s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    e = R[k][int(c0*SR):int(c1*SR)] > 10**(-40/20); on = np.argmax(e)/SR; off = (len(e)-np.argmax(e[::-1]))/SR
    st = end+gap-on; i0 = near(k, a); i1 = near(k, b) if b is not None else len(W[k])
    ws = [{'w': w['w'], 't': round(max(st+on, st+w['t0']-c0), 2)} for w in W[k][i0:i1]]
    sf.write(f'{P}/{n}.wav', s.astype(np.float32), SR); starts[n] = round(st, 3); end = st+off
    out[n] = {'speech': [round(st+on, 2), round(end, 2)], 'words': ws}
    print(n, out[n]['speech'], 'join %.0f dB' % (20*np.log10(R[k][max(0,int(c0*SR))]+1e-9)), ' '.join(f"{w['w']}@{w['t']:.2f}" for w in ws))
json.dump(starts, open(f'{P}/starts.json','w'), indent=1); json.dump(out, open(f'{P}/film_words.json','w'), ensure_ascii=False, indent=0)
