// La brillance en vue 2D : les sols qui renvoient les silhouettes, l'éclat qui passe sur les vitres
// et le halo des lampadaires. Dessiné à plat ; le réglage « reflets » coupe tout.
import { quoiEst } from './decor.js';
import { renverser } from './flaques.js';

// Les intérieurs : l'atelier et l'entrepôt (les mêmes murs dans tous les scénarios)
export const SOLS_BRILLANTS = [{ x0: -50, x1: -8, z0: 66, z1: 104 }, { x0: 12, x1: 54, z0: 66, z1: 104 }];

export function dessinerSolBrillant(g, { projeter, zoom, t, agents, perso }) {
    for (const sol of SOLS_BRILLANTS) {
        const dedans = agents.filter((a) => a.x > sol.x0 && a.x < sol.x1 && a.z > sol.z0 && a.z < sol.z1);
        if (!dedans.length) continue;
        const a0 = projeter(sol.x0, 0, sol.z0), a1 = projeter(sol.x1, 0, sol.z1);
        g.save();
        g.beginPath();
        g.rect(a0.x, a0.y, a1.x - a0.x, a1.y - a0.y); // le reflet ne traverse pas les murs
        g.clip();
        g.globalAlpha = 0.2;
        for (const a of dedans) {
            const p = projeter(a.x, 0, a.z);
            renverser(g, p.y, () => perso(a, p.x + Math.sin(t * 1.6 + a.x) * zoom * 0.03, p.y));
        }
        g.restore();
    }
}

// Les vitres d'une chose, à l'écran (aux mêmes endroits que dans decor.js)
const VITRES = {
    immeuble(r, u) {
        const relief = u * 1.4, nb = Math.max(1, Math.floor(r.l / (u * 2.2))), pas = r.l / nb, porte = Math.floor(nb / 2);
        return [...Array(nb)].map((_, k) => k).filter((k) => k !== porte)
            .map((k) => ({ x: r.x + pas * (k + 0.5) - u * 0.55, y: r.y + r.h - relief + u * 0.28, l: u * 1.1, h: u * 0.75 }));
    },
    voiture(r, u) {
        // Le pare-brise et la lunette arrière : le toit, au milieu, ne brille pas
        const debout = r.h > r.l;
        const v = debout ? { x: r.x + r.l * 0.14, y: r.y + r.h * 0.24 - u * 0.45, l: r.l * 0.72, h: r.h * 0.52 }
            : { x: r.x + r.l * 0.24, y: r.y + r.h * 0.14 - u * 0.45, l: r.l * 0.52, h: r.h * 0.72 };
        return [0, 0.78].map((k) => (debout ? { x: v.x, y: v.y + v.h * k, l: v.l, h: v.h * 0.22 } : { x: v.x + v.l * k * 1.03, y: v.y, l: v.l * 0.2, h: v.h }));
    },
    guerite: (r, u) => [{ x: r.x + r.l * 0.14, y: r.y + r.h - u * 1.35, l: r.l * 0.72, h: u * 0.85 }],
    car: (r, u) => [{ x: r.x, y: r.y - u * 1.1, l: r.l, h: r.h }]
};

const PERIODE = 7, PASSAGE = 0.14; // un éclat toutes les sept secondes, qui traverse en une seconde

// Un bâtiment placé devant cache ce qui est derrière (son toit dépasse un peu vers le haut)
const cache = (c, obstacles) => obstacles.some((b) => b !== c && quoiEst(b) === 'immeuble' && b.x0 < c.x1 && b.x1 > c.x0 && b.z0 - 1.4 < c.z1 && b.z1 > c.z1);

export function dessinerEclats(g, { zoom: u, t, obstacles, aLEcran }) {
    for (const c of obstacles) {
        const vitres = VITRES[quoiEst(c)];
        if (!vitres || cache(c, obstacles)) continue;
        // Chacun son tour : le moment dépend de la place
        const phase = ((t / PERIODE + Math.abs(c.x0 * 0.137 + c.z0 * 0.071)) % 1);
        if (phase > PASSAGE) continue;
        const r = aLEcran(c.x0, c.z0, c.x1, c.z1);
        const x = r.x - u * 2 + (phase / PASSAGE) * (r.l + u * 4);
        g.save();
        g.beginPath();
        for (const v of vitres(r, u)) g.rect(v.x, v.y, v.l, v.h);
        g.clip();
        g.fillStyle = 'rgba(255,255,255,0.75)';
        g.beginPath();
        const y0 = r.y - u * 2, y1 = r.y + r.h + u;
        g.moveTo(x, y1);
        g.lineTo(x + u * 1.6, y0);
        g.lineTo(x + u * 2.3, y0);
        g.lineTo(x + u * 0.7, y1);
        g.closePath();
        g.fill();
        g.restore();
    }
}

export function dessinerHalos(g, { zoom: u, t, obstacles, aLEcran }) {
    for (const c of obstacles) {
        if (quoiEst(c) !== 'poteau') continue;
        const r = aLEcran(c.x0, c.z0, c.x1, c.z1);
        const x = r.x + r.l / 2, y = r.y + r.h / 2 - u * 2.2;
        const rayon = u * (1.5 + 0.1 * Math.sin(t * 2 + c.x0));
        const halo = g.createRadialGradient(x, y, 0, x, y, rayon);
        halo.addColorStop(0, 'rgba(255,232,150,0.6)');
        halo.addColorStop(1, 'rgba(255,232,150,0)');
        g.fillStyle = halo;
        g.beginPath();
        g.arc(x, y, rayon, 0, 7);
        g.fill();
    }
}
