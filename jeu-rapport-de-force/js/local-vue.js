// Le local de l’union à l’écran, vu de dessus : les bureaux, les gens, la marche. En 2D seulement ;
// ce qui se dit et se décide reste dans les règles (ul.js).

import { LOCAUX } from './locaux-donnees.js';
import { libreDans } from './sites-donnees.js';
import { lieuDe } from './carte.js';
import { chercherChemin } from './chemin.js';
import { allure, pose, creerTroupe } from './bonhomme.js';
import { dessinerObjet, dessinerSol, dessinerArbre, dessinerHerbe, quoiEst, choisirLieu } from './decor.js';

const PEAUX = ['#f2c9a0', '#d9a066', '#a86f46', '#f7d7b5'];
const CHEVEUX = ['#2a1c14', '#5a3b22', '#c99a4a', '#1a1a1a', '#8a8a8a'];
const VITESSE = 8; // mètres par seconde
const PRES = 3; // d’aussi près, on peut parler

export function creerLocal({ canvas, vue, scenario, bloque, parler, consulter }) {
    const lieu = LOCAUX[vue], libre = libreDans(lieu), bornes = lieu.bornes;
    const g = canvas.getContext('2d', { alpha: false });
    const troupe = creerTroupe();
    const personne = (p) => ({ yaw: 0, marche: 0, phase: 0, travail: 0, poing: 0, alea2: 1, ...p });
    const joueur = personne({ i: 0, type: 'joueur', chasuble: true, alea: 0.3, modele: 'M_joueur', peau: PEAUX[1], cheveux: CHEVEUX[0], ...lieu.arrivee, yaw: Math.PI });
    const gens = new Map(); // nom → personne dessinée
    const venus = new Map(); // les visiteurs déjà dessinés : on ne les refait pas à chaque image
    function faire(nom, place, n) {
        return personne({ i: n * 7 + 3, type: 'suiveur', haut: n % 3 === 0 ? 'chasuble' : 'autre', x: place.x, z: place.z, yaw: place.yaw || 0, alea: (n * 0.37) % 1, peau: PEAUX[n % PEAUX.length], cheveux: CHEVEUX[(n * 2 + 1) % CHEVEUX.length], nom });
    }
    const residents = Object.entries(lieu.places).map(([nom, p], n) => [nom, faire(nom, p, n)]);

    // Le classeur des repères, quand le lieu en a un : on s’en approche pour l’ouvrir
    const classeur = lieu.objets.find((c) => c.quoi === 'reperes');
    const devant = classeur && { x: (classeur.x0 + classeur.x1) / 2, z: classeur.z1 + 1.4 };

    let actif = false, union = null, chemin = [], versQui = null, lecture = false, temps = 0;
    let l = 1, h = 1, dpr = 1, zoom = 0, cx = 0, cz = 0, decalage = { x: 0, z: 0 };

    // Qui a quelque chose à dire
    const sujets = (nom) => union.enAttente().filter((d) => d.qui === nom);
    // Celles et ceux qui ont poussé la porte du local (sans y avoir de bureau)
    function peupler() {
        gens.clear();
        for (const [nom, a] of residents) gens.set(nom, a);
        let file = 0;
        for (const d of union.enAttente()) {
            const complete = scenario.demandes.find((x) => x.id === d.id);
            if (gens.has(d.qui) || lieuDe(complete, scenario.lieu.plan) !== 'maison') continue;
            const place = lieu.visiteurs[file % lieu.visiteurs.length], rang = 11 + file++;
            if (!venus.has(d.qui)) venus.set(d.qui, faire(d.qui, place, rang));
            gens.set(d.qui, Object.assign(venus.get(d.qui), { x: place.x, z: place.z }));
        }
    }

    // ---------- La vue ----------
    const zoomMin = () => Math.min(l / (bornes.x1 - bornes.x0), h / (bornes.z1 - bornes.z0));
    const borner = (z) => Math.max(zoomMin(), Math.min(34, z));
    function taille() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        l = window.innerWidth; h = window.innerHeight;
        canvas.width = l * dpr; canvas.height = h * dpr;
        // On voit d’emblée tous les bureaux : le bâtiment tient dans la largeur
        const large = Math.max(...lieu.zones.map((z) => z.x1)) - Math.min(...lieu.zones.map((z) => z.x0));
        zoom = borner(zoom || Math.min(18, l / (large + 2.5)));
    }
    const projeter = (x, y, z) => ({ x: (x - cx) * zoom + l / 2, y: (z - cz) * zoom + h / 2 - y * zoom * 1.35 });
    const inverse = (px, py) => ({ x: (px - l / 2) / zoom + cx, z: (py - h / 2) / zoom + cz });
    const aLEcran = (c) => ({ x: (c.x0 - cx) * zoom + l / 2, y: (c.z0 - cz) * zoom + h / 2, l: (c.x1 - c.x0) * zoom, h: (c.z1 - c.z0) * zoom });
    function cadrer(dt, immediat = false) {
        const dans = (v, a, b, demi) => (b - a <= demi * 2 ? (a + b) / 2 : Math.max(a + demi, Math.min(b - demi, v)));
        // Tant que le bâtiment tient dans la largeur, il reste au milieu
        const x0 = Math.min(...lieu.zones.map((z) => z.x0)), x1 = Math.max(...lieu.zones.map((z) => z.x1));
        const vx = (x1 - x0) * zoom <= l ? (x0 + x1) / 2 + decalage.x : dans(joueur.x + decalage.x, bornes.x0, bornes.x1, l / 2 / zoom), vz = dans(joueur.z + decalage.z, bornes.z0, bornes.z1, h / 2 / zoom) - (h > l ? lieu.monte ?? 2.5 : 0);
        const k = immediat ? 1 : Math.min(1, dt * 6);
        cx += (vx - cx) * k;
        cz += (vz - cz) * k;
    }
    const zoomer = (k) => { zoom = borner(zoom * k); };

    // ---------- Marcher jusqu’à quelqu’un ----------
    const distance = (a) => Math.hypot(joueur.x - a.x, joueur.z - a.z);
    // La case libre à côté de la personne : devant son bureau de préférence
    const aCote = (a) => [[0, 2.4], [0, -2.4], [2.4, 0], [-2.4, 0]].map(([dx, dz]) => ({ x: a.x + dx, z: a.z + dz })).find((p) => libre(p.x, p.z)) || { x: a.x, z: a.z };
    function rejoindre(nom) {
        const a = gens.get(nom);
        if (!a) return;
        if (distance(a) < PRES) { chemin = []; versQui = null; parler(nom); return; }
        versQui = nom;
        chemin = chercherChemin(joueur, aCote(a), libre);
    }

    function allerLire() {
        versQui = null;
        lecture = true;
        chemin = chercherChemin(joueur, devant, libre);
    }

    function marcher(dt, direction) {
        let dx = direction.x, dz = direction.z;
        if (dx || dz) { chemin = []; versQui = null; lecture = false; }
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
            decalage = { x: 0, z: 0 };
        }
        joueur.marche += ((n > 0 || chemin.length ? 1 : 0) - joueur.marche) * Math.min(1, dt * 10);
        if (versQui && !chemin.length) {
            const nom = versQui;
            versQui = null;
            if (distance(gens.get(nom)) < PRES) parler(nom);
        }
        if (lecture && !chemin.length) {
            lecture = false;
            if (distance(devant) < PRES) consulter();
        }
    }

    // ---------- Les gestes : toucher pour aller, glisser pour regarder, pincer pour zoomer ----------
    const doigts = new Map();
    let geste = null;
    // La personne sous le doigt, s’il y en a une
    const sousLeDoigt = (px, py) => [...gens].map(([nom, a]) => { const p = projeter(a.x, 0.9, a.z); return [nom, Math.hypot(p.x - px, p.y - py)]; })
        .filter(([, d]) => d < Math.max(30, zoom * 1.8)).sort((a, b) => a[1] - b[1])[0]?.[0];
    // Le doigt est-il sur le classeur (dessiné au-dessus de sa place) ?
    const surClasseur = (px, py) => {
        if (!classeur) return false;
        const r = aLEcran(classeur), marge = 12;
        return px > r.x - marge && px < r.x + r.l + marge && py > r.y - zoom * 3 && py < r.y + r.h + marge;
    };
    canvas.addEventListener('pointerdown', (e) => {
        if (!actif) return;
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
            if (avant > 10) zoomer(Math.hypot(a.x - b.x, a.y - b.y) / avant);
            return;
        }
        if (geste && !geste.pince && Math.hypot(e.clientX - geste.x, e.clientY - geste.y) > 8) geste.glisse = true;
        if (geste?.glisse) { decalage.x -= (e.clientX - d.x) / zoom; decalage.z -= (e.clientY - d.y) / zoom; }
        d.x = e.clientX; d.y = e.clientY;
    });
    const lever = (e) => {
        if (!doigts.delete(e.pointerId)) return;
        if (e.type === 'pointerup' && geste && !geste.pince && !geste.glisse && !bloque()) {
            const qui = sousLeDoigt(e.clientX, e.clientY);
            decalage = { x: 0, z: 0 };
            lecture = false;
            if (qui) rejoindre(qui);
            else if (surClasseur(e.clientX, e.clientY)) allerLire();
            else { versQui = null; chemin = chercherChemin(joueur, inverse(e.clientX, e.clientY), libre); }
        }
        if (!doigts.size) geste = null;
    };
    canvas.addEventListener('pointerup', lever);
    canvas.addEventListener('pointercancel', lever);
    canvas.addEventListener('wheel', (e) => { if (!actif) return; e.preventDefault(); zoomer(Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('resize', () => { if (actif) taille(); });

    // ---------- Le dessin ----------
    const rect = (x0, z0, x1, z1, couleur, rond = 0) => {
        const r = aLEcran({ x0, z0, x1, z1 });
        g.fillStyle = couleur;
        g.beginPath();
        g.roundRect(r.x, r.y, r.l, r.h, rond * zoom);
        g.fill();
    };
    const ecrire = (texte, x, z, couleur = '#2b2533', fond = 'rgba(255,255,255,0.85)', monte = 0) => {
        const p = projeter(x, 0, z), t = Math.max(10, Math.min(14, zoom * 0.9));
        g.font = `700 ${t}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const large = g.measureText(texte).width + t;
        g.fillStyle = fond;
        g.beginPath();
        g.roundRect(p.x - large / 2, p.y - monte - t * 0.8, large, t * 1.6, t * 0.5);
        g.fill();
        g.fillStyle = couleur;
        g.fillText(texte, p.x, p.y - monte);
    };
    function dehors() {
        g.fillStyle = '#8fd17a';
        g.fillRect(0, 0, l, h);
        const haut = inverse(0, 0), bas = inverse(l, h);
        for (let i = Math.floor(haut.x / 7) - 1; i <= bas.x / 7; i++) {
            for (let j = Math.floor(haut.z / 7) - 1; j <= bas.z / 7 + 1; j++) {
                const n = Math.abs(i * 31 + j * 57), q = projeter(i * 7 + (n % 13) / 2.6, 0, j * 7 + (n % 11) / 2.2);
                dessinerHerbe(g, q.x, q.y, zoom, n);
            }
        }
        // L’allée jusqu’à la porte, et la rue
        rect(lieu.porte - 2, 10, lieu.porte + 2, 15, '#c9c3b2');
        rect(bornes.x0 - 40, 15, bornes.x1 + 40, 21, '#8d909c');
        for (let x = bornes.x0 - 40; x < bornes.x1 + 40; x += 8) rect(x, 17.8, x + 3.5, 18.2, '#f4f1e4', 0.15);
    }

    function dessiner() {
        const t = temps;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        dehors();
        const xs = lieu.zones.flatMap((z) => [z.x0, z.x1]), zs = lieu.zones.flatMap((z) => [z.z0, z.z1]);
        rect(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), '#e9e4d6');
        for (const z of lieu.zones) {
            rect(z.x0, z.z0, z.x1, z.z1, z.sol);
            dessinerSol(g, z.motif, aLEcran(z), zoom);
        }
        const pied = (c) => (quoiEst(c) === 'mur' ? c.z0 : c.z1);
        // Les meubles et les personnes, du fond vers l’avant
        const scene = lieu.objets.map((c) => ({ z: pied(c), faire: () => dessinerObjet(g, c, aLEcran(c), zoom, t) }));
        for (const a of [...gens.values(), joueur]) {
            scene.push({ z: a.z, faire: () => {
                const p = projeter(a.x, 0, a.z), u = Math.max(13, zoom * 2.05) * (a === joueur ? 1.18 : 1);
                g.fillStyle = 'rgba(0,0,0,0.22)';
                g.beginPath(); g.ellipse(p.x, p.y, u * 0.36, u * 0.13, 0, 0, 7); g.fill();
                if (a === joueur) {
                    g.strokeStyle = '#ffd23f';
                    g.lineWidth = Math.max(2, u * 0.09);
                    g.beginPath(); g.ellipse(p.x, p.y, u * 0.55, u * 0.24, 0, 0, 7); g.stroke();
                }
                troupe.dessiner(g, (a.allure ||= allure(a, { perso: {}, peaux: PEAUX, poils: CHEVEUX })), pose(a, t), p.x, p.y, u, dpr);
            } });
        }
        scene.sort((a, b) => a.z - b.z);
        for (const s of scene) s.faire();
        for (const [x, z, n] of [[bornes.x0 + 2, 12.5, 1], [bornes.x0 + 1.5, -2, 2], [bornes.x1 - 1.5, 2, 4], [bornes.x1 - 3, 12.8, 5]]) {
            const p = projeter(x, 0, z);
            dessinerArbre(g, p.x, p.y, 1.5 * zoom, n);
        }
        if (chemin.length) {
            const q = projeter(chemin.at(-1).x, 0, chemin.at(-1).z);
            g.strokeStyle = '#ffb300';
            g.lineWidth = 3;
            g.beginPath(); g.arc(q.x, q.y, 6 + 3 * (0.5 + 0.5 * Math.sin(t * 5)), 0, 7); g.stroke();
        }
        for (const z of lieu.zones) ecrire(z.nom, (z.x0 + z.x1) / 2, z.z0 + 0.3);
        if (classeur) ecrire('📕 Repères', devant.x, classeur.z0, undefined, undefined, zoom * 2.5);
        // Les noms, et le « ! » de qui attend
        const attente = new Set(union.enAttente().map((d) => d.qui));
        for (const [nom, a] of gens) {
            ecrire(nom, a.x, a.z + 1, '#fff', 'rgba(43,37,51,0.85)');
            if (!attente.has(nom)) continue;
            const p = projeter(a.x, 0, a.z), r = Math.max(9, zoom * 0.75), y = p.y - Math.max(13, zoom * 2.05) * 1.75 - r + Math.sin(t * 4) * 2;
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

    const porte = () => ({ ...lieu.arrivee });

    return {
        get actif() { return actif; },
        entrer(u) {
            union = u;
            actif = true;
            choisirLieu(null);
            canvas.hidden = false;
            canvas.setAttribute('aria-label', `${lieu.nom}, vue de dessus`);
            Object.assign(joueur, porte(), { yaw: Math.PI, marche: 0 });
            chemin = []; versQui = null; lecture = false; decalage = { x: 0, z: 0 };
            peupler();
            taille();
            cadrer(0, true);
        },
        sortir() { actif = false; canvas.hidden = true; chemin = []; versQui = null; lecture = false; doigts.clear(); },
        image(dt, direction) {
            temps += dt;
            peupler();
            if (!bloque()) marcher(dt, direction);
            cadrer(dt);
            dessiner();
        },
        zoomer,
        // La personne la plus proche, si on peut lui parler
        proche() {
            const p = [...gens].map(([nom, a]) => [nom, distance(a)]).sort((a, b) => a[1] - b[1])[0];
            return p && p[1] < PRES ? p[0] : null;
        },
        sujets,
        presDuClasseur: () => !!classeur && distance(devant) < 1.8,
        // Pour les essais automatiques
        appellent: () => [...gens.keys()].filter((nom) => sujets(nom).length),
        aller(nom) { chemin = []; versQui = null; decalage = { x: 0, z: 0 }; Object.assign(joueur, nom === 'porte' ? porte() : aCote(gens.get(nom))); cadrer(0, true); },
        ecran(nom) {
            if (nom === 'porte') return projeter(lieu.arrivee.x, 0, lieu.arrivee.z);
            if (nom === 'reperes') return classeur ? projeter(devant.x, 0.9, (classeur.z0 + classeur.z1) / 2) : null;
            const a = gens.get(nom);
            return a ? projeter(a.x, 0.9, a.z) : null;
        }
    };
}
