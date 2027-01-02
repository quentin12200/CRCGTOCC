// Les règles de l'union locale : joue des années entières avec des façons de faire différentes.
import { Union } from '../../jeu-rapport-de-force/js/ul.js';
import { SCENARIO_UD } from '../../jeu-rapport-de-force/js/ud-donnees.js';

let fautes = 0;
const verifier = (vrai, quoi) => { console.log(`${vrai ? '✔' : '✘'} ${quoi}`); if (!vrai) fautes++; };

// Chaque stratégie donne, pour une demande, les options à essayer dans l'ordre
const STRATEGIES = {
    accompagner: () => ['accompagner', 'faire'],
    faire: () => ['faire'],
    laisser: () => [],
    // Comme « accompagner », mais en commençant par la permanence
    implanter: () => ['accompagner', 'faire'],
    hasard: (i) => ((i * 7 + 3) % 3 ? ['accompagner', 'faire'] : ['faire'])
};

function jouer(style, depart = new Union()) {
    const u = depart;
    let i = 0, garde = 0;
    while (!u.fini && garde++ < 20) {
        const demandes = u.demandes();
        if (style === 'implanter') demandes.sort((a, b) => b.permanence - a.permanence);
        for (const d of demandes) {
            for (const option of STRATEGIES[style](i++)) if (u.decider(d.id, option)) break;
            if (u.libres < 0) throw new Error('camarades négatifs');
        }
        u.clore();
    }
    return u;
}

const resume = (u) => `rapport ${u.rapport} %, debout ${u.debout}, nouvelles bases ${u.implantations}, syndiqués ${u.adherents}, ${u.congres().titre}`;
const bilans = Object.fromEntries(Object.keys(STRATEGIES).map((s) => [s, jouer(s)]));
for (const [s, u] of Object.entries(bilans)) console.log(`  ${s.padEnd(12)} ${resume(u)}`);
const { accompagner, faire, laisser, implanter } = bilans;

verifier(accompagner.rapport > faire.rapport && faire.rapport > laisser.rapport, 'accompagner renforce plus que faire à la place, qui renforce plus que laisser');
verifier(accompagner.debout > faire.debout, 'accompagner fait tenir debout plus de syndicats');
verifier(implanter.implantations >= 2 && faire.implantations === 0, 'la CGT entre dans de nouvelles entreprises en accompagnant');
verifier(new Set(Object.values(bilans).map((u) => u.congres().titre)).size === 3, 'les trois fins du congrès sont possibles');

// Plus de demandes que de camarades, chaque semaine
const u = new Union();
let toujours = true;
while (!u.fini) {
    const demandes = u.demandes();
    if (demandes.length * 2 <= u.disponibles) toujours = false;
    for (const d of demandes) if (!u.decider(d.id, 'accompagner')) u.decider(d.id, 'faire');
    u.clore();
}
verifier(toujours, 'chaque semaine, tout accompagner est impossible');

// Le renfort arrive la semaine suivante, jamais en cours de semaine
const r = new Union();
r.decider('ribelle-piquet', 'accompagner');
verifier(r.disponibles === 3 && r.libres === 1, 'un renfort gagné ne sert pas la même semaine');
verifier(!r.decider('tilleuls-liste', 'accompagner') && r.decider('tilleuls-liste', 'faire'), 'sans camarade libre, seul le moins coûteux reste possible');
verifier(!r.decider('tilleuls-liste', 'faire') && !r.decider('hopital-manif', 'faire'), 'on ne répond ni deux fois, ni à une demande pas encore arrivée');
r.clore();
verifier(r.disponibles === 4, 'la semaine suivante, un camarade de plus');

// Reprise : le même état après sauvegarde, en cours de semaine comme à la fin
for (const style of Object.keys(STRATEGIES)) {
    const a = new Union();
    const d = a.demandes()[0];
    for (const option of STRATEGIES[style](0)) if (a.decider(d.id, option)) break;
    const b = Union.restaurer(JSON.parse(JSON.stringify(a.exporter())));
    const fa = jouer(style, a), fb = jouer(style, b);
    const c = Union.restaurer(JSON.parse(JSON.stringify(fa.exporter())));
    if (resume(fa) !== resume(fb) || resume(fa) !== resume(c)) { verifier(false, `reprise différente (${style})`); }
}
verifier(true, 'la reprise d’une sauvegarde redonne le même état');
let refuse = false;
try { Union.restaurer({ journal: [['inconnue', 'faire']] }); } catch { refuse = true; }
verifier(refuse, 'une sauvegarde abîmée est refusée');

// La permanence : les situations sans CSE, une à une
const s = new Union();
const salaire = s.demandes().find((d) => d.id === 'sit-salaire');
verifier(!!salaire && salaire.permanence, 'une situation attend à la permanence la première semaine');
const jouerFiche = (union, id, reponses) => { let f = union.fiche(id); for (const r of reponses) f = f.suite([r]); return f; };
const rapport = s.rapport, libres = s.libres;
const fin = jouerFiche(s, 'sit-salaire', ['oui', 'oui', 'oui']);
verifier(s.choix['sit-salaire'] === 'bien' && s.libres === libres && s.rapport > rapport && fin.sousTexte.includes('L3242-1'), 'bien répondre renforce, sans prendre de camarade');
const mauvais = new Union();
const avant = mauvais.rapport;
jouerFiche(mauvais, 'sit-salaire', ['esquive', 'esquive', 'oui']);
verifier(mauvais.choix['sit-salaire'] === 'mal' && mauvais.rapport < avant, 'mal répondre affaiblit');
verifier(Union.restaurer(JSON.parse(JSON.stringify(s.exporter()))).rapport === s.rapport, 'une situation traitée se reprend à l’identique');
const semaines = new Set();
for (const a = new Union(); !a.fini; a.clore()) for (const d of a.demandes()) if (d.id.startsWith('sit-')) semaines.add(d.id);
verifier(semaines.size === 5, 'les cinq situations de permanence passent dans l’année');

// ---------- L’union départementale : les mêmes règles, un autre territoire ----------
console.log('  Union départementale');
const ud = () => new Union(SCENARIO_UD);
const bilansUD = Object.fromEntries(Object.keys(STRATEGIES).map((s) => [s, jouer(s, ud())]));
// Ici, « implanter » commence par les manques du département
const vers = ud();
while (!vers.fini) {
    const ouManque = (d) => (SCENARIO_UD.demandes.find((x) => x.id === d.id).entreprise ? 1 : 0);
    for (const d of vers.demandes().sort((a, b) => ouManque(b) - ouManque(a))) if (!vers.decider(d.id, 'accompagner')) vers.decider(d.id, 'faire');
    vers.clore();
}
bilansUD.implanter = vers;
for (const [s, x] of Object.entries(bilansUD)) console.log(`  ${s.padEnd(12)} ${resume(x)}`);
verifier(bilansUD.accompagner.rapport > bilansUD.faire.rapport && bilansUD.faire.rapport > bilansUD.laisser.rapport, 'UD : aider à faire renforce plus que faire à la place, qui renforce plus que laisser');
verifier(bilansUD.accompagner.debout > bilansUD.faire.debout, 'UD : accompagner fait tenir debout plus d’unions locales');
verifier(bilansUD.implanter.implantations >= 2 && bilansUD.faire.implantations === 0, 'UD : les manques se comblent en accompagnant');
verifier(new Set(Object.values(bilansUD).map((x) => x.congres().titre)).size === 3, 'UD : les trois fins du congrès sont possibles');
const tout = ud();
let jamais = true;
while (!tout.fini) {
    if (tout.demandes().length * 2 <= tout.disponibles) jamais = false;
    for (const d of tout.demandes()) if (!tout.decider(d.id, 'accompagner')) tout.decider(d.id, 'faire');
    tout.clore();
}
verifier(jamais, 'UD : chaque mois, tout accompagner est impossible');
const ids = SCENARIO_UD.demandes.map((d) => d.id);
verifier(new Set(ids).size === ids.length && SCENARIO_UD.demandes.every((d) => (!d.syndicat || tout.syndicat(d.syndicat)) && (!d.entreprise || tout.entreprises.some((e) => e.id === d.entreprise))), 'UD : chaque demande désigne une union locale ou un manque qui existe');
verifier(Union.restaurer(JSON.parse(JSON.stringify(bilansUD.hasard.exporter())), SCENARIO_UD).rapport === bilansUD.hasard.rapport, 'UD : une partie se reprend à l’identique');
verifier(tout.fiche('congres-ud').sousTexte.includes('ce mois-ci') && /Mois 1|Unions locales/.test(JSON.stringify(ud().clore()) + tout.congres().lignes.map((l) => l.nom)), 'UD : les mots sont ceux du département');

// ---------- La carte du territoire (2D) ----------
const { lieuDe, reperes, disposer } = await import('../../jeu-rapport-de-force/js/carte.js');
const { SCENARIO_UL } = await import('../../jeu-rapport-de-force/js/ul-donnees.js');
const ou = (u, quoi) => Object.entries(reperes(u)).filter(([, r]) => r[quoi]).map(([id]) => id).sort().join();
const carte = new Union();
verifier(ou(carte, 'lutte') === 'ribelle', `carte : la première semaine, seul Ribelle est en lutte (${ou(carte, 'lutte')})`);
verifier(ou(carte, 'parrainer') === 'maurel,phonea,quaivert', 'carte : au départ, les trois entreprises sans CGT sont à parrainer');
carte.decider('perm-yanis', 'accompagner'); carte.clore();
carte.decider('perm-quaivert', 'accompagner');
verifier(ou(carte, 'parrainer') === 'maurel,phonea', 'carte : la CGT entrée chez Quaivert, on ne le parraine plus');
verifier(ou(new Union(SCENARIO_UD), 'parrainer') === '', 'carte : pas de parrainage à l’union départementale');
for (const sc of [SCENARIO_UL, SCENARIO_UD]) {
    const perdues = sc.demandes.filter((d) => { const l = lieuDe(d, sc.lieu.plan); return l === 'maison' ? !!(sc.lieu.plan.bases[d.syndicat] || sc.lieu.plan.bases[d.entreprise]) : !sc.lieu.plan.bases[l]; });
    verifier(!perdues.length, `carte ${sc.vue} : chaque demande a son lieu`);
}
verifier(reperes(new Union()).quaivert.demandes[0]?.qui === 'Yanis', 'carte : Yanis, venu à la permanence, s’affiche sur Quaivert');
const zone = { x0: 0, y0: 0, x1: 320, y1: 380 }, boutons = [{ x0: 224, y0: 0, x1: 320, y1: 190 }];
const boites = [...Object.values(SCENARIO_UL.lieu.plan.bases), [512, 560]].map(([x, y], i) => ({ x: x / 1024 * 320, y: y / 600 * 380, l: i % 4 ? 70 : 92, h: 44 }));
const posees = disposer(boites, zone, boutons).map((p, i) => ({ x0: p.x - boites[i].l / 2, x1: p.x + boites[i].l / 2, y0: p.y - 22, y1: p.y + 22 }));
const croise = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
verifier(posees.every((a, i) => a.x0 >= 0 && a.x1 <= 320 && a.y0 >= 0 && a.y1 <= 380 && !croise(a, boutons[0]) && !posees.some((b, k) => k !== i && croise(a, b))), 'carte : sur un petit écran, aucun lieu n’en cache un autre ni ne passe sous les boutons');
verifier(disposer([{ x: 10, y: 10, l: 50, h: 50 }, { x: 20, y: 20, l: 50, h: 50 }], { x0: 0, y0: 0, x1: 60, y1: 60 }).map((p) => p.libre).join() === 'true,false', 'carte : quand la place manque, on le sait');

// ---------- Les bureaux du local : on parle, on décide, et ça compte ----------
{
    const { LOCAUX, piecesDe } = await import('../../jeu-rapport-de-force/js/locaux-donnees.js');
    const { chercherChemin } = await import('../../jeu-rapport-de-force/js/chemin.js');
    const { libreDans } = await import('../../jeu-rapport-de-force/js/sites-donnees.js');
    const { SORTES } = await import('../../jeu-rapport-de-force/js/decor.js');
    const pieces = (v) => LOCAUX[v].zones.map((z) => z.id).join();
    verifier(pieces('ul') === 'sg,tresorier,formation,ce,accueil', `UL : ses pièces (${pieces('ul')})`);
    verifier(pieces('ud') === 'sg,tresorier,secretariat,formation,ce,accueil', `UD : ses pièces, avec le secrétariat (${pieces('ud')})`);
    for (const [v, sc] of [['ul', SCENARIO_UL], ['ud', SCENARIO_UD]]) {
        const lieu = LOCAUX[v], libre = libreDans(lieu);
        const inconnus = lieu.objets.filter((o) => !SORTES.includes(o.quoi)).map((o) => o.quoi);
        const perdus = [...lieu.zones.map((z) => [z.nom, z.point]), ...Object.entries(lieu.places)].filter(([, but]) => {
            const fin = chercherChemin(lieu.arrivee, but, libre).at(-1);
            return !libre(but.x, but.z) || !fin || Math.hypot(fin.x - but.x, fin.z - but.z) > 1.2;
        }).map(([nom]) => nom);
        verifier(libre(lieu.arrivee.x, lieu.arrivee.z) && !perdus.length && !inconnus.length, `${v} : depuis la porte, on rejoint chaque pièce et chaque personne ${perdus.join(', ')} ${inconnus.join()}`);

        const sujets = sc.demandes.filter((d) => d.bureau);
        const parPiece = lieu.zones.filter((z) => z.id !== 'accueil').map((z) => sujets.filter((d) => d.bureau === z.id).length);
        verifier(parPiece.every((n) => n >= 2) && [1, 2, 3, 4].every((m) => sujets.filter((d) => d.semaine === m).length >= 2), `${v} : chaque bureau a deux sujets, et chaque période en apporte au moins deux (${parPiece.join()})`);
        verifier(sujets.every((d) => lieu.places[d.qui] && d.temps.length === 3 && d.temps.every((t) => t.ligne && t.reponses.length === 3)), `${v} : trois temps, trois réponses, et chacun a sa place`);
        verifier(new Set(sc.demandes.map((d) => d.id)).size === sc.demandes.length, `${v} : aucun sujet en double`);

        const jouer3 = (u, id, quoi) => { let f = u.fiche(id); for (let i = 0; i < 3 && f.scene; i++) f = f.suite([quoi]); return f; };
        const premier = sujets.find((d) => d.semaine === 1);
        const bon = new Union(sc), avant = bon.rapport, libres = bon.libres;
        const f = bon.fiche(premier.id);
        verifier(f.scene && f.scene.nom === premier.qui && f.choix.length === 3, `${v} : la conversation se joue face à face`);
        const envoi = jouer3(bon, premier.id, 'bon');
        verifier(!bon.choix[premier.id] && envoi.choix.map((c) => c.id).join() === 'bien,moyen', `${v} : bien menée, c’est à toi de décider si un camarade s’en charge`);
        const fin = envoi.suite(['bien']);
        verifier(bon.choix[premier.id] === 'bien' && bon.libres === libres - 1 && bon.rapport === avant + 2 && !fin.scene, `${v} : avec un camarade, ça avance`);
        const garde = new Union(sc);
        jouer3(garde, premier.id, 'bon').suite(['moyen']);
        verifier(garde.choix[premier.id] === 'moyen' && garde.libres === libres && garde.rapport === avant, `${v} : on peut garder ses camarades pour ailleurs`);
        verifier(sujets.every((d) => d.choix[0].cout === 1 && !d.choix[0].aide && d.choix[0].rapport <= 2), `${v} : les bureaux ne donnent ni camarade en plus ni gros cadeau`);
        const ancienne = Union.restaurer({ journal: [['clore']] }, sc), sans = new Union(sc);
        sans.depuis = 99; sans.clore();
        verifier(ancienne.rapport === sans.rapport && ancienne.demandes().some((d) => d.id.startsWith('b-')) && Union.restaurer(ancienne.exporter(), sc).rapport === sans.rapport, `${v} : une partie déjà commencée n’est pas pénalisée pour des bureaux qui n’existaient pas`);
        const mauvais = new Union(sc);
        jouer3(mauvais, premier.id, 'froid');
        verifier(mauvais.choix[premier.id] === 'mal' && mauvais.rapport < avant, `${v} : mal mené, le rapport de force recule`);
        const vide = new Union(sc);
        vide.depenses = vide.disponibles;
        const bloque = jouer3(vide, premier.id, 'bon');
        verifier(bloque.choix[0].bloque && !bloque.choix[1].bloque, `${v} : plus personne de libre, rien ne se fait tout seul`);
        const repris = Union.restaurer(JSON.parse(JSON.stringify(bon.exporter())), sc);
        verifier(repris.rapport === bon.rapport && repris.libres === bon.libres, `${v} : la conversation se reprend à l’identique`);
        const oublie = new Union(sc);
        const bilan = oublie.clore();
        verifier(bilan.lignes.some((l) => l.nom === premier.qui), `${v} : un bureau oublié se retrouve dans le bilan`);
    }
    verifier(piecesDe(LOCAUX.ul, { qui: 'Martine' }) === 'sg' && piecesDe(LOCAUX.ud, { qui: 'Christine' }) === 'secretariat', 'chacun est dans son bureau');
}

process.exit(fautes ? 1 : 0);
