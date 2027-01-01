// Le tableau des joueur·euses qui ont un compte : réservé au formateur (les règles Firestore le vérifient).
import { ouvrirFirebase, FORMATEUR } from './firebase.js';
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

ouvrirFirebase().then(({ auth, base }) => {
    auth.onAuthStateChanged((user) => {
        const formateur = user?.uid === FORMATEUR;
        arreter?.();
        arreter = null;
        remplir([]);
        $('f-connexion').hidden = formateur;
        $('f-suivi').hidden = !formateur;
        if (!formateur) { dire(user ? 'Cette page est réservée au compte formateur.' : ''); return; }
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
    $('f-sortir').addEventListener('click', () => auth.signOut());
}).catch(() => dire('Impossible de charger le service. Vérifiez la connexion, puis rechargez la page.'));
