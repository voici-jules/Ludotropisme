import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert';
import {
  demarrer, nouvellePartie, creatureCourante, selectionnerChoix,
  choixSelectionne, peutEvoluer, evoluer, estTerminee, parcoursActuel,
  arbreComplet, estVisiteeId, _resetForTests
} from '../../src/engine/game.js';

// Mock fetch pour retourner nos données de test
const testCreatures = {
  racine: 'poisson',
  creatures: {
    poisson: {
      nom: 'Poisson ancestral',
      periodeNom: 'Dévonien',
      periodeDate: '419 - 359 millions d\'années',
      image: 'img/poisson.png',
      contexte: 'Test contexte',
      problematique: 'Test problematique',
      choix: [
        { texte: 'Vers tiktaalik', destination: 'tiktaalik' },
        { texte: 'Vers coelacanthe', destination: 'coelacanthe' },
        { texte: 'Échec', destination: null, texteEchec: 'Échoué' }
      ]
    },
    tiktaalik: {
      nom: 'Tiktaalik',
      periodeNom: 'Dévonien',
      periodeDate: '419 - 359 millions d\'années',
      image: 'img/tiktaalik.png',
      contexte: 'Test contexte',
      problematique: 'Test problematique',
      choix: [
        { texte: 'Vers ichthyostega', destination: 'ichthyostega' },
        { texte: 'Vers tiktaalik_aval', destination: 'tiktaalik_aval' },
        { texte: 'Échec', destination: null, texteEchec: 'Échoué' }
      ]
    },
    coelacanthe: {
      nom: 'Cœlacanthe',
      periodeNom: 'Carbonifère',
      periodeDate: '359 - 299 millions d\'années',
      image: 'img/coelacanthe.png',
      contexte: 'Test contexte',
      problematique: 'Test problematique',
      choix: []
    },
    ichthyostega: {
      nom: 'Ichthyostega',
      periodeNom: 'Carbonifère',
      periodeDate: '359 - 299 millions d\'années',
      image: 'img/ichthyostega.png',
      contexte: 'Test contexte',
      problematique: 'Test problematique',
      choix: []
    },
    tiktaalik_aval: {
      nom: 'Tiktaalik aval',
      periodeNom: 'Carbonifère',
      periodeDate: '359 - 299 millions d\'années',
      image: 'img/tiktaalik_aval.png',
      contexte: 'Test contexte',
      problematique: 'Test problematique',
      choix: []
    }
  }
};

const originalFetch = globalThis.fetch;
const originalLocalStorage = globalThis.localStorage;

before(() => {
  globalThis.fetch = async (url) => {
    if (url === 'src/data/creatures.json') {
      return {
        ok: true,
        json: async () => testCreatures
      };
    }
    return { ok: false };
  };
  globalThis.localStorage = {
    store: {},
    getItem(key) { return this.store[key] ?? null; },
    setItem(key, value) { this.store[key] = value; },
    removeItem(key) { delete this.store[key]; }
  };
});

after(() => {
  globalThis.fetch = originalFetch;
  globalThis.localStorage = originalLocalStorage;
});

beforeEach(() => {
  _resetForTests();
  globalThis.localStorage.store = {};
});

describe('game.js - moteur', () => {
  it('demarre() charge le jeu et démarre sur la racine', async () => {
    const result = await demarrer();
    assert.strictEqual(result.statut, 'ok');
    assert.strictEqual(result.creature.id, 'poisson');
    assert.strictEqual(result.partieReprise, false);
  });

  it('nouvellePartie() réinitialise sur la racine', async () => {
    await demarrer();
    selectionnerChoix(0);
    await evoluer(); // aller vers tiktaalik (choix 0)
    const avant = creatureCourante();
    assert.strictEqual(avant.id, 'tiktaalik');

    const result = nouvellePartie();
    assert.strictEqual(result.statut, 'ok');
    assert.strictEqual(result.creature.id, 'poisson');
  });

  it('selectionnerChoix(i) puis evoluer() mène à la destination du choix i', async () => {
    await demarrer();
    assert.strictEqual(selectionnerChoix(0), true); // choix 0 = tiktaalik
    assert.strictEqual(choixSelectionne(), 0);

    const result = evoluer();
    assert.strictEqual(result.statut, 'evolution');
    assert.strictEqual(result.creature.id, 'tiktaalik');
    assert.deepStrictEqual(parcoursActuel(), ['poisson', 'tiktaalik']);
  });

  it('evoluer() sans choix sélectionné est refusé', async () => {
    await demarrer();
    const result = evoluer();
    assert.strictEqual(result.statut, 'refus');
    assert.strictEqual(result.raison, 'aucun_choix');
    assert.deepStrictEqual(parcoursActuel(), ['poisson']);
  });

  it('selectionnerChoix(5) renvoie false et ne modifie pas la sélection', async () => {
    await demarrer();
    assert.strictEqual(selectionnerChoix(5), false);
    assert.strictEqual(choixSelectionne(), null);
  });

  it('estTerminee() est vrai sur une fin de branche', async () => {
    await demarrer();
    selectionnerChoix(1); // coelacanthe (fin de branche)
    evoluer();
    assert.strictEqual(estTerminee(), true);
  });

  it('evoluer() sur choix destination null renvoie echec avec texteEchec', async () => {
    await demarrer();
    selectionnerChoix(2); // choix d'échec
    const result = evoluer();
    assert.strictEqual(result.statut, 'echec');
    assert.strictEqual(result.texteEchec, 'Échoué');
    assert.strictEqual(estTerminee(), true);
  });

  it('après un échec, evoluer() refuse tout nouvel appel jusqu\'à nouvellePartie()', async () => {
    await demarrer();
    selectionnerChoix(2);
    evoluer(); // échec
    assert.strictEqual(peutEvoluer(), false);
    const result = evoluer();
    assert.strictEqual(result.statut, 'refus');
    assert.strictEqual(result.raison, 'echec');
  });

  it('peutEvoluer() faux sans choix, vrai après selection, faux après evolution', async () => {
    await demarrer();
    assert.strictEqual(peutEvoluer(), false);
    selectionnerChoix(0);
    assert.strictEqual(peutEvoluer(), true);
    evoluer();
    assert.strictEqual(peutEvoluer(), false);
  });

  it('charger() renvoie null si rien n\'est sauvegardé', async () => {
    const { charger: loadSave } = await import('../../src/engine/save.js');
    assert.strictEqual(loadSave(), null);
  });

  it('parcours dont le dernier id n\'existe pas est ignoré au démarrage', async () => {
    globalThis.localStorage.store.sauvegarde = JSON.stringify({ version: 1, parcours: ['poisson', 'inexistant'] });
    const result = await demarrer();
    assert.strictEqual(result.partieReprise, false);
    assert.strictEqual(result.creature.id, 'poisson');
  });

  it('arbreComplet() retourne l\'arbre avec parentId et enfants', async () => {
    await demarrer();
    const arbre = arbreComplet();
    assert.strictEqual(arbre.id, 'poisson');
    assert.strictEqual(arbre.parentId, null);
    assert.strictEqual(arbre.enfants.length, 2); // tiktaalik, coelacanthe (échec exclu)

    const tiktaalikNode = arbre.enfants.find(n => n.id === 'tiktaalik');
    assert.ok(tiktaalikNode);
    assert.strictEqual(tiktaalikNode.parentId, 'poisson');
    assert.strictEqual(tiktaalikNode.enfants.length, 2);
  });

  it('estVisiteeId(id) true si id dans le parcours', async () => {
    await demarrer();
    selectionnerChoix(0);
    evoluer(); // poisson -> tiktaalik
    assert.strictEqual(estVisiteeId('poisson'), true);
    assert.strictEqual(estVisiteeId('tiktaalik'), true);
    assert.strictEqual(estVisiteeId('ichthyostega'), false);
  });

  it('demarre() renvoie erreur_chargement si JSON invalide', async () => {
    globalThis.fetch = async () => ({ ok: false });
    const result = await demarrer();
    assert.strictEqual(result.statut, 'erreur_chargement');
    globalThis.fetch = originalFetch;
  });
});