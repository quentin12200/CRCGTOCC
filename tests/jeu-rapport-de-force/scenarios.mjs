// Choisir un scénario (ouvert par le compte) : Korvane avec Rémi, les scénarios prêts, le sien, ou le composer.
// Le compte n'est pas joué ici : on montre le bouton qu'il ouvre.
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
const choisir = async () => {
    await page.evaluate(() => { document.getElementById('b-surmesure').hidden = false; });
    await page.tap('#b-surmesure');
};
const texte = (s) => page.innerText(s);

try {
    await page.goto(adresse);
    await pret();
    await choisir();
    const liste = await texte('#surmesure');
    verifier(/Korvane, avec Rémi/.test(liste) && /Santéval/.test(liste) && /Distrival/.test(liste) && /Composer le mien/.test(liste), 'd’abord des scénarios tout prêts, Korvane avec Rémi compris, puis « Composer le mien »');
    verifier(!await page.isVisible('#s-entreprise') && !await page.isVisible('#s-jouer') && !await page.isVisible('#s-reprendre'), 'le formulaire ne s’affiche pas d’emblée, et il n’y a rien à reprendre');
    await page.tap('#s-composer');
    verifier(await page.isVisible('#s-entreprise') && await page.isVisible('#s-jouer') && !await page.isVisible('#s-korvane'), '« Composer le mien » ouvre le formulaire');
    await page.tap('#surmesure [data-fermer]');

    await choisir();
    await Promise.all([page.waitForURL(/partie=perso/), page.tap('[data-scenario="sante"]')]);
    await pret();
    verifier(/Santéval/.test(await texte('#accueil')) && /Rémi/.test(await texte('#p-resume')), 'un toucher lance la clinique, avec Rémi');

    await choisir();
    verifier(await page.isVisible('#s-reprendre') && /Santéval/.test(await texte('#s-reprendre')), 'le scénario déjà enregistré est proposé en premier');
    await page.tap('[data-scenario="commerce"]');
    verifier(/Toucher encore/.test(await texte('#s-etat')) && /Santéval/.test(await page.evaluate(() => localStorage.getItem('rapport-de-force-perso'))), 'en changer demande un second toucher');
    await Promise.all([page.waitForNavigation(), page.tap('[data-scenario="commerce"]')]);
    await pret();
    verifier(/Distrival/.test(await texte('#accueil')), 'et le magasin remplace la clinique');

    await choisir();
    await Promise.all([page.waitForURL((u) => !u.searchParams.has('partie')), page.tap('#s-korvane')]);
    await pret();
    verifier(!/Distrival/.test(await texte('#accueil')) && await page.getAttribute('.roles [data-perso="remi"]', 'aria-checked') === 'true', 'depuis un autre scénario, Korvane ramène au jeu de base avec Rémi');
    await page.evaluate(() => { localStorage.removeItem('rapport-de-force-partie'); document.querySelector('.roles [data-perso="sarah"]').click(); });
    await choisir();
    await page.tap('#s-korvane');
    await page.waitForFunction(() => window.__jeu.etat.lance);
    verifier(await page.evaluate(() => window.__jeu.partie.role === 'remi' && !document.getElementById('surmesure').offsetParent), 'sans partie en cours, Korvane démarre tout de suite avec Rémi');
    // L’histoire du début passée, la partie est enregistrée
    for (let i = 0; i < 8 && await page.isVisible('#fenetre'); i++) { await page.locator('#f-choix button').first().tap(); await page.waitForTimeout(250); }

    // La société de cars démarre avec ses services, et la mairie (brouillon) n'est pas proposée
    await page.goto(adresse);
    await pret();
    await choisir();
    verifier(!await page.$('[data-scenario="mairie"]') && !await page.$('#s-exemple option[value="mairie"]'), 'un scénario en brouillon n’est pas proposé');
    await page.tap('[data-scenario="transports"]');
    await Promise.all([page.waitForNavigation(), page.tap('[data-scenario="transports"]')]);
    await pret();
    verifier(/Autocars Sorbier/.test(await texte('#p-resume')) && !/Distrival/.test(await texte('#accueil')), 'la société de cars remplace le magasin');

    // Depuis un scénario, on retrouve Korvane, l'union locale et l'union départementale
    verifier(await page.isVisible('#vue-korvane') && await page.isVisible('#vue-ul') && await page.isVisible('#vue-ud') && !await page.isVisible('.roles'), 'dans un scénario, les onglets Korvane, union locale et union départementale restent là');
    verifier(/^Chez Korvane/.test(await texte('#vue-korvane')) && await page.getAttribute('#vue-korvane', 'aria-current') === null && /Revenir à Korvane/.test(await texte('#b-korvane')), 'le retour dit bien « Korvane », pas le nom du scénario');
    if (await page.isVisible('#vue-ul')) {
        await Promise.all([page.waitForURL((u) => u.searchParams.get('vue') === 'ul' && !u.searchParams.has('partie')), page.tap('#vue-ul')]);
        await pret();
        verifier(/union locale CGT/.test(await texte('#accueil')) && !/Autocars/.test(await texte('#accueil')), 'l’union locale s’ouvre depuis un scénario, avec ses propres textes');
    }

    await page.goto(adresse);
    await pret();
    await choisir();
    await page.waitForTimeout(1500);
    if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE });
    const avant = await page.evaluate(() => localStorage.getItem('rapport-de-force-partie'));
    await page.tap('#s-korvane');
    verifier(!!avant && await page.isVisible('#b-continuer') && !await page.evaluate(() => window.__jeu.etat.lance), 'avec une partie en cours, Korvane ramène à l’accueil : rien n’est effacé, « Reprendre » reste');
} catch (e) { verifier(false, e.message.split('\n')[0]); }
if (erreurs.length) verifier(false, 'erreurs dans la page : ' + erreurs[0]);
await navigateur.close();
serveur.close();
console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
