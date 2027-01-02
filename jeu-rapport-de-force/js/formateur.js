// Le tableau des joueur·euses qui ont un compte et les parties jouées sans compte : réservé au formateur et au compte de suivi (les règles Firestore le vérifient).
import { ouvrirFirebase, FORMATEUR, SUIVI } from './firebase.js';
import { NIVEAUX } from './donnees.js';
import { ROLES } from './roles.js';
import { resumer } from './activite.js';
import { COMPTES, tableauDesMois } from './compteur.js';

const $ = (id) => document.getElementById(id);
const RESULTATS = { victoire: 'Victoire', compromis: 'Compromis', essoufflement: 'Essoufflement' };
const dire = (texte) => { $('f-etat').textContent = texte; };
let arreter = null;
let fiches = [], activites = new Map(), sansParties = false;
let mois = [], sansCompteur = false;

function remplirCompteur() {
    const { lignes, total } = tableauDesMois(mois);
    const corps = document.querySelector('#s-parties tbody');
    corps.replaceChildren(...(lignes.length ? [...lignes, total] : []).map((l) => {
        const ligne = document.createElement('tr');
        if (l === total) ligne.className = 'total';
        for (const champ of ['mois', 'appareils', 'parties', ...Object.keys(COMPTES)]) ligne.insertCell().textContent = l[champ];
        return ligne;
    }));
    $('s-etat').textContent = sansCompteur ? 'Ces chiffres ne s’affichent pas : publiez les nouvelles règles Firebase (fichier firestore.rules).'
        : lignes.length ? '' : 'Aucune partie comptée pour le moment.';
}

// Tout est posé comme du texte : ce qu'une personne a écrit ne s'exécute jamais ici
function remplir() {
    const corps = document.querySelector('#f-fiches tbody');
    corps.replaceChildren(...fiches.map((f) => {
        const ligne = document.createElement('tr');
        const quand = f.maj?.toDate ? f.maj.toDate().toLocaleDateString('fr-FR') : '';
        const r = resumer(activites.get(f.uid));
        for (const valeur of [f.prenom, f.email, ROLES[f.role]?.nom || f.role, `${f.etape} — ${NIVEAUX[f.etape]?.titre || ''}`, RESULTATS[f.resultat] || '—', `${f.rapport} %`, r.parties, r.modes, r.dernier, quand]) {
            ligne.insertCell().textContent = valeur;
        }
        return ligne;
    }));
    const compte = fiches.length ? `${fiches.length} personne${fiches.length > 1 ? 's' : ''} avec un compte.` : 'Personne n’a encore de compte.';
    dire(sansParties ? `${compte} Les parties et les modes ne s’affichent pas : publiez les nouvelles règles Firebase (fichier firestore.rules).` : compte);
}

// La fenêtre Google fermée par la personne ne mérite pas de message
const ERREURS = {
    'auth/popup-closed-by-user': '',
    'auth/cancelled-popup-request': '',
    'auth/popup-blocked': 'La fenêtre Google a été bloquée. Autorisez les fenêtres, puis réessayez.',
    'auth/invalid-email': 'Cette adresse e-mail n’est pas complète.',
    'auth/network-request-failed': 'Pas de connexion à internet.'
};
const rater = (e) => dire(ERREURS[e?.code] ?? 'Ça n’a pas marché. Réessayez.');

ouvrirFirebase().then(({ auth, base, firebase }) => {
    auth.onAuthStateChanged((user) => {
        const formateur = !!user && [FORMATEUR, SUIVI].includes(user.uid);
        arreter?.();
        arreter = null;
        fiches = [];
        activites = new Map();
        sansParties = false;
        mois = [];
        sansCompteur = false;
        remplir();
        remplirCompteur();
        $('f-connexion').hidden = formateur;
        $('f-suivi').hidden = !formateur;
        // On dit quelle adresse est connectée : avec Google, on se trompe facilement de compte
        if (!formateur) { dire(user ? `Vous êtes connecté avec ${user.email}. Cette page est réservée au compte formateur. Identifiant de ce compte : ${user.uid}` : ''); return; }
        dire('Chargement…');
        const lesFiches = base.collection('joueurs').orderBy('maj', 'desc').onSnapshot(
            (photo) => { fiches = photo.docs.map((d) => ({ ...d.data(), uid: d.id })); remplir(); },
            () => dire('Lecture refusée : les règles Firebase sont-elles publiées ?'));
        // Les parties lancées sont à part : refusées, le reste du tableau s’affiche quand même
        const lesParties = base.collection('activites').onSnapshot(
            (photo) => { activites = new Map(photo.docs.map((d) => [d.id, d.data()])); sansParties = false; remplir(); },
            () => { sansParties = true; remplir(); });
        const lesMois = base.collection('compteurs').onSnapshot(
            (photo) => { mois = photo.docs.map((d) => ({ ...d.data(), id: d.id })); sansCompteur = false; remplirCompteur(); },
            () => { sansCompteur = true; remplirCompteur(); });
        arreter = () => { lesFiches(); lesParties(); lesMois(); };
    });
    $('f-connexion').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await auth.signInWithEmailAndPassword($('f-email').value.trim(), $('f-mdp').value);
            $('f-mdp').value = '';
        } catch { dire('Connexion refusée : vérifiez l’e-mail et le mot de passe.'); }
    });
    $('f-google').addEventListener('click', () => {
        const google = new firebase.auth.GoogleAuthProvider();
        google.setCustomParameters({ prompt: 'select_account' });
        // La fenêtre doit s'ouvrir dans le geste même, sinon le navigateur la bloque
        auth.signInWithPopup(google).catch(rater);
    });
    $('f-oubli').addEventListener('click', async () => {
        const email = $('f-email').value.trim();
        if (!email) { dire('Écrivez d’abord votre adresse e-mail.'); return; }
        try {
            await auth.sendPasswordResetEmail(email);
            dire('Si un compte existe à cette adresse, un e-mail vient de partir pour choisir un mot de passe.');
        } catch (e) { rater(e); }
    });
    $('f-sortir').addEventListener('click', () => auth.signOut());
}).catch(() => dire('Impossible de charger le service. Vérifiez la connexion, puis rechargez la page.'));
