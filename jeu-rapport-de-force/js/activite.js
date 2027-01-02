// Les parties lancées : par chaque joueur·euse qui a un compte, combien et dans quel mode ; les autres vont au compteur anonyme.
// Rangé à part de la fiche (collection « activites ») : tant que les règles Firebase qui l'autorisent
// ne sont pas publiées, seul ce compte-là manque, le reste du compte marche comme avant.
import { ouvrirFirebase } from './firebase.js';
import { compterSansCompte } from './compteur.js';

export const DEJA = 'rapport-de-force-compte'; // « on s'est déjà connecté ici » (voir compte.js)
export const dejaVenu = () => { try { return !!localStorage.getItem(DEJA); } catch { return false; } };

// « plusieurs » : a rejoint la partie d'un·e camarade. « hote » : a invité chez soi, la partie est déjà comptée
export const MODES = {
    entreprise: 'Entreprise', scenario: 'Autre scénario', ul: 'Union locale', ud: 'Union départementale', sites: 'Plusieurs établissements',
    plusieurs: 'Chez un·e camarade', hote: 'A invité des camarades'
};

const nombre = (v) => (Number.isInteger(v) && v > 0 ? v : 0);

// Ce que la page de suivi montre pour une personne
export function resumer(a) {
    const joues = Object.keys(MODES).filter((m) => nombre(a?.[m]));
    const total = joues.filter((m) => m !== 'hote').reduce((n, m) => n + a[m], 0);
    const vue = a?.vue === '2d' ? '2D' : a?.vue === '3d' ? '3D' : '';
    const mode = MODES[a?.dernier];
    return {
        total,
        parties: total ? `${total}${total > 1 ? ' (rejoue)' : ''}` : '—',
        modes: joues.length ? joues.map((m) => `${MODES[m]} ${a[m]}`).join(' · ') : '—',
        dernier: mode ? `${mode}${vue ? `, en ${vue}` : ''}` : '—'
    };
}

// La partie va au compte. Faux s’il n’y en a pas sur cet appareil : Google n’est alors pas chargé
async function noterAuCompte(mode, plan) {
    if (!dejaVenu()) return false;
    const { auth, base, firebase } = await ouvrirFirebase('jeu');
    const moi = await new Promise((ok) => { const fin = auth.onAuthStateChanged((u) => { fin(); ok(u); }); });
    if (!moi) return false;
    // Pas de fiche : l'accord n'a pas été donné, rien n'est compté à son nom
    if (!(await base.collection('joueurs').doc(moi.uid).get()).exists) return false;
    await base.collection('activites').doc(moi.uid).set({
        [mode]: firebase.firestore.FieldValue.increment(1),
        dernier: mode,
        vue: plan ? '2d' : '3d',
        maj: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    return true;
}

// Une partie commence : au compte de la personne, sinon dans le total anonyme
export async function noterPartie(mode, plan) {
    if (!MODES[mode]) return;
    try {
        if (!await noterAuCompte(mode, plan)) await compterSansCompte(mode);
    } catch { /* pas de réseau, ou règles pas encore publiées : le jeu continue */ }
}

// À plusieurs, la page peut se recharger ou un·e camarade revenir : une fois par invitation
export function noterUneFois(invitation, mode, plan) {
    const cle = `rapport-de-force-compte-${mode}-${invitation}`;
    try {
        if (sessionStorage.getItem(cle)) return;
        sessionStorage.setItem(cle, '1');
    } catch { /* stockage indisponible */ }
    noterPartie(mode, plan);
}
