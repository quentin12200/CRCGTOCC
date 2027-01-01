// La cloche : les messages passent vite, on les retrouve tous là.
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
const pret = () => page.waitForFunction(() => window.jeuPret, null, { timeout: 180000 });
const journal = () => page.$$eval('#journal-liste li', (l) => l.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
const dire = (texte, ton) => page.evaluate(([t, o]) => window.__jeu.ui.message(t, o), [texte, ton]);
const pastille = async () => (await page.isVisible('#n-cloche')) ? (await page.innerText('#n-cloche')) : '';
const passer = async () => { for (let i = 0; i < 8 && await page.isVisible('#fenetre'); i++) { await page.locator('#f-choix button').first().tap(); await page.waitForTimeout(250); } };

try {
    await page.goto(adresse);
    await pret();
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await passer();
    verifier(await page.isVisible('#b-cloche'), 'une cloche dans les boutons du jeu');
    if (await page.isVisible('#b-cloche')) {
        // Ce qui s'est dit en démarrant est lu
        await page.tap('#b-cloche');
        await page.tap('#journal [data-fermer]');
        await page.waitForTimeout(400);
        await dire('Essai : premier message', 'bien');
        await dire('Essai : deuxième message', 'patron');
        await page.waitForTimeout(5500);
        verifier(await page.locator('#messages .message', { hasText: 'Essai : deuxième' }).count() === 1, 'un message reste un peu plus de cinq secondes à l’écran');
        await page.waitForTimeout(2000);
        verifier(await page.locator('#messages .message', { hasText: 'Essai' }).count() === 0 && await pastille() === '2', `les messages partis, la cloche en compte 2 (${await pastille()})`);
        await page.tap('#b-cloche');
        const lus = await journal();
        verifier(await page.isVisible('#journal') && /deuxième/.test(lus[0]) && /premier/.test(lus[1]), `on les relit, le plus récent d’abord (${lus.slice(0, 2).join(' | ')})`);
        verifier(/J\d+/.test(lus[0]) && await page.evaluate(() => window.__jeu.ui.bloque) && await pastille() === '', 'avec le jour, le jeu attend, et la pastille s’efface');
        await page.tap('#journal [data-fermer]');
        verifier(!await page.isVisible('#journal') && await page.evaluate(() => !window.__jeu.ui.bloque), 'on referme et le jeu reprend');
        // Un texto s'y retrouve aussi
        await page.evaluate(() => window.__jeu.ui.notifier('Nadia', 'Tu passes à la pause ?', () => {}));
        await page.tap('#b-cloche');
        verifier(/Nadia.*Tu passes à la pause/.test((await journal())[0]), 'un texto reçu y figure aussi');
        await page.tap('#journal [data-fermer]');
        // Les boutons ne recouvrent ni les messages ni les commandes
        await dire('Essai : place des messages', 'bien');
        await page.waitForTimeout(400);
        const chevauche = await page.evaluate(() => {
            const r = (e) => e.getBoundingClientRect();
            const touche = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
            const outils = [...document.querySelectorAll('.outils button')].filter((b) => b.offsetParent);
            return [...document.querySelectorAll('#messages .message, #objectifs, #b-actions')].filter((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').flatMap((e) => outils.filter((b) => touche(r(b), r(e))).map((b) => `${b.id} sur ${e.id || e.className}`));
        });
        verifier(!chevauche.length, `rien ne se recouvre${chevauche.length ? ' : ' + chevauche.join(', ') : ''}`);
        if (process.env.CAPTURE) {
            for (const t of ['🪙 Cotisation : +1 € à la trésorerie.', 'Promesse faite à Nadia. Pense à la tenir.', 'La direction convoque les chefs de service.']) await dire(t, 'patron');
            await page.screenshot({ path: process.env.CAPTURE + '-jeu.png' });
            await page.tap('#b-cloche');
            await page.screenshot({ path: process.env.CAPTURE + '-journal.png' });
            await page.tap('#journal [data-fermer]');
        }
    }

    await page.goto(adresse.replace('?', '?vue=ul&'));
    await pret();
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await passer();
    verifier(await page.isVisible('#b-cloche'), 'la cloche est aussi à l’union locale');
    if (await page.isVisible('#b-cloche')) {
        await page.tap('#b-cloche');
        verifier(await page.isVisible('#journal'), 'et elle s’y ouvre');
    }
} catch (e) {
    echecs++;
    console.log('✘ ' + e.message.split('\n')[0]);
}
if (erreurs.length) console.log('✘ erreurs dans la page :\n' + erreurs.join('\n'));
await navigateur.close();
serveur.close();
console.log(echecs || erreurs.length ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs || erreurs.length ? 1 : 0);
