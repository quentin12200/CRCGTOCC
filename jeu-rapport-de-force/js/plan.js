// La vue plan : l’usine vue de dessus, avec de petits personnages. C’est la même partie et les
// mêmes gens que dans la vue 3D, dessinés autrement. Rien n’est touché à l’écran à l’import :
// les tests peuvent lire les fonctions de calcul.

import { PERSO, traduire } from './perso.js';
import { allure, pose, creerTroupe } from './bonhomme.js';
import { PARKING } from './parking.js';
import { dessinerFlaques } from './flaques.js';
import { dessinerSolBrillant, dessinerEclats, dessinerHalos } from './brillance.js';
import { dessinerObjet, dessinerSol, dessinerArbre, dessinerHerbe, quoiEst, choisirLieu, ANIMES } from './decor.js';

choisirLieu(PERSO?.decor);
import { creerFond, creerVivants } from './fond.js';
import { ZONES } from './donnees.js';
import { AUTRES_OS } from './campagne.js';

// Le sol de chaque service, dans les mêmes coordonnées que la ville
export const EMPRISES = {
    nuit: { x0: -50, x1: -36, z0: 66, z1: 104, sol: '#b9b3e6' },
    montage: { x0: -36, x1: -8, z0: 66, z1: 104, sol: '#f4d9a0' },
    logistique: { x0: 12, x1: 54, z0: 66, z1: 104, sol: '#bfe0d8' },
    maintenance: { x0: -50, x1: -23, z0: 37, z1: 64, sol: '#f2c4a8' },
    nettoyage: { x0: -23, x1: -4, z0: 37, z1: 64, sol: '#cde8ae' },
    bureaux: { x0: 22, x1: 54, z0: 37, z1: 64, sol: '#c4d8f5' },
    gardiennage: { x0: 2, x1: 20, z0: 17, z1: 37, sol: '#eccadd' }
};
const USINE = { x0: -56, x1: 60, z0: 14, z1: 110 };

export const dansZone = (id, p) => {
    const e = EMPRISES[id];
    return !!e && p.x >= e.x0 && p.x < e.x1 && p.z >= e.z0 && p.z < e.z1;
};
export const zoneSous = (p) => ZONES.find((z) => dansZone(z.id, p)) || null;

// Les cartes des autres organisations sont rangées dans des services, toujours les mêmes
export function osParZone(graine, autres) {
    const par = Object.fromEntries(ZONES.map((z) => [z.id, Object.fromEntries(Object.keys(AUTRES_OS).map((o) => [o, 0]))]));
    Object.keys(AUTRES_OS).forEach((org, k) => {
        for (let i = 0; i < (autres[org] || 0); i++) {
            par[ZONES[(graine * 7 + k * 3 + i * 5) % ZONES.length].id][org]++;
        }
    });
    return par;
}

// Ce que dit la fiche d’un service
export function ficheZone(partie, id, chefs = [], attendent = []) {
    const z = ZONES.find((x) => x.id === id);
    const n = partie.nombreZone(id);
    const os = osParZone(partie.graine, partie.autres)[id];
    const lignes = [
        `${z.effectif} salarié·es`,
        `CGT : ${n} syndiqué·e${n > 1 ? 's' : ''} (${Math.round(100 * n / z.effectif)} %)`,
        Object.entries(AUTRES_OS).map(([o, nom]) => `${nom} ${os[o]}`).join(' · '),
        chefs.some((c) => dansZone(id, c)) ? '👔 Un chef est là' : 'Aucun chef en vue'
    ];
    if (attendent.length) lignes.push(`❗ À voir : ${attendent.slice(0, 3).join(', ')}${attendent.length > 3 ? '…' : ''}`);
    if (partie.gardes[id]) lignes.push(`⛔ Un chef barre la route : revenir à ${partie.gardes[id]}`);
    if (partie.sections[id]) lignes.push('🚩 Section créée');
    else if (partie.sectionPossible(z)) lignes.push('🚩 Une section est possible');
    return { titre: z.nom, lignes };
}

// Les services qui clignotent : une section à créer, un service visé, un chef qui s’en prend à quelqu’un
export function zonesAppel(partie, lieuIncident = null) {
    const appel = new Set();
    for (const z of ZONES) {
        const premiere = !partie.faits.section && partie.adherents >= 2 && partie.nombreZone(z.id) > 0;
        if (premiere || partie.sectionPossible(z) || partie.zoneVisee === z.id) appel.add(z.id);
    }
    if (lieuIncident) { const z = zoneSous(lieuIncident); if (z) appel.add(z.id); }
    return appel;
}

const DECOR = [...Array(70)].map((_, i) => {
    // Des arbres tout autour, toujours aux mêmes endroits
    const a = (i * 97) % 70 / 70, cote = i % 4;
    return cote === 0 ? [USINE.x0 - 3 - (i % 3) * 3, 12 + a * 100] : cote === 1 ? [USINE.x1 + 3 + (i % 3) * 3, 12 + a * 100]
        : cote === 2 ? [USINE.x0 + a * 116, USINE.z1 + 4 + (i % 2) * 3] : [(a < 0.5 ? -56 + a * 90 : 20 + (a - 0.5) * 80), 12 - (i % 3) * 3];
});

export function creerPlan({ canvas, fiche, monde, foule, rondes, portee, lieux, partie, etat, clic, reflets = () => true }) {
    let g = canvas.getContext('2d', { alpha: false }); // le fond par carreaux la remplace le temps de peindre un carreau
    let l = 1, h = 1, dpr = 1, zoom = 0, cx = 0, cz = 70, decalage = { x: 0, z: 0 };
    const zoomMin = () => Math.min(l / (USINE.x1 - USINE.x0), h / (USINE.z1 - USINE.z0 + 16));
    const borner = (z) => Math.max(zoomMin(), Math.min(34, z));

    function taille() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        l = window.innerWidth; h = window.innerHeight;
        canvas.width = l * dpr; canvas.height = h * dpr;
        if (!zoom) zoom = l < 700 ? 9 : 14;
        zoom = borner(zoom);
    }
    taille();
    window.addEventListener('resize', taille);

    // La hauteur est étirée à la taille des personnages : bulles et noms restent au-dessus des têtes
    const projeter = (x, y, z) => ({ x: (x - cx) * zoom + l / 2, y: (z - cz) * zoom + h / 2 - y * zoom * 1.35 });
    const inverse = (px, py) => ({ x: (px - l / 2) / zoom + cx, z: (py - h / 2) / zoom + cz });

    // La vue suit Rémi de près ; dézoomée, elle montre toute l’usine
    function cadrer(dt, immediat = false) {
        const j = foule.joueur;
        const pres = Math.max(0, Math.min(1, (zoom / zoomMin() - 1) / 0.8));
        const centre = { x: (USINE.x0 + USINE.x1) / 2, z: (USINE.z0 + USINE.z1) / 2 };
        const hors = j.z < USINE.z0;
        const vx = hors ? j.x : centre.x + (j.x - centre.x) * pres, vz = hors ? j.z : centre.z + (j.z - centre.z) * pres;
        const k = immediat ? 1 : Math.min(1, dt * 6);
        cx += (vx + decalage.x - cx) * k;
        cz += (vz + decalage.z - cz) * k;
    }
    function zoomer(facteur) { zoom = borner(zoom * facteur); }

    // ---------- La fiche d’un service ----------
    let montree = null, effacerFiche = 0;
    function montrer(zone, px, py, durable) {
        clearTimeout(effacerFiche);
        if (!zone) { fiche.hidden = true; montree = null; return; }
        montree = { id: zone.id, px, py };
        remplir();
        fiche.hidden = false;
        if (!durable) effacerFiche = setTimeout(() => montrer(null), 4500);
    }
    function remplir() {
        if (!montree) return;
        const attendent = partie().joignables().filter((q) => dansZone(montree.id, foule.nommes.get(q.id))).map((q) => (q.mur ? `★ ${q.nom}` : q.nom));
        const f = ficheZone(partie(), montree.id, rondes.map((r) => r.ag), attendent);
        const texte = [f.titre, ...f.lignes].join('\n');
        if (fiche.dataset.t !== texte) {
            fiche.dataset.t = texte;
            fiche.replaceChildren(Object.assign(document.createElement('strong'), { textContent: f.titre }),
                ...f.lignes.map((t) => Object.assign(document.createElement('span'), { textContent: t })));
        }
        fiche.style.left = `${Math.max(8, Math.min(l - fiche.offsetWidth - 8, montree.px + 14))}px`;
        fiche.style.top = `${Math.max(96, Math.min(h - fiche.offsetHeight - 90, montree.py + 14))}px`;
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
        if (!d) {
            // La souris qui passe sur un service en montre la fiche
            if (e.pointerType === 'mouse') montrer(zoneSous(inverse(e.clientX, e.clientY)), e.clientX, e.clientY, true);
            return;
        }
        if (doigts.size === 2) {
            const [a, b] = [...doigts.values()];
            const avant = Math.hypot(a.x - b.x, a.y - b.y);
            d.x = e.clientX; d.y = e.clientY;
            const apres = Math.hypot(a.x - b.x, a.y - b.y);
            if (avant > 10) zoomer(apres / avant);
            return;
        }
        if (geste && !geste.pince && Math.hypot(e.clientX - geste.x, e.clientY - geste.y) > 8) geste.glisse = true;
        if (geste?.glisse) {
            decalage.x -= (e.clientX - d.x) / zoom;
            decalage.z -= (e.clientY - d.y) / zoom;
            montrer(null);
        }
        d.x = e.clientX; d.y = e.clientY;
    });
    const lever = (e) => {
        if (!doigts.delete(e.pointerId)) return;
        if (e.type === 'pointerup' && geste && !geste.pince && !geste.glisse) {
            decalage = { x: 0, z: 0 };
            // Au doigt, le nom d’un service l’ouvre ; ailleurs on marche, sans encadré qui cache le plan
            const nom = e.pointerType !== 'mouse' && etiquettes.find((n) => n.zone && e.clientX > n.x0 - 12 && e.clientX < n.x1 + 12 && e.clientY > n.y0 - 12 && e.clientY < n.y1 + 12);
            if (e.pointerType !== 'mouse') montrer(nom ? nom.zone : null, e.clientX, e.clientY, false);
            if (!nom) clic(e.clientX, e.clientY);
        }
        if (!doigts.size) geste = null;
    };
    canvas.addEventListener('pointerup', lever);
    canvas.addEventListener('pointercancel', lever);
    canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !doigts.size) montrer(null); });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomer(Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // ---------- Le dessin ----------
    const rect = (x0, z0, x1, z1, couleur, rond = 0) => {
        g.fillStyle = couleur;
        g.beginPath();
        g.roundRect((x0 - cx) * zoom + l / 2, (z0 - cz) * zoom + h / 2, (x1 - x0) * zoom, (z1 - z0) * zoom, rond * zoom);
        g.fill();
    };
    // Les noms écrits sur l’image en cours : aucun ne doit en cacher un autre
    let etiquettes = [];
    const ecrire = (texte, x, z, taillePx, couleur = '#2b2533', fond = 'rgba(255,255,255,0.82)') => {
        const p = projeter(x, 0, z);
        g.font = `700 ${taillePx}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const large = g.measureText(texte).width + taillePx, haut = taillePx * 1.6;
        const boite = { texte, x0: p.x - large / 2, x1: p.x + large / 2, y0: p.y - haut / 2, y1: p.y + haut / 2 };
        // Un nom qui tomberait sur un autre descend juste en dessous
        let gene;
        while ((gene = etiquettes.find((e) => boite.x0 < e.x1 && boite.x1 > e.x0 && boite.y0 < e.y1 && boite.y1 > e.y0))) {
            boite.y0 = gene.y1 + 1;
            boite.y1 = boite.y0 + haut;
            p.y = boite.y0 + haut / 2;
        }
        etiquettes.push(boite);
        const ecrite = boite;
        g.fillStyle = fond;
        g.beginPath();
        g.roundRect(p.x - large / 2, p.y - haut / 2, large, haut, taillePx * 0.5);
        g.fill();
        g.fillStyle = couleur;
        g.fillText(traduire(texte), p.x, p.y);
        return ecrite;
    };
    function arbre(x, z, n) {
        const p = projeter(x, 0, z), r = 1.7 * zoom;
        if (p.x < -r * 2 || p.x > l + r * 2 || p.y < -r * 2 || p.y > h + r * 2) return;
        dessinerArbre(g, p.x, p.y, r, n);
    }
    // La place d'un rectangle de la ville sur l'écran
    const aLEcran = (x0, z0, x1, z1) => ({ x: (x0 - cx) * zoom + l / 2, y: (z0 - cz) * zoom + h / 2, l: (x1 - x0) * zoom, h: (z1 - z0) * zoom });
    // Des fleurs et des touffes dans l'herbe, une par carreau de 7 m, hors de l'usine et de la route
    function herbe(haut, bas) {
        for (let i = Math.floor(haut.x / 7) - 1; i <= bas.x / 7; i++) {
            for (let j = Math.floor(haut.z / 7) - 1; j <= bas.z / 7 + 1; j++) {
                const n = Math.abs(i * 31 + j * 57);
                const x = i * 7 + (n % 13) / 2.6, z = j * 7 + (n % 11) / 2.2;
                if (Math.abs(x) < 9 || (x > USINE.x0 - 2 && x < USINE.x1 + 2 && z > USINE.z0 - 2 && z < USINE.z1 + 2)) continue;
                const q = projeter(x, 0, z);
                dessinerHerbe(g, q.x, q.y, zoom, n);
            }
        }
    }

    const PEAUX = ['#f2c9a0', '#d9a066', '#a86f46', '#f7d7b5']; // les choix d’une partie sur mesure
    const CHEVEUX = ['#2a1c14', '#5a3b22', '#c99a4a', '#1a1a1a', '#8a8a8a'];
    const troupe = creerTroupe();
    // L'allure ne change qu'avec le chasuble, le rôle ou la couleur de la personne
    function allureDe(a) {
        const teinte = a.veste ? `#${a.veste.getHexString()}` : null;
        const cle = `${a.type}|${a.modele}|${a.chasuble}|${teinte}`;
        if (a.allureCle !== cle) {
            a.allureCle = cle;
            a.allure = allure({ i: a.i, type: a.type, modele: a.modele, chasuble: a.chasuble, casque: a.casque, pantalon: a.pantalon, peau: a.peau, cheveux: a.cheveux, teinte },
                { zone: zoneSous(a.maison || a)?.id, perso: PERSO, peaux: PEAUX, poils: CHEVEUX });
        }
        return a.allure;
    }
    // La taille d'une personne à l'écran : la nôtre et celle du chef se voient mieux
    const hauteur = (a) => Math.max(12, zoom * 2.05) * (a.type === 'joueur' || a.type === 'camarade' ? 1.18 : a.type === 'chef' ? 1.08 : 1) * (a.taille || 1);
    function bonhomme(a, t) {
        const p = projeter(a.x, 0, a.z);
        const moi = a.type === 'joueur' || a.type === 'camarade';
        const u = hauteur(a);
        if (p.x < -u * 1.5 || p.x > l + u * 1.5 || p.y < -u || p.y > h + u * 2) return;
        g.fillStyle = 'rgba(0,0,0,0.22)';
        g.beginPath(); g.ellipse(p.x, p.y, u * 0.36, u * 0.13, 0, 0, 7); g.fill();
        if (moi) {
            g.strokeStyle = a.type === 'joueur' ? '#ffd23f' : '#ff9a3c';
            g.lineWidth = Math.max(2, u * 0.09);
            g.beginPath(); g.ellipse(p.x, p.y, u * 0.55, u * 0.24, 0, 0, 7); g.stroke();
        }
        // Dans le cortège, quelques-uns portent un drapeau
        const drapeau = a.type === 'suiveur' && a.alea2 < 0.18;
        troupe.dessiner(g, allureDe(a), pose(a, t), p.x, p.y, u, dpr, drapeau);
    }

    const cligne = (t) => 0.5 + 0.5 * Math.sin(t * 5);

    // Les murs, les machines, les immeubles : ce sont les obstacles de la ville, dessinés du fond vers l’avant
    const pied = (c) => (quoiEst(c) === 'mur' || quoiEst(c) === 'grille' ? c.z0 : c.z1);
    function objets(animes, t) {
        const haut = inverse(0, 0), bas = inverse(l, h);
        const vus = monde.colliders.filter((c) => ANIMES.has(quoiEst(c)) === animes && c.x1 >= haut.x - 2 && c.x0 <= bas.x + 2 && c.z1 >= haut.z - 3 && c.z0 <= bas.z + 4);
        for (const c of vus.sort((a, b) => pied(a) - pied(b))) {
            if (animes) vivants.dessiner(g, c, aLEcran(c.x0, c.z0, c.x1, c.z1), zoom, t, dpr);
            else dessinerObjet(g, c, aLEcran(c.x0, c.z0, c.x1, c.z1), zoom, t);
        }
    }

    // Tout ce qui ne bouge pas : l’herbe, la route vers la ville, la cour de l’usine, le décor, les arbres
    function peindreFond(ctx, x0, z0, cote) {
        const avant = [g, cx, cz, l, h];
        [g, cx, cz, l, h] = [ctx, x0 + cote / 2 / zoom, z0 + cote / 2 / zoom, cote, cote];
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const haut = inverse(0, 0), bas = inverse(l, h);
        g.fillStyle = '#8fd17a';
        g.fillRect(0, 0, l, h);
        rect(-78, -255, 78, 14, '#a9d98f');
        herbe(haut, bas);
        rect(-9.6, -255, 9.6, 16, '#c9c3b2');
        rect(-7, -255, 7, 16, '#8d909c');
        for (let z = -250; z < 14; z += 8) rect(-0.3, z, 0.3, z + 3.5, '#f4f1e4', 0.15);
        for (let x = -6; x < 6; x += 1.8) rect(x, 10.5, x + 0.9, 13.5, '#f4f1e4', 0.15);
        rect(USINE.x0, USINE.z0, USINE.x1, USINE.z1, '#d9d4c6', 3);
        rect(-3.5, USINE.z0, 3.5, USINE.z1, '#c9c3b2');
        for (const z of ZONES) {
            const e = EMPRISES[z.id];
            if (e.x1 < haut.x || e.x0 > bas.x || e.z1 < haut.z || e.z0 > bas.z) continue;
            rect(e.x0 + 0.3, e.z0 + 0.3, e.x1 - 0.3, e.z1 - 0.3, e.sol, 1.2);
            dessinerSol(g, z.id, aLEcran(e.x0 + 0.3, e.z0 + 0.3, e.x1 - 0.3, e.z1 - 0.3), zoom);
        }
        parking();
        objets(false, 0);
        DECOR.forEach(([x, z], n) => arbre(x, z, n));
        [g, cx, cz, l, h] = avant;
    }
    // Le parking : l'enrobé, les places tracées et le grand P
    function parking() {
        const { x0, x1, z0, z1 } = PARKING;
        rect(x0, z0, x1, z1, '#8b909c', 0.8);
        for (let x = x0 + 0.35; x < x1; x += 4.6) rect(x, z0 + 0.5, x + 0.2, z0 + 6, '#f4f1e6');
        rect(x0 + 1, z1 - 3.4, x0 + 3.8, z1 - 0.6, '#2f6fd0', 0.5);
        const p = projeter(x0 + 2.4, 0, z1 - 2);
        g.fillStyle = '#fff';
        g.font = `800 ${2 * zoom}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('P', p.x, p.y);
    }
    const fond = creerFond({ peindre: peindreFond });
    const vivants = creerVivants({ dessiner: dessinerObjet });

    function dessiner({ t, dt, destination, cible, lieuIncident }) {
        const p = partie();
        cadrer(dt);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        // Le fond, peint une fois pour toutes ; par-dessus, ce qui clignote et ce qui bouge
        fond.dessiner(g, { cx, cz, zoom, l, h, dpr, version: monde.colliders.length }, performance.now());
        const appel = zonesAppel(p, lieuIncident);
        for (const z of ZONES) {
            const e = EMPRISES[z.id];
            if (appel.has(z.id)) rect(e.x0 + 0.3, e.z0 + 0.3, e.x1 - 0.3, e.z1 - 0.3, `rgba(255,208,0,${0.18 + 0.4 * cligne(t)})`, 1.2);
        }
        objets(true, t);
        if (reflets()) {
            const perso = (a, x, y) => troupe.dessiner(g, allureDe(a), pose(a, t), x, y, hauteur(a), dpr);
            const haut = inverse(0, 0), bas = inverse(l, h);
            const vus = monde.colliders.filter((c) => c.x1 >= haut.x - 3 && c.x0 <= bas.x + 3 && c.z1 >= haut.z - 3 && c.z0 <= bas.z + 5);
            dessinerSolBrillant(g, { projeter, zoom, t, agents: foule.agents, perso });
            dessinerFlaques(g, { projeter, zoom, t, obstacles: vus, agents: foule.agents, perso });
            dessinerEclats(g, { zoom, t, obstacles: vus, aLEcran });
            dessinerHalos(g, { zoom, t, obstacles: vus, aLEcran });
        }

        // Les chefs entendent autour d’eux tant que la CGT est peu nombreuse
        if (p.sousSurveillance) {
            for (const r of rondes) {
                const q = projeter(r.ag.x, 0, r.ag.z);
                g.fillStyle = 'rgba(255,59,48,0.14)';
                g.strokeStyle = 'rgba(255,59,48,0.8)';
                g.lineWidth = 2;
                g.beginPath(); g.arc(q.x, q.y, portee * zoom, 0, 7); g.fill(); g.stroke();
            }
        }

        if (destination) {
            const q = projeter(destination.x, 0, destination.z);
            g.strokeStyle = '#ffb300';
            g.lineWidth = 3;
            g.beginPath(); g.arc(q.x, q.y, 6 + 3 * cligne(t), 0, 7); g.stroke();
        }
        if (cible) {
            const q = projeter(cible.x, 0, cible.z);
            g.fillStyle = `rgba(227,18,31,${0.3 + 0.5 * cligne(t)})`;
            g.beginPath(); g.arc(q.x, q.y, Math.max(8, zoom), 0, 7); g.fill();
        }

        // Du fond vers l’avant, pour que les uns passent devant les autres
        for (const a of [...foule.agents].sort((a, b) => a.z - b.z)) bonhomme(a, t);

        const petit = Math.max(10, Math.min(15, zoom * 1.1));
        etiquettes = [];
        for (const z of ZONES) {
            const e = EMPRISES[z.id], n = p.nombreZone(z.id);
            // De près, le nom et le compte ; de loin, le strict nécessaire
            const texte = zoom > 7 ? `${z.court} · ${n}/${z.effectif}${p.sections[z.id] ? ' 🚩' : ''}` : `${z.court} ${n}`;
            ecrire(texte, (e.x0 + e.x1) / 2, e.z0 + 2.4, petit, n ? '#b3121f' : '#4a4456').zone = z;
        }
        for (const lieu of Object.values(lieux)) if (lieu !== lieux.atelier && lieu !== lieux.quai) ecrire(lieu.nom, lieu.x, lieu.z - 3.5, petit, '#fff', 'rgba(43,37,51,0.85)');
        ecrire('Parking', (PARKING.x0 + PARKING.x1) / 2, PARKING.z1 + 0.6, petit, '#fff', 'rgba(43,37,51,0.85)');
        remplir();
    }

    return { projeter, inverse, dessiner, zoomer, etiquettes: () => etiquettes, cadrer: () => cadrer(0, true), cacher: () => montrer(null) };
}
