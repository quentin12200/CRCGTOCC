// « Tu veux qu'on se revoie pour parler de l'adhésion ? » : un rendez-vous, puis la personne redevient disponible.
import { Partie } from '../../jeu-rapport-de-force/js/jeu.js';
import { SCENES } from '../../jeu-rapport-de-force/js/scenes.js';

let echecs = 0;
const verifier = (ok, quoi) => { console.log(`${ok ? '✔' : '✘'} ${quoi}`); if (!ok) echecs++; };
const PHRASE = /se revoie pour parler de l’adhésion.*qui on est/;

function partie() {
    const p = new Partie(6);
    Object.assign(p, { niveau: 2, confiance: 60 });
    const { lire, poser } = p.rng;
    p.rng = Object.assign(() => 0.01, { lire, poser });
    const attendre = (s) => { for (let i = 0; i < s * 2; i++) { Object.assign(p, { prochaineReunion: 999, prochainIncident: 999, prochaineSituation: 999, prochaineDemande: 999 }); p.avancer(0.5); } };
    return { p, x: p.personne('fatou'), attendre };
}
// Après le rendez-vous : un temps, puis la personne en reparle
function suite(p, x, attendre, ou) {
    verifier(x.annonce && x.murit > 0 && !x.adherent && !x.mur, `${ou} : le rendez-vous est pris, sans carte tout de suite`);
    p.messages = 0;
    attendre(31);
    verifier(x.mur && p.joignables().includes(x), `${ou} : une demi-minute plus tard, on peut la revoir`);
    const f = p.dialogue(x.id);
    verifier(f.texte.includes('ce que tu m’as laissé') && f.choix.some((c) => c.id === 'carte'), `${ou} : elle a lu l’information, et on peut proposer la carte`);
}

// Juste après qu'elle a rejoint le mouvement
{
    const { p, x, attendre } = partie();
    x.ecoute = true;
    const f = p.aborder('fatou', 'proposer', 1);
    const c = f.choix.find((y) => y.id === 'rdv');
    verifier(c && PHRASE.test(`${c.label} ${c.detail}`), 'quand on propose l’adhésion, on peut proposer de se revoir');
    const r = f.suite(['rdv']);
    verifier(r?.choix.length === 1, 'la réponse se lit, puis on continue');
    const q = Partie.restaurer(p.exporter()).personne('fatou');
    verifier(q.annonce && q.murit > 0, 'la sauvegarde se souvient du rendez-vous');
    suite(p, x, attendre, 'après le ralliement');
}
// Pendant la conversation sur la carte
{
    const { p, x, attendre } = partie();
    x.rejoint = true;
    const f = p.sceneCarte(x);
    const c = f.choix.find((y) => y.id === 'rdv');
    verifier(c && PHRASE.test(c.label), 'pendant la discussion sur la carte aussi');
    verifier(f.choix.at(-1).id === 'rdv', 'en fin de liste, après les réponses');
    const r = f.suite(['rdv']);
    verifier(!!r && !x.adherent, 'la conversation se termine');
    suite(p, x, attendre, 'pendant la discussion');
}
// À la sonnerie
{
    const { p, x } = partie();
    const etat = { p: x, s: SCENES.fatou, ligne: '« … »', dit: '', fil: [], pause: 0, ouverture: 2, ouvert: [], ferme: [], erreurs: 0, leves: 0, faits: new Set() };
    const c = p.finDePause(etat).choix.find((y) => y.id === 'annoncer');
    verifier(PHRASE.test(c.label), 'et à la fin de la pause, avec les mêmes mots');
}

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
