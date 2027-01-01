// Le parking : il s'y passe des discussions à la relève, qu'on rejoint ou qu'on laisse filer.
import { Partie } from '../../jeu-rapport-de-force/js/jeu.js';
import { PARKING, PRES_DU_PARKING } from '../../jeu-rapport-de-force/js/parking.js';
import { FLAQUES } from '../../jeu-rapport-de-force/js/flaques.js';

let echecs = 0;
const verifier = (ok, quoi) => { console.log(`${ok ? '✔' : '✘'} ${quoi}`); if (!ok) echecs++; };

// Laisser passer le temps de jeu, par petits pas
const attendre = (p, s) => { for (let t = 0; t < s; t += 0.5) p.avancer(0.5); };
// Jusqu'à la prochaine discussion
const jusqua = (p) => { for (let i = 0; i < 2000 && !p.parkingOuvert(); i++) p.avancer(0.5); return p.parkingOuvert(); };

const p = new Partie(7);
verifier(!p.parkingOuvert(), 'au début, personne ne discute encore sur le parking');
verifier(jusqua(p), 'à la relève, ça discute sur le parking');
verifier(p.annonces.some((a) => a.texte.includes('parking')), 'et on en est prévenu');

const fiche = p.discussionParking();
verifier(fiche.choix.length === 3 && new Set(fiche.choix.map((c) => c.id)).size === 3, 'trois façons d’entrer dans la discussion');
// Comme avec les collègues : quelqu’un en face, et on voit s’il ou elle s’ouvre ou se ferme
verifier(fiche.genre === 'dialogue' && /^sympa_(il|elle)\d$/.test(fiche.scene?.qui) && !!fiche.scene.nom && fiche.scene.ligne === fiche.texte, 'la personne est en face, avec son visage et ce qu’elle dit');
verifier(/^sur la réserve$/.test(fiche.scene.dispose), 'elle commence sur la réserve');
const confiance = p.confiance;
const second = fiche.suite(['bon']);
verifier(second?.scene && second.scene.humeur === 2 && /^attentive?$/.test(second.scene.dispose) && second.choix.length === 3, 'bien reçue, elle devient attentive et la discussion continue');
verifier(second.sousTexte.includes('Rémi :') && second.scene.fil.length > 0, 'on revoit ce qu’on vient de se dire');
const fin = second.suite(['bon']);
verifier(!fin.scene && p.confiance > confiance && p.confiance - confiance <= 2, 'écouter jusqu’au bout fait monter un peu la confiance, pas plus');
verifier(!p.parkingOuvert(), 'la discussion finie, chacun monte dans sa voiture');
verifier(fiche.suite(['bon']) === null && second.suite(['bon']) === null && p.discussionParking().choix.length === 1, 'on ne la rejoue pas');
{
    // La personne rencontrée est celle qu’on retrouve parmi les sympathisant·es
    const q = new Partie(7);
    Object.assign(q, { niveau: 2, interne: 10, adherents: 3 });
    jusqua(q);
    const f = q.discussionParking();
    f.suite(['bon']).suite(['bon']);
    verifier(q.reperes.some((r) => r.nom === f.scene.nom && r.quoi === 'parking'), 'la personne rencontrée rejoint les sympathisant·es, sous son nom');
}

verifier(jusqua(p), 'une autre relève, une autre discussion');
const autre = p.discussionParking();
verifier(autre.texte !== fiche.texte, 'et un autre sujet');
const avant = p.confiance;
const claque = autre.suite(['froid']);
verifier(p.confiance < avant && !claque.scene && !p.parkingOuvert(), 'répondre à côté se paie, et la personne s’en va');

jusqua(p);
const c = p.confiance;
attendre(p, 61);
verifier(!p.parkingOuvert() && p.confiance >= c - 1, 'la laisser filer ne coûte rien de plus : elle s’arrête toute seule');

jusqua(p);
const reprise = Partie.restaurer(p.exporter());
verifier(reprise.parkingOuvert() && reprise.discussionParking().texte === p.discussionParking().texte, 'la partie enregistrée garde la discussion en cours');
const vieille = p.exporter();
delete vieille.parking;
verifier(!Partie.restaurer(vieille).parkingOuvert() && jusqua(Partie.restaurer(vieille)), 'une partie enregistrée avant le parking en profite aussi');

verifier(PARKING.x0 < PARKING.x1 && PARKING.z0 >= 20 && PARKING.z1 <= 32 && PARKING.x1 <= -9, 'le parking tient entre le portail et le local, hors des services');
verifier(PRES_DU_PARKING.x > PARKING.x0 && PRES_DU_PARKING.x < PARKING.x1 && PRES_DU_PARKING.z > PARKING.z0 && PRES_DU_PARKING.z < PARKING.z1, 'on discute sur le parking même');

// Les flaques du parking restent sur l’enrobé, sans passer sous les voitures garées près du portail
const auParking = FLAQUES.slice(0, 4);
verifier(auParking.length > 0 && auParking.every((f) => f.x - f.rx >= PARKING.x0 && f.x + f.rx <= PARKING.x1 && f.z - f.rz >= PARKING.z0 && f.z + f.rz <= PARKING.z1), 'les flaques restent sur le parking');
verifier(auParking.every((f) => [-21.75, -12.55].every((x) => Math.abs(f.x - x) > f.rx + 0.95 || f.z - f.rz >= 25.75)), 'aucune ne passe sous une voiture');

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
