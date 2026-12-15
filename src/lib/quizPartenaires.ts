// Questions du thème « Marques partenaires » du quiz MAF : celles rédigées pour chaque partenaire,
// plus des questions générées depuis leurs dates clés et leurs portefeuilles de marques.

import { PARTENAIRES, SOURCE_PARTENAIRES } from '../data/partenaires';
import type { QuestionMaf } from '../data/quizMaf';

const melange = <T,>(t: T[]) => [...t].sort(() => Math.random() - 0.5);
const mots = (s: string) => s.toLowerCase().split(/[^a-zà-ÿ0-9]+/).filter((m) => m.length > 2);

// Partenaires dont les marques forment un vrai portefeuille, utilisables en « quelle maison possède… ».
const GROUPES = ['bacardi-martini', 'bardinet-martiniquaise', 'campari', 'pernod-ricard', 'remy-cointreau', 'spiribam', 'peureux', 'pages-vedrenne'];

function deMarques(): QuestionMaf[] {
  const groupes = PARTENAIRES.filter((p) => GROUPES.includes(p.id));
  const res: QuestionMaf[] = [];
  for (const p of groupes) {
    for (const m of p.marques) {
      // Une marque qui porte le nom du groupe donnerait la réponse.
      if (mots(m.nom).some((x) => mots(p.nom).includes(x))) continue;
      const autres = groupes.filter((g) => g !== p && !g.marques.some((b) => b.nom === m.nom)).map((g) => g.nom);
      res.push({
        sujet: 'partenaires',
        source: SOURCE_PARTENAIRES,
        enonce: `Quel partenaire du MAF 2027 commercialise la marque ${m.nom} ?`,
        bonne: p.nom,
        faux: melange(autres).slice(0, 5),
        explication: `${m.nom} : ${m.texte}`,
      });
    }
  }
  return res;
}

function deDates(): QuestionMaf[] {
  const annees = [...new Set(PARTENAIRES.flatMap((p) => p.dates.map(([a]) => a)))];
  return PARTENAIRES.flatMap((p) =>
    p.dates.map(([annee, evenement]) => {
      // Leurres proches : des années de la même époque.
      const proches = annees
        .filter((a) => a !== annee)
        .sort((a, b) => Math.abs(+a - +annee) - Math.abs(+b - +annee))
        .slice(0, 6);
      return {
        sujet: p.id,
        source: SOURCE_PARTENAIRES,
        enonce: `En quelle année ? ${evenement}.`,
        bonne: annee,
        faux: proches,
      };
    }),
  );
}

function rediges(): QuestionMaf[] {
  return PARTENAIRES.flatMap((p) =>
    p.questions.map(([enonce, bonne, faux]) => ({ sujet: p.id, source: SOURCE_PARTENAIRES, enonce, bonne, faux })),
  );
}

// Sans doublon d'énoncé : la question rédigée prime sur la générée.
export const QUESTIONS_PARTENAIRES: QuestionMaf[] = (() => {
  const vus = new Set<string>();
  return [...rediges(), ...deDates(), ...deMarques()].filter((x) => !vus.has(x.enonce) && vus.add(x.enonce));
})();
