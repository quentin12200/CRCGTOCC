// Les parties jouées sans compte, comptées de façon anonyme : des totaux par mois (collection « compteurs »),
// sans nom, sans adresse, sans identifiant. Envoyé directement, sans charger la bibliothèque Firebase.
import { CONFIG } from './firebase.js';

// Les parties qu'on compte (« hote » n'en est pas une : la sienne est déjà comptée)
export const COMPTES = { entreprise: 'Entreprise', scenario: 'Autre scénario', ul: 'Union locale', ud: 'Union départementale', sites: 'Plusieurs établissements', plusieurs: 'Chez un·e camarade' };
const DEJA_COMPTE = 'rapport-de-force-appareil'; // « cet appareil a déjà été compté »
const SITE = /^(www\.)?formation-cr-cgt-occ\.net$/;

// Le simulateur des essais, sinon Google — et seulement depuis le vrai site, hors robot
export function serviceDuCompteur(monde = window) {
    if (monde.__firebase) return `http://${monde.__firebase.firestore.join(':')}/v1`;
    if (!SITE.test(monde.location.hostname) || monde.navigator.webdriver) return null;
    return 'https://firestore.googleapis.com/v1';
}

export async function compterSansCompte(mode, { monde = window, envoyer = fetch, maintenant = new Date() } = {}) {
    const service = Object.hasOwn(COMPTES, mode) && serviceDuCompteur(monde);
    if (!service) return;
    let neuf = false;
    try { neuf = !localStorage.getItem(DEJA_COMPTE); } catch { /* stockage indisponible */ }
    const base = `projects/${CONFIG.projectId}/databases/(default)/documents`;
    const plusUn = (champ) => ({ fieldPath: champ, increment: { integerValue: '1' } });
    try {
        const reponse = await envoyer(`${service}/${base}:commit?key=${CONFIG.apiKey}`, {
            method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ writes: [{
                update: { name: `${base}/compteurs/${maintenant.toISOString().slice(0, 7)}`, fields: {} },
                updateMask: { fieldPaths: [] },
                updateTransforms: [plusUn(mode), ...(neuf ? [plusUn('appareils')] : []), { fieldPath: 'maj', setToServerValue: 'REQUEST_TIME' }]
            }] })
        });
        if (reponse.ok && neuf) localStorage.setItem(DEJA_COMPTE, '1');
    } catch { /* pas de réseau : le jeu continue */ }
}

const nombre = (v) => (Number.isInteger(v) && v > 0 ? v : 0);

// Ce que la page de suivi montre : une ligne par mois, du plus récent au plus ancien, et le total
export function tableauDesMois(docs) {
    const lignes = docs.filter((d) => /^\d{4}-\d{2}$/.test(d.id)).sort((a, b) => b.id.localeCompare(a.id)).map((d) => {
        const ligne = { mois: new Date(`${d.id}-01T00:00:00Z`).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }), appareils: nombre(d.appareils) };
        for (const m of Object.keys(COMPTES)) ligne[m] = nombre(d[m]);
        ligne.parties = Object.keys(COMPTES).reduce((n, m) => n + ligne[m], 0);
        return ligne;
    });
    const total = { mois: 'Total' };
    for (const champ of ['appareils', 'parties', ...Object.keys(COMPTES)]) total[champ] = lignes.reduce((n, l) => n + l[champ], 0);
    return { lignes, total };
}
