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

// ---------- Le temps, la caisse, le moral ----------
const g = new Tournee();
verifier(g.semaine === 1 && g.caisse === 60 && !g.fini && ids.every((s) => g.moral[s] > 4), 'au départ : semaine 1, 60 € en caisse, trois sites debout');
const m0 = { ...g.moral };
g.aller('residence');
verifier(g.semaine === 2 && g.caisse === 60 - 12 + 3, `un trajet prend une semaine et coûte, les cotisations rentrent (${g.caisse} €)`);
verifier(g.moral.clinique === m0.clinique - 1 && g.moral.domicile === m0.domicile - 1 && g.moral.residence === m0.residence + 2, 'où l’on va le moral monte, ailleurs il baisse');
verifier(g.aller('residence') === false, 'on ne prend pas la route pour rester sur place');
g.aller('clinique'); g.aller('residence');
const avantOubli = g.moral.domicile;
g.aller('clinique');
verifier(g.semaine === 5 && avantOubli - g.moral.domicile === 2, 'un site dont on n’a jamais entendu les problèmes tombe deux fois plus vite');
const conv = new Tournee();
const avantConv = conv.moral.clinique;
jouer(conv.fiche(p.id), 'bon');
verifier(conv.moral.clinique === avantConv + 1, 'une conversation réussie remonte le moral');

// ---------- La direction ----------
const deuxieme = (site) => PERSONNES.filter((x) => x.site === site && x.temps)[1];
const h = new Tournee();
verifier(h.peut('lucie') === null, 'au premier passage, Lucie ne s’engage pas encore');
h.aller('residence'); h.aller('clinique');
const seuleAici = h.fiche('lucie');
verifier(h.peut('lucie') === null && /deux/.test(seuleAici.scene.ligne), 'seule syndiquée du site, elle ne veut pas entrer à la direction');
jouer(h.fiche(p.id), 'bon').suite(['rdv']);
h.aller('domicile'); h.aller('clinique');
jouer(h.fiche(p.id), 'bon');
verifier(h.syndiques('clinique') === 2 && h.peut('lucie') === 'direction', 'à deux, Lucie peut être sollicitée');
const demandeDirection = h.fiche('lucie');
verifier(demandeDirection.scene?.nom === 'Lucie' && demandeDirection.choix.length === 3, 'on lui demande face à face');
jouer(demandeDirection, 'bon');
verifier(h.direction('clinique') && h.peut(p.id) !== 'direction', 'elle entre à la direction : la clinique y est');
const tenue = [h.moral.clinique]; 
for (const s of ['residence', 'domicile', 'residence', 'domicile']) { h.aller(s); tenue.push(h.moral.clinique); }
verifier(tenue[0] - tenue[4] === 2, `avec quelqu’un à la direction, le site tient deux fois plus longtemps (${tenue.join()})`);

// ---------- Des joueurs pour essayer ----------
function passer(t, site, reponse = 'bon') {
    if (t.fini) return;
    if (t.parkingOuvert(site)) jouer(t.ficheParking(site), 'bon');
    for (const x of t.presents(site)) {
        const quoi = t.peut(x.id);
        if (!quoi) continue;
        const fiche = t.fiche(x.id);
        if (quoi === 'proposer') fiche.suite(['rdv']);
        else { const apres = jouer(fiche, reponse); if (apres?.choix.some((c) => c.id === 'rdv')) apres.suite(['rdv']); }
    }
}
function partie(route, reponse) {
    const t = new Tournee();
    passer(t, 'clinique', reponse);
    for (let n = 0; !t.fini && n < 40; n++) { const s = route[n % route.length]; if (t.aller(s)) passer(t, s, reponse); }
    return t;
}
const bonne = partie(['residence', 'domicile', 'clinique'], 'bon');
verifier(bonne.fini === 'gagne' && bonne.semaine >= 7 && bonne.semaine <= 18 && bonne.caisse >= 0, `en menant bien les conversations et en tournant, on gagne (semaine ${bonne.semaine}, ${bonne.caisse} €)`);
const casanier = partie(['residence', 'clinique'], 'bon');
verifier(casanier.fini === 'site' && casanier.perdu === 'domicile', `un site oublié : plus personne n’y attend (${casanier.fini}, semaine ${casanier.semaine})`);
const muette = partie(['residence', 'domicile', 'clinique'], 'tiede');
verifier(muette.fini && muette.fini !== 'gagne', `en restant tiède, on perd (${muette.fini}, semaine ${muette.semaine})`);
const pauvre = new Tournee();
pauvre.caisse = 8;
pauvre.aller('residence');
verifier(pauvre.fini === 'caisse', 'la caisse vide arrête la partie');
const tard = new Tournee();
tard.semaine = 18;
tard.aller('residence');
verifier(tard.fini === 'delai', 'après la semaine 18, c’est trop tard');

// ---------- La fin ----------
verifier(bonne.aller('domicile') === false && ids.every((s) => bonne.presents(s).every((x) => bonne.peut(x.id) === null)) && !bonne.parkingOuvert('residence'), 'la partie finie, plus rien ne bouge');
const bilan = bonne.bilan();
verifier(bilan.genre === 'fin' && bilan.choix.some((c) => c.id === 'recommencer') && ids.every((s) => bilan.lignes.some((l) => l.nom.includes(SITES[s].court) && l.texte.length > 10)), 'le bilan dit ce que chaque site a mis au cahier');
verifier(casanier.bilan().titre.includes('Aide à domicile'), 'et, perdu, quel site a lâché');
const rejoue = Tournee.restaurer(JSON.parse(JSON.stringify(bonne.exporter())));
verifier(rejoue.fini === 'gagne' && rejoue.semaine === bonne.semaine && rejoue.caisse === bonne.caisse && ids.every((s) => rejoue.moral[s] === bonne.moral[s] && rejoue.direction(s)), 'une partie finie se relit à l’identique');

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
