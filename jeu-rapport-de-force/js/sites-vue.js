// Le mode « Plusieurs établissements » à l'écran : le lieu vu de dessus, la marche, la voiture
// et la carte du département. En 2D seulement.

import { SITES, BORNES, ROUTE, ARBRES, libreDans } from './sites-donnees.js';
import { chercherChemin } from './chemin.js';
import { allure, pose, creerTroupe } from './bonhomme.js';
import { dessinerObjet, dessinerSol, dessinerArbre, dessinerHerbe, quoiEst, choisirLieu } from './decor.js';
import { dessinerEclats, dessinerHalos } from './brillance.js';
import { sauvegardeDe } from './sauvegarde.js';
import { reglages, memoriser } from './reglages.js';
import { Interface } from './interface.js';
import { Son } from './son.js';
import { visage, teintes } from './portraits.js';
import { Tournee, FRAIS, COTISATION } from './tournee.js';
import { noterPartie } from './activite.js';
import { PERSONNES, PARKINGS } from './tournee-donnees.js';

const $ = (id) => document.getElementById(id);
const PEAUX = ['#f2c9a0', '#d9a066', '#a86f46', '#f7d7b5'];
const CHEVEUX = ['#2a1c14', '#5a3b22', '#c99a4a', '#1a1a1a', '#8a8a8a'];
// Les trois visages : les mêmes que sur l'accueil
const SECRETAIRES = {
    remi: { nom: 'Rémi', modele: 'M_joueur', peau: PEAUX[1], cheveux: CHEVEUX[0] },
    sarah: { nom: 'Sarah', modele: 'F_joueur', peau: PEAUX[2], cheveux: CHEVEUX[3] },
    corinne: { nom: 'Corinne', modele: 'F_joueur', peau: PEAUX[0], cheveux: CHEVEUX[4] }
};
const VITESSE = 8; // mètres par seconde
const PRES = 3; // d’aussi près, on peut parler
const DUREES = { depart: 1.4, route: 1.8, arrivee: 1.4 }; // secondes
const SVG = 'http://www.w3.org/2000/svg';
const entre = (a, b, k) => a + (b - a) * k;

export function demarrerSites() {
    choisirLieu(null);
    const ui = new Interface();
    const sauvegarde = sauvegardeDe('sites');
    const canvas = $('vue-plan'), g = canvas.getContext('2d', { alpha: false });
    const troupe = creerTroupe();
    let site = 'clinique', qui = 'remi', libre = libreDans(SITES[site]);
    let trajet = null, chemin = [], lance = false, pause = false;

    const personne = (p) => ({ yaw: 0, marche: 0, phase: 0, travail: 0, poing: 0, alea2: 1, ...p });
    const joueur = personne({ i: 0, type: 'joueur', chasuble: true, alea: 0.3, ...SITES[site].arrivee });
    // Les collègues de chaque lieu, et qui s'en va sur chaque parking : leur silhouette ressemble à leur visage
    const silhouette = (p, place, n) => personne({ i: n * 7 + 3, type: 'suiveur', modele: p.elle ? 'F_c' : 'M_c', alea: (n * 0.37) % 1, ...teintes(p.portrait), ...place, nom: p.nom });
    const gens = new Map(PERSONNES.map((p, n) => {
        const place = SITES[p.site].gens[p.i];
        return [p.id, silhouette(p, { x: place.x, z: place.z, yaw: place.yaw, haut: place.haut }, n)];
    }));
    for (const [id, k] of Object.entries(PARKINGS)) gens.set(`parking-${id}`, silhouette(k, { ...SITES[id].rencontre, haut: 'pull' }, gens.size));

    // Les règles : qui est là, ce qu'on peut faire, ce qu'on a noté
    let tournee = new Tournee(), versQui = null;
    const presents = () => [
        ...tournee.presents(site).map((p) => p.id),
        ...(tournee.parkingOuvert(site) ? [`parking-${site}`] : [])
    ];
    const aQuelqueChose = (id) => id.startsWith('parking-') || !!tournee.peut(id);
    const distance = (a) => Math.hypot(joueur.x - a.x, joueur.z - a.z);
    const leProche = () => presents().map((id) => [id, distance(gens.get(id))]).filter(([, d]) => d < PRES).sort((a, b) => a[1] - b[1])[0]?.[0];
    const aCote = (a) => [[0, 2.4], [0, -2.4], [2.4, 0], [-2.4, 0]].map(([dx, dz]) => ({ x: a.x + dx, z: a.z + dz })).find((p) => libre(p.x, p.z)) || { x: a.x, z: a.z };
    function parler(id) {
        versQui = null;
        chemin = [];
        joueur.marche = 0;
        const fiche = id.startsWith('parking-') ? tournee.ficheParking(site) : tournee.fiche(id);
        const a = gens.get(id);
        joueur.yaw = Math.atan2(a.x - joueur.x, a.z - joueur.z);
        ui.ouvrir(fiche);
    }
    function rejoindre(id) {
        const a = gens.get(id);
        if (distance(a) < PRES) { parler(id); return; }
        versQui = id;
        chemin = chercherChemin(joueur, aCote(a), libre);
    }

    function habiller() {
        const s = SECRETAIRES[qui];
        Object.assign(joueur, { modele: s.modele, peau: s.peau, cheveux: s.cheveux, allure: null });
    }
    habiller();
    const allureDe = (a) => (a.allure ||= allure(a, { perso: {}, peaux: PEAUX, poils: CHEVEUX }));

    // ---------- La fin ----------
    let annonce = false;
    function montrerBilan() {
        const fiche = tournee.bilan();
        if (!fiche) return;
        annonce = true;
        ui.ouvrir({ ...fiche, suite: ([c]) => {
            if (c === 'recommencer') { lance = false; sauvegarde.effacer(); location.reload(); }
            return null;
        } });
    }

    // ---------- La vue ----------
    let aRedessiner = true;
    let l = 1, h = 1, dpr = 1, zoom = 0, cx = 0, cz = 0, decalage = { x: 0, z: 0 };
    const zoomMin = () => Math.min(l / (BORNES.x1 - BORNES.x0), h / (BORNES.z1 - BORNES.z0));
    const borner = (z) => Math.max(zoomMin(), Math.min(34, z));
    function taille() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        l = window.innerWidth; h = window.innerHeight;
        canvas.width = l * dpr; canvas.height = h * dpr;
        zoom = borner(zoom || (l < 700 ? 9 : 14));
        aRedessiner = true;
    }
    taille();
    window.addEventListener('resize', taille);
    const projeter = (x, y, z) => ({ x: (x - cx) * zoom + l / 2, y: (z - cz) * zoom + h / 2 - y * zoom * 1.35 });
    const inverse = (px, py) => ({ x: (px - l / 2) / zoom + cx, z: (py - h / 2) / zoom + cz });
    const aLEcran = (x0, z0, x1, z1) => ({ x: (x0 - cx) * zoom + l / 2, y: (z0 - cz) * zoom + h / 2, l: (x1 - x0) * zoom, h: (z1 - z0) * zoom });
    function cadrer(dt, immediat = false) {
        const vise = trajet && trajet.etape !== 'route' ? centreAuto() : joueur;
        // Sans sortir du lieu tant que l'écran est plus petit que lui
        const dans = (v, a, b, demi) => (b - a <= demi * 2 ? (a + b) / 2 : Math.max(a + demi, Math.min(b - demi, v)));
        const vx = dans(vise.x + decalage.x, BORNES.x0, BORNES.x1, l / 2 / zoom), vz = dans(vise.z + decalage.z, BORNES.z0, BORNES.z1, h / 2 / zoom);
        const k = immediat ? 1 : Math.min(1, dt * 6);
        cx += (vx - cx) * k;
        cz += (vz - cz) * k;
    }

    // ---------- La voiture ----------
    // Au départ elle descend sur la route puis file à droite ; à l'arrivée elle vient de la gauche
    function voiture() {
        const place = SITES[site].voiture;
        if (!trajet || trajet.etape === 'route') return place;
        const k = Math.min(1, trajet.t / DUREES[trajet.etape]);
        const depart = trajet.etape === 'depart', route = (ROUTE.z0 + ROUTE.z1) / 2;
        const sur = depart ? Math.max(0, (k - 0.45) / 0.55) : Math.min(1, k / 0.55); // part du chemin faite sur la route
        const rang = depart ? Math.min(1, k / 0.45) : Math.max(0, (k - 0.55) / 0.45); // entre la place et la route
        const surLaRoute = depart ? k > 0.45 : k < 0.55;
        const x = (place.x0 + place.x1) / 2, z = (place.z0 + place.z1) / 2;
        if (surLaRoute) {
            const ax = depart ? entre(x, BORNES.x1 + 4, sur * sur) : entre(BORNES.x0 - 4, x, sur);
            return { ...place, x0: ax - 2.2, x1: ax + 2.2, z0: route - 1.1, z1: route + 1.1 };
        }
        const az = depart ? entre(z, route, rang) : entre(route, z, rang);
        return { ...place, z0: az - 2.2, z1: az + 2.2 };
    }
    const centreAuto = () => { const v = voiture(); return { x: (v.x0 + v.x1) / 2, z: (v.z0 + v.z1) / 2 }; };
    const presDeSaVoiture = () => { const c = SITES[site].voiture; return Math.hypot(joueur.x - (c.x0 + c.x1) / 2, joueur.z - (c.z0 + c.z1) / 2) < 4.2; };

    // ---------- La carte du département ----------
    const svg = (nom, attributs, texte) => {
        const e = document.createElementNS(SVG, nom);
        for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, v);
        if (texte) e.textContent = texte;
        return e;
    };
    let mobile = null;
    function dessinerCarte() {
        const carte = $('cs-carte');
        const points = Object.values(SITES).map((s) => s.carte);
        const routes = points.map((a, i) => { const b = points[(i + 1) % points.length]; return svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: '#8d909c', 'stroke-width': 9, 'stroke-linecap': 'round' }); });
        const lieux = Object.entries(SITES).flatMap(([id, s]) => [
            svg('circle', { cx: s.carte.x, cy: s.carte.y, r: 17, fill: id === site ? '#e3121f' : '#3a3550', stroke: '#fff', 'stroke-width': 3 }),
            svg('text', { x: s.carte.x, y: s.carte.y + 36, fill: '#fff', 'font-size': 14, 'font-weight': 800, 'text-anchor': 'middle' }, s.court)
        ]);
        mobile = svg('text', { x: SITES[site].carte.x, y: SITES[site].carte.y + 8, 'font-size': 24, 'text-anchor': 'middle' }, '🚗');
        carte.replaceChildren(...routes, ...lieux, mobile);
    }
    function ouvrirCarte() {
        if (!lance || trajet || pause) return;
        if (tournee.fini) { montrerBilan(); return; }
        dessinerCarte();
        const trajets = document.createElement('p');
        const rentre = COTISATION * tournee.syndiquesEnTout();
        trajets.textContent = `Un trajet : une semaine et ${FRAIS} €. Les cotisations rapportent ${rentre} € par semaine.`;
        $('cs-choix').replaceChildren(trajets, ...Object.entries(SITES).map(([id, s]) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.dataset.site = id;
            b.textContent = id === site ? `${s.court} — vous y êtes` : `Aller : ${s.court}`;
            const detail = document.createElement('small');
            detail.textContent = tournee.resumeDe(id);
            b.append(detail);
            b.disabled = id === site;
            b.addEventListener('click', () => partir(id));
            return b;
        }));
        $('cs-titre').textContent = 'Le département';
        $('cs-choix').hidden = $('cs-fermer').hidden = false;
        ui.ouvrirPanneau('carte-sites');
    }
    function partir(vers) {
        ui.fermerPanneau();
        if (!tournee.aller(vers)) return;
        versQui = null;
        chemin = [];
        decalage = { x: 0, z: 0 };
        joueur.marche = 0;
        trajet = { vers, etape: 'depart', t: 0 };
    }
    function voyager(dt) {
        trajet.t += dt;
        if (trajet.etape === 'route') {
            const a = SITES[site].carte, b = SITES[trajet.vers].carte, k = Math.min(1, trajet.t / DUREES.route);
            mobile.setAttribute('x', entre(a.x, b.x, k));
            mobile.setAttribute('y', entre(a.y, b.y, k) + 8);
        }
        if (trajet.t < DUREES[trajet.etape]) return;
        trajet.t = 0;
        if (trajet.etape === 'depart') {
            trajet.etape = 'route';
            dessinerCarte();
            $('cs-titre').textContent = `En route : ${SITES[trajet.vers].court}`;
            $('cs-choix').hidden = $('cs-fermer').hidden = true;
            ui.ouvrirPanneau('carte-sites');
        } else if (trajet.etape === 'route') {
            ui.fermerPanneau();
            entrerDans(trajet.vers);
            trajet.etape = 'arrivee';
            cadrer(0, true);
        } else {
            trajet = null;
            carnet();
            sauvegarder();
            if (tournee.fini) { montrerBilan(); return; }
            ui.message(`Vous voilà : ${SITES[site].nom}.${tournee.parkingOuvert(site) ? ' Quelqu’un s’en va sur le parking.' : ''}`, 'bien');
            // Les sites qui n'en peuvent plus d'attendre
            for (const [id, s] of Object.entries(SITES)) if (tournee.moral[id] <= 3) ui.message(`Attention : à ${s.court}, le moral est à ${tournee.moral[id]} sur 10.`, 'patron');
        }
    }

    function entrerDans(id, x = SITES[id].arrivee.x, z = SITES[id].arrivee.z) {
        site = id;
        libre = libreDans(SITES[id]);
        Object.assign(joueur, { x, z, yaw: 0, marche: 0 });
        chemin = [];
        $('niveau-titre').textContent = SITES[id].nom;
        carnet();
    }
    // Où l'on en est : le temps, la caisse, le moral d'ici, et le chemin vers la victoire
    function carnet() { $('effectif').textContent = tournee.tableau(); }
    const sauvegarder = () => sauvegarde.enregistrer({ ...tournee.exporter(), site: trajet ? trajet.vers : site, qui, ...(trajet ? {} : { x: joueur.x, z: joueur.z }) });
    ui.surChoix = () => {
        if (!lance) return;
        carnet();
        sauvegarder();
        if (tournee.fini && !annonce && !ui.fiche) montrerBilan();
    };

    // ---------- Marcher ----------
    const touches = new Set();
    const DIRECTIONS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
    function marcher(dt) {
        let dx = 0, dz = 0;
        for (const k of touches) { dx += DIRECTIONS[k][0]; dz += DIRECTIONS[k][1]; }
        if (dx || dz) { chemin = []; versQui = null; }
        else if (chemin.length) {
            const but = chemin[0];
            dx = but.x - joueur.x; dz = but.z - joueur.z;
            if (Math.hypot(dx, dz) <= VITESSE * dt) { joueur.x = but.x; joueur.z = but.z; chemin.shift(); dx = dz = 0; }
        }
        const n = Math.hypot(dx, dz);
        if (n > 0) {
            const pas = VITESSE * dt / n;
            // Contre un mur, on glisse le long
            if (libre(joueur.x + dx * pas, joueur.z)) joueur.x += dx * pas;
            if (libre(joueur.x, joueur.z + dz * pas)) joueur.z += dz * pas;
            joueur.yaw = Math.atan2(dx, dz);
            joueur.phase += dt * 11;
        }
        joueur.marche += ((n > 0 || chemin.length ? 1 : 0) - joueur.marche) * Math.min(1, dt * 10);
        if (versQui && !chemin.length) {
            if (distance(gens.get(versQui)) < PRES) parler(versQui);
            else versQui = null;
        }
    }

    // ---------- Les gestes : toucher pour aller, glisser pour regarder, pincer pour zoomer ----------
    const doigts = new Map();
    let geste = null;
    canvas.addEventListener('pointerdown', (e) => {
        doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        canvas.setPointerCapture(e.pointerId);
        geste = doigts.size === 1 ? { x: e.clientX, y: e.clientY, glisse: false } : { pince: true };
    });
    canvas.addEventListener('pointermove', (e) => {
        const d = doigts.get(e.pointerId);
        if (!d) return;
        if (doigts.size === 2) {
            const [a, b] = [...doigts.values()];
            const avant = Math.hypot(a.x - b.x, a.y - b.y);
            d.x = e.clientX; d.y = e.clientY;
            if (avant > 10) zoom = borner(zoom * Math.hypot(a.x - b.x, a.y - b.y) / avant);
            return;
        }
        if (geste && !geste.pince && Math.hypot(e.clientX - geste.x, e.clientY - geste.y) > 8) geste.glisse = true;
        if (geste?.glisse) { decalage.x -= (e.clientX - d.x) / zoom; decalage.z -= (e.clientY - d.y) / zoom; }
        d.x = e.clientX; d.y = e.clientY;
    });
    const lever = (e) => {
        if (!doigts.delete(e.pointerId)) return;
        if (e.type === 'pointerup' && geste && !geste.pince && !geste.glisse && lance && !trajet && !ui.bloque) {
            decalage = { x: 0, z: 0 };
            // La personne sous le doigt, s'il y en a une
            const touche = presents().map((id) => { const a = gens.get(id), p = projeter(a.x, 0.9, a.z); return [id, Math.hypot(p.x - e.clientX, p.y - e.clientY)]; })
                .filter(([, d]) => d < Math.max(30, zoom * 1.8)).sort((a, b) => a[1] - b[1])[0]?.[0];
            if (touche) rejoindre(touche);
            else { versQui = null; chemin = chercherChemin(joueur, inverse(e.clientX, e.clientY), libre); }
        }
        if (!doigts.size) geste = null;
    };
    canvas.addEventListener('pointerup', lever);
    canvas.addEventListener('pointercancel', lever);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoom = borner(zoom * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    $('b-zoom-plus').addEventListener('click', () => { zoom = borner(zoom * 1.4); });
    $('b-zoom-moins').addEventListener('click', () => { zoom = borner(zoom / 1.4); });

    // ---------- Le dessin ----------
    const rect = (x0, z0, x1, z1, couleur, rond = 0) => {
        const r = aLEcran(x0, z0, x1, z1);
        g.fillStyle = couleur;
        g.beginPath();
        g.roundRect(r.x, r.y, r.l, r.h, rond * zoom);
        g.fill();
    };
    const ecrire = (texte, x, z, couleur = '#2b2533', fond = 'rgba(255,255,255,0.85)', petit = false) => {
        const p = projeter(x, 0, z), t = Math.max(10, Math.min(15, zoom * 1.1)) * (petit ? 0.85 : 1);
        g.font = `700 ${t}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const large = g.measureText(texte).width + t;
        g.fillStyle = fond;
        g.beginPath();
        g.roundRect(p.x - large / 2, p.y - t * 0.8, large, t * 1.6, t * 0.5);
        g.fill();
        g.fillStyle = couleur;
        g.fillText(texte, p.x, p.y);
    };
    function dehors(s) {
        g.fillStyle = '#8fd17a';
        g.fillRect(0, 0, l, h);
        const haut = inverse(0, 0), bas = inverse(l, h);
        for (let i = Math.floor(haut.x / 7) - 1; i <= bas.x / 7; i++) {
            for (let j = Math.floor(haut.z / 7) - 1; j <= bas.z / 7 + 1; j++) {
                const n = Math.abs(i * 31 + j * 57), q = projeter(i * 7 + (n % 13) / 2.6, 0, j * 7 + (n % 11) / 2.2);
                dessinerHerbe(g, q.x, q.y, zoom, n);
            }
        }
        // L'allée, le parking, la route
        rect(-3.4, s.bornes.z0 + 31, 3.4, s.parking.z0 + 0.2, '#c9c3b2');
        rect(s.parking.x0, s.parking.z0, s.parking.x1, s.parking.z1, '#8b909c', 0.8);
        for (let x = s.parking.x0 + 0.5; x < s.parking.x1; x += 3.8) rect(x, s.parking.z0 + 1, x + 0.2, s.parking.z0 + 6.5, '#f4f1e6');
        rect(s.parking.x1 - 3.6, s.parking.z1 - 3.2, s.parking.x1 - 0.8, s.parking.z1 - 0.4, '#2f6fd0', 0.5);
        const p = projeter(s.parking.x1 - 2.2, 0, s.parking.z1 - 1.8);
        g.fillStyle = '#fff';
        g.font = `800 ${2 * zoom}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('P', p.x, p.y);
        rect(s.parking.x0 + 5, s.parking.z1 - 0.2, s.parking.x0 + 9, ROUTE.z0, '#8b909c');
        rect(BORNES.x0 - 40, ROUTE.z0, BORNES.x1 + 40, ROUTE.z1, '#8d909c');
        for (let x = BORNES.x0 - 40; x < BORNES.x1 + 40; x += 8) rect(x, (ROUTE.z0 + ROUTE.z1) / 2 - 0.2, x + 3.5, (ROUTE.z0 + ROUTE.z1) / 2 + 0.2, '#f4f1e4', 0.15);
    }

    function dessiner(t) {
        const s = SITES[site];
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        dehors(s);
        // Le bâtiment : son sol, puis chaque service
        const xs = s.zones.flatMap((z) => [z.x0, z.x1]), zs = s.zones.flatMap((z) => [z.z0, z.z1]);
        rect(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), '#e9e4d6');
        for (const z of s.zones) {
            rect(z.x0, z.z0, z.x1, z.z1, z.sol);
            dessinerSol(g, z.motif, aLEcran(z.x0, z.z0, z.x1, z.z1), zoom);
        }
        const auto = voiture();
        const objets = [...s.objets, auto];
        const pied = (c) => (quoiEst(c) === 'mur' ? c.z0 : c.z1);
        for (const c of [...objets].sort((a, b) => pied(a) - pied(b))) dessinerObjet(g, c, aLEcran(c.x0, c.z0, c.x1, c.z1), zoom, t);
        ARBRES.forEach(([x, z], n) => { const p = projeter(x, 0, z); dessinerArbre(g, p.x, p.y, 1.7 * zoom, n); });
        if (reglages.reflets) {
            dessinerEclats(g, { zoom, t, obstacles: objets, aLEcran });
            dessinerHalos(g, { zoom, t, obstacles: objets, aLEcran });
        }
        if (chemin.length) {
            const q = projeter(chemin.at(-1).x, 0, chemin.at(-1).z);
            g.strokeStyle = '#ffb300';
            g.lineWidth = 3;
            g.beginPath(); g.arc(q.x, q.y, 6 + 3 * (0.5 + 0.5 * Math.sin(t * 5)), 0, 7); g.stroke();
        }
        // Les personnes, du fond vers l'avant ; au volant, on ne voit plus que la voiture
        const ici = presents();
        for (const a of [...ici.map((id) => gens.get(id)), ...(trajet ? [] : [joueur])].sort((a, b) => a.z - b.z)) {
            const p = projeter(a.x, 0, a.z), u = Math.max(12, zoom * 2.05) * (a === joueur ? 1.18 : 1);
            g.fillStyle = 'rgba(0,0,0,0.22)';
            g.beginPath(); g.ellipse(p.x, p.y, u * 0.36, u * 0.13, 0, 0, 7); g.fill();
            if (a === joueur) {
                g.strokeStyle = '#ffd23f';
                g.lineWidth = Math.max(2, u * 0.09);
                g.beginPath(); g.ellipse(p.x, p.y, u * 0.55, u * 0.24, 0, 0, 7); g.stroke();
            }
            troupe.dessiner(g, allureDe(a), pose(a, t), p.x, p.y, u, dpr);
        }
        for (const z of s.zones) ecrire(z.nom, (z.x0 + z.x1) / 2, z.z0 + 1.8);
        ecrire('Parking', 0, s.parking.z1 + 0.9, '#fff', 'rgba(43,37,51,0.85)');
        // Les noms, et le « ! » de qui a quelque chose à dire
        for (const id of ici) {
            const a = gens.get(id);
            ecrire(a.nom, a.x, a.z + 1, '#fff', 'rgba(43,37,51,0.85)', true);
            if (!aQuelqueChose(id)) continue;
            const p = projeter(a.x, 0, a.z), r = Math.max(9, zoom * 0.75), y = p.y - Math.max(12, zoom * 2.05) * 1.75 - r + Math.sin(t * 4) * 2;
            g.fillStyle = '#ffd23f';
            g.strokeStyle = '#2b2533';
            g.lineWidth = 2;
            g.beginPath(); g.arc(p.x, y, r, 0, 7); g.fill(); g.stroke();
            g.fillStyle = '#2b2533';
            g.font = `900 ${r * 1.4}px system-ui, sans-serif`;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText('!', p.x, y + 1);
        }
    }

    // ---------- Les boutons ----------
    const son = new Son(reglages.son);
    function majBoutonSon() {
        const b = $('b-son');
        b.textContent = reglages.son ? '🔊' : '🔇';
        b.setAttribute('aria-label', reglages.son ? 'Couper le son (M)' : 'Remettre le son (M)');
        for (const t of document.querySelectorAll('.b-son-texte')) t.textContent = reglages.son ? '🔊 Couper le son' : '🔇 Remettre le son';
        $('b-son-accueil').textContent = b.textContent;
        for (const c of document.querySelectorAll('[data-effet="son"]')) c.checked = reglages.son;
        son.activer(reglages.son);
    }
    // Le navigateur n’autorise le son qu’après un geste
    for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { if (lance) son.reveiller(); });
    majBoutonSon();
    for (const b of document.querySelectorAll('#b-son, #b-son-accueil, .b-son-texte')) b.addEventListener('click', () => { b.blur(); reglages.son = !reglages.son; memoriser(); majBoutonSon(); });
    for (const c of document.querySelectorAll('[data-effet]')) {
        c.checked = reglages[c.dataset.effet];
        c.addEventListener('change', () => { reglages[c.dataset.effet] = c.checked; memoriser(); majBoutonSon(); });
    }
    function basculerPause(oui) {
        if (!lance) return;
        pause = oui;
        son.suspendre(oui);
        touches.clear();
        $('pause').hidden = !oui;
        if (oui) $('b-reprendre').focus();
    }
    $('b-pause').addEventListener('click', (e) => { e.currentTarget.blur(); basculerPause(true); });
    $('b-reprendre').addEventListener('click', () => basculerPause(false));
    $('b-recommencer').addEventListener('click', () => { sauvegarde.effacer(); lance = false; location.reload(); });
    $('b-accueil').addEventListener('click', () => location.reload());
    $('b-actions').addEventListener('click', (e) => { e.currentTarget.blur(); ouvrirCarte(); });
    $('b-agir').addEventListener('click', (e) => { e.currentTarget.blur(); agir(); });
    // Le bouton du bas : parler à la personne la plus proche, sinon reprendre la route
    function agir() {
        if (!lance || trajet || pause || ui.bloque) return;
        const id = leProche();
        if (tournee.fini) montrerBilan();
        else if (id) parler(id);
        else ouvrirCarte();
    }
    window.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (ui.panneau) { if (e.code === 'Escape' && !trajet) ui.fermerPanneau(); return; }
        if (!lance) return;
        if (ui.fiche) { if (ui.touche(e)) e.preventDefault(); return; }
        if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); basculerPause(!pause); return; }
        if (pause) return;
        if (DIRECTIONS[e.code]) { e.preventDefault(); touches.add(e.code); }
        if (e.code === 'KeyR') ouvrirCarte();
        if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); agir(); }
    });
    window.addEventListener('keyup', (e) => touches.delete(e.code));
    window.addEventListener('blur', () => touches.clear());
    window.addEventListener('pagehide', () => { if (lance) sauvegarder(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && lance) { sauvegarder(); basculerPause(true); } });

    // ---------- Le début ----------
    function choisirQui(id) {
        qui = id;
        habiller();
        for (const b of document.querySelectorAll('[data-secretaire]')) b.setAttribute('aria-checked', String(b.dataset.secretaire === id));
    }
    for (const b of document.querySelectorAll('[data-secretaire]')) {
        const portrait = visage(b.dataset.secretaire, 3, '');
        portrait.setAttribute('aria-hidden', 'true');
        b.prepend(portrait);
        b.addEventListener('click', () => choisirQui(b.dataset.secretaire));
    }
    const lue = sauvegarde.lire();
    let reprise = lue && SITES[lue.site] && SECRETAIRES[lue.qui] ? lue : null;
    let reprise_regles = null;
    if (reprise) {
        try { reprise_regles = Tournee.restaurer(reprise); }
        catch { reprise = null; } // une sauvegarde abîmée : on repart de zéro
    }
    choisirQui(reprise?.qui || 'remi');
    entrerDans('clinique');
    if (reprise) {
        const b = $('b-commencer');
        b.textContent = 'Recommencer';
        b.classList.remove('principal');
        $('b-continuer').hidden = false;
        $('b-continuer').textContent = `Reprendre (${SITES[reprise.site].court})`;
    }
    function entrer() {
        tournee.secretaire = SECRETAIRES[qui].nom;
        carnet();
        $('accueil').hidden = true;
        $('hud').hidden = false;
        lance = true;
        cadrer(0, true);
    }
    $('b-commencer').addEventListener('click', () => {
        const b = $('b-commencer');
        if (reprise && !b.dataset.sur) {
            b.dataset.sur = '1';
            b.textContent = 'Effacer la partie enregistrée et recommencer ?';
            return;
        }
        b.blur();
        entrerDans('clinique');
        entrer();
        sauvegarder();
        noterPartie('sites', true);
    });
    $('b-continuer').addEventListener('click', () => {
        $('b-continuer').blur();
        choisirQui(reprise.qui);
        tournee = reprise_regles;
        const ici = SITES[reprise.site];
        const posee = Number.isFinite(reprise.x) && libreDans(ici)(reprise.x, reprise.z);
        entrerDans(reprise.site, posee ? reprise.x : ici.arrivee.x, posee ? reprise.z : ici.arrivee.z);
        entrer();
        if (tournee.fini) montrerBilan();
    });

    // ---------- La boucle ----------
    let dernier = performance.now(), temps = 0, premiere = true;
    function image(maintenant) {
        const dt = Math.min(0.05, Math.max(0, (maintenant - dernier) / 1000));
        dernier = maintenant;
        requestAnimationFrame(image);
        // Derrière l’accueil, le lieu ne bouge pas : inutile de le redessiner, le téléphone respire
        if (pause || (!lance && !premiere && !aRedessiner)) return;
        aRedessiner = false;
        temps += dt;
        if (trajet) voyager(dt);
        else if (lance && !ui.bloque) marcher(dt);
        cadrer(dt);
        dessiner(temps);
        if (lance) {
            const id = !trajet && !ui.bloque && leProche();
            ui.agir(tournee.fini ? (trajet || ui.bloque ? null : '🏁 Voir le bilan') : id ? `💬 Parler à ${gens.get(id).nom}` : !trajet && !ui.bloque && presDeSaVoiture() ? '🚗 Prendre la voiture' : null);
        }
        if (premiere) {
            premiere = false;
            window.jeuPret = true;
            $('chargement').textContent = 'Les trois établissements sont prêts.';
            $('b-commencer').disabled = false;
            $('b-continuer').disabled = false;
        }
    }
    cadrer(0, true);
    requestAnimationFrame(image);

    // Accès pour les essais automatiques
    window.__jeu = {
        joueur, projeter, ui, get site() { return site; }, get trajet() { return trajet; }, get tournee() { return tournee; },
        ecran: (id) => { const a = gens.get(id); return projeter(a.x, 0.9, a.z); },
        aller(id) { chemin = []; versQui = null; decalage = { x: 0, z: 0 }; Object.assign(joueur, aCote(gens.get(id))); cadrer(0, true); }
    };
}
