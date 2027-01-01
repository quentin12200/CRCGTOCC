// Le tableau des joueur·euses qui ont un compte : réservé au formateur et au compte de suivi (les règles Firestore le vérifient).
import { ouvrirFirebase, FORMATEUR, SUIVI } from './firebase.js';
import { NIVEAUX } from './donnees.js';
import { ROLES } from './roles.js';

const $ = (id) => document.getElementById(id);
const RESULTATS = { victoire: 'Victoire', compromis: 'Compromis', essoufflement: 'Essoufflement' };
const dire = (texte) => { $('f-etat').textContent = texte; };
let arreter = null;

// Tout est posé comme du texte : ce qu'une personne a écrit ne s'exécute jamais ici
function remplir(fiches) {
    const corps = document.querySelector('tbody');
    corps.replaceChildren(...fiches.map((f) => {
        const ligne = document.createElement('tr');
        const quand = f.maj?.toDate ? f.maj.toDate().toLocaleDateString('fr-FR') : '';
        for (const valeur of [f.prenom, f.email, ROLES[f.role]?.nom || f.role, `${f.etape} — ${NIVEAUX[f.etape]?.titre || ''}`, RESULTATS[f.resultat] || '—', `${f.rapport} %`, quand]) {
            ligne.insertCell().textContent = valeur;
        }
        return ligne;
    }));
    dire(fiches.length ? `${fiches.length} personne${fiches.length > 1 ? 's' : ''} avec un compte.` : 'Personne n’a encore de compte.');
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
        remplir([]);
        $('f-connexion').hidden = formateur;
        $('f-suivi').hidden = !formateur;
        // On dit quelle adresse est connectée : avec Google, on se trompe facilement de compte
        if (!formateur) { dire(user ? `Vous êtes connecté avec ${user.email}. Cette page est réservée au compte formateur. Identifiant de ce compte : ${user.uid}` : ''); return; }
        dire('Chargement…');
        arreter = base.collection('joueurs').orderBy('maj', 'desc').onSnapshot(
            (photo) => remplir(photo.docs.map((d) => d.data())),
            () => dire('Lecture refusée : les règles Firebase sont-elles publiées ?'));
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
