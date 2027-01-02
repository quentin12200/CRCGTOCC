// La partie en cours, gardée sur cet appareil (rien n’est envoyé ailleurs).
import { PERSO, CLE_PERSO, CLE_PARTIE_PERSO, nettoyerPerso } from './perso.js';
import { dater, dates } from './nuage.js';

// La partie sur mesure a sa propre sauvegarde : celle de Korvane n'est pas touchée
const KORVANE = 'rapport-de-force-partie';
const CLE = PERSO ? CLE_PARTIE_PERSO : KORVANE;
const VERSION = 1;

export function enregistrer(donnees) {
    try {
        const texte = JSON.stringify({ version: VERSION, ...donnees });
        if (texte === localStorage.getItem(CLE)) return; // rien n'a bougé : la date reste
        localStorage.setItem(CLE, texte);
        dater(CLE);
    } catch { /* stockage indisponible */ }
}

function lireCle(cle) {
    try {
        const d = JSON.parse(localStorage.getItem(cle));
        return d?.version === VERSION && d.partie ? d : null;
    } catch { return null; }
}

export const lire = () => lireCle(CLE);

// La partie de l’autre côté (Korvane, ou le scénario choisi), quand c’est elle qu’on a jouée en dernier :
// l’accueil la propose aussi, sans passer par « Choisir un scénario »
export function autrePartie() {
    const cle = PERSO ? KORVANE : CLE_PARTIE_PERSO, d = lireCle(cle);
    if (!d) return null;
    const le = dates();
    if (lire() && !((le[cle] || 0) > (le[CLE] || 0))) return null;
    if (PERSO) return { partie: d.partie, perso: false, lieu: 'Korvane' };
    try {
        const r = nettoyerPerso(JSON.parse(localStorage.getItem(CLE_PERSO)));
        return r && { partie: d.partie, perso: true, lieu: r.entreprise || 'Korvane' };
    } catch { return null; }
}

export function effacer() {
    try {
        localStorage.removeItem(CLE);
        dater(CLE);
    } catch { /* idem */ }
}

// L’union locale et l’union départementale ont chacune leur sauvegarde : elles ne touchent jamais à celle de Korvane
export function sauvegardeDe(vue) {
    const cle = `rapport-de-force-${vue}`;
    return {
        enregistrer(donnees) {
            try { localStorage.setItem(cle, JSON.stringify({ version: VERSION, ...donnees })); } catch { /* stockage indisponible */ }
        },
        lire() {
            try {
                const d = JSON.parse(localStorage.getItem(cle));
                return d?.version === VERSION && Array.isArray(d.journal) ? d : null;
            } catch { return null; }
        },
        effacer() {
            try { localStorage.removeItem(cle); } catch { /* idem */ }
        }
    };
}
