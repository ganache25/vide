import { THEMES_MAF, TAILLE_BANQUE, genererQuizMaf } from '../../lib/quizMaf';
import { QuizEcran } from './quiz';

export default function QuizMaf() {
  return (
    <QuizEcran
      themes={THEMES_MAF}
      generer={genererQuizMaf}
      nombres={['10', '20', '40', '60']}
      surtitre="Entraînement MAF Barman 2027"
      titre="Quiz MAF"
      texte={`Uniquement le programme : les ${TAILLE_BANQUE.socle} cocktails du socle et ${TAILLE_BANQUE.socleBanque} questions sur le reste du document, ${TAILLE_BANQUE.produits} questions sur les fiches produits de l’ABF et ${TAILLE_BANQUE.histoire} sur l’histoire du cocktail. Les choix proposés changent à chaque partie, avec quelques questions en vrai ou faux.`}
      mention="Sources : Socle des cocktails de référence (édition 2025) ; dossier « Culture produits » (fiches ABF, 2020) ; dossier « Histoire du cocktail ». Les points que ces dossiers signalent comme douteux ou corrigés depuis ne sont pas interrogés. Chaque correction indique sa source."
    />
  );
}
