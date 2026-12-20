# Méthode · une vidéo cocktail Knowtail

1. **Le cocktail** : l'utilisateur donne le nom du cocktail.
2. **Le texte** : Claude écrit la voix off, une phrase par ligne, numérotées. Les faits viennent des données de l'app (`src/data/cocktails.ts`, `guide.ts`, `materiel.ts`). Structure :
   - ouverture sur les ingrédients ;
   - histoire : la légende la plus connue, puis l'histoire documentée ;
   - catégorie, type, verrerie, technique, équilibre ;
   - résultat, avec le degré d'alcool ;
   - signature « Knowtail. L'atelier du barman. ».
3. **L'audio** : l'utilisateur génère une prise complète sur ElevenLabs (voix « Peter – Narrator ») et l'envoie.
4. **La vidéo, d'un coup** :
   - style Knowtail Deco, format 9:16 ;
   - le nom du cocktail à l'écran dès la première image, et pendant toute l'ouverture, pour retenir les gens ;
   - la prise découpée aux silences, mots repérés avec Whisper ;
   - chaque animation et chaque sous-titre calés sur leur mot ;
   - musique et bruitages, mixage à −14 LUFS, mention santé à la fin ;
   - vérifications : lisibilité, transcription du mixage, écrans noirs ;
   - livraison du mp4 et du .srt, puis commit et push.

Modèle : le Negroni (`film2.js`, `mix2.py`, `build2.sh`, `voix4/`).
