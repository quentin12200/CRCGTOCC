// Les règles de la tournée des établissements : parler, noter, revenir, faire adhérer.
import { Tournee } from '../../jeu-rapport-de-force/js/tournee.js';
import { PERSONNES, PARKINGS } from '../../jeu-rapport-de-force/js/tournee-donnees.js';
import { SITES } from '../../jeu-rapport-de-force/js/sites-donnees.js';

let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };
const ids = Object.keys(SITES);

// ---------- Les données ----------
for (const site of ids) {
    const gens = PERSONNES.filter((p) => p.site === site);
    const parlent = gens.filter((p) => p.temps);
    verifier(gens.length === SITES[site].gens.length && new Set(gens.map((p) => p.i)).size === gens.length, `${site} : chaque silhouette a un nom`);
    verifier(parlent.length >= 4 && parlent.every((p) => p.temps.length === 3 && p.temps.every((t) => t.length === 4) && p.adhesion.length === 4 && p.demande), `${site} : au moins quatre conversations complètes`);
    verifier(gens.filter((p) => !p.temps).every((p) => p.mot), `${site} : les autres ont au moins une phrase`);
    const k = PARKINGS[site];
    verifier(k && k.temps.length === 2 && parlent.some((p) => p.id === k.vers), `${site} : une discussion de parking, qui mène à un collègue`);
}
verifier(new Set(PERSONNES.map((p) => p.nom)).size === PERSONNES.length, 'aucun prénom en double');

// ---------- Les conversations ----------
const jouer = (fiche, quoi) => { let f = fiche; while (f.scene && f.choix.some((c) => c.id === quoi)) f = f.suite([quoi]); return f; };
const premier = (site) => PERSONNES.find((p) => p.site === site && p.temps);
const p = premier('clinique');

const t = new Tournee();
verifier(t.visite('clinique') === 1 && t.peut(p.id) === 'parler', 'on commence à la clinique, et on peut parler');
const f = t.fiche(p.id);
verifier(f.scene && f.scene.nom === p.nom && f.choix.length === 3, 'la conversation se joue face à face');
const ordre1 = f.choix.map((c) => c.id).join(), ordre2 = f.suite(['bon']).choix.map((c) => c.id).join();
verifier(ordre1 !== ordre2, 'la bonne réponse change de place d’un temps à l’autre');

const a = new Tournee();
const fin = jouer(a.fiche(p.id), 'bon');
verifier(a.etat(p.id).quoi === 'entendu' && a.demandes('clinique').includes(p.demande), 'bien menée : la demande est notée');
verifier(fin.choix.map((c) => c.id).join() === 'rdv,non', 'puis on choisit de proposer, ou non, de parler adhésion');
fin.suite(['rdv']);
verifier(a.etat(p.id).quoi === 'rdv' && a.peut(p.id) === null, 'le rendez-vous est pris, pour un autre passage');
const cartes = a.syndiques('clinique');
a.aller('residence'); a.aller('clinique');
verifier(a.peut(p.id) === 'adhesion', 'au passage suivant, le rendez-vous a lieu');
jouer(a.fiche(p.id), 'bon');
verifier(a.etat(p.id).quoi === 'syndique' && a.syndiques('clinique') === cartes + 1 && a.peut(p.id) === null, 'bien répondre : une adhésion');

const m = new Tournee();
jouer(m.fiche(p.id), 'tiede');
verifier(m.etat(p.id).quoi === 'revoir' && m.peut(p.id) === null && !m.demandes('clinique').length, 'tiède : rien de noté, pas maintenant');
m.aller('domicile'); m.aller('clinique');
verifier(m.peut(p.id) === 'parler', 'on peut réessayer après un autre passage');

const froid = new Tournee();
jouer(froid.fiche(p.id), 'froid');
verifier(froid.etat(p.id).quoi === 'ferme' && froid.peut(p.id) === null, 'mal menée : la porte se ferme');
froid.aller('residence'); froid.aller('clinique');
verifier(froid.fiche(p.id).scene.humeur === 0, 'au retour, la personne est fermée');

const sans = new Tournee();
jouer(sans.fiche(p.id), 'bon').suite(['non']);
sans.aller('residence'); sans.aller('clinique');
verifier(sans.peut(p.id) === 'proposer', 'le rendez-vous peut se proposer plus tard');
sans.fiche(p.id).suite(['rdv']);
verifier(sans.etat(p.id).quoi === 'rdv', 'et il se prend alors');

// ---------- Avec quelqu’un, toujours face à face ----------
const seule = new Tournee();
const suite = jouer(seule.fiche(p.id), 'bon');
verifier(suite.scene?.nom === p.nom && suite.scene.ligne.startsWith('«') && suite.scene.lieu.includes('Noté'), 'le rendez-vous se propose face à face, et la demande est notée');
const autres = PERSONNES.filter((x) => !x.temps);
verifier(autres.every((x) => { const v = seule.fiche(x.id); return v.scene?.qui === x.portrait && v.scene.ligne === x.mot && v.choix.map((c) => c.id).join() === 'ok' && v.suite(['ok']) === null; }), 'même celles et ceux qui n’ont qu’une phrase se voient');
const occupee = new Tournee();
jouer(occupee.fiche(p.id), 'tiede');
verifier(occupee.fiche(p.id).scene?.nom === p.nom, 'quand ce n’est pas le moment, on le voit aussi sur le visage');

// ---------- Le parking ----------
const k = new Tournee();
const parle = jouer(k.ficheParking('clinique'), 'bon');
const cible = PARKINGS.clinique.vers;
verifier(k.parkingFait('clinique') && !parle.scene && k.attendu(cible), 'le parking bien mené : on est attendu par un collègue');
const rate = new Tournee();
jouer(rate.ficheParking('clinique'), 'froid');
verifier(!rate.parkingOuvert('clinique') && !rate.parkingFait('clinique'), 'le parking raté : la personne est partie');
rate.aller('residence'); rate.aller('clinique');
verifier(rate.parkingOuvert('clinique'), 'elle y sera à un autre passage');

// ---------- L'aide à domicile : tout le monde n'est pas là ----------
const d = new Tournee();
d.aller('domicile');
const un = d.presents('domicile').map((x) => x.id).join();
d.aller('clinique'); d.aller('domicile');
const deux = d.presents('domicile').map((x) => x.id).join();
const tous = PERSONNES.filter((x) => x.site === 'domicile');
verifier(un !== deux && tous.every((x) => `${un},${deux}`.split(',').includes(x.id)), `aide à domicile : d’un passage à l’autre, pas les mêmes (${un} puis ${deux})`);
verifier(ids.filter((s) => s !== 'domicile').every((s) => t.presents(s).length === SITES[s].gens.length), 'ailleurs, tout le monde est là');

// ---------- La sauvegarde ----------
const repris = Tournee.restaurer(JSON.parse(JSON.stringify(a.exporter())));
verifier(repris.syndiques('clinique') === a.syndiques('clinique') && repris.visite('clinique') === a.visite('clinique') && repris.etat(p.id).quoi === 'syndique', 'la tournée se reprend à l’identique');
verifier(Tournee.restaurer({ journal: [] }).visite('clinique') === 1, 'une partie de l’étape 1 se reprend');
let refuse = false;
try { Tournee.restaurer({ journal: [['dire', 'personne', 'bien']] }); } catch { refuse = true; }
verifier(refuse, 'une sauvegarde abîmée est refusée');

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
