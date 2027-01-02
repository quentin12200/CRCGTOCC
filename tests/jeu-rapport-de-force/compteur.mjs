// Les parties jouées sans compte : ce qui part, d'où, et comment la page de suivi le montre.
const { compterSansCompte, serviceDuCompteur, tableauDesMois } = await import('../../jeu-rapport-de-force/js/compteur.js');
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };

const surLeSite = (nom = 'formation-cr-cgt-occ.net', webdriver = false) => ({ location: { hostname: nom }, navigator: { webdriver } });

// ---------- D'où l'on compte ----------
verifier(serviceDuCompteur(surLeSite()) === 'https://firestore.googleapis.com/v1' && !!serviceDuCompteur(surLeSite('www.formation-cr-cgt-occ.net')), 'depuis le vrai site, on compte');
verifier(!serviceDuCompteur(surLeSite('localhost')) && !serviceDuCompteur(surLeSite('essai.vercel.app')) && !serviceDuCompteur(surLeSite('faux-formation-cr-cgt-occ.net')), 'ailleurs (essais, aperçus), rien ne part');
verifier(!serviceDuCompteur(surLeSite(undefined, true)), 'un navigateur piloté par un robot n’est pas compté');
verifier(serviceDuCompteur({ __firebase: { firestore: ['127.0.0.1', 8080] } }) === 'http://127.0.0.1:8080/v1', 'avec le simulateur, on lui écrit à lui');

// ---------- Ce qui part ----------
const memoire = new Map();
globalThis.localStorage = { getItem: (k) => memoire.get(k) ?? null, setItem: (k, v) => memoire.set(k, String(v)) };
const envois = [];
let reponse = { ok: true };
const envoyer = async (url, options) => { envois.push({ url, ...options, corps: JSON.parse(options.body) }); return reponse; };
const options = { monde: surLeSite(), envoyer, maintenant: new Date('2027-03-31T23:30:00Z') };
const ajouts = (e) => e.corps.writes[0].updateTransforms.filter((t) => t.increment).map((t) => `${t.fieldPath}+${t.increment.integerValue}`).join();

reponse = { ok: false };
await compterSansCompte('entreprise', options);
reponse = { ok: true };
await compterSansCompte('entreprise', options);
await compterSansCompte('ud', options);
verifier(envois.length === 3 && ajouts(envois[0]) === 'entreprise+1,appareils+1', `la première partie compte aussi l’appareil (${ajouts(envois[0])})`);
verifier(ajouts(envois[1]) === 'entreprise+1,appareils+1', 'un envoi refusé ne marque pas l’appareil comme compté');
verifier(ajouts(envois[2]) === 'ud+1', `ensuite, la partie seule (${ajouts(envois[2])})`);
const ecriture = envois[2].corps.writes[0];
verifier(ecriture.update.name.endsWith('/documents/compteurs/2027-03'), `un total par mois, à l’heure universelle (${ecriture.update.name.split('/').pop()})`);
verifier(Object.keys(ecriture.update.fields).length === 0 && ecriture.updateMask.fieldPaths.length === 0, 'rien d’autre n’est écrit : ni nom, ni adresse, ni identifiant d’appareil');
verifier(envois[2].url.includes(':commit') && envois[2].method === 'POST' && envois[2].keepalive, 'l’envoi survit à un changement de page');
const avant = envois.length;
await compterSansCompte('hote', options);
await compterSansCompte('<img>', options);
await compterSansCompte('entreprise', { ...options, monde: surLeSite('localhost') });
verifier(envois.length === avant, 'inviter, un mode inconnu ou un essai local : rien ne part');
await compterSansCompte('entreprise', { ...options, envoyer: async () => { throw new Error('réseau'); } });
verifier(true, 'sans réseau, le jeu continue');

// ---------- La page de suivi ----------
const t = tableauDesMois([
    { id: '2027-01', entreprise: 3, ul: 1, appareils: 2 },
    { id: '2027-02', entreprise: 1, scenario: 2, ud: 1, plusieurs: 1, appareils: 4 },
    { id: 'autre', entreprise: 99 },
    { id: '2027-03', entreprise: '<b>', ud: -2 }
]);
verifier(t.lignes.map((l) => l.mois).join('|') === 'mars 2027|février 2027|janvier 2027', `le mois le plus récent d’abord (${t.lignes.map((l) => l.mois).join('|')})`);
verifier(t.lignes[1].appareils === 4 && t.lignes[1].parties === 5 && t.lignes[2].parties === 4, 'les appareils et les parties de chaque mois');
verifier(t.lignes[0].parties === 0, 'une valeur étrange compte pour zéro');
verifier(t.total.appareils === 6 && t.total.parties === 9 && t.total.entreprise === 4, `le total (${t.total.appareils} appareils, ${t.total.parties} parties)`);
verifier(tableauDesMois([{ id: '2027-04', sites: 2 }]).lignes[0].parties === 2, 'les parties à plusieurs établissements sont comptées');
verifier(tableauDesMois([]).lignes.length === 0 && tableauDesMois([]).total.parties === 0, 'rien de compté encore');

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
