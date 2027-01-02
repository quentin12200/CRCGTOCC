// Le décor de la vue plan, dans le même style que les personnages : contour foncé, volumes,
// et chaque objet reconnaissable. Tout est dessiné par le code, sans image à télécharger.
//
// Un objet occupe au sol le rectangle r = {x, y, l, h} (en points d'écran) ; u est la taille
// d'un mètre. Le dessus est remonté d'un « relief », la face de devant reste visible en bas.

import { LIEUX_DECOR, ANIMES_LIEUX, dessinsDesLieux } from './decor-lieux.js';
import { ANIMES_LOCAL, dessinsDuLocal } from './decor-local.js';

const ENCRE = '#2a2233';
const JAUNE = '#f2c230', ACIER = '#8d949e', BOIS = '#b58d57';
const CARTONS = ['#c99a5f', '#b9854c', '#d8ab6e', '#a9794a'];

// Un tirage qui ne change jamais pour le même objet
const hasard = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function cadre(g, x, y, l, h, couleur, rond, trait) {
    g.fillStyle = couleur;
    g.beginPath();
    g.roundRect(x, y, Math.max(0, l), Math.max(0, h), Math.max(0, Math.min(rond, l / 2, h / 2)));
    g.fill();
    if (trait) { g.strokeStyle = ENCRE; g.lineWidth = trait; g.stroke(); }
}
function rond(g, x, y, r, couleur, trait, ry = r) {
    g.fillStyle = couleur;
    g.beginPath();
    g.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, Math.PI * 2);
    g.fill();
    if (trait) { g.strokeStyle = ENCRE; g.lineWidth = trait; g.stroke(); }
}
function ligne(g, x0, y0, x1, y1, couleur, large) {
    g.strokeStyle = couleur;
    g.lineWidth = large;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
}

// L'ombre au sol, un peu décalée
const ombre = (g, r, e) => cadre(g, r.x + e, r.y + e * 1.3, r.l, r.h, 'rgba(42,34,51,0.22)', e);

// La boîte : la face de devant (plus sombre) puis le dessus. Renvoie le rectangle du dessus.
function boite(g, r, relief, dessus, face, trait, coin) {
    ombre(g, r, Math.max(1, relief * 0.45));
    cadre(g, r.x, r.y - relief, r.l, r.h + relief, face, coin, trait);
    const d = { x: r.x, y: r.y - relief, l: r.l, h: r.h };
    cadre(g, d.x, d.y, d.l, d.h, dessus, coin, trait);
    // Un filet de lumière sur le bord de devant
    ligne(g, d.x + coin, d.y + d.h - trait, d.x + d.l - coin, d.y + d.h - trait, 'rgba(255,255,255,0.35)', trait * 0.8);
    return d;
}
// Des rayures jaunes et noires : attention
function rayures(g, x, y, l, h) {
    cadre(g, x, y, l, h, JAUNE, h * 0.2);
    for (let a = x + h * 0.6; a < x + l - h * 0.6; a += h * 1.4) ligne(g, a - h * 0.25, y + h * 0.88, a + h * 0.25, y + h * 0.12, ENCRE, h * 0.38);
}
// Un voyant qui clignote
const voyant = (g, x, y, r, t, i, couleur = '#4cd964') => rond(g, x, y, r, Math.sin(t * 3 + i) > -0.4 ? couleur : '#3a3f49', r * 0.45);
function carton(g, x, y, l, h, i, trait) {
    cadre(g, x, y, l, h, CARTONS[i % 4], h * 0.12, trait);
    cadre(g, x + l * 0.42, y, l * 0.16, h, 'rgba(90,55,20,0.45)', 0);
}
const dans = (g, r) => { g.save(); g.beginPath(); g.rect(r.x, r.y, r.l, r.h); g.clip(); };

const DESSINS = {
    mur(g, r, { u, e, c }) {
        const d = boite(g, r, u * 0.85, c.teinte || '#a6abbd', '#6f7388', e, u * 0.18);
        const long = r.l > r.h;
        cadre(g, d.x + (long ? u * 0.2 : d.l * 0.25), d.y + (long ? d.h * 0.25 : u * 0.2), long ? d.l - u * 0.4 : d.l * 0.5, long ? d.h * 0.5 : d.h - u * 0.4, '#f0c451', u * 0.08);
    },
    grille(g, r, { u, e }) {
        const long = r.l > r.h, n = Math.max(1, Math.round((long ? r.l : r.h) / (u * 1.6)));
        const p = (k) => [r.x + (long ? r.l * k / n : r.l / 2), r.y + (long ? r.h / 2 : r.h * k / n)];
        for (const h of [0.35, 1.1]) ligne(g, ...[p(0), p(n)].flatMap(([x, y]) => [x, y - u * h]), ENCRE, e * 1.3);
        for (let k = 0; k <= n; k++) {
            const [x, y] = p(k);
            ligne(g, x, y, x, y - u * 1.4, ENCRE, e * 2.2);
            ligne(g, x, y, x, y - u * 1.35, '#6d7486', e * 1.1);
        }
    },
    poteau(g, r, { u, e, c }) {
        const x = r.x + r.l / 2, y = r.y + r.h / 2;
        rond(g, x + u * 0.25, y + u * 0.15, u * 0.4, 'rgba(42,34,51,0.22)', 0, u * 0.18);
        ligne(g, x, y, x, y - u * 2.1, ENCRE, u * 0.32);
        ligne(g, x, y, x, y - u * 2.1, '#7b8296', u * 0.16);
        cadre(g, x - u * 0.28, y - u * 0.2, u * 0.56, u * 0.26, JAUNE, u * 0.08, e);
        rond(g, x, y - u * 2.2, u * 0.24, c.teinte || '#ffe9a8', e);
    },
    immeuble(g, r, { u, e, c, n }) {
        const teinte = c.teinte || ['#e0897a', '#d9a066', '#8fb0d8', '#b59ac9'][n % 4];
        const relief = u * 1.4;
        ombre(g, r, u * 0.7);
        cadre(g, r.x, r.y - relief, r.l, r.h + relief, '#efe4d2', u * 0.4, e * 1.2);
        // Les fenêtres de la façade, puis la porte
        const nb = Math.max(1, Math.floor(r.l / (u * 2.2))), pas = r.l / nb, porte = Math.floor(nb / 2);
        for (let k = 0; k < nb; k++) {
            const x = r.x + pas * (k + 0.5), y = r.y + r.h - relief + u * 0.28;
            if (k === porte) cadre(g, x - u * 0.45, y - u * 0.1, u * 0.9, relief - u * 0.2, '#6b4a3a', u * 0.15, e);
            else {
                cadre(g, x - u * 0.55, y, u * 1.1, u * 0.75, '#7fc4e8', u * 0.14, e);
                ligne(g, x - u * 0.3, y + u * 0.55, x + u * 0.05, y + u * 0.2, 'rgba(255,255,255,0.8)', u * 0.1);
            }
        }
        const t = { x: r.x, y: r.y - relief, l: r.l, h: r.h };
        cadre(g, t.x - u * 0.2, t.y, t.l + u * 0.4, t.h, teinte, u * 0.4, e * 1.2);
        // Les rangs de tuiles, le faîte, et des fenêtres de toit bien alignées
        for (let y = t.y + u * 1.4; y < t.y + t.h - u * 0.6; y += u * 1.4) ligne(g, t.x + u * 0.4, y, t.x + t.l - u * 0.4, y, 'rgba(42,34,51,0.13)', u * 0.12);
        cadre(g, t.x + u * 0.5, t.y + t.h / 2 - u * 0.22, t.l - u, u * 0.44, 'rgba(255,255,255,0.4)', u * 0.2);
        const colonnes = Math.min(6, Math.floor(t.l / (u * 4.5))), rangs = t.h > u * 7 ? 2 : 1;
        for (let k = 0; k < colonnes * rangs; k++) {
            if (hasard(n + k) < 0.25) continue;
            const x = t.x + t.l * ((k % colonnes) + 0.5) / colonnes - u * 0.8, y = t.y + t.h * (rangs === 2 && k >= colonnes ? 0.73 : 0.25) - u * 0.7;
            cadre(g, x, y, u * 1.6, u * 1.3, '#f4efe2', u * 0.2, e);
            cadre(g, x + u * 0.22, y + u * 0.22, u * 1.16, u * 0.86, '#7fc4e8', u * 0.12);
        }
        // Une cheminée qui dépasse
        const cx = t.x + t.l * (0.12 + hasard(n) * 0.2), cy = t.y + t.h * 0.12;
        cadre(g, cx, cy - u * 0.9, u * 0.8, u * 1.4, '#a8695a', u * 0.1, e);
        cadre(g, cx - u * 0.1, cy - u * 1.1, u, u * 0.35, '#7d4a3f', u * 0.1, e);
    },
    machine(g, r, { u, e, c, t, n }) {
        const d = boite(g, r, u * 0.9, c.teinte || '#7fa3c7', '#55749a', e, u * 0.25);
        cadre(g, d.x + d.l * 0.1, d.y + d.h * 0.16, d.l * 0.42, d.h * 0.46, '#243049', u * 0.1, e * 0.7);
        ligne(g, d.x + d.l * 0.15, d.y + d.h * 0.48, d.x + d.l * 0.44, d.y + d.h * 0.28, '#5ee0a0', u * 0.07);
        voyant(g, d.x + d.l * 0.68, d.y + d.h * 0.3, u * 0.14, t, n);
        voyant(g, d.x + d.l * 0.84, d.y + d.h * 0.3, u * 0.14, t, n + 2, '#ff9f2e');
        rayures(g, r.x + r.l * 0.06, r.y + r.h - u * 0.55, r.l * 0.88, u * 0.34);
    },
    presse(g, r, { u, e, t }) {
        const d = boite(g, r, u * 0.8, '#5fa876', '#3d7a52', e, u * 0.25);
        // Les deux montants et le bloc qui monte et descend
        const bas = Math.max(0, Math.sin(t * 2.2)) * d.h * 0.16;
        cadre(g, d.x + d.l * 0.2, d.y + d.h * 0.12 + bas, d.l * 0.6, d.h * 0.48, '#b6bdc8', u * 0.12, e);
        for (const k of [0.04, 0.8]) cadre(g, d.x + d.l * k, d.y - u * 1.1, d.l * 0.16, d.h * 0.5 + u * 1.1, '#4f9767', u * 0.14, e);
        cadre(g, d.x, d.y - u * 1.6, d.l, u * 0.7, '#3d7a52', u * 0.18, e);
        rayures(g, d.x + d.l * 0.1, d.y - u * 1.43, d.l * 0.8, u * 0.34);
        voyant(g, d.x + d.l * 0.1, d.y - u * 1.75, u * 0.17, t, 0, '#ff9f2e');
    },
    soudure(g, r, { u, e, t }) {
        // Le rideau rouge derrière, l'établi, la bouteille, et l'arc qui crépite
        for (let k = 0; k < 6; k++) cadre(g, r.x + r.l * k / 6, r.y - u * 1.1, r.l / 6 + 1, u * 1.5, k % 2 ? '#e8693f' : '#f08a50', u * 0.1, e * 0.7);
        const d = boite(g, { x: r.x + r.l * 0.18, y: r.y + r.h * 0.45, l: r.l * 0.62, h: r.h * 0.5 }, u * 0.6, '#717a89', '#4a505a', e, u * 0.15);
        for (const [k, coul] of [[0.04, '#3f8f6a'], [0.12, '#b84444']]) cadre(g, r.x + r.l * k, r.y + r.h * 0.3, u * 0.4, u * 1.4, coul, u * 0.18, e);
        const x = d.x + d.l * 0.5, y = d.y + d.h * 0.45;
        rond(g, x, y, u * 0.55, 'rgba(255,255,255,0.35)');
        for (let k = 0; k < 6; k++) {
            const a = k * 1.05 + Math.floor(t * 12) * 0.7, l = u * (0.35 + hasard(k + Math.floor(t * 12)) * 0.5);
            ligne(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, k % 2 ? '#fff6b0' : '#8fd6ff', u * 0.08);
        }
    },
    cabine(g, r, { u, e, t }) {
        const d = boite(g, r, u * 0.5, '#dfe6ee', '#aab4c2', e, u * 0.3);
        cadre(g, d.x + u * 0.4, d.y + u * 0.4, d.l - u * 0.8, d.h - u * 0.8, '#bfe3f2', u * 0.25, e);
        for (const [k, coul] of [[0.25, '#2f6690'], [0.5, '#e0a028'], [0.75, '#c5121f']]) rond(g, d.x + d.l * k, d.y + d.h * 0.68, u * 0.42, coul, e);
        rond(g, d.x + d.l * 0.5, d.y + d.h * 0.34, u * 0.9, '#4d83b0', e);
        rond(g, d.x + d.l * 0.5, d.y + d.h * 0.3, u * 0.6, '#79abd4', e * 0.6);
        for (let k = 0; k < 4; k++) {
            const a = (t * 0.5 + k / 4) % 1;
            rond(g, d.x + d.l * (0.35 + hasard(k) * 0.3), d.y + d.h * (0.34 - a * 0.22), u * (0.2 + a * 0.3), `rgba(255,255,255,${0.7 * (1 - a)})`);
        }
        ligne(g, d.x + u * 0.8, d.y + d.h * 0.4, d.x + d.l * 0.32, d.y + u * 0.8, 'rgba(255,255,255,0.75)', u * 0.25);
    },
    chaine(g, r, { u, e, t }) {
        const d = boite(g, r, u * 0.55, '#4b5160', '#343946', e, u * 0.2);
        dans(g, d);
        const pas = u * 2.4;
        for (let x = d.x - pas + ((t * u * 0.9) % pas); x < d.x + d.l; x += pas) {
            // Une pompe posée sur le tapis
            cadre(g, x + u * 0.2, d.y + d.h * 0.25, u * 1.1, d.h * 0.5, '#3f7fb5', u * 0.25, e);
            rond(g, x + u * 0.75, d.y + d.h * 0.5, u * 0.3, '#d7dde6', e * 0.7);
        }
        g.restore();
        for (const y of [d.y, d.y + d.h - u * 0.18]) cadre(g, d.x, y, d.l, u * 0.18, JAUNE, u * 0.06, e * 0.7);
    },
    convoyeur(g, r, { u, e, t }) {
        const d = boite(g, r, u * 0.5, '#59606e', '#3d434f', e, u * 0.15);
        for (let x = d.x + u * 0.25; x < d.x + d.l; x += u * 0.55) ligne(g, x, d.y + d.h * 0.15, x, d.y + d.h * 0.85, '#aeb6c2', u * 0.18);
        const pas = u * 3.1;
        for (let x = d.x + ((t * u * 1.4) % pas), k = 0; x < d.x + d.l - u * 1.2; x += pas, k++) carton(g, x, d.y - u * 0.25, u * 1.1, d.h * 0.75, k, e);
    },
    ligne(g, r, { u, e, t, n }) {
        const d = boite(g, r, u * 1.1, '#eef0f5', '#b9bfcc', e, u * 0.25);
        cadre(g, d.x, d.y, d.l, d.h * 0.22, '#3f7fb5', u * 0.18, e * 0.7);
        cadre(g, d.x + d.l * 0.1, d.y + d.h * 0.36, d.l * 0.45, d.h * 0.46, '#243049', u * 0.1, e * 0.7);
        for (let k = 0; k < 4; k++) ligne(g, d.x + d.l * (0.16 + k * 0.1), d.y + d.h * 0.74, d.x + d.l * (0.16 + k * 0.1), d.y + d.h * (0.68 - hasard(k + Math.floor(t)) * 0.24), '#5ee0a0', u * 0.14);
        voyant(g, d.x + d.l * 0.72, d.y + d.h * 0.58, u * 0.15, t, n);
        voyant(g, d.x + d.l * 0.87, d.y + d.h * 0.58, u * 0.15, t, n + 1.5, '#ff5a4a');
    },
    controle(g, r, { u, e }) {
        const d = boite(g, r, u * 0.7, '#e3e7ee', '#a9b0bd', e, u * 0.15);
        for (let k = 0; k < 4; k++) rond(g, d.x + d.l * (0.12 + k * 0.17), d.y + d.h * 0.5, u * 0.24, k % 2 ? '#c9d0da' : '#3f7fb5', e * 0.7);
        ligne(g, d.x + d.l * 0.88, d.y + d.h * 0.4, d.x + d.l * 0.88, d.y - u * 0.9, ENCRE, u * 0.14);
        cadre(g, d.x + d.l * 0.66, d.y - u * 1.1, d.l * 0.3, u * 0.3, '#fff3b8', u * 0.12, e);
        rond(g, d.x + d.l * 0.8, d.y + d.h * 0.52, u * 0.3, 'rgba(160,220,255,0.6)', e);
    },
    etabli(g, r, { u, e }) {
        cadre(g, r.x, r.y - u * 1.5, r.l, u * 0.95, '#9aa1ae', u * 0.12, e);
        for (let k = 0; k < 6; k++) ligne(g, r.x + r.l * (0.1 + k * 0.16), r.y - u * 1.35, r.x + r.l * (0.1 + k * 0.16), r.y - u * (0.8 + (k % 3) * 0.08), k % 2 ? '#c5121f' : ENCRE, u * 0.14);
        const d = boite(g, r, u * 0.65, '#c99a5f', '#8f6a40', e, u * 0.12);
        cadre(g, d.x + d.l * 0.68, d.y + d.h * 0.2, u * 0.6, u * 0.55, '#3f7fb5', u * 0.14, e);
        ligne(g, d.x + d.l * 0.2, d.y + d.h * 0.65, d.x + d.l * 0.46, d.y + d.h * 0.35, '#c9d0da', u * 0.18);
    },
    rayonnage(g, r, { u, e, n }) {
        const d = boite(g, r, u * 1.2, '#e07f2c', '#2f548a', e, u * 0.15);
        const pas = u * 1.35, nb = Math.max(1, Math.floor(d.h / pas));
        for (let k = 0; k < nb; k++) {
            if (hasard(n + k) < 0.15) continue;
            carton(g, d.x + d.l * 0.12, d.y + k * (d.h / nb) + u * 0.12, d.l * 0.76, d.h / nb - u * 0.24, n + k, e * 0.8);
        }
        cadre(g, d.x, d.y + d.h + u * 0.25, d.l, u * 0.22, '#e07f2c', 0, e * 0.7);
        for (const x of [d.x, d.x + d.l - u * 0.2]) cadre(g, x, d.y + d.h, u * 0.2, u * 1.2, '#3f6db0', 0, e * 0.7);
    },
    palette(g, r, { u, e, n }) {
        ombre(g, r, u * 0.35);
        for (let k = 0; k < 3; k++) cadre(g, r.x, r.y + r.h * (0.62 + k * 0.13), r.l, r.h * 0.1, '#9a7445', 0, e * 0.6);
        const l = r.l * 0.86, h = r.h * 0.42;
        carton(g, r.x + r.l * 0.03, r.y + r.h * 0.2, l * 0.54, h, n, e);
        carton(g, r.x + r.l * 0.53, r.y + r.h * 0.2, l * 0.5, h, n + 1, e);
        carton(g, r.x + r.l * 0.24, r.y - r.h * 0.2, l * 0.6, h, n + 2, e);
    },
    chariot(g, r, { u, e, t }) {
        // La fourche devant, le corps jaune, la cage et le gyrophare
        for (const k of [0.22, 0.68]) cadre(g, r.x + r.l * k, r.y + r.h * 0.7, r.l * 0.1, r.h * 0.5, '#454a55', u * 0.06, e * 0.7);
        for (const x of [r.x - u * 0.1, r.x + r.l - u * 0.25]) for (const y of [r.y + r.h * 0.08, r.y + r.h * 0.5]) cadre(g, x, y, u * 0.35, u * 0.7, '#22232a', u * 0.12, e * 0.6);
        const d = boite(g, { x: r.x, y: r.y + r.h * 0.05, l: r.l, h: r.h * 0.62 }, u * 0.7, JAUNE, '#c89a1a', e, u * 0.25);
        cadre(g, d.x + d.l * 0.18, d.y + d.h * 0.2, d.l * 0.64, d.h * 0.52, '#3a3d46', u * 0.15, e);
        for (let k = 1; k < 3; k++) ligne(g, d.x + d.l * 0.18, d.y + d.h * (0.2 + k * 0.17), d.x + d.l * 0.82, d.y + d.h * (0.2 + k * 0.17), '#767d8c', u * 0.08);
        voyant(g, d.x + d.l * 0.5, d.y + d.h * 0.08, u * 0.2, t * 3, 0, '#ff9f2e');
    },
    camion(g, r, { u, e, c }) {
        const debout = r.h > r.l, teinte = c.teinte || '#24508f';
        for (const k of [0.1, 0.28, 0.78]) {
            if (debout) for (const x of [r.x - u * 0.2, r.x + r.l - u * 0.2]) cadre(g, x, r.y + r.h * k, u * 0.4, u * 1.1, '#22232a', u * 0.15, e * 0.6);
            else rond(g, r.x + r.l * (k + 0.05), r.y + r.h, u * 0.55, '#22232a', e);
        }
        const remorque = debout ? { x: r.x, y: r.y, l: r.l, h: r.h * 0.7 } : { x: r.x, y: r.y, l: r.l * 0.7, h: r.h };
        const cabine = debout ? { x: r.x + r.l * 0.04, y: r.y + r.h * 0.73, l: r.l * 0.92, h: r.h * 0.27 } : { x: r.x + r.l * 0.73, y: r.y + r.h * 0.04, l: r.l * 0.27, h: r.h * 0.92 };
        const d = boite(g, remorque, u * 1.2, '#eef0f5', '#b9bfcc', e, u * 0.3);
        for (let k = 1; k < 4; k++) {
            if (debout) ligne(g, d.x + u * 0.2, d.y + d.h * k / 4, d.x + d.l - u * 0.2, d.y + d.h * k / 4, '#cdd2dc', u * 0.12);
            else ligne(g, d.x + d.l * k / 4, d.y + u * 0.2, d.x + d.l * k / 4, d.y + d.h - u * 0.2, '#cdd2dc', u * 0.12);
        }
        const c2 = boite(g, cabine, u * 0.9, teinte, teinte, e, u * 0.45);
        cadre(g, c2.x + c2.l * (debout ? 0.12 : 0.55), c2.y + c2.h * (debout ? 0.52 : 0.12), c2.l * (debout ? 0.76 : 0.33), c2.h * (debout ? 0.34 : 0.76), '#7fc4e8', u * 0.2, e * 0.8);
    },
    voiture(g, r, { u, e, c }) {
        const debout = r.h > r.l, teinte = c.teinte || '#b33939';
        for (const k of [0.16, 0.66]) {
            if (debout) for (const x of [r.x - u * 0.1, r.x + r.l - u * 0.22]) cadre(g, x, r.y + r.h * k, u * 0.32, r.h * 0.18, '#22232a', u * 0.12);
            else rond(g, r.x + r.l * (k + 0.09), r.y + r.h * 0.92, u * 0.38, '#22232a', e * 0.8);
        }
        const d = boite(g, r, u * 0.45, teinte, teinte, e, u * 0.7);
        const vitre = debout ? { x: d.x + d.l * 0.14, y: d.y + d.h * 0.24, l: d.l * 0.72, h: d.h * 0.52 } : { x: d.x + d.l * 0.24, y: d.y + d.h * 0.14, l: d.l * 0.52, h: d.h * 0.72 };
        cadre(g, vitre.x, vitre.y, vitre.l, vitre.h, '#7fc4e8', u * 0.35, e * 0.8);
        cadre(g, vitre.x + vitre.l * (debout ? 0 : 0.2), vitre.y + vitre.h * (debout ? 0.22 : 0), vitre.l * (debout ? 1 : 0.6), vitre.h * (debout ? 0.56 : 1), teinte, u * 0.2, e * 0.6);
    },
    stock(g, r, ctx) { DESSINS.rayonnage(g, r, ctx); },
    etagere(g, r, ctx) { DESSINS.rayonnage(g, r, ctx); },
    caisses(g, r, { u, e, n }) {
        for (let k = 0; k < 3; k++) carton(g, r.x + r.l * (k % 2 ? 0.46 : 0), r.y + r.h * 0.5 - k * r.h * 0.55, r.l * 0.56, Math.max(r.h, u) * 0.75, n + k, e);
    },
    transpalette(g, r, { u, e }) {
        for (const k of [0.15, 0.62]) cadre(g, r.x, r.y + r.h * k, r.l * 0.75, r.h * 0.24, '#e8b21d', u * 0.08, e);
        const x = r.x + r.l * 0.82;
        cadre(g, x - u * 0.25, r.y - u * 0.3, u * 0.5, r.h + u * 0.3, '#c89a1a', u * 0.15, e);
        ligne(g, x, r.y - u * 0.2, x + u * 0.3, r.y - u * 1.3, ENCRE, u * 0.18);
        cadre(g, x + u * 0.05, r.y - u * 1.5, u * 0.55, u * 0.24, '#c5121f', u * 0.1, e);
    },
    menage(g, r, { u, e }) {
        cadre(g, r.x, r.y - u * 0.6, u * 0.85, r.h + u * 0.4, '#3a9bd0', u * 0.15, e);
        ligne(g, r.x + u * 0.4, r.y - u * 0.4, r.x + u * 0.65, r.y - u * 1.8, '#b08a5a', u * 0.14);
        rond(g, r.x + r.l - u * 0.35, r.y + r.h * 0.65, u * 0.35, JAUNE, e);
        rond(g, r.x + r.l - u * 0.35, r.y + r.h * 0.55, u * 0.26, '#7fc4e8', e * 0.6);
    },
    armoire(g, r, { u, e, t }) {
        const d = boite(g, r, u * 1.3, '#d5d9e2', '#aab0bd', e, u * 0.15);
        cadre(g, d.x + d.l * 0.14, d.y + d.h * 0.08, d.l * 0.72, d.h * 0.62, '#2b303c', u * 0.1, e * 0.7);
        for (let k = 0; k < 8; k++) voyant(g, d.x + d.l * (0.32 + (k % 2) * 0.36), d.y + d.h * (0.16 + Math.floor(k / 2) * 0.14), u * 0.1, t, k, k % 5 ? '#4cd964' : '#ff5a4a');
        rayures(g, d.x, d.y + d.h * 0.8, d.l, u * 0.34);
    },
    banc(g, r, { u, e }) {
        ombre(g, r, u * 0.25);
        cadre(g, r.x, r.y - u * 0.55, r.l, u * 0.3, '#b08a5a', u * 0.1, e);
        cadre(g, r.x, r.y + r.h * 0.2, r.l, r.h * 0.55, '#c99a5f', u * 0.1, e);
        for (const k of [0.08, 0.84]) cadre(g, r.x + r.l * k, r.y + r.h * 0.75, r.l * 0.08, u * 0.3, '#454a55', 0, e * 0.6);
    },
    bac(g, r, { u, e, n }) {
        boite(g, r, u * 0.5, '#8d8174', '#6b6158', e, u * 0.15);
        for (let k = 0; k < 4; k++) {
            const x = r.x + r.l * (0.14 + k * 0.24), y = r.y - u * 0.55 + (k % 2) * u * 0.2;
            rond(g, x, y, u * 0.46, k % 2 ? '#58ab55' : '#3e8a46', e);
            rond(g, x + u * 0.08, y - u * 0.18, u * 0.13, ['#ff6b8a', '#ffd23f', '#ffffff'][(n + k) % 3]);
        }
    },
    pique(g, r, { u, e }) {
        // La table de pause et ses deux bancs
        for (const k of [0.02, 0.78]) cadre(g, r.x + r.l * 0.05, r.y + r.h * k, r.l * 0.9, r.h * 0.18, '#a07d50', u * 0.12, e);
        const d = boite(g, { x: r.x, y: r.y + r.h * 0.3, l: r.l, h: r.h * 0.4 }, u * 0.5, '#c99a5f', '#8f6a40', e, u * 0.15);
        for (const k of [0.3, 0.68]) { rond(g, d.x + d.l * k, d.y + d.h * 0.5, u * 0.18, '#f7f2e6', e * 0.7); rond(g, d.x + d.l * k, d.y + d.h * 0.5, u * 0.09, '#7a4a2a'); }
    },
    table(g, r, { u, e }) {
        const x = r.x + r.l / 2, y = r.y + r.h / 2, a = r.l / 2;
        rond(g, x + u * 0.2, y + u * 0.35, a, 'rgba(42,34,51,0.22)', 0, a * 0.6);
        ligne(g, x, y, x, y - u * 0.55, ENCRE, u * 0.22);
        rond(g, x, y - u * 0.6, a, '#e3e7ee', e, a * 0.75);
        for (const [dx, dy] of [[-0.4, 0], [0.3, -0.25], [0.2, 0.3]]) rond(g, x + dx * a, y - u * 0.6 + dy * a, u * 0.14, '#f7f2e6', e * 0.7);
    },
    // La grande table de la commission exécutive : des chaises autour, un dossier par place
    reunion(g, r, { u, e }) {
        const chaise = (x, y) => cadre(g, x - u * 0.45, y - u * 0.5, u * 0.9, u * 0.8, '#5f78a8', u * 0.25, e);
        const places = [0.16, 0.39, 0.61, 0.84];
        for (const k of places) chaise(r.x + r.l * k, r.y - u * 0.35);
        const d = boite(g, r, u * 0.55, '#b9824a', '#7d5630', e, u * 0.6);
        for (const k of places) for (const j of [0.24, 0.74]) cadre(g, d.x + d.l * k - u * 0.35, d.y + d.h * j - u * 0.25, u * 0.7, u * 0.5, '#fdf9ee', u * 0.06, e * 0.5);
        for (const k of places) chaise(r.x + r.l * k, r.y + r.h + u * 0.35);
    },
    cafe(g, r, { u, e, t }) {
        const d = boite(g, r, u * 1.4, '#c0392f', '#8f2a24', e, u * 0.25);
        cadre(g, d.x + d.l * 0.16, d.y + d.h * 0.1, d.l * 0.68, d.h * 0.46, '#ffd9a0', u * 0.15, e * 0.8);
        for (const k of [0.3, 0.55, 0.78]) rond(g, d.x + d.l * k, d.y + d.h * 0.7, u * 0.12, '#f7f2e6', e * 0.6);
        for (let k = 0; k < 2; k++) {
            const a = (t * 0.6 + k / 2) % 1;
            rond(g, d.x + d.l * 0.5 + Math.sin(a * 6) * u * 0.2, d.y - a * u * 1.1, u * (0.14 + a * 0.18), `rgba(255,255,255,${0.75 * (1 - a)})`);
        }
    },
    casiers(g, r, { u, e }) {
        const d = boite(g, r, u * 1.5, '#5b7da8', '#47627f', e, u * 0.1);
        const nb = Math.max(2, Math.round(d.l / (u * 0.8)));
        for (let k = 0; k < nb; k++) {
            const x = d.x + d.l * k / nb;
            cadre(g, x + u * 0.06, d.y + d.h, d.l / nb - u * 0.12, u * 1.4, k % 2 ? '#6d90bd' : '#5b7da8', u * 0.08, e * 0.7);
            rond(g, x + d.l / nb * 0.72, d.y + d.h + u * 0.7, u * 0.07, '#f2f4f8');
        }
    },
    affichage(g, r, { u, e, n }) {
        cadre(g, r.x, r.y - u * 1.7, r.l, u * 1.5, '#c99a5f', u * 0.15, e);
        for (let k = 0; k < 6; k++) cadre(g, r.x + r.l * (0.05 + k * 0.155), r.y - u * (1.55 - (k % 2) * 0.3), r.l * 0.12, u * 0.75, ['#fdf9ee', '#fff0b0', '#ffd2d2'][(n + k) % 3], u * 0.05, e * 0.5);
        for (const k of [0.1, 0.9]) ligne(g, r.x + r.l * k, r.y - u * 0.2, r.x + r.l * k, r.y + r.h, ENCRE, u * 0.16);
    },
    filmeuse(g, r, ctx) {
        const { u, e, t } = ctx, x = r.x + r.l * 0.6, y = r.y + r.h / 2, a = r.h * 0.45;
        rond(g, x, y, a, '#aeb6c2', e);
        for (let k = 0; k < 4; k++) { const b = t * 1.6 + k * Math.PI / 2; rond(g, x + Math.cos(b) * a * 0.8, y + Math.sin(b) * a * 0.8, u * 0.14, '#6d7486'); }
        DESSINS.palette(g, { x: x - a * 0.62, y: y - a * 0.4, l: a * 1.24, h: a }, ctx);
        cadre(g, x - a * 0.62, y - a * 0.65, a * 1.24, a * 1.2, 'rgba(190,225,255,0.38)', u * 0.15, e * 0.6);
        cadre(g, r.x, r.y - u * 1.2, u * 0.65, r.h * 0.6 + u * 1.2, JAUNE, u * 0.18, e);
        cadre(g, r.x + u * 0.5, r.y - u * 0.2, u * 0.4, u * 0.8, '#3a3d46', u * 0.1, e);
    },
    bureau(g, r, { u, e }) {
        const d = boite(g, r, u * 0.6, '#c99a5f', '#8f6a40', e, u * 0.12);
        cadre(g, d.x + d.l * 0.3, d.y - u * 0.7, d.l * 0.4, u * 0.8, '#2b303c', u * 0.1, e);
        cadre(g, d.x + d.l * 0.33, d.y - u * 0.6, d.l * 0.34, u * 0.55, '#7fd0ff', u * 0.06);
        cadre(g, d.x + d.l * 0.72, d.y + d.h * 0.25, d.l * 0.18, d.h * 0.5, '#fdf9ee', u * 0.04, e * 0.6);
        rond(g, d.x + d.l * 0.14, d.y + d.h * 0.5, u * 0.2, '#e3121f', e * 0.7);
    },
    guerite(g, r, { u, e }) {
        const d = boite(g, r, u * 1.6, '#d7dbe4', '#f0f2f6', e, u * 0.3);
        cadre(g, r.x + r.l * 0.14, r.y + r.h - u * 1.35, r.l * 0.72, u * 0.85, '#7fc4e8', u * 0.15, e);
        cadre(g, d.x - u * 0.15, d.y - u * 0.1, d.l + u * 0.3, d.h * 0.7, '#5f78a8', u * 0.3, e);
    },
    fontaine(g, r, { u, e, t }) {
        const x = r.x + r.l / 2, y = r.y + r.h / 2, a = Math.min(r.l, r.h) / 2;
        rond(g, x, y + u * 0.4, a, '#a89e88', e);
        rond(g, x, y, a, '#d6ccb6', e);
        rond(g, x, y, a * 0.82, '#63c3ec', e);
        for (let k = 0; k < 2; k++) { const b = (t * 0.4 + k / 2) % 1; g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - b)})`; g.lineWidth = u * 0.14; g.beginPath(); g.arc(x, y, a * (0.2 + b * 0.58), 0, 7); g.stroke(); }
        rond(g, x, y - u * 0.8, a * 0.26, '#d6ccb6', e);
        for (let k = 0; k < 5; k++) { const b = (t + k / 5) % 1; rond(g, x + (k - 2) * u * 0.5 * b, y - u * 1.4 - Math.sin(b * Math.PI) * u, u * 0.16, '#bfe9ff'); }
    },
    etal(g, r, { u, e, n }) {
        const bache = ['#d9453a', '#3a8fd0', '#36a862', '#e29a1a'][n % 4];
        boite(g, r, u * 0.55, '#c99a5f', '#8f6a40', e, u * 0.12);
        for (let k = 0; k < 7; k++) rond(g, r.x + r.l * (0.1 + k * 0.135), r.y + r.h * 0.25 - u * 0.3 + (k % 2) * u * 0.2, u * 0.22, ['#ff8a1f', '#d63a2f', '#f1c40f', '#7dbb4b'][(n + k) % 4], e * 0.6);
        const nb = 6;
        for (let k = 0; k < nb; k++) cadre(g, r.x + r.l * k / nb, r.y - u * 1.9, r.l / nb + 0.5, u * 0.95, k % 2 ? '#fdf9ee' : bache, u * 0.2, e * 0.6);
        for (const x of [r.x, r.x + r.l]) ligne(g, x, r.y - u * 1, x, r.y + r.h * 0.5, ENCRE, u * 0.12);
    },
    totem(g, r, { u, e }) {
        const d = boite(g, r, u * 2.6, '#31528a', '#243a63', e, u * 0.2);
        for (const [k, coul] of [[0.5, '#f4efe2'], [1.2, '#7fd0ff'], [1.75, '#7fd0ff']]) ligne(g, d.x + u * 0.4, d.y + d.h + k * u, d.x + d.l - u * 0.4, d.y + d.h + k * u, coul, u * 0.22);
    },
    velos(g, r, { u, e }) {
        const teintes = ['#c5121f', '#2e86c1', '#2f8f5a', '#e29a1a'];
        for (let k = 0; k < 4; k++) {
            const y = r.y + r.h * (0.1 + k * 0.26);
            for (const dx of [0.2, 0.8]) { g.strokeStyle = ENCRE; g.lineWidth = e * 1.4; g.beginPath(); g.arc(r.x + r.l * dx, y, u * 0.36, 0, 7); g.stroke(); }
            ligne(g, r.x + r.l * 0.2, y, r.x + r.l * 0.55, y - u * 0.4, teintes[k], u * 0.14);
            ligne(g, r.x + r.l * 0.55, y - u * 0.4, r.x + r.l * 0.8, y, teintes[k], u * 0.14);
        }
    },
    benne(g, r, { u, e, c }) {
        const teinte = c.teinte || '#8a2f2f';
        const d = boite(g, r, u * 1.3, teinte, teinte, e, u * 0.2);
        cadre(g, d.x + u * 0.2, d.y + u * 0.2, d.l - u * 0.4, d.h - u * 0.4, 'rgba(255,255,255,0.14)', u * 0.15);
        for (let y = d.y + u * 0.8; y < d.y + d.h - u * 0.4; y += u * 0.9) ligne(g, d.x + u * 0.35, y, d.x + d.l - u * 0.35, y, 'rgba(0,0,0,0.25)', u * 0.18);
    }
};

Object.assign(DESSINS, dessinsDesLieux({ cadre, rond, ligne, boite, ombre, voyant, carton, hasard, ENCRE }));
Object.assign(DESSINS, dessinsDuLocal({ cadre, rond, ligne, boite, voyant, ENCRE }));
export const SORTES = Object.keys(DESSINS);
export { LIEUX_DECOR };

// Le décor du scénario en cours (null : l'usine)
let lieu = null;
export function choisirLieu(id) { lieu = LIEUX_DECOR[id] || null; }
// Ceux-là bougent (vapeur, tapis, voyants) : redessinés à chaque image, les autres une fois pour toutes
export const ANIMES = new Set(['machine', 'presse', 'soudure', 'cabine', 'chaine', 'convoyeur', 'ligne', 'chariot', 'armoire', 'filmeuse', 'fontaine', 'cafe', ...ANIMES_LIEUX, ...ANIMES_LOCAL]);

// Le nom de l'objet ; sans nom, on le devine à sa forme
export function quoiEst(c) {
    const sorte = formeDe(c);
    return lieu?.[sorte] || sorte;
}

function formeDe(c) {
    if (c.quoi) return c.quoi;
    const l = c.x1 - c.x0, p = c.z1 - c.z0;
    if (l > 6 && p > 6 && c.h > 3) return 'immeuble';
    return Math.min(l, p) <= 0.6 && Math.max(l, p) > 2 ? 'mur' : 'machine';
}

// c : l'obstacle de la ville ; r : sa place à l'écran ; u : la taille d'un mètre ; t : le temps
export function dessinerObjet(g, c, r, u, t = 0) {
    // Un numéro fixe par objet, tiré de sa place : cartons et couleurs ne changent pas d'une image à l'autre
    const n = Math.abs(Math.round((c.x0 || 0) * 7 + (c.z0 || 0) * 13));
    DESSINS[quoiEst(c)](g, r, { u, t, c, n, e: Math.max(0.8, Math.min(2.6, u * 0.09)) });
}

// ---------- Le sol ----------

// Le motif du sol de chaque service ; e = {x, y, l, h} à l'écran
export function dessinerSol(g, id, e, u) {
    dans(g, e);
    const grille = (pasX, pasY, couleur, large, decaler = false) => {
        for (let y = e.y, k = 0; y < e.y + e.h; y += pasY, k++) {
            ligne(g, e.x, y, e.x + e.l, y, couleur, large);
            for (let x = e.x + (decaler && k % 2 ? pasX / 2 : 0); x < e.x + e.l; x += pasX) ligne(g, x, y, x, y + pasY, couleur, large);
        }
    };
    if (id === 'nettoyage') {
        for (let y = e.y, k = 0; y < e.y + e.h; y += u * 2.4, k++) for (let x = e.x + (k % 2) * u * 2.4; x < e.x + e.l; x += u * 4.8) cadre(g, x, y, u * 2.4, u * 2.4, 'rgba(255,255,255,0.28)', 0);
    } else if (id === 'logistique') {
        grille(u * 6, u * 6, 'rgba(60,110,105,0.18)', u * 0.08);
        for (const k of [0.17, 0.45, 0.82]) ligne(g, e.x + e.l * k, e.y + u, e.x + e.l * k, e.y + e.h - u, 'rgba(255,255,255,0.75)', u * 0.25);
    } else if (id === 'bureaux' || id === 'gardiennage') {
        grille(u * 2.6, u * 1.3, 'rgba(70,60,90,0.14)', u * 0.07, true);
    } else if (id === 'maintenance') {
        grille(u * 4, u * 4, 'rgba(140,80,50,0.18)', u * 0.08);
        for (let y = e.y + u * 2, k = 0; y < e.y + e.h; y += u * 4, k++) for (let x = e.x + u * 2; x < e.x + e.l; x += u * 4) ligne(g, x - u * 0.3, y + u * 0.3, x + u * 0.3, y - u * 0.3, 'rgba(255,255,255,0.45)', u * 0.14);
    } else grille(u * 3.2, u * 3.2, 'rgba(255,255,255,0.4)', u * 0.08);
    g.restore();
    // La bordure de la pièce, et dans l'atelier l'allée peinte en jaune
    if (id === 'montage') {
        g.setLineDash([u * 1.1, u * 0.7]);
        g.strokeStyle = 'rgba(225,160,20,0.8)';
        g.lineWidth = u * 0.28;
        g.strokeRect(e.x + u * 1.3, e.y + u * 1.3, e.l - u * 2.6, e.h - u * 2.6);
        g.setLineDash([]);
    }
    g.strokeStyle = 'rgba(42,34,51,0.45)';
    g.lineWidth = Math.max(1, u * 0.12);
    g.beginPath();
    g.roundRect(e.x, e.y, e.l, e.h, u * 1.2);
    g.stroke();
}

// Les touffes d'herbe et les fleurs, toujours aux mêmes endroits
export function dessinerHerbe(g, x, y, u, n) {
    if (n % 5 === 0) {
        for (let k = 0; k < 4; k++) rond(g, x + Math.cos(k * 1.57) * u * 0.22, y + Math.sin(k * 1.57) * u * 0.22, u * 0.17, n % 2 ? '#ffffff' : '#ffd23f');
        rond(g, x, y, u * 0.12, '#f08a24');
    } else for (const dx of [-0.3, 0, 0.3]) ligne(g, x + dx * u, y, x + dx * u * 1.7, y - u * (dx ? 0.35 : 0.55), '#63ad52', u * 0.13);
}

export function dessinerArbre(g, x, y, r, n) {
    rond(g, x + r * 0.2, y + r * 0.35, r, 'rgba(42,34,51,0.22)', 0, r * 0.42);
    cadre(g, x - r * 0.18, y - r * 0.5, r * 0.36, r * 0.85, '#8a5f3c', r * 0.1, r * 0.08);
    const vert = n % 3 ? '#58ab55' : '#6cbb4f';
    for (const [dx, dy, k] of [[-0.55, -0.75, 0.62], [0.55, -0.75, 0.62], [0, -1.25, 0.8]]) rond(g, x + dx * r, y + dy * r, k * r, ENCRE);
    for (const [dx, dy, k] of [[-0.55, -0.75, 0.62], [0.55, -0.75, 0.62], [0, -1.25, 0.8]]) rond(g, x + dx * r, y + dy * r, k * r - r * 0.09, vert);
    rond(g, x - r * 0.25, y - r * 1.4, r * 0.3, 'rgba(255,255,255,0.28)');
}
