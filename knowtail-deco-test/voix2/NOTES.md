# Voix off synthétique (version longue)

- Voix : Kokoro `ff_siwis` (française, hors ligne), abaissée d'environ 200 Hz à environ 130 Hz
  (voix enregistrée de référence : 108 Hz), avec le timbre retouché :
  `rubberband=pitch=0.88:formant=shifted:pitchq=quality,rubberband=pitch=0.7045:formant=preserved:pitchq=quality,aresample=48000`
- Pourquoi cette voix : c'était le réglage le plus proche de la voix enregistrée tout en restant compréhensible.
  Les voix masculines anglaises de Kokoro lisant du français déforment trop les mots, et edge-tts n'est pas joignable depuis cette session.
- `lines.json` : `text` = l'orthographe des sous-titres, `say` = l'orthographe phonétique lue par la voix (djinne, vermoutte, chortt drinnk, Nôtéïle…).
- `starts.json` : le moment du film où chaque réplique commence.
- Cette voix n'est plus utilisée par le film : il utilise maintenant la voix ElevenLabs de voix3/. `words_padded.json` : les mots transcrits par Whisper (0,6 s de silence en tête).
- Point faible connu : « Knowtail » est entendu « Nottale » ; le nom est écrit à l'écran.
