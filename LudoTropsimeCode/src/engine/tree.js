export function construireArbreComplet(creatures, racine) {
  function buildNode(id) {
    const creature = creatures[id];
    if (!creature) return null;
    const enfants = [];
    for (const choix of creature.choix) {
      if (choix.destination) {
        const child = buildNode(choix.destination);
        if (child) enfants.push(child);
      }
    }
    return {
      id,
      nom: creature.nom,
      parentId: null,
      enfants
    };
  }

  const root = buildNode(racine);
  if (!root) return null;

  function setParents(node, parentId = null) {
    node.parentId = parentId;
    for (const enfant of node.enfants) {
      setParents(enfant, node.id);
    }
  }
  setParents(root);

  return root;
}

export function estVisitee(parcours, id) {
  return parcours.includes(id);
}