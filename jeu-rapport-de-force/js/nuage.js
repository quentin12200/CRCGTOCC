// La sauvegarde dans le compte : la partie chez Korvane, les réglages et la partie sur mesure.
// Chaque case porte la date de son dernier changement ; la plus récente l'emporte.
import { CLE_PERSO, CLE_PARTIE_PERSO } from './perso.js';

export const CASES = { korvane: 'rapport-de-force-partie', reglages: CLE_PERSO, surmesure: CLE_PARTIE_PERSO };
const DATES = 'rapport-de-force-dates';
const DERNIER = 'rapport-de-force-dernier-compte';
const MARQUE = 'rapport-de-force-derniere-marque';

export const dates = () => { try { return JSON.parse(localStorage.getItem(DATES)) || {}; } catch { return {}; } };
export function dater(cle, le = Date.now()) {
    try { localStorage.setItem(DATES, JSON.stringify({ ...dates(), [cle]: le })); } catch { /* stockage indisponible */ }
}

// Ce que l'appareil garde. Une case effacée reste datée, sans contenu : l'effacement suit dans le compte
export function lireIci() {
    const le = dates(), ici = {};
    for (const [nom, cle] of Object.entries(CASES)) {
        try {
            const v = localStorage.getItem(cle) || '';
            if (v || le[cle]) ici[nom] = { le: le[cle] || 0, v };
        } catch { /* stockage indisponible */ }
    }
    return ici;
}

export function ecrireIci(blocs) {
    for (const [nom, { le, v }] of Object.entries(blocs)) {
        try {
            if (v) localStorage.setItem(CASES[nom], v);
            else localStorage.removeItem(CASES[nom]);
            dater(CASES[nom], le);
        } catch { /* stockage indisponible */ }
    }
}

// Où en est une partie : année, niveau, jour
function avance(v) {
    try {
        const p = JSON.parse(v).partie;
        return (p.annee || 1) * 1e8 + p.niveau * 1e5 + p.jour;
    } catch { return 0; }
}
const ecart = (a, b) => (a?.v && b?.v ? avance(a.v) - avance(b.v) : 0);

// Ce qu'il faut écrire sur l'appareil, et ce qu'il faut envoyer au compte.
// « autreCompte » : l'appareil gardait la partie de quelqu'un d'autre, elle ne part pas chez la personne connectée.
// « premiere » : jamais synchronisé ; la partie la plus avancée l'emporte, même plus ancienne
export function fusionner(ici, compte = {}, autreCompte = false, premiere = false) {
    const vers = { ici: {}, compte: {} };
    for (const nom of Object.keys(CASES)) {
        const a = ici[nom], b = compte[nom];
        if (autreCompte) {
            if (b) vers.ici[nom] = b;
            else if (a) vers.ici[nom] = { le: 0, v: '' };
            continue;
        }
        // Les réglages sur mesure suivent la partie sur mesure gardée
        const plus = !premiere ? 0 : nom === 'reglages' ? ecart(ici.surmesure, compte.surmesure) : ecart(a, b);
        if (plus > 0 && a) vers.compte[nom] = vers.ici[nom] = { le: Math.max(a.le, (b?.le || 0) + 1), v: a.v };
        else if (plus < 0 && b) vers.ici[nom] = b;
        else if (a?.v && !a.le && b && !b.v) vers.compte[nom] = a; // une partie d'avant les dates
        else if (b && (!a || b.le > a.le)) vers.ici[nom] = b;
        else if (a && (!b || a.le > b.le)) vers.compte[nom] = a;
    }
    return vers;
}

// Les prénoms tapés par les camarades invité·es restent sur l'appareil de l'hôte
export function sansNoms(texte) {
    try {
        const d = JSON.parse(texte);
        if (d?.partie?.invites) d.partie.invites = d.partie.invites.map((i) => ({ ...i, nom: 'Camarade' }));
        return JSON.stringify(d);
    } catch { return ''; }
}

export function dernierCompte() { try { return localStorage.getItem(DERNIER); } catch { return null; } }
export function derniereMarque() { try { return localStorage.getItem(MARQUE); } catch { return null; } }
export function noterCompte(uid, marque) { try { localStorage.setItem(DERNIER, uid); localStorage.setItem(MARQUE, marque); } catch { /* idem */ } }
export function oublierCompte() { try { localStorage.removeItem(DERNIER); localStorage.removeItem(MARQUE); } catch { /* idem */ } }

// Pour reconnaître la même personne sous un compte recréé, sans garder son adresse : une empreinte
export async function marqueDe(adresse) {
    try {
        const octets = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(adresse.toLowerCase()));
        return [...new Uint8Array(octets)].map((o) => o.toString(16).padStart(2, '0')).join('');
    } catch { return ''; }
}
