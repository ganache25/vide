// Quiz d'entraînement au MAF Barman 2027. Il ne pioche que dans trois sources :
//   - les 36 cocktails du Socle des cocktails de référence (recettes, verres, méthodes, garnitures, TAV publiés) ;
//   - le dossier « Culture produits » (fiches ABF), via la banque de questions de data/quizMaf ;
//   - le dossier « Histoire du cocktail », via la même banque.

import { COCKTAILS } from '../data/cocktails';
import { BANQUE_HISTOIRE, BANQUE_PRODUITS, LIENS_SUJETS, NOMS_SUJETS, type QuestionMaf } from '../data/quizMaf';
import { melanger, questionSocle, type Question } from './quiz';

export const THEMES_MAF = [
  { v: 'tout', l: 'Tout le programme' },
  { v: 'socle', l: 'Socle' },
  { v: 'produits', l: 'Produits' },
  { v: 'histoire', l: 'Histoire' },
];

const versQuestion = (x: QuestionMaf, theme: string): Question => ({
  theme,
  enonce: x.enonce,
  bonne: x.bonne,
  choix: melanger([x.bonne, ...melanger(x.faux).slice(0, 3)]),
  sujet: NOMS_SUJETS[x.sujet] ?? x.sujet,
  lien: LIENS_SUJETS[x.sujet] ?? '',
  source: x.source,
  explication: x.explication,
});

function tirer(banque: QuestionMaf[], nombre: number, theme: string): Question[] {
  return melanger(banque).slice(0, nombre).map((x) => versQuestion(x, theme));
}

function socle(nombre: number): Question[] {
  const res: Question[] = [];
  const vus = new Set<string>();
  let essais = 0;
  while (res.length < nombre && essais < nombre * 30) {
    essais++;
    const q = questionSocle(COCKTAILS, 'socle');
    if (vus.has(q.enonce) || !q.choix.includes(q.bonne)) continue;
    vus.add(q.enonce);
    res.push({ ...q, source: 'Socle des cocktails de référence' });
  }
  return res;
}

export function genererQuizMaf(theme: string, nombre: number): Question[] {
  if (theme === 'socle') return socle(nombre);
  if (theme === 'produits') return tirer(BANQUE_PRODUITS, nombre, 'produits');
  if (theme === 'histoire') return tirer(BANQUE_HISTOIRE, nombre, 'histoire');
  // Tout le programme : un tiers de chaque partie.
  const n = Math.ceil(nombre / 3);
  return melanger([...socle(n), ...tirer(BANQUE_PRODUITS, n, 'produits'), ...tirer(BANQUE_HISTOIRE, n, 'histoire')]).slice(0, nombre);
}

export const TAILLE_BANQUE = { socle: COCKTAILS.length, produits: BANQUE_PRODUITS.length, histoire: BANQUE_HISTOIRE.length };
