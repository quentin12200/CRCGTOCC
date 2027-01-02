// Le menu de départ et le choix du scénario : lisibles sur un téléphone, à l’entreprise comme à l’union locale et départementale.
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
const base = `http://localhost:${serveur.address().port}/jeu-rapport-de-force/`;

const navigateur = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const contexte = await navigateur.newContext({ ...devices['iPhone 13'] });
const erreurs = [];
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };

try {
    for (const [vue, nom] of [['', 'l’entreprise'], ['ul', 'l’union locale'], ['ud', 'l’union départementale']]) {
        const page = await contexte.newPage();
        page.setDefaultTimeout(5000);
        page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
        await page.goto(base + (vue ? `?vue=${vue}` : ''));
        await page.waitForFunction(() => window.jeuPret, null, { timeout: 180000 });
        await page.waitForTimeout(800);
        const m = await page.evaluate(() => {
            const r = (s) => document.querySelector(s)?.getBoundingClientRect();
            const carte = r('#accueil .carte'), pied = r('#accueil .f-boutons'), go = r('#b-commencer');
            const histoire = [...document.querySelectorAll('#accueil p')].find((p) => p.offsetParent && /Tu es/.test(p.textContent));
            return { banderole: !!r('#accueil .banderole h1'), large: go.width / pied.width, pied: pied.height / innerHeight, histoire: histoire ? pied.top - histoire.getBoundingClientRect().top : -1, deborde: document.querySelector('#accueil .carte').scrollWidth - carte.width };
        });
        verifier(m.banderole, `${nom} : le titre est sur la banderole`);
        verifier(m.large > 0.8, `${nom} : « Commencer » prend toute la largeur (${Math.round(m.large * 100)} %)`);
        verifier(m.pied < 0.34, `${nom} : les boutons laissent la place (${Math.round(m.pied * 100)} % de l’écran)`);
        verifier(m.histoire > 40 && m.deborde <= 1, `${nom} : le début de l’histoire se voit sans défiler`);
        const replie = !await page.isVisible('#accueil .aide:visible');
        await page.locator('#accueil summary:visible').first().tap();
        verifier(replie && await page.locator('#accueil .aide:visible').count() === 1, `${nom} : « Comment jouer » est replié, et s’ouvre d’un toucher`);
        await page.locator('#accueil summary:visible').first().tap();
        // La 3D est au second plan : ni sur l’accueil, ni sur l’écran de jeu, seulement repliée dans les réglages
        const trois = await page.evaluate(() => ({
            ailleurs: [...document.querySelectorAll('.b-vue')].filter((b) => !b.closest('#reglages')).length,
            repli: document.querySelector('#r-3d')?.open === false && !!document.querySelector('#r-3d #b-vue'),
            devant: [...document.querySelectorAll('#reglages input[data-effet]')].filter((c) => !c.closest('#r-3d')).map((c) => c.dataset.effet).join()
        }));
        verifier(!trois.ailleurs && trois.repli && trois.devant === 'reflets,son,musique', `${nom} : la 3D n’est plus que dans les réglages, repliée (${trois.ailleurs} bouton ailleurs, devant : ${trois.devant})`);
        if (!vue) {
            verifier(await page.locator('.roles button svg').count() === 3, 'un portrait pour Rémi, Sarah et Corinne');
            await page.evaluate(() => { document.querySelector('#accueil .carte').scrollTop = 0; });
            if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}-menu.png` });
            await page.evaluate(() => { document.getElementById('b-surmesure').hidden = false; });
            await page.tap('#b-surmesure');
            await page.waitForTimeout(600);
            const icones = await page.evaluate(() => [...document.querySelectorAll('#s-choix button')].filter((b) => b.offsetParent).map((b) => b.querySelector('.s-icone')?.textContent || ''));
            verifier(icones.length === 5 && icones.every(Boolean), `chaque scénario a son image (${icones.join(' ')})`);
            if (process.env.CAPTURE) await page.screenshot({ path: `${process.env.CAPTURE}-scenarios.png` });
        } else if (process.env.CAPTURE) {
            await page.evaluate(() => { document.querySelector('#accueil .carte').scrollTop = 0; });
            await page.screenshot({ path: `${process.env.CAPTURE}-${vue}.png` });
        }
        await page.close();
    }
} catch (e) { verifier(false, e.message.split('\n')[0]); }
if (erreurs.length) verifier(false, 'erreurs dans la page : ' + erreurs[0]);
await navigateur.close();
serveur.close();
console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
