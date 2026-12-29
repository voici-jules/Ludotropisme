import { initialiser } from './screen.js';

document.addEventListener('DOMContentLoaded', () => {
  initialiser();
});

/* Effets et autre hors gameplay */
/* Bruit de vitre au clique de l'utilisateur */
const sons = [
    new Audio("./audio/GlassTap1.mp3"),
    new Audio("./audio/GlassTap2.mp3"),
    new Audio("./audio/GlassTap3.mp3"),
];

const zone = document.querySelector(".main-area.rightPart");

function jouerSonAleatoire() {
    const son = sons[Math.floor(Math.random() * sons.length)];
    son.currentTime = 0;
    son.play();
}

zone.addEventListener("click", (e) => {
    const surLeFond = e.target === zone;
    const surLaCreature = e.target.closest(".creature-area");

    if (surLeFond || surLaCreature) {
        jouerSonAleatoire();
    }
});

/* Trace de doigt au clic de l'utilisateur
(() => {
    const IMAGE_CLIC = "./img/fingerPrint2.png";
    const zoneClic = document.querySelector(".main-area.rightPart");

    if (!zoneClic) {
        console.error("Trace de doigt : zone .main-area.rightPart introuvable");
        return;
    }

    // Précharge l'image pour qu'elle s'affiche instantanément
    new Image().src = IMAGE_CLIC;

    function clicSurZoneValide(e) {
        return e.target === zoneClic || e.target.closest(".creature-area");
    }

    function afficherTrace(e) {
        const rect = zoneClic.getBoundingClientRect();

        const img = document.createElement("img");
        img.src = IMAGE_CLIC;
        img.alt = "";
        img.className = "click-image";
        
        // Rotation aléatoire légère, entre -20° et +20°
            const angle = Math.random() * 20 - 10;
            img.style.setProperty("--rotation", `${angle}deg`);

        // Coordonnées de la souris relatives à la zone
        img.style.left = `${e.clientX - rect.left}px`;
        img.style.top = `${e.clientY - rect.top}px`;

        zoneClic.appendChild(img);

        // Supprime l'image une fois l'animation terminée
        img.addEventListener("animationend", () => img.remove());
    }

    zoneClic.addEventListener("click", (e) => {
        if (!clicSurZoneValide(e)) return; // retire cette ligne pour toute la zone
        afficherTrace(e);
    });
})(); */

/* Image brise vitre après un nombre précis de clics */
(() => {
    const NOMBRE_CLICS = 5; // clic qui déclenche l'image
    const IMAGES_SHATTER = [
        "./img/shattering1.png",
        "./img/shattering2.png",
        "./img/shattering3.png",
    ];
    const SON_SHATTER = "./audio/GlassBreaking1.mp3"; // adapte le nom du fichier
    const DUREE_AFFICHAGE = 200000; // en ms

    const zoneCompteur = document.querySelector(".main-area.rightPart");
    if (!zoneCompteur) {
        console.error("Compteur de clics : zone .main-area.rightPart introuvable");
        return;
    }

    // Précharge toutes les images
    IMAGES_SHATTER.forEach((src) => {
        new Image().src = src;
    });

    const sonShatter = new Audio(SON_SHATTER);
    sonShatter.preload = "auto"; // précharge le son

    let compteur = 0;
    let derniereImage = -1;

    function clicSurZoneValide(e) {
        return e.target === zoneCompteur || e.target.closest(".creature-area");
    }

    function jouerSonShatter() {
        // cloneNode : chaque son est indépendant, donc ils peuvent se superposer
        const son = sonShatter.cloneNode();
        son.volume = 1; // entre 0 et 1
        son.play();
    }

    // Tire une image au hasard, différente de la précédente
    function choisirImage() {
        let index;
        do {
            index = Math.floor(Math.random() * IMAGES_SHATTER.length);
        } while (index === derniereImage && IMAGES_SHATTER.length > 1);

        derniereImage = index;
        return IMAGES_SHATTER[index];
    }

    function afficherImageShatter(e) {
        const rect = zoneCompteur.getBoundingClientRect();

        const img = document.createElement("img");
        img.src = choisirImage();
        img.alt = "";
        img.className = "shatter-image";

        img.style.left = `${e.clientX - rect.left}px`;
        img.style.top = `${e.clientY - rect.top}px`;

        zoneCompteur.appendChild(img);
        jouerSonShatter();

    }

    zoneCompteur.addEventListener("click", (e) => {
        if (!clicSurZoneValide(e)) return;

        compteur++;

        if (compteur === NOMBRE_CLICS) {
            afficherImageShatter(e);
        }
    });
})();