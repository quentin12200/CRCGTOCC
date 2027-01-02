// Ouvre le jeu dans un vrai navigateur, sur un écran de téléphone, et échoue à la moindre erreur.
// Variable facultative : THREE_DIR, un dossier « three » local, à la place du CDN.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

const serveur = http.createServer((q, r) => {
    const [chemin, ...demande] = q.url.split('?');
    const p = decodeURIComponent(chemin);
    // Comme le site (trailingSlash: false) : « /dossier/ » est renvoyé vers « /dossier »
    if (p.length > 1 && p.endsWith('/')) { r.writeHead(308, { location: [chemin.slice(0, -1), ...demande].join('?') }); return r.end(); }
    let f = path.join(racine, path.normalize(p));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!f.startsWith(path.join(racine, 'jeu-rapport-de-force')) || !fs.existsSync(f)) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    r.end(fs.readFileSync(f));
}).listen(0);
await new Promise((ok) => serveur.once('listening', ok));

const navigateur = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await navigateur.newContext({ ...devices['iPhone 13'] })).newPage();
// La 3D est rangée dans les réglages, sous « La 3D »
async function changerDeVue(p) {
    await p.tap('#b-reglages');
    if (!await p.isVisible('#b-vue')) await p.tap('#r-3d summary');
    await p.tap('#b-vue');
}
const erreurs = [];
page.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); 
    // Les avertissements du jeu (un chargement abandonné, par exemple) aident à comprendre un échec
    if (m.type() === 'warning' && !/GL Driver|GPU stall/.test(m.text())) console.log('· avertissement :', m.text().slice(0, 300));
});
page.on('pageerror', (e) => erreurs.push(e.stack || e.message));
// Sans compte, le jeu ne charge rien de Google (le compteur anonyme n’écrit que depuis le vrai site)
const versGoogle = [];
page.on('request', (q) => { if (/firebasejs|identitytoolkit|firestore\.googleapis/.test(q.url())) versGoogle.push(q.url()); });
// Les fichiers des personnages détaillés : s’ils n’arrivent jamais, on veut savoir lequel a bloqué
const modeles = new Map();
for (const [quand, mot] of [['request', 'demandé'], ['requestfinished', 'reçu'], ['requestfailed', 'raté']]) {
    page.on(quand, (q) => { if (q.url().endsWith('.glb')) modeles.set(q.url().split('/').pop(), mot); });
}
page.on('response', (q) => { if (q.status() >= 400 && !q.url().endsWith('favicon.ico')) erreurs.push(`HTTP ${q.status()} ${q.url()}`); });
if (process.env.THREE_DIR) {
    await page.route('https://cdn.jsdelivr.net/npm/three@**', (route) => {
        const rel = new URL(route.request().url()).pathname.replace(/^\/npm\/three@[^/]+\//, '');
        route.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(process.env.THREE_DIR, rel)) });
    });
}

// Un appareil qui a déjà joué : il a gardé « 3D » quand c’était la vue de départ, sans l’avoir choisi
await page.addInitScript(() => {
    if (sessionStorage.getItem('essai-ancien')) return;
    sessionStorage.setItem('essai-ancien', '1');
    localStorage.setItem('rapport-de-force', JSON.stringify({ plan: false }));
});

let echec = null;
try {
    await page.goto(`http://localhost:${serveur.address().port}/jeu-rapport-de-force/?graine=7`);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    const enPlan = () => page.evaluate(() => document.body.classList.contains('vue-plan') && !document.getElementById('vue-plan').hidden);
    if (!await enPlan()) throw new Error('le jeu ne s’ouvre pas en 2D');
    if (!await page.evaluate(() => window.__jeu.renderer.info.programs?.length)) throw new Error('la 3D n’est pas préparée au chargement : le jeu se figerait au premier changement de vue');
    const passer = async () => {
        for (let i = 0; i < 12 && await page.evaluate(() => !!window.__jeu.ui.fiche); i++) {
            await page.evaluate(() => { const u = window.__jeu.ui; u.choisir([u.fiche.choix.filter((c) => !c.bloque)[0].id]); });
            await page.waitForTimeout(500);
        }
    };
    // Le mode automatique : on règle deux Rémi, les parties se jouent seules
    await page.tap('#b-auto');
    await page.check('#auto-reglages input[data-stage="1-renforcer"]');
    await page.selectOption('#auto-reglages select[data-reglage="0-approche"]', { label: 'Il propose tout de suite' });
    await page.tap('#auto-lancer');
    await page.waitForSelector('#auto-recit ol li', { timeout: 240000 });
    const comparaison = await page.evaluate(() => [...document.querySelectorAll('#auto-resultats tr')].map((tr) => [...tr.children].map((c) => c.textContent)));
    if (comparaison[0].join() !== ',Rémi A,Rémi B' || !comparaison.some(([nom, a, b]) => nom === 'Syndiqué·es à la fin' && Number(b) > Number(a))) throw new Error(`le mode automatique ne compare pas : ${JSON.stringify(comparaison)}`);
    await page.tap('#auto-fermer');
    if (await page.isVisible('#auto') || !await page.isVisible('#accueil')) throw new Error('le mode automatique ne se referme pas sur l’accueil');
    console.log('✔ le mode automatique joue les parties et compare deux Rémi');

    // Dans l'histoire de départ, on peut revenir en arrière sans rien perdre
    const toucher = async (id) => { await page.tap(`#f-choix button[data-id="${id}"]`); await page.waitForTimeout(600); };
    await page.evaluate(() => localStorage.setItem('rapport-de-force-partie', 'ancienne partie'));
    await page.tap('#b-commencer');
    await page.waitForTimeout(1000);
    const premiere = await page.textContent('#f-titre');
    await toucher('suite');
    await toucher('retour');
    if (await page.textContent('#f-titre') !== premiere) throw new Error('« Page précédente » ne revient pas');
    await toucher('retour');
    if (!await page.isVisible('#accueil')) throw new Error('on ne revient pas à l’accueil');
    if (await page.evaluate(() => localStorage.getItem('rapport-de-force-partie')) !== 'ancienne partie') throw new Error('revenir en arrière a effacé la partie enregistrée');
    console.log('✔ l’histoire permet de revenir en arrière, sans rien effacer');

    await page.tap('#b-commencer');
    await page.waitForTimeout(1000);
    await passer();
    console.log('✔ la partie démarre');

    const capture = async (nom) => { if (process.env.CAPTURES) await page.screenshot({ path: path.join(process.env.CAPTURES, `${nom}.png`) }); };

    // En 2D, tout dézoomé : la bulle de Rémi reste dans l’écran, et aucun nom n’en cache un autre
    for (let i = 0; i < 5; i++) await page.tap('#b-zoom-moins');
    await page.evaluate(() => window.__jeu.partie.refrain());
    await page.waitForFunction(() => document.querySelector('.bulle.refrain')?.offsetWidth > 0, null, { timeout: 30000 });
    await page.waitForTimeout(1000);
    await capture('plan-loin');
    const loin = await page.evaluate(() => {
        const r = document.querySelector('.bulle.refrain').getBoundingClientRect();
        const noms = window.__jeu.plan.etiquettes?.() || [];
        const paires = noms.flatMap((a, i) => noms.slice(i + 1)
            .filter((c) => a.x0 < c.x1 && a.x1 > c.x0 && a.y0 < c.y1 && a.y1 > c.y0).map((c) => `${a.texte} / ${c.texte}`));
        return { bulle: [Math.round(r.left), Math.round(r.right), innerWidth], noms: noms.length, paires };
    });
    if (loin.bulle[0] < 0 || loin.bulle[1] > loin.bulle[2] || !loin.noms || loin.paires.length) throw new Error(`2D dézoomée : ${JSON.stringify(loin)}`);
    console.log('✔ le jeu s’ouvre en 2D, et de loin tout se lit');

    // Les messages et les bulles ne passent jamais sur les objectifs, même sur un petit écran ou téléphone couché
    const ecran = page.viewportSize();
    for (const taille of [{ width: 320, height: 568 }, ecran, { width: 750, height: 342 }, { width: 568, height: 320 }]) {
        await page.setViewportSize(taille);
        if (await page.isHidden('#liste-objectifs')) await page.tap('#replier');
        await page.waitForTimeout(500);
        await page.evaluate(() => {
            const u = window.__jeu.ui;
            document.getElementById('messages').replaceChildren();
            for (let i = 1; i <= 3; i++) u.message(`Message ${i} : une phrase assez longue pour tenir sur deux lignes d’un écran de téléphone.`);
            u.notifier('Union locale CGT', 'Un parcours pour vous : « Renforcer la CGT »', () => {});
        });
        // La fin de l’arrivée des messages : ils glissent, et une machine lente commence en retard
        await page.evaluate(() => Promise.all(document.getElementById('messages').getAnimations({ subtree: true }).map((g) => g.finished)));
        const mesure = await page.evaluate(() => {
            const o = document.getElementById('objectifs').getBoundingClientRect(), zone = document.getElementById('messages').getBoundingClientRect();
            // Ce qui se voit d’un message : sa boîte, limitée à la zone des messages
            const vus = [...document.querySelectorAll('#messages > *')].map((e) => {
                const r = e.getBoundingClientRect();
                return { left: r.left, right: r.right, top: Math.max(r.top, zone.top), bottom: Math.min(r.bottom, zone.bottom), entier: r.top >= zone.top - 1 && r.bottom <= zone.bottom + 1 };
            });
            // Une bulle posée sur les objectifs doit passer dessous
            const bulle = document.createElement('div');
            bulle.className = 'bulle parole';
            bulle.textContent = 'Salut camarade !';
            Object.assign(bulle.style, { left: `${o.left + 60}px`, top: `${o.top + 30}px`, pointerEvents: 'auto' });
            document.getElementById('bulles').append(bulle);
            const b = bulle.getBoundingClientRect();
            const dessus = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2) === bulle;
            bulle.remove();
            // Les boutons du haut : assez grands pour le doigt, sans passer sur les objectifs ni sur les commandes
            const boites = (choix) => [...document.querySelectorAll(choix)].map((x) => x.getBoundingClientRect()).filter((r) => r.width);
            const outils = boites('.outils button'), commandes = boites('.commandes > button:not(.a-cote), #plan-zoom button');
            const croise = (a, c) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
            return {
                petits: outils.filter((r) => r.width < 44 || r.height < 44).length,
                genes: outils.filter((r) => croise(r, o) || commandes.some((c) => croise(r, c)) || r.left < 0 || r.right > innerWidth).length,
                couverts: vus.filter((r) => r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top).length,
                dernierEntier: vus.length > 0 && vus.at(-1).entier,
                dessus
            };
        });
        await capture(`messages-${taille.width}x${taille.height}`);
        if (mesure.couverts || !mesure.dernierEntier || mesure.dessus || mesure.petits || mesure.genes) throw new Error(`écran ${taille.width}×${taille.height} : ${JSON.stringify(mesure)}`);
    }
    await page.setViewportSize(ecran);
    // La suite se joue en 3D, rangée dans les réglages
    await changerDeVue(page);
    if (await enPlan()) throw new Error('la 3D des réglages ne change pas de vue');
    // Sans message à l’écran, rien ne pousse le refrain : il reste au-dessus de la tête de Rémi
    await page.evaluate(() => window.__jeu.partie.refrain());
    await page.waitForFunction(() => {
        const zone = document.getElementById('messages');
        zone.replaceChildren();
        const e = document.querySelector('.bulle.refrain');
        return !!e && parseFloat(e.style.top) > zone.getBoundingClientRect().top + 20;
    }, null, { timeout: 30000 });
    console.log('✔ les messages et les bulles laissent voir les objectifs, les boutons sont assez grands');

    // La démarche des élections : les étapes s'ouvrent au doigt, l'une après l'autre
    const garde = await page.evaluate(() => {
        const { partie, ui } = window.__jeu;
        const intacte = JSON.stringify(partie.exporter());
        Object.assign(partie, { niveau: 2, adherents: 9 });
        partie.faits.section = true;
        partie.zones = { montage: 6, maintenance: 3 };
        ui.ouvrir(partie.action('elections'));
        return intacte;
    });
    await page.waitForTimeout(600);
    await capture('demarche');
    await toucher('forces');
    await toucher('montage');
    await toucher('logistique');
    await page.tap('#f-choix button.valider');
    await page.waitForTimeout(600);
    if (!await page.evaluate(() => window.__jeu.partie.etapeFaite('forces') && window.__jeu.partie.demarche.cibles.join() === 'montage,logistique')) throw new Error('la première étape de la démarche n’est pas notée');
    await passer();
    await page.evaluate(() => { const { partie, ui } = window.__jeu; ui.ouvrir(partie.action('elections')); });
    await page.waitForTimeout(600);
    await capture('demarche-suite');
    if (await page.isVisible('#f-choix button[data-id="forces"]')) throw new Error('une étape faite reste proposée');
    await toucher('non');
    // On remet la partie comme elle était
    await page.evaluate((garde) => {
        const { partie } = window.__jeu;
        const d = JSON.parse(garde);
        for (const k of ['niveau', 'adherents', 'zones', 'faits', 'demarche', 'jour']) partie[k] = d[k];
    }, garde);
    console.log('✔ la démarche des élections se suit étape par étape');

    // À la souris : un clic au sol, Rémi s'y rend ; un glissé ne le fait pas partir
    const clic = (dx, dy) => page.evaluate(([x, y]) => {
        const s = document.getElementById('scene'), o = { pointerId: 1, pointerType: 'mouse', button: 0, bubbles: true, clientX: innerWidth / 2 + x, clientY: innerHeight / 2 + y };
        s.setPointerCapture = () => {};
        s.dispatchEvent(new PointerEvent('pointerdown', o));
        s.dispatchEvent(new PointerEvent('pointerup', o));
    }, [dx, dy]);
    const position = () => page.evaluate(() => { const j = window.__jeu.foule.joueur; return [j.x, j.z]; });
    const avantClic = await position();
    await clic(70, 90);
    await page.waitForFunction(([x, z]) => Math.hypot(window.__jeu.foule.joueur.x - x, window.__jeu.foule.joueur.z - z) > 1, avantClic, { timeout: 90000 });
    console.log('✔ un clic à la souris déplace Rémi');

    // Sur une machine lente comme celle-ci, le jeu peut déjà les avoir coupés : on les redemande pour le contrôle
    await page.waitForFunction(() => window.__jeu.foule.figures, null, { timeout: 120000 }).catch(async (e) => {
        const jeu = await page.evaluate(() => ({ demandes: !!window.__jeu.foule.chargement, voulus: window.__jeu.foule.voulu }));
        throw new Error(`${e.message}\npersonnages détaillés jamais arrivés : ${JSON.stringify(jeu)} ; fichiers : ${JSON.stringify([...modeles])}`);
    });
    // La coupure automatique peut encore arriver après la demande : on redemande, et on compte au même instant
    const tenues = await page.waitForFunction(() => {
        const f = window.__jeu.foule;
        if (!f.voulu) f.detailler(true);
        if (!f.joueur.figure) return null;
        return { detailles: [...f.detailles].filter((a) => a.figure).length, remi: f.joueur.chasuble, chefs: f.agents.filter((a) => a.type === 'chef' && a.chasuble).length };
    }, null, { timeout: 120000 }).then((r) => r.jsonValue()).catch(async (e) => {
        const jeu = await page.evaluate(() => new Promise((ok) => {
            const { foule, etat, ui } = window.__jeu;
            let images = 0;
            const t = foule.temps.value, compter = () => { images++; requestAnimationFrame(compter); };
            requestAnimationFrame(compter);
            setTimeout(() => ok({ imagesEn10s: images, horlogeDuJeu: foule.temps.value - t, pause: etat.pause, cachee: document.hidden, voulus: foule.voulu,
                figures: !!foule.figures, modele: foule.joueur.modele, fenetre: ui.fiche?.titre }), 10000);
        }));
        throw new Error(`${e.message}\nRémi sans personnage détaillé : ${JSON.stringify(jeu)}`);
    });
    if (tenues.detailles < 5) throw new Error('les personnages détaillés manquent');
    if (!tenues.remi || tenues.chefs) throw new Error('le chasuble CGT n’est pas sur les bonnes personnes');
    await page.evaluate(() => window.__jeu.foule.detailler(false));
    console.log('✔ les personnages détaillés arrivent, Rémi en chasuble CGT');

    const avant = await page.evaluate(() => window.__jeu.foule.joueur.z);
    await page.keyboard.down('ArrowUp'); await page.waitForTimeout(4000); await page.keyboard.up('ArrowUp');
    if (Math.abs(await page.evaluate(() => window.__jeu.foule.joueur.z) - avant) < 0.5) throw new Error('le personnage n’avance pas');
    console.log('✔ le personnage se déplace');

    await page.evaluate(() => { const j = window.__jeu, p = j.partie.accessibles()[0]; j.ui.ouvrir(j.partie.dialogue(p.id)); });
    await page.waitForSelector('#f-choix button', { timeout: 30000 });
    await passer();
    console.log('✔ une conversation s’ouvre et se referme');

    for (const bouton of ['#b-syndicat', '#b-plan', '#b-reperes']) {
        await page.tap(bouton);
        await page.waitForTimeout(1500);
        await page.keyboard.press('Escape');
        await passer();
    }
    console.log('✔ le syndicat, le plan et les repères s’ouvrent');

    // Beaucoup de cartes : cinq camarades suivent Rémi, les autres restent dans leurs services
    await page.evaluate(() => {
        const p = window.__jeu.partie;
        Object.assign(p, { niveau: 2, interne: 90, adherents: 30, prochainEvenement: 1e9, prochaineReunion: 1e9, prochainIncident: 1e9, prochaineSection: 1e9, prochaineAssemblee: 1e9, syndicatPropose: true });
        p.faits.section = true;
    });
    await page.waitForTimeout(1500);
    await passer();
    const suivent = (n) => page.waitForFunction((x) => window.__jeu.foule.suiveurs.length === x, n, { timeout: 120000 });
    await suivent(5);
    console.log('✔ au quotidien, cinq camarades suivent Rémi');

    await page.waitForFunction(() => !document.querySelector('#n-courrier').hidden, null, { timeout: 30000 });
    const nonLus = Number(await page.textContent('#n-courrier'));
    await page.tap('#b-courrier');
    await toucher('premier');
    if (!(await page.textContent('#f-titre')).startsWith('Une première adhésion')) throw new Error('le premier message ne s’ouvre pas');
    await toucher('ok');
    if (Number(await page.textContent('#n-courrier') || 0) !== nonLus - 1) throw new Error('le message lu compte encore');
    console.log('✔ la messagerie : l’union locale écrit, et le message se lit');

    // Le menu en onglets, puis l'assemblée : tout le monde arrive
    await page.tap('#b-actions');
    await page.tap('#f-choix button[data-onglet="🤝 Syndicat"]');
    await toucher('ag');
    await suivent(29);
    await page.waitForFunction(() => { const f = window.__jeu.foule; return f.suiveurs.every((a) => Math.hypot(a.x - f.joueur.x, a.z - f.joueur.z) < 12); }, null, { timeout: 180000 });
    await passer();
    await suivent(5);
    console.log('✔ pour une assemblée, tous les syndiqués arrivent, puis retournent au travail');

    // Un chef s'en prend à quelqu'un : tout le monde accourt
    await page.evaluate(() => { const p = window.__jeu.partie; p.alerteChef(); p.a_bloc(); });
    await suivent(29);
    await page.evaluate(() => { window.__jeu.partie.incident = null; });
    await page.waitForTimeout(1500);
    await passer();
    await suivent(5);
    console.log('✔ quand un chef s’en prend à quelqu’un, les syndiqués font bloc');

    // ---------- L'union locale ----------
    await page.tap('#b-pause');
    await page.tap('#b-accueil');
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    if (await enPlan()) throw new Error('la 3D choisie n’est pas gardée');
    await page.tap('#vue-ul');
    await page.waitForURL(/vue=ul/);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    const korvane = await page.evaluate(() => localStorage.getItem('rapport-de-force-partie'));
    if (!korvane || korvane === 'ancienne partie') throw new Error('la partie de Korvane n’est pas enregistrée');
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await toucher('retour');
    if (!await page.isVisible('#accueil')) throw new Error('union locale : on ne revient pas à l’accueil');
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await passer();
    console.log('✔ l’union locale démarre');

    // Le rond sous le pouce fait avancer Rémi
    const depart = await page.evaluate(() => window.__jeu.foule.joueur.z);
    const rond = await page.locator('#manche').boundingBox();
    await page.mouse.move(rond.x + rond.width / 2, rond.y + rond.height / 2);
    await page.mouse.down();
    await page.mouse.move(rond.x + rond.width / 2, rond.y + 4);
    await page.waitForTimeout(3000);
    await page.mouse.up();
    if (depart - await page.evaluate(() => window.__jeu.foule.joueur.z) < 0.5) throw new Error('union locale : le rond ne fait pas avancer');

    // Toute une année : on écoute chaque demande, puis on clôt la semaine
    for (let semaine = 1; semaine <= 4; semaine++) {
        const attente = await page.evaluate(() => window.__jeu.union.enAttente().map((d) => d.qui));
        for (const qui of attente) {
            // Une demande voisine a pu être traitée au passage : la liste se relit à chaque tour
            if (!await page.evaluate((nom) => window.__jeu.union.enAttente().some((d) => d.qui === nom), qui)) continue;
            await page.evaluate((nom) => { const j = window.__jeu, ag = j.gens.get(nom); ag.x = ag.aller[0]; ag.z = ag.aller[1]; Object.assign(j.foule.joueur, { x: ag.x + 0.9, z: ag.z + 0.9, vx: 0, vz: 0 }); }, qui);
            // Deux images d'abord : sur une machine lente, le bouton montre encore l'instant d'avant
            await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
            try {
                await page.waitForFunction(() => !window.__jeu.ui.fiche && !document.querySelector('#b-agir').hidden, null, { timeout: 30000 });
                await page.tap('#b-agir');
            } catch (e) {
                console.log('union locale, semaine', semaine, qui, await page.evaluate(() => JSON.stringify({ fenetre: window.__jeu.ui.fiche?.titre, attente: window.__jeu.union.enAttente().map((d) => d.qui), place: [window.__jeu.foule.joueur.x, window.__jeu.foule.joueur.z] })));
                throw e;
            }
            await page.waitForSelector('#f-choix button', { timeout: 30000 });
            await passer();
        }
        await page.tap('#b-actions');
        await toucher('clore');
        await toucher('ok');
        if (semaine < 4) await passer();
    }
    if (!(await page.textContent('#f-titre')).startsWith('Le congrès')) throw new Error('union locale : pas de congrès au bout de quatre semaines');
    await toucher('ok');
    console.log('✔ une année entière à l’union locale, jusqu’au congrès');

    await page.reload();
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    await page.tap('#b-continuer');
    await page.waitForTimeout(800);
    if (!await page.evaluate(() => window.__jeu.union.fini)) throw new Error('union locale : la reprise ne retrouve pas l’année');

    // ---------- La carte du territoire : l'union locale en 2D ----------
    await page.evaluate(() => localStorage.removeItem('rapport-de-force-ul'));
    await page.reload();
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    // La partie précédente était en 3D : on repasse en vue plan avant d’entrer
    await page.evaluate(() => document.getElementById('b-vue').click());
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await passer();
    const surCarte = () => page.evaluate(() => !document.getElementById('carte-territoire').hidden);
    if (!await surCarte()) throw new Error('union locale : la 2D ne montre pas la carte');
    // Aucun lieu n’en cache un autre, ni avec les polices d’ici, ni avec un texte plus large (autre police, autre réglage)
    const verifierCarte = async (nom, attendus) => {
        for (const large of [false, true]) {
            const style = large ? await page.addStyleTag({ content: '#carte-territoire .lieu, #carte-legende { letter-spacing: 0.09em !important }' }) : null;
            for (const taille of [{ width: 320, height: 568 }, { width: 750, height: 342 }, { width: 568, height: 320 }, ecran]) {
                await page.setViewportSize(taille);
                await page.waitForTimeout(1200);
                await capture(`${nom}-${taille.width}x${taille.height}${large ? '-large' : ''}`);
                const mesure = await page.evaluate(() => {
                    const boites = (choix) => [...document.querySelectorAll(choix)].map((x) => ({ nom: x.dataset.lieu || x.id || x.className, r: x.getBoundingClientRect() })).filter((x) => x.r.width);
                    const croise = (a, c) => a.r.left < c.r.right && a.r.right > c.r.left && a.r.top < c.r.bottom && a.r.bottom > c.r.top;
                    const lieux = boites('#carte-territoire [data-lieu]'), devant = boites('#hud .barre, #objectifs, .outils button, .commandes > button, #carte-legende');
                    return {
                        lieux: lieux.length,
                        petits: lieux.filter(({ r }) => r.width < 44 || r.height < 44).map((x) => x.nom),
                        dehors: lieux.filter(({ r }) => r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight).map((x) => x.nom),
                        caches: lieux.flatMap((a, i) => [...lieux.slice(i + 1), ...devant].filter((c) => croise(a, c)).map((c) => `${a.nom}/${c.nom}`))
                    };
                });
                if (mesure.lieux !== attendus || mesure.petits.length || mesure.dehors.length || mesure.caches.length) throw new Error(`${nom} ${taille.width}×${taille.height}${large ? ', texte large' : ''} : ${JSON.stringify(mesure)}`);
            }
            await style?.evaluate((x) => x.remove());
        }
    };
    await verifierCarte('carte', 19);
    const lire = (lieu) => page.textContent(`#carte-territoire [data-lieu="${lieu}"]`);
    const reperes = [await lire('ribelle'), await lire('quaivert'), await lire('energie')];
    if (!reperes[0].includes('✊') || !reperes[0].includes('! Karine') || !reperes[1].includes('🤝') || /[✊🤝!]/u.test(reperes[2])) throw new Error(`carte : repères inattendus ${JSON.stringify(reperes)}`);
    // Un lieu sans demande montre sa fiche, au doigt comme au clavier
    const titreFiche = () => page.evaluate(() => window.__jeu.ui.fiche?.titre || '');
    await page.tap('[data-lieu="energie"]');
    if (await titreFiche() !== 'Énergie') throw new Error('carte : la fiche du syndicat ne s’ouvre pas');
    await toucher('ok');
    await page.focus('[data-lieu="energie"]');
    await page.keyboard.press('Space');
    if (await titreFiche() !== 'Énergie') throw new Error('carte : au clavier, la fiche ne s’ouvre pas');
    await toucher('ok');
    // La 3D reste là, avec les mêmes demandes, et on revient à la carte
    await changerDeVue(page);
    if (await surCarte() || !await page.isVisible('#manche')) throw new Error('union locale : la 3D des réglages ne rend pas le local');
    await changerDeVue(page);
    if (!await surCarte()) throw new Error('union locale : on ne revient pas à la carte');
    // Le bâtiment de l’union s’ouvre : le local vu de dessus, avec ses bureaux
    const auLocal = () => page.evaluate(() => !document.getElementById('vue-plan').hidden && document.getElementById('carte-territoire').hidden);
    const deuxImages = () => page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
    const entrerAuLocal = async () => {
        await page.tap('[data-lieu="maison"]');
        await page.waitForTimeout(600);
        if (!await auLocal() || !await page.isVisible('#b-plan')) throw new Error('local : le bâtiment de l’union ne s’ouvre pas');
    };
    const sortirDuLocal = async () => {
        await page.tap('#b-plan');
        await page.waitForTimeout(600);
        if (await auLocal()) throw new Error('local : on ne revient pas à la carte');
    };
    // On se place près de la personne, puis le grand bouton ouvre la conversation
    const allerVoir = async (nom) => {
        await page.evaluate((n) => window.__jeu.local.aller(n), nom);
        await deuxImages();
        await page.waitForFunction(() => !window.__jeu.ui.fiche && !document.querySelector('#b-agir').hidden, null, { timeout: 30000 });
        await page.tap('#b-agir');
        await page.waitForSelector('#f-choix button', { timeout: 30000 });
    };
    await entrerAuLocal();
    await capture('local-ul');
    // Toucher quelqu’un y conduit : qui n’a rien à dire le dit, qui attend ouvre la conversation
    await page.evaluate(() => window.__jeu.local.aller('porte'));
    await page.waitForTimeout(1500);
    const cible = await page.evaluate(() => window.__jeu.local.appellent());
    if (!cible.includes('Martine') || !cible.includes('Alain') || cible.includes('Josiane')) throw new Error(`local : ${cible}`);
    const toucherQui = async (nom) => {
        const p = await page.evaluate((n) => window.__jeu.local.ecran(n), nom);
        if (!p || p.x < 0 || p.x > ecran.width || p.y < 0 || p.y > ecran.height) throw new Error(`local : ${nom} ne se voit pas`);
        await page.touchscreen.tap(p.x, p.y);
    };
    await toucherQui('Josiane');
    await page.waitForFunction(() => document.getElementById('messages').textContent.includes('Rien de neuf'), null, { timeout: 60000 });
    await toucherQui('Alain');
    await page.waitForFunction(() => window.__jeu.ui.fiche?.titre.startsWith('Alain'), null, { timeout: 60000 });
    await passer();
    await allerVoir('Martine');
    await page.waitForTimeout(600);
    if (!await page.isVisible('#f-scene svg') || !(await page.textContent('#f-titre')).includes('Martine')) throw new Error(`local : pas de conversation face à face (${await page.textContent('#f-titre')})`);
    await capture('local-conversation');
    await passer();
    await sortirDuLocal();
    // Toucher un lieu qui appelle ouvre sa demande ; à plusieurs, on choisit laquelle
    const repondre = async (bouton) => {
        await page.tap(bouton);
        await page.waitForFunction(() => window.__jeu.ui.fiche, null, { timeout: 30000 });
        await page.evaluate(() => {
            const u = window.__jeu.ui, ids = window.__jeu.union.enAttente().map((d) => d.id);
            const choisie = u.fiche.choix.find((c) => ids.includes(c.id));
            if (choisie) u.choisir([choisie.id]);
        });
        await page.waitForTimeout(500);
    };
    for (let semaine = 1; semaine <= 4; semaine++) {
        const appellent = await page.evaluate(() => [...document.querySelectorAll('#carte-territoire .appelle')].map((x) => x.dataset.lieu));
        if (!appellent.length) throw new Error(`carte, semaine ${semaine} : personne n’appelle`);
        for (const lieu of appellent) {
            if (!await page.locator(`[data-lieu="${lieu}"].appelle`).count()) continue;
            if (lieu === 'maison') {
                await entrerAuLocal();
                for (const nom of await page.evaluate(() => window.__jeu.local.appellent())) {
                    if (!await page.evaluate((n) => window.__jeu.local.appellent().includes(n), nom)) continue;
                    await allerVoir(nom);
                    await passer();
                }
                await sortirDuLocal();
                continue;
            }
            await repondre(`[data-lieu="${lieu}"]`);
            await passer();
        }
        await page.tap('#b-actions');
        await toucher('clore');
        await toucher('ok');
        if (semaine < 4) await passer();
    }
    if (!(await page.textContent('#f-titre')).startsWith('Le congrès')) throw new Error('carte : pas de congrès au bout de quatre semaines');
    await toucher('ok');
    console.log('✔ l’union locale se joue sur la carte, lisible sur petit écran');

    // ---------- L'union départementale ----------
    const enregistreUL = await page.evaluate(() => localStorage.getItem('rapport-de-force-ul'));
    await page.goto(`http://localhost:${serveur.address().port}/jeu-rapport-de-force/?vue=ud`);
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    await page.tap('#b-commencer');
    await page.waitForTimeout(800);
    await passer();
    const premier = await page.evaluate(() => window.__jeu.union.demandes()[0].qui);
    if (!await surCarte()) throw new Error('union départementale : la 2D choisie ne montre pas la carte');
    await verifierCarte('carte-ud', 10);
    await entrerAuLocal();
    const bureauxUD = await page.evaluate(() => window.__jeu.local.appellent());
    if (!bureauxUD.includes('Christine') || !bureauxUD.includes('Bruno')) throw new Error(`union départementale, local : ${bureauxUD}`);
    await capture('local-ud');
    await sortirDuLocal();
    await repondre(`#carte-territoire [aria-label*="${premier}"]`);
    await toucher('accompagner');
    if (await page.evaluate(() => window.__jeu.union.libres) !== 1) throw new Error('union départementale : la demande n’est pas prise en compte');
    await page.tap('#b-actions');
    await page.waitForTimeout(800);
    await toucher('clore');
    await page.waitForTimeout(800);
    if (!(await page.textContent('#f-genre')).includes('Le mois')) throw new Error('union départementale : le bilan n’est pas celui du mois');
    await passer();
    if (await page.evaluate(() => window.__jeu.union.semaine) !== 2) throw new Error('union départementale : le mois ne passe pas');
    if (await page.evaluate(() => localStorage.getItem('rapport-de-force-ul')) !== enregistreUL) throw new Error('union départementale : la sauvegarde de l’union locale a été touchée');
    console.log('✔ l’union départementale se joue et garde sa propre partie');
    // « Reprendre » retrouve bien la partie du département, avec ses règles
    await page.reload();
    await page.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    await page.tap('#b-continuer');
    await page.waitForTimeout(800);
    const reprise = await page.evaluate(() => `${window.__jeu.union.scenario.vue} ${window.__jeu.union.semaine}`);
    if (reprise !== 'ud 2' || await page.isVisible('#accueil')) throw new Error(`union départementale : la partie ne se reprend pas (${reprise})`);
    console.log('✔ l’union départementale se reprend');
    if (await page.evaluate(() => localStorage.getItem('rapport-de-force-partie')) !== korvane) throw new Error('l’union locale a touché la partie de Korvane');
    console.log('✔ l’union locale se reprend, sans toucher à la partie de Korvane');
    // Choisir son rôle : sur un appareil neuf, et un petit écran
    const neuf = await (await navigateur.newContext({ ...devices['iPhone 13'], viewport: { width: 320, height: 568 } })).newPage();
    neuf.on('console', (m) => { if (m.type() === 'error') erreurs.push(m.text()); });
    neuf.on('pageerror', (e) => erreurs.push(e.stack || e.message));
    if (process.env.THREE_DIR) await neuf.route('https://cdn.jsdelivr.net/npm/three@**', (route) => {
        const rel = new URL(route.request().url()).pathname.replace(/^\/npm\/three@[^/]+\//, '');
        route.fulfill({ status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(process.env.THREE_DIR, rel)) });
    });
    const adresse = `http://localhost:${serveur.address().port}/jeu-rapport-de-force/?graine=9`;
    const pret = () => neuf.waitForFunction(() => window.jeuPret, null, { timeout: 240000 });
    // Rien de ce qu’on lit ne doit garder le prénom de Rémi, ni une marque d’accord
    const sansRemi = async (ou) => {
        const lu = await neuf.evaluate(() => document.body.innerText);
        const reste = lu.match(/.{0,40}(Rémi|\[[^\]\n]*\|).{0,40}/);
        if (reste) throw new Error(`${ou} : « ${reste[0]} »`);
    };
    // Dans une conversation, la personne est ouverte ou fermée : cela se voit, avec la jauge
    const jauge = async (ou) => {
        if (!await neuf.isVisible('#f-scene .dispo') || !await neuf.isVisible('#f-scene .ouverture')) throw new Error(`${ou} : on ne voit pas si la personne est ouverte ou fermée`);
    };
    const suivre = async (ou) => {
        for (let i = 0; i < 12 && await neuf.evaluate(() => !!window.__jeu.ui.fiche); i++) {
            await sansRemi(ou);
            await neuf.evaluate(() => { const u = window.__jeu.ui; u.choisir([u.fiche.choix.filter((c) => !c.bloque)[0].id]); });
            await neuf.waitForTimeout(150);
        }
    };
    await neuf.goto(adresse);
    await pret();
    const cartes = await neuf.evaluate(() => [...document.querySelectorAll('.roles button')].map((b) => {
        const r = b.getBoundingClientRect();
        return { nom: b.dataset.perso, choisi: b.getAttribute('aria-checked'), ok: r.left >= 0 && r.right <= innerWidth && r.height >= 40 && b.scrollWidth <= b.clientWidth + 1 };
    }));
    if (cartes.length !== 3 || cartes.some((c) => !c.ok) || cartes[0].choisi !== 'true') throw new Error(`accueil : les trois rôles ne tiennent pas sur un petit écran ${JSON.stringify(cartes)}`);
    for (const police of ['', 'DejaVu Sans, Verdana']) {
        await neuf.evaluate((f) => { document.body.style.fontFamily = f; }, police);
        const place = await neuf.evaluate(() => {
            const carte = document.querySelector('#accueil .carte');
            return { deborde: carte.scrollWidth - carte.clientWidth, sous: Math.round(document.querySelector('.roles').getBoundingClientRect().bottom - document.querySelector('#accueil .f-boutons').getBoundingClientRect().top) };
        });
        if (place.deborde > 1 || place.sous > 0) throw new Error(`accueil sur petit écran${police && ' (lettres larges)'} : déborde de ${place.deborde}, rôles cachés sur ${place.sous}`);
    }
    await neuf.tap('.roles button[data-perso="sarah"]');
    if (!await neuf.isVisible('#b-inviter')) throw new Error('avec Sarah, on ne peut pas jouer à plusieurs');
    if (!(await neuf.innerText('#accueil')).includes('Tu es Sarah')) throw new Error('accueil : la présentation de Sarah manque');
    await neuf.tap('#b-commencer');
    await neuf.waitForTimeout(500);
    if (!(await neuf.innerText('#fenetre')).includes('Sarah')) throw new Error('l’histoire de Sarah ne s’affiche pas');
    await suivre('histoire de Sarah');
    if (await neuf.evaluate(() => window.__jeu.partie.role !== 'sarah' || window.__jeu.foule.joueur.prenom !== 'Sarah')) throw new Error('la partie de Sarah n’est pas la sienne');
    await neuf.evaluate(() => { const { partie, ui } = window.__jeu; ui.ouvrir(partie.dialogue('samira')); });
    await neuf.waitForTimeout(300);
    await jauge('Sarah en conversation');
    await suivre('conversation');
    // Les deux parcours fermés : un simple cadenas rond et coloré, qui dit son nom quand on passe dessus
    const cadenas = (id) => neuf.evaluate((i) => {
        const b = document.getElementById(i), r = b.getBoundingClientRect(), nom = getComputedStyle(b, '::after');
        return { etat: b.dataset.etat, l: Math.round(r.width), h: Math.round(r.height), fond: getComputedStyle(b).backgroundColor, dit: b.getAttribute('aria-label'), nom: nom.content, vu: nom.visibility === 'visible' };
    }, id);
    await neuf.waitForTimeout(300);
    const couleurs = [];
    for (const [id, nom] of [['b-renforcer', 'Renforcer la CGT'], ['b-animer', 'Animer le syndicat']]) {
        const c = await cadenas(id);
        if (c.etat !== 'verrou' || c.l !== c.h || c.l < 44 || c.l > 56 || c.vu || c.dit !== `${nom} : fermé pour l’instant`) throw new Error(`cadenas ${nom} : ${JSON.stringify(c)}`);
        couleurs.push(c.fond);
        await neuf.hover(`#${id}`);
        await neuf.waitForTimeout(250);
        const dessus = await cadenas(id);
        if (!dessus.vu || !dessus.nom.includes(nom)) throw new Error(`cadenas ${nom} : le nom ne s’affiche pas quand on passe dessus ${JSON.stringify(dessus)}`);
    }
    if (couleurs[0] === couleurs[1]) throw new Error('les deux cadenas ont la même couleur');
    await neuf.mouse.move(5, 5);
    await neuf.evaluate(() => { const { partie, ui } = window.__jeu; ui.ouvrir(partie.action('parcours')); });
    await neuf.waitForTimeout(300);
    await sansRemi('me former');
    await neuf.evaluate(() => { const u = window.__jeu.ui; u.choisir(['non']); });
    await neuf.waitForTimeout(4000); // la partie s’enregistre
    await neuf.reload();
    await pret();
    if (!(await neuf.textContent('#b-continuer')).includes('Sarah')) throw new Error('la reprise ne dit pas que c’est la partie de Sarah');
    if (await neuf.getAttribute('.roles button[data-perso="sarah"]', 'aria-checked') !== 'true') throw new Error('le rôle choisi n’est pas gardé');
    // Reprendre la partie de Sarah après avoir touché une autre carte : « Recommencer » reste à Sarah
    await neuf.tap('.roles button[data-perso="corinne"]');
    await neuf.tap('#b-continuer');
    await neuf.waitForTimeout(500);
    if (await neuf.evaluate(() => JSON.parse(localStorage.getItem('rapport-de-force')).role) !== 'sarah') throw new Error('après reprise, le rôle gardé n’est pas celui de la partie');
    await neuf.reload();
    await pret();
    await neuf.tap('.roles button[data-perso="corinne"]');
    await neuf.tap('#b-commencer');
    await neuf.tap('#b-commencer');
    await neuf.waitForTimeout(500);
    await suivre('histoire de Corinne');
    await neuf.evaluate(() => { const { partie, ui } = window.__jeu; partie.prochaineElue = 0; ui.ouvrir(partie.evenement()); });
    await neuf.waitForTimeout(300);
    const demande = await neuf.innerText('#f-choix');
    if (!demande.includes('je m’en occupe') || !demande.includes('ensemble')) throw new Error(`on ne demande pas à Corinne de faire à la place : ${demande}`);
    await jauge('demande à Corinne');
    await suivre('demande à l’élue');
    await neuf.evaluate(() => { const { partie, ui } = window.__jeu; ui.ouvrir(partie.dialogue('bruno') || partie.dialogue('samira')); });
    await neuf.waitForTimeout(300);
    await jauge('Corinne en conversation');
    await suivre('conversation de Corinne');
    if (await neuf.evaluate(() => window.__jeu.foule.joueur.prenom) !== 'Corinne') throw new Error('la figurine n’est pas celle de Corinne');
    console.log('✔ Sarah et Corinne jouent avec leur prénom, leur histoire et leur départ');

    // Partie sur mesure : des réglages gardés sur l’appareil changent l’entreprise, sans compte à l’écran
    const autre = await (await navigateur.newContext({ ...devices['iPhone 13'] })).newPage();
    autre.on('pageerror', (e) => erreurs.push(e.stack || e.message));
    await autre.addInitScript(() => localStorage.setItem('rapport-de-force-perso', JSON.stringify({ entreprise: 'Santéval', prenom: 'Amel', femme: true, effectif: 100, services: { montage: { nom: 'Urgences' }, logistique: { ouvert: false } } })));
    await autre.goto(`http://localhost:${serveur.address().port}/jeu-rapport-de-force/?partie=perso`);
    await autre.waitForFunction(() => window.jeuPret, null, { timeout: 180000 });
    // Les deux chemins de retour nomment Korvane exprès
    const presente = (await autre.innerText('#accueil')).replace(/Chez Korvane|Revenir à Korvane/g, '');
    if (!/Santéval/.test(presente) || !/Amel/.test(presente) || /Korvane|Rémi/.test(presente)) throw new Error('partie sur mesure : l’accueil ne la présente pas (' + presente.slice(0, 200) + ')');
    await autre.tap('#b-commencer');
    await autre.waitForTimeout(1500);
    const lu = await autre.innerText('body');
    if (/Korvane|Rémi|de Amel/.test(lu)) throw new Error('partie sur mesure : un ancien nom reste à l’écran');
    if (!/100 salarié/.test(await autre.textContent('#effectif'))) throw new Error('partie sur mesure : la taille choisie n’est pas reprise');
    console.log('✔ partie sur mesure : entreprise, prénom et taille repris, sans ancien nom');
    await autre.close();
} catch (e) {
    echec = e.message;
}
await navigateur.close();
serveur.close();
if (versGoogle.length) erreurs.push(`sans compte, le jeu a contacté Google : ${versGoogle[0]}`);
if (erreurs.length) console.log('✘ erreurs dans la page :\n' + [...new Set(erreurs)].join('\n'));
if (echec) console.log('✘ ' + echec);
if (!erreurs.length && !echec) console.log('✔ aucune erreur dans la console');
process.exit(erreurs.length || echec ? 1 : 0);
