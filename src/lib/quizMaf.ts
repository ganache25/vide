// Quiz d'entraînement au MAF Barman 2027. Il ne pioche que dans trois sources :
//   - les 36 cocktails du Socle des cocktails de référence (recettes, verres, méthodes, garnitures, TAV publiés) ;
//   - le dossier « Culture produits » (fiches ABF), via la banque de questions de data/quizMaf ;
//   - le dossier « Histoire du cocktail », via la même banque.
// Seul le thème « Marques partenaires », à part, s'appuie sur des sources publiques (annexe 1 du sujet).

import { COCKTAILS } from '../data/cocktails';
import type { QuestionMaf } from '../data/quizMaf';
import { questionChronologie } from './quizGenere';
import { QUESTIONS_PARTENAIRES } from './quizPartenaires';
import { depuisBanque, melanger, questionSocle, QUESTIONS_HISTOIRE, QUESTIONS_PRODUITS, QUESTIONS_SOCLE, type Question } from './quiz';

export const THEMES_MAF = [
  { v: 'tout', l: 'Tout le programme' },
  { v: 'socle', l: 'Socle' },
  { v: 'produits', l: 'Produits' },
  { v: 'histoire', l: 'Histoire' },
  { v: 'partenaires', l: 'Marques partenaires' },
];

function tirer(banque: QuestionMaf[], nombre: number, theme: string): Question[] {
  return melanger(banque).slice(0, nombre).map((x) => depuisBanque(x, theme));
}

// Socle : questions générées sur les 36 fiches + banque tirée du document (bonnes pratiques, historiques…).
function socle(nombre: number): Question[] {
  const deBanque = tirer(QUESTIONS_SOCLE, Math.floor(nombre / 2), 'socle');
  const res: Question[] = [];
  const vus = new Set<string>();
  let essais = 0;
  while (res.length < nombre - deBanque.length && essais < nombre * 30) {
    essais++;
    const q = questionSocle(COCKTAILS, 'socle');
    if (vus.has(q.enonce) || !q.choix.includes(q.bonne)) continue;
    vus.add(q.enonce);
    res.push({ ...q, source: 'Socle des cocktails de référence' });
  }
  return melanger([...res, ...deBanque]);
}

// Histoire : la banque, plus une ou deux questions de chronologie tirées de la frise.
function histoire(nombre: number): Question[] {
  const chrono = Math.min(2, Math.floor(nombre / 8));
  const vus = new Set<string>();
  const extra: Question[] = [];
  for (let i = 0; i < 10 && extra.length < chrono; i++) {
    const q = depuisBanque(questionChronologie(), 'histoire', false);
    if (!vus.has(q.enonce)) (vus.add(q.enonce), extra.push(q));
  }
  return melanger([...tirer(QUESTIONS_HISTOIRE, nombre - extra.length, 'histoire'), ...extra]);
}

export function genererQuizMaf(theme: string, nombre: number): Question[] {
  if (theme === 'socle') return socle(nombre);
  if (theme === 'produits') return tirer(QUESTIONS_PRODUITS, nombre, 'produits');
  if (theme === 'histoire') return histoire(nombre);
  if (theme === 'partenaires') return tirer(QUESTIONS_PARTENAIRES, nombre, 'partenaires');
  // Tout le programme : un tiers de chaque partie des dossiers (les partenaires restent un thème à part).
  const n = Math.ceil(nombre / 3);
  return melanger([...socle(n), ...tirer(QUESTIONS_PRODUITS, n, 'produits'), ...histoire(n)]).slice(0, nombre);
}

export const TAILLE_BANQUE = {
  socle: COCKTAILS.length,
  socleBanque: QUESTIONS_SOCLE.length,
  produits: QUESTIONS_PRODUITS.length,
  histoire: QUESTIONS_HISTOIRE.length,
  partenaires: QUESTIONS_PARTENAIRES.length,
};
