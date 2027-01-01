// Le compte facultatif : on joue sans, comme toujours. Avec, la progression chez Korvane est enregistrée
// et le formateur peut la voir. Rien n'est enregistré avant l'accord, et tout s'efface en un geste.
import { ficheJoueur, aDecouvrir } from './fiche.js';
import { ouvrirFirebase } from './firebase.js';
import { DEJA, dejaVenu } from './activite.js';
import { CASES, fusionner, lireIci, ecrireIci, sansNoms, dernierCompte, derniereMarque, noterCompte, oublierCompte, marqueDe } from './nuage.js';

const $ = (id) => document.getElementById(id);
const note = (oui) => { try { oui ? localStorage.setItem(DEJA, '1') : localStorage.removeItem(DEJA); } catch { /* stockage indisponible */ } };

const ERREURS = {
    'auth/email-already-in-use': 'Un compte existe déjà avec cette adresse : touche « Se connecter ».',
    'auth/weak-password': 'Mot de passe trop court : 6 caractères au moins.',
    'auth/invalid-email': 'Cette adresse e-mail n’est pas valable.',
    'auth/missing-password': 'Écris un mot de passe.',
    'auth/invalid-credential': 'Adresse ou mot de passe incorrect.',
    'auth/invalid-login-credentials': 'Adresse ou mot de passe incorrect.',
    'auth/wrong-password': 'Adresse ou mot de passe incorrect.',
    'auth/user-not-found': 'Adresse ou mot de passe incorrect.',
    'auth/popup-blocked': 'La fenêtre Google a été bloquée. Autorise les fenêtres, ou utilise ton adresse e-mail.',
    'auth/popup-closed-by-user': '',
    'auth/cancelled-popup-request': '',
    'auth/account-exists-with-different-credential': 'Cette adresse a déjà un compte avec mot de passe : utilise « Se connecter ».',
    'auth/operation-not-allowed': 'Cette façon de se connecter n’est pas encore activée.',
    'auth/unauthorized-domain': 'La connexion Google n’est pas encore autorisée sur cette adresse.',
    'auth/network-request-failed': 'Pas de connexion à internet.',
    'permission-denied': 'Enregistrement refusé : le réglage du service n’est pas terminé.'
};

export function brancherCompte({ ui, partie, repris }) {
    let acces = null, moi = null, fiche = null, attente = null, ecrit = '';
    let gardees = null; // ce que le compte garde déjà de la sauvegarde

    const dire = (texte) => { $('c-etat').textContent = texte; };
    const rater = (e) => dire(ERREURS[e?.code] ?? 'Ça n’a pas marché. Vérifie ta connexion, puis réessaie.');

    function montrer() {
        $('c-connexion').hidden = !!moi;
        $('c-inscription').hidden = !!fiche;
        $('c-valider').hidden = !moi || !!fiche;
        // Aussi sans fiche : après un effacement interrompu, il faut pouvoir effacer le compte qui reste
        $('c-dedans').hidden = !moi;
        $('a-avantages').hidden = !!fiche;
        // Avec un compte, on peut se composer une partie
        $('c-surmesure').hidden = !fiche;
        const base = !document.body.classList.contains('sur-mesure');
        if (base) $('b-surmesure').hidden = !fiche;
        $('a-conseil').hidden = $('c-conseil').hidden = !(base && aDecouvrir(fiche));
        if (moi) $('c-qui').textContent = `Connecté·e : ${moi.email}.${fiche ? ' Ta partie et ta progression sont gardées dans ton compte.' : ''}`;
    }

    const document_ = (collection) => acces.base.collection(collection).doc(moi.uid);
    const heure = () => acces.firebase.firestore.FieldValue.serverTimestamp();

    async function enregistrer() {
        if (!moi || !fiche) return;
        const suite = ficheJoueur(partie(), fiche, fiche);
        const texte = JSON.stringify(suite);
        if (texte === ecrit) return;
        ecrit = texte;
        const avant = fiche;
        try {
            await document_('joueurs').set({ ...suite, maj: heure() });
            // Effacée ou changée pendant l'envoi : on ne la fait pas revenir
            if (fiche === avant) { fiche = suite; montrer(); }
        } catch (e) { ecrit = ''; rater(e); }
    }

    // La sauvegarde : à la connexion, la plus récente l'emporte ; ensuite, ce qui change part dans le compte
    async function envoyer(cases) {
        if (!Object.keys(cases).length) return;
        const neuves = {};
        for (const [nom, b] of Object.entries(cases)) neuves[nom] = { le: b.le, v: nom === 'reglages' || !b.v ? b.v : sansNoms(b.v) };
        await document_('sauvegardes').set({ ...neuves, maj: heure() }, { merge: true });
        Object.assign(gardees, neuves);
    }

    async function synchroniser() {
        const lue = await document_('sauvegardes').get();
        const compte = lue.exists ? lue.data() : {};
        const marque = await marqueDe(moi.email || '');
        const avant = dernierCompte();
        const change = !!avant && avant !== moi.uid;
        // Même adresse sous un autre identifiant : un compte recréé, c'est toujours la même personne
        const recree = change && !!marque && marque === derniereMarque();
        const ici = lireIci();
        const vers = fusionner(ici, compte, change && !recree, !avant || recree);
        const venues = Object.keys(vers.ici).filter((nom) => vers.ici[nom].v !== (ici[nom]?.v || ''));
        ecrireIci(vers.ici);
        noterCompte(moi.uid, marque);
        gardees = Object.fromEntries(Object.keys(CASES).filter((nom) => compte[nom]).map((nom) => [nom, compte[nom]]));
        await envoyer(vers.compte);
        if (venues.length) repris(venues);
    }

    async function pousser() {
        if (!moi || !fiche || !gardees) return;
        const changees = Object.entries(lireIci()).filter(([nom, b]) => !gardees[nom] || b.le > gardees[nom].le);
        try { await envoyer(Object.fromEntries(changees)); } catch (e) { rater(e); }
    }

    async function inscrire(prenom) {
        const neuve = ficheJoueur(partie(), { prenom, email: moi.email }, null);
        await document_('joueurs').set({ ...neuve, maj: heure() });
        fiche = neuve;
        ecrit = JSON.stringify(neuve);
        // Pour prévenir le formateur : la date seule. Déjà signalé : le service refuse, c'est voulu
        document_('signaux').set({ le: heure() }).catch(() => {});
        await synchroniser();
    }

    async function suivreCompte(utilisateur) {
        moi = utilisateur;
        fiche = null;
        gardees = null;
        ecrit = '';
        note(!!moi);
        if (!moi) { montrer(); return; }
        try {
            const lue = await document_('joueurs').get();
            if (lue.exists) {
                const { maj, ...gardee } = lue.data();
                fiche = gardee;
                ecrit = JSON.stringify(gardee);
                await enregistrer();
                await synchroniser();
            } else if (attente !== null) await inscrire(attente);
            else dire('Coche l’accord pour enregistrer ta progression.');
        } catch (e) { rater(e); }
        attente = null;
        if (fiche) dire('');
        montrer();
    }

    let branche = null;
    function brancher() {
        branche ||= ouvrirFirebase('jeu').then((a) => {
            acces = a;
            a.auth.onAuthStateChanged(suivreCompte);
        }).catch((e) => { branche = null; rater(e); throw e; });
        return branche;
    }

    // Le prénom à enregistrer, ou rien si l'accord n'est pas donné
    function accord() {
        if (!$('c-accord').checked) { dire('Coche d’abord l’accord, juste au-dessus.'); return null; }
        return $('c-prenom').value.trim();
    }
    const identifiants = () => [$('c-email').value.trim(), $('c-mdp').value];

    async function agir(action) {
        dire('Un instant…');
        try {
            await brancher();
            await action(acces.auth);
        } catch (e) { attente = null; rater(e); }
    }

    $('b-compte').addEventListener('click', (e) => {
        e.currentTarget.blur();
        dire('');
        ui.ouvrirPanneau('compte');
        montrer();
        brancher().catch(() => {});
    });
    $('c-google').addEventListener('click', () => {
        const prenom = accord();
        if (prenom === null) return;
        if (!acces) { dire('Un instant… puis touche à nouveau.'); brancher().catch(() => {}); return; }
        attente = prenom;
        // La fenêtre doit s'ouvrir dans le geste même, sinon le navigateur la bloque
        acces.auth.signInWithPopup(new acces.firebase.auth.GoogleAuthProvider())
            .catch((e) => { attente = null; rater(e); });
    });
    $('c-formulaire').addEventListener('submit', (e) => {
        e.preventDefault();
        agir((auth) => auth.signInWithEmailAndPassword(...identifiants()));
    });
    $('c-creer').addEventListener('click', () => {
        const prenom = accord();
        if (prenom === null) return;
        attente = prenom;
        agir((auth) => auth.createUserWithEmailAndPassword(...identifiants()));
    });
    $('c-oubli').addEventListener('click', () => {
        const [email] = identifiants();
        if (!email) { dire('Écris d’abord ton adresse e-mail.'); return; }
        agir(async (auth) => {
            await auth.sendPasswordResetEmail(email);
            dire('Si un compte existe à cette adresse, un e-mail vient de partir pour changer le mot de passe.');
        });
    });
    $('c-valider').addEventListener('click', async () => {
        const prenom = accord();
        if (prenom === null) return;
        try { await inscrire(prenom); dire(''); montrer(); } catch (e) { rater(e); }
    });
    $('c-sortir').addEventListener('click', () => agir(async (auth) => { await auth.signOut(); dire('Déconnecté·e.'); }));

    const effacer = $('c-effacer'), libelle = effacer.textContent;
    const desarmer = () => { delete effacer.dataset.sur; effacer.textContent = libelle; };
    effacer.addEventListener('click', () => {
        if (!effacer.dataset.sur) {
            effacer.dataset.sur = '1';
            effacer.textContent = 'Toucher encore pour tout effacer';
            setTimeout(desarmer, 6000);
            return;
        }
        desarmer();
        agir(async (auth) => {
            fiche = null; // plus rien ne s'écrit pendant l'effacement
            gardees = null;
            await document_('sauvegardes').delete();
            await document_('joueurs').delete();
            await document_('signaux').delete();
            // Refusé : les règles de ce compte des parties ne sont pas publiées, donc rien n'y a été écrit
            await document_('activites').delete().catch((e) => { if (e.code !== 'permission-denied') throw e; });
            oublierCompte(); // la partie restée sur l'appareil ne sera pas prise pour celle d'un autre
            try {
                await auth.currentUser.delete();
                dire('Ta fiche et ton compte sont effacés.');
            } catch (e) {
                if (e.code !== 'auth/requires-recent-login') throw e;
                await auth.signOut();
                dire('Ta fiche est effacée. Pour effacer aussi le compte, reconnecte-toi puis recommence.');
            }
        });
    });

    setInterval(enregistrer, 5000);
    setInterval(pousser, 15000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { enregistrer(); pousser(); } });
    if (dejaVenu()) brancher().catch(() => {});
}
