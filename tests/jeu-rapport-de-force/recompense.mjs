// La récompense à l’écran quand quelqu’un se syndique.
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
const adresse = `http://localhost:${serveur.address().port}/jeu-rapport-de-force/?graine=5`;

const navigateur = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await navigateur.newContext({ ...devices['iPhone 13'] })).newPage();
page.setDefaultTimeout(20000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };
const syndiquer = (n) => page.evaluate((n) => { const p = window.__jeu.partie; p.interne = Math.max(p.interne, p.adherents + n); return p.syndiquer(n); }, n);
const apparait = () => page.waitForSelector('#recompense', { state: 'visible', timeout: 5000 }).then(() => true, () => false);
const disparait = () => page.waitForSelector('#recompense', { state: 'hidden', timeout: 8000 }).then(() => true, () => false);

try {
    await page.goto(adresse);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 180000 });
    await page.tap('#b-commencer');
    for (let i = 0; i < 8 && await page.isVisible('#fenetre'); i++) { await page.locator('#f-choix button').first().tap(); await page.waitForTimeout(250); }
    verifier(!await page.isVisible('#recompense'), 'au départ, aucune récompense à l’écran');

    await syndiquer(1);
    verifier(await apparait(), 'quelqu’un se syndique : la récompense apparaît');
    const texte = await page.locator('#recompense').innerText({ timeout: 2000 });
    verifier(/\+1 syndiqué·e\b/.test(texte) && /maintenant 2\b/.test(texte), `elle dit combien et le total (${texte.replace(/\n+/g, ' | ')})`);
    verifier(await page.locator('#recompense .r-confettis i').count() >= 20, 'avec des confettis');
    await page.waitForTimeout(700);
    if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE });
    const gene = await page.evaluate(() => {
        const b = document.getElementById('b-actions').getBoundingClientRect();
        const dessus = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return { bloque: !!dessus?.closest('#recompense'), etage: Number(getComputedStyle(document.getElementById('recompense')).zIndex), fenetre: Number(getComputedStyle(document.getElementById('fenetre')).zIndex) };
    });
    verifier(!gene.bloque && gene.etage > gene.fenetre, 'elle passe devant les fenêtres sans bloquer les touches');
    verifier(await disparait(), 'puis elle s’efface toute seule');

    await syndiquer(3);
    verifier(await apparait() && /\+3 syndiqué·es/.test(await page.locator('#recompense').innerText()), 'plusieurs cartes d’un coup : « +3 »');
    await disparait();

    await page.evaluate(() => { const p = window.__jeu.partie; p.syndiquer(0); });
    await page.waitForTimeout(600);
    verifier(!await page.isVisible('#recompense'), 'aucune carte : rien ne s’affiche');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await syndiquer(1);
    verifier(await apparait() && !await page.isVisible('#recompense .r-confettis'), 'animations réduites demandées : le message, sans confettis');
} catch (e) { verifier(false, e.message.split('\n')[0]); }
if (erreurs.length) verifier(false, 'erreurs dans la page : ' + erreurs[0]);
await navigateur.close();
serveur.close();
console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
