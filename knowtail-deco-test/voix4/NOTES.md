# Voix off ElevenLabs, prise complète (utilisée par le film)

- Source : `vo-elevenlabs.mp3`, la prise complète de 80,6 s fournie par l'utilisateur (« VO_Negroni »). `vo.wav` en est la conversion à 48 kHz mono.
- La source est découpée en 16 répliques (`a.wav` … `g1.wav`, dont h1–h3 pour la légende de Florence) aux silences entre les phrases.
- `starts.json` : le moment du film où chaque réplique commence.
- `film_words.json` : les mots transcrits par Whisper, en temps du film.
- `warp.json` : des paires [temps du film, temps de la timeline de film2.js]. Elles font tomber chaque temps fort, calé sur la prise précédente (voix3), sur le même mot de cette prise. Le mixage (mix2.py) applique la même correction.
