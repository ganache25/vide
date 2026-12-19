# Voix off ElevenLabs (version longue)

- Source : `vo-elevenlabs.mp3` (voix « Peter – Narrator », générée par l'utilisateur sur ElevenLabs), 62,9 s ; `vo.wav` en est la conversion à 48 kHz mono.
- La source est découpée en 13 répliques (`a.wav` … `g1.wav`) aux silences entre les phrases.
- `starts.json` : le moment du film où chaque réplique commence.
- `film_words.json` : les mots transcrits par Whisper, en temps du film ; tous les temps forts de film2.js et les sous-titres en viennent.
- `temp/h1.wav`–`temp/h3.wav` : voix de synthèse provisoire pour la légende de Florence. mix2.py prend `voix3/h1.wav` (etc.) dès que ces fichiers existent.
- `starts_base.json` : les débuts des répliques sans la légende ; `starts.json` : avec la légende (les répliques à partir de c1 sont décalées de 19,2 s).
