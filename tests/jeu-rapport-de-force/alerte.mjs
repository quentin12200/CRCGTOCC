// Le script Google (outils/alerte-inscrits.gs) : l'alerte au formateur et le mail de bienvenue au joueur.
// Les services de Google sont imités ; le script est exécuté tel quel.
import fs from 'node:fs';
import crypto from 'node:crypto';

const source = fs.readFileSync(new URL('../../outils/alerte-inscrits.gs', import.meta.url), 'utf8');
const JEU = 'https://formation-cr-cgt-occ.net/jeu-rapport-de-force';
const MOI = 'formateur@example.com';
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };

function google() {
    const g = { mails: [], proprietes: {}, signaux: [], joueurs: {}, refus: false, quota: 100, jour: '2027-01-02' };
    const reponse = (code, corps) => ({ getResponseCode: () => code, getContentText: () => JSON.stringify(corps) });
    const champs = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { stringValue: v }]));
    // L’horloge de l’essai : avant les inscriptions imitées, quelle que soit l’heure réelle
    class Horloge extends Date {
        constructor(...a) { super(...(a.length ? a : ['2027-01-02T09:00:00Z'])); }
    }
    const services = {
        Date: Horloge,
        ScriptApp: { getProjectTriggers: () => [], deleteTrigger() {}, getOAuthToken: () => 'jeton', newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create() {} }) }) }) },
        PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => g.proprietes[k] ?? null, setProperty: (k, v) => { g.proprietes[k] = String(v); } }) },
        Session: { getEffectiveUser: () => ({ getEmail: () => MOI }) },
        Utilities: {
            DigestAlgorithm: { SHA_256: 'sha256' },
            computeDigest: (algo, texte) => [...crypto.createHash(algo).update(texte).digest()],
            base64Encode: (octets) => Buffer.from(octets).toString('base64'),
            formatDate: () => g.jour
        },
        MailApp: {
            getRemainingDailyQuota: () => g.quota,
            sendEmail: (a, sujet, texte) => { g.mails.push(typeof a === 'object' ? a : { to: a, subject: sujet, body: texte }); g.quota--; }
        },
        UrlFetchApp: {
            fetch(url, options = {}) {
                if (url.includes(':runQuery')) {
                    const depuis = JSON.parse(options.payload).structuredQuery.where.fieldFilter.value.timestampValue;
                    const neufs = g.signaux.filter((s) => s.le > depuis).sort((a, b) => a.le.localeCompare(b.le));
                    return reponse(200, neufs.length ? neufs.map((s) => ({ document: { name: `x/documents/signaux/${s.uid}`, fields: { le: { timestampValue: s.le } } } })) : [{}]);
                }
                // Les fiches des joueurs : seul le propriétaire du projet, avec son jeton
                if (g.refus || options.headers?.Authorization !== 'Bearer jeton') return reponse(403, { error: { message: 'PERMISSION_DENIED' } });
                if (url.includes('/joueurs?')) return reponse(200, {});
                const fiche = g.joueurs[url.split('/joueurs/')[1]];
                return fiche ? reponse(200, { fields: champs(fiche) }) : reponse(404, {});
            }
        }
    };
    const script = new Function(...Object.keys(services), `${source}\nreturn { installer, verifier, essaiBienvenue };`)(...Object.values(services));
    let n = 0;
    g.inscrire = (prenom, email = `${prenom.length}-${n}@example.com`) => {
        const uid = `u${++n}`;
        g.joueurs[uid] = { prenom, email };
        g.signaux.push({ uid, le: `2027-01-02T10:00:${String(n).padStart(2, '0')}.000000Z` });
    };
    g.bienvenues = () => g.mails.filter((m) => m.to !== MOI);
    g.alertes = () => g.mails.filter((m) => m.to === MOI);
    return { g, ...script };
}

{
    const { g, installer, verifier: passer } = google();
    g.inscrire('Ancien');
    installer();
    passer();
    verifier(g.alertes().length === 1 && !g.bienvenues().length, 'à l’installation : le formateur est prévenu que c’est en place, les anciens inscrits ne reçoivent rien');
    g.inscrire('Amel', 'amel@example.com');
    passer();
    const [m] = g.bienvenues();
    verifier(g.bienvenues().length === 1 && m.to === 'amel@example.com' && m.name === 'Rapport de force' && /camarade/i.test(m.subject), `un nouvel inscrit reçoit le mail de bienvenue (${m?.to}, « ${m?.subject} »)`);
    verifier(!!m && m.htmlBody.includes(`href="${JEU}"`) && m.body.includes(JEU), 'avec le lien du jeu, en version mise en page et en texte simple');
    verifier(!!m && m.htmlBody.includes('Amel') && /camarade/i.test(m.htmlBody) && m.htmlBody.includes('scénario de base') && m.body.includes('scénario de base'), 'chaleureux : son prénom, « camarade », et le conseil de commencer par le scénario de base');
    verifier(g.alertes().length === 2, 'et le formateur a son alerte');
    passer();
    verifier(g.bienvenues().length === 1, 'un seul mail par personne');
    g.inscrire('Amel', 'AMEL@example.com');
    passer();
    verifier(g.bienvenues().length === 1, 'compte effacé puis recréé avec la même adresse : pas de second mail');
}

{
    const { g, installer, verifier: passer } = google();
    installer();
    // N'importe qui peut ouvrir un compte avec l'adresse de quelqu'un d'autre : le prénom ne doit rien pouvoir y glisser
    g.inscrire('<a href="http://x.example">Gagnez</a>', 'a@example.com');
    g.inscrire('voir spam.example', 'b@example.com');
    g.inscrire('Jean-Pierre', 'c@example.com');
    g.inscrire('N’Golo', 'd@example.com');
    g.inscrire('Zoé', 'e@example.com');
    g.inscrire('Piège', 'f@example.com, g@example.com');
    passer();
    const [a, b, c, d, e] = g.bienvenues();
    verifier(g.bienvenues().length === 5, 'une adresse mal formée (ou multiple) ne reçoit rien');
    verifier([a, b].every((m) => m && !/x\.example|spam\.example|Gagnez/.test(m.subject + m.body + m.htmlBody) && /Bienvenue, camarade !/.test(m.htmlBody)), 'un prénom suspect est remplacé par « camarade » seul');
    verifier(c?.htmlBody.includes('Jean-Pierre') && d?.htmlBody.includes('N’Golo') && e?.htmlBody.includes('Zoé'), 'les vrais prénoms, composés ou accentués, restent');
}

{
    const { g, installer, verifier: passer } = google();
    installer();
    for (let i = 0; i < 35; i++) g.inscrire('Lou', `lou${i}@example.com`);
    passer();
    passer();
    verifier(g.bienvenues().length === 30, `au plus 30 mails de bienvenue par jour (${g.bienvenues().length})`);
    g.jour = '2027-01-03';
    passer();
    verifier(g.bienvenues().length === 35 && new Set(g.bienvenues().map((m) => m.to)).size === 35, 'les suivants partent le lendemain, sans doublon');
}

{
    const { g, installer, verifier: passer } = google();
    installer();
    g.refus = true;
    g.inscrire('Nour', 'nour@example.com');
    try { passer(); } catch { /* Google prévient le propriétaire du script */ }
    verifier(g.alertes().length === 2 && !g.bienvenues().length, 'fiches illisibles : l’alerte part quand même');
    g.refus = false;
    passer();
    verifier(g.bienvenues().length === 1 && g.alertes().length === 2, 'et le mail de bienvenue part dès que l’accès revient, sans seconde alerte');
    g.signaux.push({ uid: 'fantome', le: '2027-01-02T11:00:00.000000Z' });
    g.inscrire('Sam', 'sam@example.com');
    g.signaux.at(-1).le = '2027-01-02T12:00:00.000000Z';
    passer();
    verifier(g.bienvenues().some((m) => m.to === 'sam@example.com'), 'un signal sans fiche (compte effacé entre-temps) ne bloque pas les suivants');
}

{
    const { g, essaiBienvenue } = google();
    essaiBienvenue();
    verifier(g.mails.length === 1 && g.mails[0].to === MOI && g.mails[0].htmlBody.includes(`href="${JEU}"`), 'essai : le formateur reçoit le mail de bienvenue chez lui');
    g.refus = true;
    let erreur = '';
    try { essaiBienvenue(); } catch (e) { erreur = e.message; }
    verifier(/fiches/.test(erreur), `essai : un accès refusé aux fiches est dit clairement (${erreur.slice(0, 80)})`);
}

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
