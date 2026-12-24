import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { sauvegarder, charger, effacer } from '../../src/engine/save.js';

const originalLocalStorage = globalThis.localStorage;

beforeEach(() => {
  globalThis.localStorage = {
    store: {},
    getItem(key) { return this.store[key] ?? null; },
    setItem(key, value) { this.store[key] = value; },
    removeItem(key) { delete this.store[key]; }
  };
});

afterEach(() => {
  globalThis.localStorage = originalLocalStorage;
});

describe('save.js', () => {
  it('sauvegarder puis charger retourne le parcours', () => {
    sauvegarder(['poisson', 'tiktaalik']);
    const result = charger();
    assert.deepStrictEqual(result, ['poisson', 'tiktaalik']);
  });

  it('charger sans sauvegarde retourne null', () => {
    const result = charger();
    assert.strictEqual(result, null);
  });

  it('effacer supprime la sauvegarde', () => {
    sauvegarder(['poisson']);
    effacer();
    assert.strictEqual(charger(), null);
  });

  it('JSON invalide dans localStorage retourne null', () => {
    globalThis.localStorage.store.sauvegarde = 'pas du json';
    assert.strictEqual(charger(), null);
  });

  it('sauvegarde avec version et parcours valide', () => {
    globalThis.localStorage.store.sauvegarde = JSON.stringify({ version: 1, parcours: ['poisson', 'coelacanthe'] });
    assert.deepStrictEqual(charger(), ['poisson', 'coelacanthe']);
  });

  it('sauvegarde sans version (ancien format) retourne null', () => {
    globalThis.localStorage.store.sauvegarde = JSON.stringify(['poisson']);
    assert.strictEqual(charger(), null);
  });

  it('try/catch sur localStorage indisponible', () => {
    globalThis.localStorage = {
      getItem() { throw new Error('unavailable'); },
      setItem() { throw new Error('unavailable'); },
      removeItem() { throw new Error('unavailable'); }
    };
    assert.doesNotThrow(() => sauvegarder(['poisson']));
    assert.doesNotThrow(() => charger());
    assert.doesNotThrow(() => effacer());
    assert.strictEqual(charger(), null);
  });
});