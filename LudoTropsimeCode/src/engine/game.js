import { sauvegarder, charger, effacer } from './save.js';
import { construireArbreComplet, estVisitee } from './tree.js';

let creatures = null;
let racine = null;
let parents = null;
let parcours = [];
let selection = null;
let enEchec = false;
let terminee = false;

function construireParents() {
  const table = new Map();
  for (const [id, creature] of Object.entries(creatures)) {
    for (const choix of creature.choix) {
      if (choix.destination) {
        table.set(choix.destination, id);
      }
    }
  }
  return table;
}

function formaterCreature(id) {
  const creature = creatures[id];
  return {
    id,
    nom: creature.nom,
    periodeNom: creature.periodeNom,
    periodeDate: creature.periodeDate,
    image: creature.image,
    contexte: creature.contexte,
    problematique: creature.problematique,
    choix: creature.choix.map((c, index) => ({ index, texte: c.texte })),
    estFinDeBranche: creature.choix.length === 0
  };
}

export async function demarrer() {
  try {
    const response = await fetch('src/data/creatures.json');
    if (!response.ok) throw new Error('Fichier introuvable');
    const data = await response.json();
    creatures = data.creatures;
    racine = data.racine;
    if (!creatures[racine]) throw new Error('Racine invalide');
    parents = construireParents();
  } catch (erreur) {
    return { statut: 'erreur_chargement' };
  }

  const sauvegarde = charger();
  let partieReprise = false;

  if (sauvegarde && sauvegarde.length > 0) {
    const dernierId = sauvegarde[sauvegarde.length - 1];
    if (creatures[dernierId]) {
      parcours = [...sauvegarde];
      partieReprise = true;
    } else {
      parcours = [racine];
    }
  } else {
    parcours = [racine];
  }

  selection = null;
  enEchec = false;
  terminee = parcours.length > 0 && creatures[parcours[parcours.length - 1]].choix.length === 0;

  return {
    statut: 'ok',
    creature: formaterCreature(parcours[parcours.length - 1]),
    partieReprise
  };
}

export function nouvellePartie() {
  parcours = [racine];
  selection = null;
  enEchec = false;
  terminee = false;
  return { statut: 'ok', creature: formaterCreature(racine) };
}

export function creatureCourante() {
  const id = parcours[parcours.length - 1];
  return formaterCreature(id);
}

export function selectionnerChoix(index) {
  if (index < 0 || index > 2) return false;
  if (enEchec || terminee) return false;
  const creature = creatures[parcours[parcours.length - 1]];
  if (creature.choix.length === 0) return false;
  if (index >= creature.choix.length) return false;
  selection = index;
  return true;
}

export function choixSelectionne() {
  return selection;
}

export function peutEvoluer() {
  if (enEchec || terminee) return false;
  if (selection === null) return false;
  const creature = creatures[parcours[parcours.length - 1]];
  if (creature.choix.length === 0) return false;
  return true;
}

export function evoluer() {
  if (!peutEvoluer()) {
    let raison = 'aucun_choix';
    if (terminee) raison = 'fin_de_branche';
    else if (enEchec) raison = 'echec';
    return { statut: 'refus', raison };
  }

  const creatureActuelle = creatures[parcours[parcours.length - 1]];
  const choix = creatureActuelle.choix[selection];

  if (choix.destination === null) {
    enEchec = true;
    effacer();
    return {
      statut: 'echec',
      texteEchec: choix.texteEchec,
      creature: formaterCreature(parcours[parcours.length - 1])
    };
  }

  const destinationId = choix.destination;
  parcours.push(destinationId);
  sauvegarder(parcours);
  selection = null;

  const nouvelleCreature = creatures[destinationId];
  terminee = nouvelleCreature.choix.length === 0;

  return {
    statut: 'evolution',
    creature: formaterCreature(destinationId)
  };
}

export function estTerminee() {
  return terminee || enEchec;
}

export function parcoursActuel() {
  return [...parcours];
}

export function arbreComplet() {
  return construireArbreComplet(creatures, racine);
}

export function estVisiteeId(id) {
  return estVisitee(parcours, id);
}

export function toutesEspeces() {
  return Object.entries(creatures).map(([id, creature]) => ({
    id,
    nom: creature.nom,
    periodeNom: creature.periodeNom
  }));
}

export function _resetForTests() {
  creatures = null;
  racine = null;
  parents = null;
  parcours = [];
  selection = null;
  enEchec = false;
  terminee = false;
}