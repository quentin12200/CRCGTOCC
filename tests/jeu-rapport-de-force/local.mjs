// Le local syndical dans un navigateur : on y entre, on touche le classeur « Repères », il ouvre le PDF du site.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const serveur = http.createServer((q, r) => {
    let f = path.join(racine, path.normalize(decodeURIComponent(q.url.split('?')[0])));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!f.startsWith(racine) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream' });
    r.end(fs.readFileSync(f));
}).listen(0);
await new Promise((ok) => serveur.once('listening', ok));

const navigateur = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await navigateur.newContext({ ...devices['iPhone 13'] })).newPage();
page.setDefaultTimeout(30000);
const erreurs = [];
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };
page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
const photo = async (nom) => { if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}-${nom}.png` }); };
const bouton = (texte) => page.waitForFunction((t) => document.querySelector('#b-agir').offsetParent && document.querySelector('#b-agir').textContent.includes(t), texte);
const titre = () => page.evaluate(() => window.__jeu.ui.fiche?.titre || '');

try {
    await page.goto(`http://localhost:${serveur.address().port}/jeu-rapport-de-force/?graine=7`);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    // Les fenêtres de l’histoire qui s’ouvrent d’elles-mêmes sont refermées avant de continuer
    const passer = async () => {
        for (let i = 0, calme = 0; i < 40 && calme < 4; i++) {
            const ouverte = await page.evaluate(() => { const u = window.__jeu.ui; if (u.fiche) u.choisir([u.fiche.choix.filter((c) => !c.bloque)[0].id]); return !!u.fiche; });
            calme = ouverte ? 0 : calme + 1;
            await page.waitForTimeout(500);
        }
    };
    await page.tap('#b-commencer');
    await passer();
    await page.evaluate(() => { const j = window.__jeu; Object.assign(j.foule.joueur, { x: j.LIEUX.local.x, z: j.LIEUX.local.z }); });
    await bouton('Entrer dans le local');
    await page.tap('#b-agir');
    await bouton('Sortir du local');
    await passer();
    await photo('local');

    // Toucher le classeur : on marche jusqu'à lui, et il s'ouvre
    const p = await page.evaluate(() => window.__jeu.local.ecran('reperes'));
    const ecran = page.viewportSize();
    verifier(!!p && p.x > 0 && p.x < ecran.width && p.y > 0 && p.y < ecran.height, 'le classeur se voit dès qu’on entre');
    await page.touchscreen.tap(p.x, p.y);
    // Une fenêtre de l'histoire peut s'ouvrir en chemin : on la referme, et la marche reprend
    for (let i = 0; i < 80 && !(await titre()).includes('repères'); i++) {
        await page.evaluate(() => { const u = window.__jeu.ui; if (u.fiche && !u.fiche.titre.includes('repères')) u.choisir([u.fiche.choix.filter((c) => !c.bloque)[0].id]); });
        await page.waitForTimeout(500);
    }
    verifier((await titre()).includes('repères revendicatifs'), `toucher le classeur l’ouvre (${await titre()})`);
    await photo('classeur');

    // Le PDF s'ouvre pendant le toucher (sinon le téléphone bloquerait la nouvelle page)
    await page.evaluate(() => { window.open = (u) => { window.__ouvert = { u: String(u), toucher: navigator.userActivation.isActive }; return null; }; });
    await page.tap('#f-choix button[data-id="ouvrir"]');
    const ouvert = await page.evaluate(() => window.__ouvert);
    verifier(ouvert?.u.endsWith('/2026_FicheReperes_54eCongres_V4.pdf') && ouvert.toucher, `le PDF des Repères s’ouvre (${ouvert?.u})`);
    const reponse = ouvert && await page.request.head(ouvert.u);
    verifier(reponse?.status() === 200 && reponse.headers()['content-type'] === 'application/pdf', 'le fichier est bien là');

    // Devant le classeur, le bouton le rouvre ; ailleurs, il fait sortir
    await passer();
    await bouton('Ouvrir les Repères');
    await page.tap('#b-agir');
    verifier((await titre()).includes('repères revendicatifs'), 'le bouton rouvre le classeur');
    await page.tap('#f-choix button[data-id="non"]');
    await passer();
    const porte = await page.evaluate(() => window.__jeu.local.ecran('porte'));
    await page.touchscreen.tap(porte.x, porte.y);
    await page.waitForTimeout(2500);
    await passer();
    await bouton('Sortir du local');
    await page.tap('#b-agir');
    await page.waitForFunction(() => !window.__jeu.local.actif);
    verifier(true, 'on ressort du local');
} catch (e) {
    await photo('echec');
    verifier(false, e.message.split('\n')[0]);
}
verifier(!erreurs.length, `aucune erreur ${erreurs.slice(0, 3).join(' | ')}`);
await navigateur.close();
serveur.close();
process.exit(echecs ? 1 : 0);
