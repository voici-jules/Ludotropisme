const STORAGE_KEY = 'sauvegarde';

export function sauvegarder(parcours) {
  try {
    const data = { version: 1, parcours };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (erreur) {
    console.warn('Sauvegarde impossible :', erreur);
  }
}

export function charger() {
  try {
    const texte = localStorage.getItem(STORAGE_KEY);
    if (!texte) return null;
    const data = JSON.parse(texte);
    if (data && Array.isArray(data.parcours)) {
      return data.parcours;
    }
    return null;
  } catch (erreur) {
    console.warn('Chargement sauvegarde impossible :', erreur);
    return null;
  }
}

export function effacer() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (erreur) {
    console.warn('Effacement impossible :', erreur);
  }
}