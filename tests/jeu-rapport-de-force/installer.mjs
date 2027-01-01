// Installer le jeu sur le téléphone : une icône sur l’écran d’accueil, comme une application.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const serveur = http.createServer((q, r) => {
    let f = path.join(racine, path.normalize(decodeURIComponent(q.url.split('?')[0])));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!f.startsWith(racine) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
    r.end(fs.readFileSync(f));
}).listen(0);
await new Promise((ok) => serveur.once('listening', ok));
const origine = `http://localhost:${serveur.address().port}`;
const adresse = `${origine}/jeu-rapport-de-force`; // sans « / » final, comme sur le site

const navigateur = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const erreurs = [];
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };
async function ouvrir(appareil, avant) {
    const contexte = await navigateur.newContext({ ...devices[appareil] });
    if (avant) await contexte.addInitScript(avant);
    const page = await contexte.newPage();
    page.setDefaultTimeout(5000);
    page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
    await page.goto(adresse);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 180000 });
    // Sans carte graphique, les premières images bloquent l’écran : on touche quand il répond de nouveau
    const debut = Date.now();
    await page.evaluate(() => new Promise((ok) => {
        let bonnes = 0, avant = performance.now();
        const fin = avant + 60000;
        const suivre = (t) => { bonnes = t - avant < 500 ? bonnes + 1 : 0; avant = t; if (bonnes >= 10 || t > fin) ok(); else requestAnimationFrame(suivre); };
        requestAnimationFrame(suivre);
    }));
    console.log(`  (${appareil} : l’écran répond ${((Date.now() - debut) / 1000).toFixed(1)} s après le chargement)`);
    return page;
}

try {
    const page = await ouvrir('Pixel 5');
    const lien = await page.evaluate(() => document.querySelector('link[rel="manifest"]')?.href || '');
    const m = lien ? await (await fetch(lien)).json() : {};
    verifier(m.display === 'standalone' && m.short_name === 'Rapport de force', 'le jeu se présente comme une application');
    verifier(new URL(adresse).pathname.startsWith(m.scope || '?') && m.start_url === '/jeu-rapport-de-force', 'elle s’ouvre sur le jeu, et y reste');
    const tailles = [];
    for (const i of m.icons || []) {
        const r = await fetch(new URL(i.src, origine));
        const octets = Buffer.from(await r.arrayBuffer());
        tailles.push(r.ok && `${octets.readUInt32BE(16)}x${octets.readUInt32BE(20)}` === i.sizes ? `${i.sizes} ${i.purpose}` : 'absente');
    }
    verifier(['192x192 any', '512x512 any', '512x512 maskable'].every((t) => tailles.includes(t)), `ses icônes existent (${tailles.join(', ') || 'aucune'})`);
    const pomme = await page.evaluate(() => document.querySelector('link[rel="apple-touch-icon"]')?.href || '');
    verifier(!!pomme && (await fetch(pomme)).ok, 'une icône aussi pour l’iPhone');
    const cdp = await page.context().newCDPSession(page);
    const manques = (await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.map((e) => e.errorId).filter((e) => e !== 'in-incognito');
    verifier(!!lien && !manques.length, `Chrome la juge installable (${manques.join(', ') || 'rien ne manque'})`);

    verifier(await page.locator('#b-installer').count() === 1 && !await page.isVisible('#b-installer'), 'sans proposition du navigateur, pas de bouton inutile');
    await page.evaluate(() => {
        const e = new Event('beforeinstallprompt', { cancelable: true });
        e.prompt = () => { window.__propose = true; return Promise.resolve(); };
        dispatchEvent(e);
    });
    await page.tap('#b-installer');
    verifier(await page.evaluate(() => window.__propose === true), 'Android : le bouton ouvre la fenêtre d’installation');

    // Chaque téléphone est fermé quand on en a fini : deux jeux ouverts se gênent sur une machine lente
    await page.context().close();
    const iphone = await ouvrir('iPhone 13');
    await iphone.tap('#b-installer');
    verifier((await iphone.textContent('#installer-aide')).includes('écran d’accueil') && await iphone.isVisible('#installer-aide'), 'iPhone : le bouton explique le geste');
    if (process.env.CAPTURE) { await iphone.locator('#installer-aide').scrollIntoViewIfNeeded(); await iphone.screenshot({ path: `${process.env.CAPTURE}-installer.png` }); }

    await iphone.context().close();
    const deja = await ouvrir('iPhone 13', () => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
    verifier(!await deja.isVisible('#b-installer'), 'déjà installé : plus de bouton');
} catch (e) { verifier(false, e.message.split('\n').slice(0, 8).join(' | ')); }
if (erreurs.length) verifier(false, 'erreurs dans la page : ' + erreurs[0]);
await navigateur.close();
serveur.close();
console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
