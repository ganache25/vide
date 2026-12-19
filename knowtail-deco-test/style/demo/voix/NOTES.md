# Voix off enregistrée

- `vo-original.m4a` : fichier envoyé (AAC 48 kHz mono, 26,2 s). `vo.wav` : la même chose en WAV pour le mixage.
- Niveau : −24,4 LUFS intégré, crête −3 dBFS, bruit de fond vers −63 dB : propre, rien à nettoyer.
- Parole de 2,20 s à 23,88 s (21,7 s).
- `words.json` : temps de chaque mot (faster-whisper small, fr). Whisper a mal entendu les noms propres (« Djin » pour gin, « négonithia » pour Negroni tient, « Nautel » pour Knowtail) : le texte juste est dans `cues.json`.
- Écart avec le texte écrit : « Il faudra attendre » au lieu de « Il faut attendre ». Les sous-titres suivent ce qui est dit.
