// La bibliothèque Firebase, chargée seulement quand on s'en sert : sans compte, elle n'est pas chargée (voir compteur.js).
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-';
export const CONFIG = {
    apiKey: 'AIzaSyCFPpNMQ5iJldJmRZgPgA5RQ90vr8j4GbA',
    // L'adresse du site, et non celle de Firebase : c'est elle que Google affiche (relais dans vercel.json)
    authDomain: 'formation-cr-cgt-occ.net',
    projectId: 'crocc-b499f',
    storageBucket: 'crocc-b499f.firebasestorage.app',
    messagingSenderId: '821380640870',
    appId: '1:821380640870:web:06ad904523d2452ada3da7'
};
export const FORMATEUR = 'qmtsJuK0gUPVYUPLWAClDWNSF3H2';
// Compte Google qui consulte aussi le suivi des joueur·euses (voir firestore.rules)
export const SUIVI = 'Fw7Bo1MjvqWaOEOpp4sQIRPAfRF3';

const script = (nom) => new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = `${SDK}${nom}-compat.js`;
    s.onload = ok;
    s.onerror = () => { s.remove(); ko(new Error('firebase')); };
    document.head.append(s);
});

const ouvertes = new Map();
// Sans nom : la connexion du site (celle du formateur). « jeu » : celle des joueur·euses, à part,
// pour qu'un compte ouvert dans le jeu ne remplace pas celui du formateur sur le même appareil
export function ouvrirFirebase(nom) {
    if (!ouvertes.has(nom)) {
        ouvertes.set(nom, (async () => {
            if (!window.firebase) await script('app');
            await Promise.all([window.firebase.auth || script('auth'), window.firebase.firestore || script('firestore')]);
            const app = nom ? window.firebase.initializeApp(CONFIG, nom) : window.firebase.initializeApp(CONFIG);
            const auth = app.auth(), base = app.firestore();
            // Les essais automatiques remplacent Google par un simulateur sur place
            if (window.__firebase) {
                auth.useEmulator(window.__firebase.auth, { disableWarnings: true });
                base.useEmulator(...window.__firebase.firestore);
            }
            return { auth, base, firebase: window.firebase };
        })());
        ouvertes.get(nom).catch(() => ouvertes.delete(nom));
    }
    return ouvertes.get(nom);
}
