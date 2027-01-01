// Le site installe un cache (sw.js) qui couvre aussi le jeu. Comme en ligne, une adresse qui finit par « / »
// est renvoyée vers la même sans « / » : le jeu doit s'ouvrir quand même.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const renvois = [];
const serveur = http.createServer((q, r) => {
    const [chemin, ...question] = q.url.split('?');
    if (chemin.length > 1 && chemin.endsWith('/')) { // trailingSlash: false, comme dans vercel.json
        renvois.push(q.url);
        r.writeHead(308, { location: chemin.slice(0, -1) + (question.length ? `?${question.join('?')}` : '') });
        return r.end();
    }
    let f = path.join(racine, path.normalize(decodeURIComponent(chemin)));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!f.startsWith(racine) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'application/octet-stream' });
    r.end(fs.readFileSync(f));
}).listen(0);
await new Promise((ok) => serveur.once('listening', ok));
const site = `http://localhost:${serveur.address().port}`;

const navigateur = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await navigateur.newContext({ ...devices['Pixel 5'] })).newPage();
page.setDefaultTimeout(20000);
const erreurs = [];
page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };
const pret = () => page.waitForFunction(() => window.jeuPret, null, { timeout: 180000 });
const ouvre = async (agir, attendu, texte) => {
    try {
        await agir();
        await page.waitForURL((u) => attendu(u), { waitUntil: 'domcontentloaded' });
        await pret();
        verifier(true, texte);
        return true;
    } catch (e) {
        verifier(false, `${texte} (${e.message.split('\n')[0]})`);
        await page.goto(`${site}/jeu-rapport-de-force`);
        await pret();
        return false;
    }
};
const vue = (v) => (u) => u.searchParams.get('vue') === v;

try {
    await page.goto(`${site}/jeu-rapport-de-force`);
    await pret();
    // Comme quelqu'un qui est déjà passé par la page d'accueil du site
    await page.evaluate(async () => {
        await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;
        if (!navigator.serviceWorker.controller) await new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
    });
    await ouvre(() => page.goto(`${site}/jeu-rapport-de-force/?vue=ul`), vue('ul'), 'un ancien lien avec « / » ouvre l’union locale');
    await ouvre(() => page.goto(`${site}/jeu-rapport-de-force/?vue=ud`), vue('ud'), '… et l’union départementale');

    // Les onglets de l'accueil n'ont pas besoin de renvoi : ils marchent même avec l'ancien cache sur le téléphone
    await page.goto(`${site}/jeu-rapport-de-force`);
    await pret();
    renvois.length = 0;
    await ouvre(() => page.tap('#vue-ul'), vue('ul'), 'toucher « L’union locale » l’ouvre');
    await ouvre(() => page.tap('#vue-ud'), vue('ud'), 'toucher « L’union départementale » l’ouvre');
    await ouvre(() => page.tap('#vue-korvane'), (u) => !u.searchParams.has('vue'), 'toucher « Chez Korvane » y revient');
    verifier(!renvois.length, `aucun onglet ne passe par un renvoi${renvois.length ? ' : ' + renvois.join(', ') : ''}`);
} catch (e) {
    echecs++;
    console.log('✘ ' + e.message.split('\n')[0]);
}
if (erreurs.length) console.log('✘ erreurs dans la page :\n' + erreurs.join('\n'));
await navigateur.close();
serveur.close();
console.log(echecs || erreurs.length ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs || erreurs.length ? 1 : 0);
