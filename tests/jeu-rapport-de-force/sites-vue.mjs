// Le mode « Plusieurs établissements » dans un navigateur : entrer, marcher, prendre la voiture, revenir.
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
    const deborde = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    verifier(deborde <= 0, 'rien ne dépasse en largeur');
} catch (e) { verifier(false, e.message.split('\n').slice(0, 3).join(' | ')); }
verifier(!erreurs.length, `aucune erreur dans la page ${erreurs.slice(0, 2).join(' / ')}`);
await navigateur.close();
serveur.close();
console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
