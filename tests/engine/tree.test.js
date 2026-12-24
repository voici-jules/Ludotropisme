import { describe, it } from 'node:test';
import assert from 'node:assert';
import { construireArbreComplet, estVisitee } from '../../src/engine/tree.js';

const creatures = {
  racine: { nom: 'Racine', choix: [{ destination: 'a' }, { destination: 'b' }, { destination: null }] },
  a: { nom: 'A', choix: [{ destination: 'a1' }, { destination: 'a2' }, { destination: 'a3' }] },
  b: { nom: 'B', choix: [] },
  a1: { nom: 'A1', choix: [] },
  a2: { nom: 'A2', choix: [] },
  a3: { nom: 'A3', choix: [] }
};

describe('tree.js', () => {
  it('construireArbreComplet construit l\'arbre avec parentId et enfants imbriqués', () => {
    const arbre = construireArbreComplet(creatures, 'racine');
    assert.strictEqual(arbre.id, 'racine');
    assert.strictEqual(arbre.parentId, null);
    assert.strictEqual(arbre.enfants.length, 2);

    const enfantA = arbre.enfants.find(e => e.id === 'a');
    assert.ok(enfantA);
    assert.strictEqual(enfantA.parentId, 'racine');
    assert.strictEqual(enfantA.enfants.length, 3);

    const enfantB = arbre.enfants.find(e => e.id === 'b');
    assert.ok(enfantB);
    assert.strictEqual(enfantB.parentId, 'racine');
    assert.strictEqual(enfantB.enfants.length, 0);
  });

  it('estVisitee retourne true si l\'id est dans le parcours', () => {
    assert.strictEqual(estVisitee(['racine', 'a', 'a1'], 'a'), true);
    assert.strictEqual(estVisitee(['racine', 'a', 'a1'], 'a1'), true);
    assert.strictEqual(estVisitee(['racine', 'a', 'a1'], 'racine'), true);
  });

  it('estVisitee retourne false si l\'id n\'est pas dans le parcours', () => {
    assert.strictEqual(estVisitee(['racine', 'a'], 'b'), false);
    assert.strictEqual(estVisitee(['racine'], 'a'), false);
    assert.strictEqual(estVisitee([], 'racine'), false);
  });
});