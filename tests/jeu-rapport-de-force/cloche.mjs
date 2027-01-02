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

    // Sur un téléphone, l'écran reste dégagé : un seul message à la fois, en haut
    await passer();
    await page.evaluate(() => document.getElementById('messages').replaceChildren());
    for (const t of ['Essai : un', 'Essai : deux', 'Essai : trois']) await dire(t, 'bien');
    await page.waitForTimeout(400);
    const pile = await page.evaluate(() => {
        const m = [...document.querySelectorAll('#messages .message')], o = document.getElementById('objectifs').getBoundingClientRect();
        return { n: m.length, dernier: m.at(-1)?.textContent, haut: m[0]?.getBoundingClientRect().top, sous: o.bottom };
    });
    verifier(pile.n === 1 && pile.dernier === 'Essai : trois', `un seul message à l’écran, le dernier (${pile.n})`);
    verifier(pile.haut - pile.sous < 40, `juste sous les objectifs, pas au milieu du plan (${Math.round(pile.haut - pile.sous)} points)`);

    // L'encadré d'un service ne s'ouvre qu'en touchant son nom, plus à chaque pas
    await page.evaluate(() => { document.getElementById('messages').replaceChildren(); window.__jeu.plan.zoomer(0.45); });
    await page.waitForTimeout(1500);
    // Un nom de service entièrement dégagé : ni sous les jauges, ni sous les boutons
    const nomDeService = () => page.evaluate(() => {
        const e = window.__jeu.plan.etiquettes().find((x) => x.zone && document.elementFromPoint((x.x0 + x.x1) / 2, (x.y0 + x.y1) / 2)?.id === 'vue-plan');
        return e && { x: (e.x0 + e.x1) / 2, y: (e.y0 + e.y1) / 2 };
    });
    const point = await nomDeService();
    verifier(!!point, 'un nom de service est à l’écran');
    if (point) {
        await page.touchscreen.tap(point.x, point.y + 60);
        await page.waitForTimeout(400);
        verifier(await page.isHidden('#plan-info'), 'toucher le plan pour marcher n’ouvre plus l’encadré noir');
        await page.waitForTimeout(2500);
        await passer();
        const nom = await nomDeService();
        if (nom) await page.touchscreen.tap(nom.x, nom.y);
        await page.waitForTimeout(400);
        verifier(!!nom && await page.isVisible('#plan-info'), 'toucher le nom d’un service l’ouvre');
    }

    // La flèche se touche : on y va tout seul. On part du local, assez loin de la direction
    await passer();
    await page.evaluate(() => { const j = window.__jeu; Object.assign(j.foule.joueur, { x: j.LIEUX.local.x, z: j.LIEUX.local.z }); j.etat.repere = 'direction'; });
    await page.waitForSelector('#fleche', { state: 'visible' });
    const loin = () => page.evaluate(() => { const c = window.__jeu.etat.cible, j = window.__jeu.foule.joueur; return c ? Math.hypot(c.x - j.x, c.z - j.z) : 0; });
    const avant = await loin();
    await page.tap('#fleche');
    let apres = avant;
    for (let i = 0; i < 40 && apres > 8; i++) { await page.waitForTimeout(1000); await passer(); apres = await loin(); }
    verifier(avant > 10 && apres <= 8, `toucher la flèche y amène (de ${Math.round(avant)} m à ${Math.round(apres)} m)`);

    // La flèche et le bouton d'à côté ne se recouvrent pas : chacun se touche
    await passer();
    // La marche précédente finie, sinon elle reprendrait après le déplacement
    await page.waitForTimeout(6000);
    await passer();
    await page.evaluate(() => { const j = window.__jeu; Object.assign(j.foule.joueur, { x: j.LIEUX.local.x, z: j.LIEUX.local.z }); j.etat.repere = 'direction'; });
    await page.waitForSelector('#fleche', { state: 'visible' });
    await page.waitForFunction(() => !document.getElementById('b-agir').hidden && document.getElementById('b-agir').textContent.includes('Entrer'));
    await page.waitForTimeout(500);
    const libres = await page.evaluate(() => Object.fromEntries(['b-agir', 'fleche', 'b-actions'].map((id) => {
        const e = document.getElementById(id), r = e.getBoundingClientRect();
        const pris = [0.15, 0.5, 0.85].map((k) => document.elementFromPoint(r.left + r.width * k, r.top + r.height / 2)?.closest('button')?.id);
        return [id, pris.filter((x) => x !== id).join()];
    })));
    verifier(!libres['b-agir'] && !libres.fleche && !libres['b-actions'], `la flèche et les boutons se touchent chacun (${JSON.stringify(libres)})`);
    await page.evaluate(() => { window.__jeu.etat.repere = null; });

    // Quand quelque chose presse, « Actions » clignote et le téléphone vibre, une fois
    await passer();
    await page.evaluate(() => { window.__vibre = []; navigator.vibrate = (m) => { window.__vibre.push(m); return true; }; });
    await page.waitForTimeout(1500);
    const calme = await page.evaluate(() => ({ classe: document.getElementById('b-actions').classList.contains('presse'), n: window.__vibre.length }));
    verifier(!calme.classe && calme.n === 0, 'rien ne presse : le bouton reste tranquille');
    await page.evaluate(() => { window.__jeu.partie.incident = { id: 'karim', reste: 900, bloc: false }; window.__jeu.partie.niveau = 2; });
    await page.waitForTimeout(2500);
    const presse = await page.evaluate(() => ({ classe: document.getElementById('b-actions').classList.contains('presse'), n: window.__vibre.length, anime: getComputedStyle(document.getElementById('b-actions')).animationName, marque: !document.getElementById('n-demandes').hidden }));
    verifier(presse.classe && presse.anime !== 'none' && presse.marque, `un chef s’en prend à quelqu’un : « Actions » clignote et porte une marque (${presse.anime})`);
    verifier(presse.n === 1, `le téléphone vibre une seule fois (${presse.n})`);
    await page.evaluate(() => { window.__jeu.partie.incident = null; });
    await page.waitForTimeout(1500);
    verifier(!await page.evaluate(() => document.getElementById('b-actions').classList.contains('presse')), 'l’affaire réglée, il se calme');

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
