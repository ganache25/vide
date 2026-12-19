# Knowtail Deco · demo film « Le Negroni en trois tiers »

One example among many. Don't reuse its story, arc, shots, props or timings.

28.5 s, 1080×1920, 24 fps. The user's own voice-over (French), placed at 2.0 s; subtitles burned in (`subtitles_fr.srt` alongside).

## Story and shots

| Time | Voice | Picture | Native move |
|---|---|---|---|
| 0–3.05 | — (jingle) | The Knowtail ident builds from the centre: arch draws on, the rose coupe rises and fills, wordmark, champagne rule, tagline, fans, sparkle | Ident (§4), sheen |
| 3.05–3.75 | — | The ident splits along the axis into the bar | Threshold doors |
| 3.75–10.45 | « Un tiers de gin… de bitter » | A rocks glass with ice in a stepped arch; three pours (gin clear, vermouth, bitter), each lights one bulb of the 30/60/90 ml gauge; slow push-in | The glass fills · Counted light |
| 7.35–10.45 | « Le Negroni tient en trois gestes… » | "Negroni" title bar unfolds; the half orange drops in and settles | Title architecture |
| 10.45–11.75 | « mais son histoire, elle, a pris des années » | Lacquer door leaves shut, fan at the seam, open on Paris | Threshold doors |
| 11.75–17.75 | « À la fin des années 1920, à Paris… chacune à sa façon » | Generic deco skyline, emerald horizon; 1920 badge; PARIS bulb sign lights one letter per syllable then chases; tilt down to the bar: three different glasses drop in, one per recipe | Counted light |
| 17.75–19.45 | « Il faudra attendre 1947 » | Match cut to a clock dial; music drops out, only the ticks; the counter runs 1920 → 1947 and lands on the word | Dials carry the plot · silence |
| 19.45–23.45 | « …publiés pour la première fois, en Italie » | Pull back to the full Negroni in its arch; 1947 badge; title "Negroni · ITALIE · 1947", sheen on "Italie" | Sheen sweep |
| 23.45–28.5 | « Knowtail. L'atelier du barman. » | The ident leaves close back over the shot; health line; the lights go out to the coupe's last glow | Ident · lights go out |

## Palette (as used)

Ground `#2A0A16` → `#0E0408`; gold `#6B5530 / #C2A06A / #EBD9AE / #FFF6E2`; warm white `#FBF8F6`; rose `#F3D5DD`; ident coupe `#E0607E`;
Negroni `#B3122C` with lit core `#FF6A4D`; vermouth `#8E1B2E`; gin `#BFD8D2` at 30 % opacity; orange `#E8741C / #F59A2B`; lemon `#E9C02C`; Paris horizon emerald `#0C3A2F`.

## Score and sound

Slow foxtrot, 96 bpm, F major: walking jazz bass, piano comping on 2 and 4, brushed snare backbeat; muted trumpet only in the gaps of the voice.
Jingle (0 s and 24.1 s reversed): piano F6/9, clarinet staccato run C4–C5, held F5, glockenspiel "ting" as the coupe fills, piano Fmaj7.
Counted light: one glockenspiel note per bulb (F5 A5 C6, then F5 G5 A5 C6 D6) + a relay click. Silence before 1947: only the dial ticks, then one chord + clarinet on the landing.
Foley (synthesised): pours, ice clinks, orange plop and splash, door whooshes and thumps, creak, ticks, a soft cymbal, glass clinks.
Mix: music ducked ~−9 dB under the voice, foley −6 dB under it; master −14 LUFS, true peak ≤ −1 dBTP.

## Build notes and files

`sh build.sh` (from anywhere; `LIB=` and `OUT=` can be set).

| File | Draws / does |
|---|---|
| `knowtail.js` | palette and fonts (`applyPalette('knowtail' | 'base')`) |
| `glass.js` | `coupe()`, `rocks()`, `lemonTwist()`, `orangeHalf()`: the hero glasses |
| `film.js` | the film: ident, split leaves, door leaves, thirds, Paris, dial, subtitles, `events()`, `texts()` |
| `frames.js` | the two style frames (`?scene=frames.ident` / `frames.hero`, `&pal=base` for the comparison) |
| `engine/` | Art Deco engine (copied; panel and glow colours made settable) |
| `mix.py` | score, foley, voice, ducking and mix |

Checks run: reading time (readcheck: all on-screen text passes), speech-to-text on the final mix (the same words as the raw recording; Whisper mishears the names gin, Negroni and Knowtail on both), −14.1 LUFS, no black frames except the intended last 0.13 s.
