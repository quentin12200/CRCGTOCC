// Le mode « Plusieurs établissements » dans un navigateur : entrer, marcher, prendre la voiture, revenir.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';
import { Tournee } from '../../jeu-rapport-de-force/js/tournee.js';

// Une partie bien menée, jouée par les règles : il n'y manquera que le dernier geste, fait à l'écran
function presqueGagnee() {
    const t = new Tournee();
    const jouer = (f) => { while (f.scene && f.choix.some((c) => c.id === 'bon')) f = f.suite(['bon']); return f; };
    const passer = (s) => {
        if (t.parkingOuvert(s)) jouer(t.ficheParking(s));
        for (const x of t.presents(s)) {
            const quoi = !t.fini && t.peut(x.id);
            if (!quoi) continue;
            const f = t.fiche(x.id);
            if (quoi === 'proposer') f.suite(['rdv']);
            else { const apres = jouer(f); if (apres.choix.some((c) => c.id === 'rdv')) apres.suite(['rdv']); }
        }
    };
    const route = ['residence', 'domicile', 'clinique'];
    passer('clinique');
    for (let n = 0; !t.fini; n++) { t.aller(route[n % 3]); passer(route[n % 3]); }
    const journal = t.exporter().journal, dernier = journal.pop();
    return { journal, dernier, site: t.ici };
}

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const serveur = http.createServer((q, r) => {
    let f = path.join(racine, path.normalize(decodeURIComponent(q.url.split('?')[0])));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!f.startsWith(racine) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'application/octet-stream' });
    r.end(fs.readFileSync(f));
}).listen(0);
await new Promise((ok) => serveur.once('listening', ok));
const adresse = `http://localhost:${serveur.address().port}/jeu-rapport-de-force/?vue=sites`;

const navigateur = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await navigateur.newContext({ ...devices['iPhone 13'] })).newPage();
page.setDefaultTimeout(20000);
const erreurs = [];
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };
page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
const photo = async (nom) => { if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}-${nom}.png` }); };
const etat = () => page.evaluate(() => { const j = window.__jeu; return { site: j.site, x: j.joueur.x, z: j.joueur.z, voyage: !!j.trajet, titre: document.getElementById('niveau-titre').textContent }; });
const pret = () => page.waitForFunction(() => window.jeuPret, null, { timeout: 180000 });
// Toucher un endroit du lieu, donné en mètres
const toucher = async (x, z) => { const p = await page.evaluate(([x, z]) => window.__jeu.projeter(x, 0, z), [x, z]); await page.touchscreen.tap(p.x, p.y); };

try {
    await page.goto(adresse);
    await pret();
    verifier(await page.getAttribute('#vue-sites', 'aria-current') === 'page', 'le choix « Plusieurs sites » est au menu de départ');
    verifier(await page.locator('[data-secretaire] svg').count() === 3, 'le secrétaire a le visage de Rémi, Sarah ou Corinne');
    await page.tap('[data-secretaire="sarah"]');
    await photo('accueil');
    await page.tap('#b-commencer');
    let e = await etat();
    verifier(e.site === 'clinique' && e.titre === 'Clinique Santéval', `on part de la clinique (${e.titre})`);
    verifier(await page.isVisible('#vue-plan') && !await page.isVisible('#scene'), 'le lieu se voit de dessus');
    await photo('clinique');

    // Marcher : toucher un endroit, on y va
    const avant = e;
    await toucher(2.2, 6.5);
    await page.waitForFunction(() => Math.abs(window.__jeu.joueur.z - 6.5) < 0.8, null, { timeout: 20000 });
    e = await etat();
    verifier(e.z < avant.z - 3, `toucher le sol fait marcher (${avant.z.toFixed(1)} → ${e.z.toFixed(1)})`);

    // Les réglages : rien de la 3D ici
    await page.tap('#b-reglages');
    verifier(!await page.isVisible('#r-3d') && await page.isVisible('[data-effet="reflets"]'), 'les réglages ne parlent pas de 3D ici');
    await page.locator('#reglages [data-fermer]:visible').last().tap();

    // La voiture et la carte
    await page.tap('#b-actions');
    const choix = await page.locator('#cs-choix button').allInnerTexts();
    verifier(choix.length === 3 && /vous y êtes/.test(choix[0]) && await page.isDisabled('[data-site="clinique"]'), `la carte montre les trois (${choix.join(' | ')})`);
    await photo('carte');
    await page.tap('[data-site="residence"]');
    await page.waitForTimeout(500);
    verifier((await etat()).voyage, 'on voit la voiture partir');
    await photo('depart');
    await page.waitForFunction(() => !window.__jeu.trajet && window.__jeu.site === 'residence', null, { timeout: 60000 });
    e = await etat();
    verifier(e.titre === 'Résidence Les Tilleuls' && !await page.isVisible('#carte-sites'), `on arrive à la résidence (${e.titre})`);
    verifier(Math.hypot(e.x - 2.2, e.z - 12.2) < 0.5, 'on descend à côté de sa voiture');
    await photo('residence');
    verifier(await page.innerText('#b-agir') === '🚗 Prendre la voiture', 'près de la voiture, on peut repartir');

    // Reprendre : le même endroit
    await page.reload();
    await pret();
    verifier(/Les Tilleuls/.test(await page.innerText('#b-continuer')), 'la partie se reprend là où on l’a laissée');
    await page.tap('#b-continuer');
    e = await etat();
    verifier(e.site === 'residence', 'reprise à la résidence');
    await page.tap('#b-agir');
    await page.tap('[data-site="domicile"]');
    await page.waitForFunction(() => !window.__jeu.trajet && window.__jeu.site === 'domicile', null, { timeout: 60000 });
    await photo('domicile');
    verifier((await etat()).titre === 'Aide à domicile du Vallon', 'et jusqu’à l’aide à domicile');
    // ---------- Parler : le parking, un collègue, un rendez-vous, une adhésion ----------
    const repondre = async (id) => { await page.tap(`#f-choix button[data-id="${id}"]`); await page.waitForTimeout(250); };
    const fiche = () => page.evaluate(() => { const f = window.__jeu.ui.fiche; return f && { titre: f.titre, visage: !!f.scene && !!document.querySelector('#f-scene svg') }; });
    const carnet = () => page.textContent('#effectif');
    const vers = async (site) => {
        await page.tap('#b-actions');
        await page.tap(`[data-site="${site}"]`);
        await page.waitForFunction((s) => !window.__jeu.trajet && window.__jeu.site === s, site, { timeout: 60000 });
    };
    // Auprès de quelqu'un, le bouton du bas propose de parler
    const aborder = async (id) => {
        await page.evaluate((i) => window.__jeu.aller(i), id);
        await page.waitForSelector('#b-agir:visible:has-text("Parler à")', { timeout: 20000 });
        await page.tap('#b-agir');
        await page.waitForTimeout(400);
    };
    await aborder('parking-domicile');
    let f = await fiche();
    verifier(f?.visage && /parking/.test(f.titre), `sur le parking, on parle face à face (${f?.titre})`);
    await photo('parking');
    await repondre('bon');
    await repondre('bon');
    await repondre('ok');
    verifier(await page.evaluate(() => window.__jeu.tournee.attendu('solene')), 'bien menée, la discussion du parking ouvre une piste');

    await vers('clinique');
    verifier(/1 syndiqué·e(?!s)/.test(await carnet()), `à la clinique, une syndiquée déjà (${await carnet()})`);
    // Toucher la personne à l'écran : on va jusqu'à elle, puis la conversation s'ouvre
    await page.evaluate(() => window.__jeu.aller('tony'));
    await page.waitForTimeout(700);
    const ou = await page.evaluate(() => window.__jeu.ecran('tony'));
    await page.touchscreen.tap(ou.x, ou.y);
    await page.waitForFunction(() => window.__jeu.ui.fiche, null, { timeout: 30000 });
    f = await fiche();
    verifier(f.visage && /^Tony/.test(f.titre), `toucher un collègue ouvre la conversation (${f.titre})`);
    await photo('conversation');
    for (let i = 0; i < 3; i++) await repondre('bon');
    f = await fiche();
    verifier(f?.visage && await page.isVisible('#f-choix button[data-id="rdv"]'), 'le rendez-vous se propose face à face');
    verifier(/Noté dans le carnet : des plannings tenus/i.test(await page.innerText('#f-scene')), 'et on lit ce qui est noté dans le carnet');
    await photo('rendez-vous');
    await repondre('rdv');
    await repondre('ok');
    verifier(/Cahier : 1 sur 3/.test(await carnet()), `la demande est au cahier`);
    await vers('residence');
    await vers('clinique');
    await aborder('tony');
    await repondre('bon');
    await repondre('ok');
    verifier(/2 syndiqué·es/.test(await carnet()), `au passage suivant, Tony adhère (${await carnet()})`);
    await aborder('visiteur');
    f = await fiche();
    verifier(f?.visage && /^Un visiteur/.test(f.titre), 'même pour une seule phrase, on voit la personne');
    await repondre('ok');
    await aborder('lucie');
    f = await fiche();
    verifier(f?.visage && /^Lucie/.test(f.titre) && await page.locator('#f-choix button').count() === 3, 'à deux, on peut demander à Lucie d’entrer à la direction');
    await repondre('tiede');
    await repondre('ok');
    await page.reload();
    await pret();
    // La première image de la page rechargée fige une machine lente : le bouton met du temps à répondre
    await page.tap('#b-continuer', { timeout: 90000 });
    // Une machine chargée peut tarder : on attend que la partie ait repris, et sinon on dit où en est la page
    await page.waitForFunction(() => document.getElementById('hud')?.hidden === false, null, { timeout: 90000 })
        .catch(() => console.log(`page après « Reprendre » : ${page.url()}`));
    await page.waitForTimeout(400);
    verifier(/2 syndiqué·es[\s\S]*Cahier : 1 sur 3/.test(await carnet()), `reprise : les cartes et les demandes sont là (${await carnet()})`);
    await photo('reprise');

    // ---------- Le temps, la caisse, et la fin ----------
    const tableau = await carnet();
    verifier(/Semaine 6 sur 18 · Caisse : \d+ €/.test(tableau) && /moral \d+\/10/.test(tableau) && /Cahier : 1 sur 3 · Direction : 0 sur 3/.test(tableau), `on voit le temps, la caisse, le moral et le but (${tableau.replace(/\n/g, ' | ')})`);
    await page.tap('#b-actions');
    const lignes = await page.locator('#cs-choix button').allInnerTexts();
    verifier(lignes.every((l) => /moral \d+\/10/.test(l)) && /Un trajet : une semaine et 12 €/.test(await page.innerText('#carte-sites')), `la carte montre où ça va mal et ce que coûte un trajet`);
    await photo('carte-moral');
    await page.tap('#cs-fermer');
    // La dernière conversation d'une partie bien menée
    const fin = presqueGagnee();
    verifier(fin.dernier[0] === 'direction', `la partie d'essai se gagne en entrant à la direction (${fin.dernier.join(' ')})`);
    // Déposée avant que la page suivante ne lise (celle qui se ferme enregistre encore la sienne), une seule fois
    await page.addInitScript((d) => {
        if (sessionStorage.getItem('essai-depose')) return;
        sessionStorage.setItem('essai-depose', '1');
        localStorage.setItem('rapport-de-force-sites', JSON.stringify({ version: 1, journal: d.journal, site: d.site, qui: 'remi' }));
    }, fin);
    await page.reload();
    await pret();
    await page.tap('#b-continuer');
    await aborder(fin.dernier[1]);
    await repondre('bon');
    await repondre('ok');
    f = await fiche();
    verifier(f?.titre === 'Le syndicat tient sur les trois sites', `gagné : le bilan s'affiche (${f?.titre})`);
    verifier(/Clinique[\s\S]*Les Tilleuls[\s\S]*Aide à domicile/.test(await page.innerText('#f-lignes')), 'avec ce que chaque site a mis au cahier');
    await photo('gagne');
    await repondre('ok');
    verifier(!await fiche() && await page.innerText('#b-agir') === '🏁 Voir le bilan', 'on revoit le lieu, et le bilan reste à portée');
    await page.tap('#b-agir');
    await repondre('recommencer');
    await pret();
    verifier(await page.isHidden('#b-continuer'), 'recommencer efface la partie');

    const deborde = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    verifier(deborde <= 0, 'rien ne dépasse en largeur');
} catch (e) { verifier(false, e.message.slice(0, 2000)); }
verifier(!erreurs.length, `aucune erreur dans la page ${erreurs.slice(0, 2).join(' / ')}`);
await navigateur.close();
serveur.close();
console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
