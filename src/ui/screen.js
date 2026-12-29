import {
  demarrer, nouvellePartie, creatureCourante, selectionnerChoix,
  choixSelectionne, peutEvoluer, evoluer, estTerminee,
  parcoursActuel, arbreComplet, estVisiteeId, toutesEspeces
} from '../engine/game.js';

let sidebarCollapsed = false;

function basculerSidebar() {
  console.log('basculerSidebar called');
  const sidebar = document.querySelector('.sidebar-left');
  const appLayout = document.querySelector('.app-layout');
  const btn = document.getElementById('btn-toggle-sidebar');
  const btnText = btn ? btn.querySelector('p') : null;

  if (sidebar && appLayout) {
    sidebarCollapsed = !sidebarCollapsed;
    sidebar.classList.toggle('collapsed', sidebarCollapsed);
    appLayout.classList.toggle('sidebar-collapsed', sidebarCollapsed);
    if (btnText) {
      btnText.textContent = sidebarCollapsed ? 'Afficher panneau' : 'Plein écran';
    }
    console.log('Sidebar toggled, collapsed:', sidebarCollapsed);
  } else {
    console.log('Elements not found:', { sidebar: !!sidebar, appLayout: !!appLayout });
  }
}

// Attacher l'event listener immédiatement (module scripts sont deferred, DOM déjà prêt)
const btnToggleSidebarEarly = document.getElementById('btn-toggle-sidebar');
if (btnToggleSidebarEarly && !btnToggleSidebarEarly.dataset.handlerAttached) {
  btnToggleSidebarEarly.addEventListener('click', basculerSidebar);
  btnToggleSidebarEarly.dataset.handlerAttached = 'true';
  console.log('Sidebar toggle listener attached at module load');
}

// Fallback sur DOMContentLoaded au cas où
document.addEventListener('DOMContentLoaded', () => {
  const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
  if (btnToggleSidebar && !btnToggleSidebar.dataset.handlerAttached) {
    btnToggleSidebar.addEventListener('click', basculerSidebar);
    btnToggleSidebar.dataset.handlerAttached = 'true';
    console.log('Sidebar toggle listener attached on DOMContentLoaded');
  }
});

// Overlay redémarrer
function basculerOverlayRestart() {
  const overlay = document.getElementById('overlay-restart');
  if (overlay) {
    overlay.hidden = !overlay.hidden;
  }
}

function fermerOverlayRestart() {
  const overlay = document.getElementById('overlay-restart');
  if (overlay) overlay.hidden = true;
}

function confirmerRestart() {
  console.log('confirmerRestart called');
  try {
    const result = nouvellePartie(); // synchrone
    console.log('nouvellePartie result:', result);
    if (result && result.creature) {
      afficherCreature(result.creature);
      afficherArbre();
      afficherEspeces();
      afficherStats();
    }
    console.log('Closing overlay...');
    fermerOverlayRestart();
  } catch (e) {
    console.error('Erreur dans confirmerRestart:', e);
    fermerOverlayRestart(); // ferme quand même en cas d'erreur
  }
}

// Attacher l'event listener pour l'overlay redémarrer (bouton principal)
const btnOverlayRestartEarly = document.getElementById('btn-overlay-restart');
if (btnOverlayRestartEarly && !btnOverlayRestartEarly.dataset.handlerAttached) {
  btnOverlayRestartEarly.addEventListener('click', basculerOverlayRestart);
  btnOverlayRestartEarly.dataset.handlerAttached = 'true';
  console.log('Overlay restart listener attached at module load');
}

document.addEventListener('DOMContentLoaded', () => {
  const btnOverlayRestart = document.getElementById('btn-overlay-restart');
  if (btnOverlayRestart && !btnOverlayRestart.dataset.handlerAttached) {
    btnOverlayRestart.addEventListener('click', basculerOverlayRestart);
    btnOverlayRestart.dataset.handlerAttached = 'true';
    console.log('Overlay restart listener attached on DOMContentLoaded');
  }
});

// Attacher les listeners pour les boutons de l'overlay (Annuler / Confirmer)
function attacherOverlayButtons() {
  console.log('attacherOverlayButtons called');
  const btnAnnuler = document.getElementById('btn-annuler-restart');
  const btnConfirmer = document.getElementById('btn-confirmer-restart');

  console.log('btnAnnuler found:', !!btnAnnuler);
  console.log('btnConfirmer found:', !!btnConfirmer);

  if (btnAnnuler && !btnAnnuler.dataset.handlerAttached) {
    btnAnnuler.addEventListener('click', fermerOverlayRestart);
    btnAnnuler.dataset.handlerAttached = 'true';
    console.log('Annuler restart listener attached');
  } else if (btnAnnuler) {
    console.log('Annuler already attached');
  }

  if (btnConfirmer && !btnConfirmer.dataset.handlerAttached) {
    btnConfirmer.addEventListener('click', confirmerRestart);
    btnConfirmer.dataset.handlerAttached = 'true';
    console.log('Confirmer restart listener attached');
  } else if (btnConfirmer) {
    console.log('Confirmer already attached');
  }
}

// Attacher au chargement du module
attacherOverlayButtons();

// Fallback sur DOMContentLoaded
document.addEventListener('DOMContentLoaded', attacherOverlayButtons);

// Overlay tutoriel
function basculerOverlayTutorial() {
  const overlay = document.getElementById('overlay-tutorial');
  if (overlay) {
    overlay.hidden = !overlay.hidden;
  }
}

function fermerOverlayTutorial() {
  const overlay = document.getElementById('overlay-tutorial');
  if (overlay) overlay.hidden = true;
}

// Attacher l'event listener pour l'overlay tutoriel (bouton principal)
const btnOverlayTutorialEarly = document.getElementById('btn-overlay-tutorial');
if (btnOverlayTutorialEarly && !btnOverlayTutorialEarly.dataset.handlerAttached) {
  btnOverlayTutorialEarly.addEventListener('click', basculerOverlayTutorial);
  btnOverlayTutorialEarly.dataset.handlerAttached = 'true';
  console.log('Overlay tutorial listener attached at module load');
}

document.addEventListener('DOMContentLoaded', () => {
  const btnOverlayTutorial = document.getElementById('btn-overlay-tutorial');
  if (btnOverlayTutorial && !btnOverlayTutorial.dataset.handlerAttached) {
    btnOverlayTutorial.addEventListener('click', basculerOverlayTutorial);
    btnOverlayTutorial.dataset.handlerAttached = 'true';
    console.log('Overlay tutorial listener attached on DOMContentLoaded');
  }
});

// Attacher le listener pour le bouton fermer du tutoriel
function attacherTutorialButtons() {
  console.log('attacherTutorialButtons called');
  const btnFermer = document.getElementById('btn-fermer-tutorial');
  console.log('btnFermer found:', !!btnFermer);

  if (btnFermer && !btnFermer.dataset.handlerAttached) {
    btnFermer.addEventListener('click', fermerOverlayTutorial);
    btnFermer.dataset.handlerAttached = 'true';
    console.log('Fermer tutorial listener attached');
  } else if (btnFermer) {
    console.log('Fermer tutorial already attached');
  }
}

attacherTutorialButtons();
document.addEventListener('DOMContentLoaded', attacherTutorialButtons);

function creerElement(html) {
  const div = document.createElement('div');
  div.innerHTML = html.trim();
  return div.firstElementChild;
}

function afficherArbre() {
  const container = document.getElementById('parcours-arbre');
  const arbre = arbreComplet();
  const parcours = parcoursActuel();
  container.innerHTML = '';
  if (!arbre) return;

  const racineEl = creerNoeudArbre(arbre, parcours, true);
  container.appendChild(racineEl);
}

function creerNoeudArbre(noeud, parcours, estRacine = false) {
  const visite = parcours.includes(noeud.id);
  const estDerniere = parcours.length > 0 && parcours[parcours.length - 1] === noeud.id;
  const estFinDeBranche = creatureCourante().id === noeud.id && creatureCourante().choix.length === 0;
  const enEchec = estDerniere && estTerminee() && !estFinDeBranche;

  const wrapper = document.createElement('div');
  wrapper.className = 'parcours-item' + (visite ? ' active' : '') + (enEchec ? ' echec' : '');

  const info = document.createElement('div');
  info.className = 'parcours-noeud-info' + (visite ? ' visite' : '');
  info.innerHTML = `
    <span class="icone"></span>
    <span class="nom">${noeud.nom}</span>
    ${estDerniere ? '<span class="actuel">← actuel</span>' : ''}
  `;
  wrapper.appendChild(info);

  if (noeud.enfants && noeud.enfants.length > 0) {
    const enfantsContainer = document.createElement('div');
    enfantsContainer.className = 'parcours-enfants';
    noeud.enfants.forEach(enfant => {
      enfantsContainer.appendChild(creerNoeudArbre(enfant, parcours));
    });
    wrapper.appendChild(enfantsContainer);
  }

  return wrapper;
}

function afficherEspeces() {
  const container = document.getElementById('especes-liste');
  const especes = toutesEspeces();
  const creature = creatureCourante();
  container.innerHTML = '';

  especes.forEach(espece => {
    const item = creerElement(`<div class="espece-item${espece.id === creature.id ? ' active' : ''}" data-id="${espece.id}">${espece.nom}</div>`);
    container.appendChild(item);
  });
}

function afficherStats() {
  const container = document.getElementById('stats-affichage');
  const parcours = parcoursActuel();
  const creature = creatureCourante();
  const arbre = arbreComplet();

  let totalEspeces = 0;
  let especesDecouvertes = 0;

  function compter(noeud) {
    totalEspeces++;
    if (parcours.includes(noeud.id)) especesDecouvertes++;
    if (noeud.enfants) noeud.enfants.forEach(compter);
  }
  if (arbre) compter(arbre);

  const stats = [
    { label: 'Espèces découvertes', value: `${especesDecouvertes} / ${totalEspeces}` },
    { label: 'Étapes du parcours', value: parcours.length },
    { label: 'Période actuelle', value: creature.periodeNom },
    { label: 'Statut', value: creature.estFinDeBranche ? 'Branche terminée' : (estTerminee() ? 'Échec' : 'En cours') }
  ];

  container.innerHTML = '';
  stats.forEach(stat => {
    const item = creerElement(`
      <div class="stat-item">
        <span class="stat-label">${stat.label}</span>
        <span class="stat-value">${stat.value}</span>
      </div>
    `);
    container.appendChild(item);
  });
}

function afficherCreature(creature) {
  // Mettre à jour l'encart top-left
  const creatureName = document.getElementById('creature-name');
  const periodeLabel = document.getElementById('periode-label');
  const datePeriodLabel = document.getElementById('date-period-label');
  if (creatureName) creatureName.textContent = creature.nom;
  if (periodeLabel) periodeLabel.textContent = creature.periodeNom;
  if (datePeriodLabel) datePeriodLabel.textContent = creature.periodeDate;

  // Image dans le cercle
  const img = document.getElementById('creature-image');
  if (img) {
    img.src = creature.image;
    img.alt = creature.nom;
  }

  // Panneaux flottants (partie droite)
  const contexteText = document.getElementById('contexte-text');
  const problematiqueText = document.getElementById('problematique-text');
  if (contexteText) contexteText.textContent = creature.contexte;
  if (problematiqueText) problematiqueText.textContent = creature.problematique;

  // Sidebar gauche - Contexte
  const sidebarContexte = document.getElementById('sidebar-contexte');
  if (sidebarContexte) sidebarContexte.textContent = creature.contexte;

  // Sidebar gauche - Problématique
  const sidebarProblematique = document.getElementById('sidebar-problematique');
  if (sidebarProblematique) sidebarProblematique.textContent = creature.problematique;

  // Sidebar gauche - Choix
  const choicesContainer = document.getElementById('sidebar-choix');
  if (choicesContainer) {
    choicesContainer.innerHTML = '';

    creature.choix.forEach((choix, index) => {
      const btn = creerElement(`<button class="choice-btn-sidebar" data-index="${index}"><span class="choiceText">${choix.texte}</span></button>`);
      if (choixSelectionne() === index) {
        btn.classList.add('selected');
      }
      btn.addEventListener('click', () => {
        selectionnerChoix(index);
        document.querySelectorAll('.choice-btn-sidebar').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        mettreAJourBoutonEvoluer();
      });
      choicesContainer.appendChild(btn);
    });
  }

  // Gérer les panneaux selon l'état
  const endPanel = document.getElementById('end-panel');
  const errorPanel = document.getElementById('error-panel');
  const floatingPanels = document.querySelectorAll('.floating-panel');
  const btnEvoluerSidebar = document.getElementById('btn-evoluer-sidebar');
  const btnNouvellePartieSidebar = document.getElementById('btn-nouvelle-partie');
  const btnRecommencerSidebar = document.getElementById('btn-recommencer');
  const sidebarNav = document.getElementById('sidebar-nav');

  // Cacher tous les panneaux d'état
  if (endPanel) endPanel.hidden = true;
  if (errorPanel) errorPanel.hidden = true;
  if (btnNouvellePartieSidebar) btnNouvellePartieSidebar.style.display = 'none';
  if (btnRecommencerSidebar) btnRecommencerSidebar.style.display = 'none';
  if (sidebarNav) sidebarNav.style.display = 'none';

  if (creature.estFinDeBranche) {
    // Fin de branche
    floatingPanels.forEach(p => p.style.display = 'none');
    const endMessage = document.getElementById('end-message');
    if (endMessage) endMessage.textContent = 'Votre créature a atteint une forme stable. Fin de cette branche.';
    if (endPanel) endPanel.hidden = false;

    // Désactiver bouton évoluer dans la sidebar
    if (btnEvoluerSidebar) btnEvoluerSidebar.disabled = true;

    // Afficher bouton nouvelle partie dans la sidebar
    if (btnNouvellePartieSidebar) {
      btnNouvellePartieSidebar.style.display = 'flex';
      if (sidebarNav) sidebarNav.style.display = 'flex';
      btnNouvellePartieSidebar.onclick = () => {
        const result = nouvellePartie();
        afficherCreature(result.creature);
        afficherArbre();
        afficherEspeces();
        afficherStats();
      };
    }

    // Aussi brancher le bouton du panneau flottant
    const btnNouvellePartieFloat = document.getElementById('btn-nouvelle-partie-float');
    if (btnNouvellePartieFloat) {
      btnNouvellePartieFloat.onclick = () => {
        const result = nouvellePartie();
        afficherCreature(result.creature);
        afficherArbre();
        afficherEspeces();
        afficherStats();
      };
    }
  } else if (estTerminee()) {
    // Échec (géré dans evoluer)
    if (btnEvoluerSidebar) btnEvoluerSidebar.disabled = true;
  } else {
    // Jeu en cours
    floatingPanels.forEach(p => p.style.display = 'block');
    mettreAJourBoutonEvoluer();

    // Attacher le handler d'évolution (idempotent)
    if (btnEvoluerSidebar && !btnEvoluerSidebar.dataset.handlerAttached) {
      btnEvoluerSidebar.onclick = async () => {
        const result = evoluer();
        if (result.statut === 'evolution') {
          afficherCreature(result.creature);
          afficherArbre();
          afficherEspeces();
          afficherStats();
        } else if (result.statut === 'echec') {
          afficherEchec(result.texteEchec, result.creature);
        }
      };
      btnEvoluerSidebar.dataset.handlerAttached = 'true';
    }
  }

  // Mettre à jour les listes latérales (si elles existent encore dans le DOM)
  // Note: les éléments especes-liste, parcours-arbre, stats-affichage ne sont plus dans le HTML
  // mais on garde les appels au cas où
}

function afficherEchec(texteEchec, creature) {
  // Mettre à jour l'encart top-left
  const creatureName = document.getElementById('creature-name');
  const periodeLabel = document.getElementById('periode-label');
  const datePeriodLabel = document.getElementById('date-period-label');
  if (creatureName) creatureName.textContent = creature.nom;
  if (periodeLabel) periodeLabel.textContent = creature.periodeNom;
  if (datePeriodLabel) datePeriodLabel.textContent = creature.periodeDate;

  // Image dans le cercle
  const img = document.getElementById('creature-image');
  if (img) {
    img.src = creature.image;
    img.alt = creature.nom;
  }

  // Panneaux flottants
  const contexteText = document.getElementById('contexte-text');
  const problematiqueText = document.getElementById('problematique-text');
  if (contexteText) contexteText.textContent = creature.contexte;
  if (problematiqueText) problematiqueText.textContent = creature.problematique;

  // Sidebar gauche
  const sidebarContexte = document.getElementById('sidebar-contexte');
  const sidebarProblematique = document.getElementById('sidebar-problematique');
  const sidebarChoix = document.getElementById('sidebar-choix');
  if (sidebarContexte) sidebarContexte.textContent = creature.contexte;
  if (sidebarProblematique) sidebarProblematique.textContent = creature.problematique;
  if (sidebarChoix) sidebarChoix.innerHTML = '';

  // Cacher panneaux flottants
  document.querySelectorAll('.floating-panel').forEach(p => p.style.display = 'none');

  // Afficher panneau d'erreur
  const endPanel = document.getElementById('end-panel');
  const errorPanel = document.getElementById('error-panel');
  const errorMessage = document.getElementById('error-message');
  const btnEvoluerSidebar = document.getElementById('btn-evoluer-sidebar');
  const btnRecommencerSidebar = document.getElementById('btn-recommencer');
  const sidebarNav = document.getElementById('sidebar-nav');

  if (endPanel) endPanel.hidden = true;
  if (errorMessage) errorMessage.textContent = texteEchec;
  if (errorPanel) errorPanel.hidden = false;

  // Désactiver bouton évoluer dans la sidebar
  if (btnEvoluerSidebar) btnEvoluerSidebar.disabled = true;

  // Afficher bouton recommencer dans la sidebar
  if (btnRecommencerSidebar) {
    btnRecommencerSidebar.style.display = 'flex';
    if (sidebarNav) sidebarNav.style.display = 'flex';
    btnRecommencerSidebar.onclick = () => {
      const result = nouvellePartie();
      afficherCreature(result.creature);
      afficherArbre();
      afficherEspeces();
      afficherStats();
    };
  }

  // Aussi brancher le bouton du panneau flottant
  const btnRecommencerFloat = document.getElementById('btn-recommencer-float');
  if (btnRecommencerFloat) {
    btnRecommencerFloat.onclick = () => {
      const result = nouvellePartie();
      afficherCreature(result.creature);
      afficherArbre();
      afficherEspeces();
      afficherStats();
    };
  }

  afficherArbre();
  afficherEspeces();
  afficherStats();
}

function mettreAJourBoutonEvoluer() {
  const btn = document.getElementById('btn-evoluer-sidebar');
  if (btn) {
    btn.disabled = !peutEvoluer();
  }
}

export async function initialiser() {
  const result = await demarrer();
  if (result.statut === 'erreur_chargement') {
    const creatureName = document.getElementById('creature-name');
    const datePeriodLabel = document.getElementById('date-period-label');
    const contexteText = document.getElementById('contexte-text');
    const sidebarContexte = document.getElementById('sidebar-contexte');
    const btnEvoluerSidebar = document.getElementById('btn-evoluer-sidebar');

    if (creatureName) creatureName.textContent = 'Erreur';
    if (contexteText) contexteText.textContent = 'Erreur de chargement des données du jeu.';
    if (sidebarContexte) sidebarContexte.textContent = 'Erreur de chargement des données du jeu.';
    document.querySelectorAll('.floating-panel').forEach(p => p.style.display = 'none');

    const endPanel = document.getElementById('end-panel');
    const errorPanel = document.getElementById('error-panel');
    if (endPanel) endPanel.hidden = true;
    if (errorPanel) errorPanel.hidden = true;
    if (btnEvoluerSidebar) btnEvoluerSidebar.disabled = true;
    return;
  }
  afficherCreature(result.creature);
  afficherArbre();
  afficherEspeces();
  afficherStats();
}

if (typeof window !== 'undefined') {
  window.initialiser = initialiser;
}