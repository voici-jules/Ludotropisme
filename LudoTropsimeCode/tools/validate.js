import fs from 'fs';
import path from 'path';

const DEFAULT_FILE = path.resolve('src/data/creatures.json');

function load(filePath) {
  const text = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(text);
}

function checkRule1(data, errors) {
  if (!data.creatures[data.racine]) {
    errors.push({ rule: 1, id: data.racine, message: `Racine "${data.racine}" absente de creatures` });
  }
}

function checkRule2(data, errors) {
  for (const [id, creature] of Object.entries(data.creatures)) {
    for (const choix of creature.choix) {
      if (choix.destination !== null && !data.creatures[choix.destination]) {
        errors.push({ rule: 2, id, message: `Destination "${choix.destination}" inexistante` });
      }
    }
  }
}

function checkRule3(data, errors) {
  const reachable = new Set();
  function walk(id) {
    if (reachable.has(id)) return;
    reachable.add(id);
    for (const choix of data.creatures[id]?.choix ?? []) {
      if (choix.destination) walk(choix.destination);
    }
  }
  walk(data.racine);
  for (const id of Object.keys(data.creatures)) {
    if (!reachable.has(id)) {
      errors.push({ rule: 3, id, message: `Inatteignable depuis la racine` });
    }
  }
}

function checkRule4(data, errors) {
  const parents = new Map();
  for (const [id, creature] of Object.entries(data.creatures)) {
    for (const choix of creature.choix) {
      if (choix.destination) {
        if (parents.has(choix.destination)) {
          errors.push({ rule: 4, id: choix.destination, message: `Deux parents : ${parents.get(choix.destination)} et ${id}` });
        } else {
          parents.set(choix.destination, id);
        }
      }
    }
  }
}

function checkRule5(data, errors) {
  const visited = new Set();
  const stack = new Set();
  function dfs(id) {
    if (stack.has(id)) {
      errors.push({ rule: 5, id, message: `Cycle détecté` });
      return;
    }
    if (visited.has(id)) return;
    stack.add(id);
    visited.add(id);
    for (const choix of data.creatures[id]?.choix ?? []) {
      if (choix.destination) dfs(choix.destination);
    }
    stack.delete(id);
  }
  dfs(data.racine);
}

function checkRule6(data, errors) {
  const noms = new Map();
  for (const [id, creature] of Object.entries(data.creatures)) {
    if (noms.has(creature.nom)) {
      errors.push({ rule: 6, id, message: `Nom dupliqué : "${creature.nom}" (aussi sur ${noms.get(creature.nom)})` });
    } else {
      noms.set(creature.nom, id);
    }
  }
}

function checkRule7(data, errors) {
  const images = new Map();
  for (const [id, creature] of Object.entries(data.creatures)) {
    const img = creature.image;
    if (images.has(img)) {
      errors.push({ rule: 7, id, message: `Image partagée avec ${images.get(img)} : ${img}` });
    } else {
      images.set(img, id);
    }
    const fullPath = path.resolve(img);
    if (!fs.existsSync(fullPath)) {
      errors.push({ rule: 7, id, message: `Fichier image introuvable : ${img}` });
    }
  }
}

function checkRule8(data, errors) {
  for (const [id, creature] of Object.entries(data.creatures)) {
    const n = creature.choix.length;
    if (n === 0) continue;
    if (n !== 3) {
      errors.push({ rule: 8, id, message: `Nombre de choix invalide : ${n} (attendu 3 ou 0)` });
    }
  }
}

function checkRule9(data, errors) {
  const required = ['nom', 'periodeNom', 'periodeDate', 'image', 'contexte', 'problematique'];
  for (const [id, creature] of Object.entries(data.creatures)) {
    for (const field of required) {
      if (!creature[field] || creature[field].trim() === '') {
        errors.push({ rule: 9, id, message: `Champ obligatoire manquant ou vide : ${field}` });
      }
    }
    for (const choix of creature.choix) {
      if (choix.destination === null && (!choix.texteEchec || choix.texteEchec.trim() === '')) {
        errors.push({ rule: 9, id, message: `Choix d'échec sans texteEchec` });
      }
    }
  }
}

function checkRule10(data, errors) {
  const periodes = new Map();
  for (const [id, creature] of Object.entries(data.creatures)) {
    const key = creature.periodeNom;
    if (periodes.has(key)) {
      if (periodes.get(key) !== creature.periodeDate) {
        errors.push({ rule: 10, id, message: `periodeDate incohérente pour "${key}" : "${creature.periodeDate}" (attendu "${periodes.get(key)}")` });
      }
    } else {
      periodes.set(key, creature.periodeDate);
    }
  }
}

function main() {
  const filePath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_FILE;
  let data;
  try {
    data = load(filePath);
  } catch (e) {
    console.error('Erreur de lecture JSON :', e.message);
    process.exit(1);
  }

  const errors = [];
  checkRule1(data, errors);
  checkRule2(data, errors);
  checkRule3(data, errors);
  checkRule4(data, errors);
  checkRule5(data, errors);
  checkRule6(data, errors);
  checkRule7(data, errors);
  checkRule8(data, errors);
  checkRule9(data, errors);
  checkRule10(data, errors);

  if (errors.length === 0) {
    console.log('✓ Validation OK — aucune erreur');
    process.exit(0);
  }

  console.log(`✗ ${errors.length} erreur(s) :`);
  for (const e of errors) {
    console.log(`  [Règle ${e.rule}] ${e.id} : ${e.message}`);
  }
  process.exit(1);
}

main();