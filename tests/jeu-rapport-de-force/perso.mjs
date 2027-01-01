// La partie sur mesure : réglages, tailles d'entreprise, services, textes, et l'équilibre des règles.
// Les réglages se lisent au chargement des données : chaque cas tourne dans son propre programme.
import { spawnSync } from 'node:child_process';

let echecs = 0;
const verifier = (ok, texte) => { console.log(`${ok ? '✔' : '✘'} ${texte}`); if (!ok) echecs++; };
const JS = '../../jeu-rapport-de-force/js/';

const SUR_MESURE = {
    depart: 'corinne', prenom: 'Amel', femme: true, peau: 2, cheveux: 3, veste: '#1d4f91',
    entreprise: 'Atria Santé', ville: 'Brumont', produit: 'des soins', histoire: 'Atria Santé a changé de direction au printemps.', sujet: 'fatigue', effectif: 100,
    services: { montage: { nom: 'Urgences', court: 'Urgences', sujet: '« Quatre lits de plus, personne en plus. »' }, logistique: { ouvert: false }, gardiennage: { ouvert: false }, montageX: {} }
};

if (process.env.CAS) {
    const cas = JSON.parse(process.env.CAS);
    globalThis.__perso = cas.perso;
    const { ZONES, EFFECTIF, ENTREPRISE, VILLE, PROPOSITIONS, NIVEAUX, zoneDe, PERSONNES } = await import(`${JS}donnees.js`);
    const { accorder, ROLES, PROLOGUES } = await import(`${JS}roles.js`);
    const { traduire, PERSO } = await import(`${JS}perso.js`);
    const { Partie } = await import(`${JS}jeu.js`);
    const { siegesCse } = await import(`${JS}donnees.js`);
    const { simuler, PROFILS } = await import(`${JS}auto.js`);
    const issues = {};
    for (const [nom, profil] of Object.entries(PROFILS)) {
        issues[nom] = [];
        for (let g = 1; g <= cas.parties; g++) {
            const partie = new Partie(g, PERSO?.depart || 'remi');
            simuler(g, profil, { partie });
            issues[nom].push(partie.fin?.type || 'encours');
        }
    }
    const prologue = PROLOGUES[PERSO?.depart || 'remi'];
    console.log(JSON.stringify({
        EFFECTIF, ENTREPRISE, VILLE, perso: PERSO,
        zones: ZONES.map((z) => [z.id, z.nom, z.effectif, z.sujet]),
        idees: PROPOSITIONS.map((p) => p.zone),
        fermees: PERSONNES.filter((p) => p.niveau < 4).map(zoneDe),
        atelier: traduire(NIVEAUX[1].titre),
        elisions: accorder('L’histoire de Rémi, que Rémi écrit. Chef d’atelier.', PERSO?.depart || 'remi'),
        textes: [accorder('Rémi est [prêt|prête] chez Korvane, à Valmerande, à l’atelier.', PERSO?.depart || 'remi'), traduire('L’atelier, Korvane Industries, de l’atelier, dans l’atelier')],
        prologue: prologue.map((p) => accorder(`${p.titre} ${p.texte} ${p.sousTexte || ''}`, PERSO?.depart || 'remi')).join(' / '),
        role: ROLES[PERSO?.depart || 'remi'],
        objectif: new Partie(1).constructor && (() => { const p = new Partie(1); p.niveau = 2; return p.objectifs().at(-1).texte; })(),
        sieges: siegesCse(EFFECTIF),
        issues
    }));
    process.exit(0);
}

const jouer = (perso, parties = 12) => {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, CAS: JSON.stringify({ perso, parties }) }, encoding: 'utf8', maxBuffer: 1e7, cwd: new URL('.', import.meta.url).pathname });
    if (r.status) { console.log(r.stderr.split('\n').slice(0, 8).join('\n')); return null; }
    return JSON.parse(r.stdout.trim().split('\n').pop());
};
const compte = (liste, quoi) => liste.filter((x) => x === quoi).length;

const normal = jouer(null);
verifier(normal && normal.perso === null && normal.EFFECTIF === 500 && normal.ENTREPRISE === 'Korvane Industries' && normal.zones.length === 7 && /\/60\)/.test(normal.objectif) && normal.sieges === 13,
    'sans réglages, le jeu est comme avant (500 salarié·es, Korvane, objectif 60, 13 sièges)');

const s = jouer(SUR_MESURE);
verifier(s && s.EFFECTIF === 100 && s.ENTREPRISE === 'Atria Santé' && s.VILLE === 'Brumont', 'taille, entreprise et ville sont reprises');
if (s) {
    const ids = s.zones.map((z) => z[0]);
    verifier(ids.length === 5 && !ids.includes('logistique') && !ids.includes('gardiennage') && ids.includes('montage'), `les services fermés disparaissent (${ids.join()})`);
    verifier(s.zones.reduce((t, z) => t + z[2], 0) === 100 && s.zones.every((z) => z[2] >= 1), `les services ouverts se partagent les 100 salarié·es (${s.zones.map((z) => z[2]).join('+')})`);
    verifier(s.fermees.every((z) => ids.includes(z)) && s.idees.every((z) => ids.includes(z)), 'plus personne ni aucune idée dans un service fermé');
    const urgences = s.zones.find((z) => z[0] === 'montage');
    verifier(urgences[1] === 'Urgences' && urgences[3] === '« Quatre lits de plus, personne en plus. »' && s.atelier === 'Le service', 'l’atelier renommé prend son nom, son sujet, et on dit « le service »');
    verifier(s.textes[0] === 'Amel est prête chez Atria Santé, à Brumont, au service.' && s.textes[1] === 'Le service, Atria Santé, du service, dans le service', `les textes suivent (${s.textes.join(' / ')})`);
    verifier(s.elisions === 'L’histoire d’Amel, qu’Amel écrit. Chef de service.', `les élisions suivent (${s.elisions})`);
    verifier(s.role.nom === 'Amel' && s.role.femme === true && s.role.confiance === normalConfiance('corinne'), 'le prénom et les accords changent, le point de départ garde ses règles');
    verifier(/changé de direction au printemps/.test(s.prologue) && /Amel/.test(s.prologue) && !/Korvane|Corinne|Rémi|\[/.test(s.prologue), 'l’histoire écrite remplace celle de Korvane');
    verifier(/\/12\)/.test(s.objectif) && s.sieges === 6, `les objectifs et les sièges suivent la taille (${s.objectif} ; ${s.sieges} sièges)`);
}
function normalConfiance(role) { return { remi: 40, sarah: 32, corinne: 50 }[role]; }

for (const effectif of [100, 250, 1000]) {
    const r = jouer({ effectif }, 25);
    verifier(r && compte(r.issues.patient, 'victoire') === 25 && compte(r.issues.frontal, 'victoire') <= 2 && compte(r.issues.frontal, 'encours') === 0,
        `${effectif} salarié·es : la méthode patiente gagne, la frontale non (${r ? `${compte(r.issues.patient, 'victoire')}/25 et ${compte(r.issues.frontal, 'victoire')}/25` : 'panne'})`);
}

const tordu = jouer({ prenom: '<b>{x|y}[z]' + 'a'.repeat(80), effectif: 7, depart: 'chef', peau: 99, veste: 'red;', services: { montage: { ouvert: false } }, entreprise: '   ' }, 1);
verifier(tordu && tordu.perso.effectif === 500 && tordu.perso.depart === 'remi' && tordu.perso.prenom.length <= 20 && !/[<>{}[\]|]/.test(tordu.perso.prenom) && tordu.ENTREPRISE === 'Korvane Industries' && tordu.zones.length === 7 && tordu.perso.peau === null && tordu.perso.veste === null,
    'des réglages bizarres sont ramenés à des valeurs sûres, l’atelier reste ouvert');

// Les scénarios tout prêts : complets, et avec la même difficulté
const { EXEMPLES } = await import(`${JS}perso-exemples.js`);
const { SERVICES } = await import(`${JS}perso.js`);
const METIERS = Object.keys(EXEMPLES.commerce.metiers).sort().join();
for (const [id, nom] of [['transports', 'Autocars Sorbier'], ['mairie', 'Mairie de Rocheval']]) {
    const e = EXEMPLES[id];
    const complet = !!e && e.entreprise === nom && e.entreprise.length <= 30 && e.histoire.length <= 600 && e.constats.length === 4
        && Object.keys(e.metiers).sort().join() === METIERS
        && SERVICES.every((z) => e.services[z]?.nom && e.services[z].nom.length <= 30 && e.services[z].court.length <= 14 && e.services[z].sujet.length <= 200);
    verifier(complet, `${id} : un scénario complet`);
    if (!complet) continue;
    const r = jouer(e, 25);
    verifier(r && r.ENTREPRISE === nom && r.zones.length === 7 && compte(r.issues.patient, 'victoire') === 25 && compte(r.issues.frontal, 'victoire') <= 2,
        `${id} : la méthode patiente gagne, la frontale non (${r ? `${compte(r.issues.patient, 'victoire')}/25 et ${compte(r.issues.frontal, 'victoire')}/25` : 'panne'})`);
}

// À la mairie, on parle comme dans le public
const { traduire, nettoyerPerso } = await import(`${JS}perso.js`);
const mairie = nettoyerPerso(EXEMPLES.mairie);
for (const [avant, apres] of [
    ['La direction convoque le CSE.', 'La mairie convoque le CST.'],
    ['Les salarié·es de l’entreprise, devant l’usine.', 'Les agent·es de la collectivité, devant la mairie.'],
    ['Un salarié seul, la parole d’un salarié, le salarié.', 'Un agent seul, la parole d’un agent, l’agent.'],
    ['Deux cents salariés au montage.', 'Deux cents agents aux services techniques.'],
    ['La direction syndicale répond à la direction.', 'La direction syndicale répond à la mairie.'],
    ['Ton patron et une entreprise voisine.', 'Ton patron et une entreprise voisine.'],
    ['Le syndicat CGT Korvane, de chez Korvane.', 'Le syndicat CGT Mairie de Rocheval, de la mairie de Rocheval.'],
    ['Saisir le conseil de prud’hommes pour un intérimaire.', 'Saisir le tribunal administratif pour un contractuel.'],
    ['Les clients attendent.', 'Les usagers attendent.'],
    ['Une {patron|petite phrase} reste entière.', 'Une {patron|petite phrase} reste entière.']
]) {
    const dit = mairie ? traduire(avant, mairie) : '';
    verifier(dit === apres, `mairie : « ${avant} » se dit « ${dit} »`);
}
verifier(traduire('La direction et le CSE.', nettoyerPerso(EXEMPLES.commerce)) === 'La direction et le CSE.', 'dans le privé, les mots ne changent pas');

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
