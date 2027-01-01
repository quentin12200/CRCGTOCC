// Les flaques de la vue 2D : sur le parking, dans la cour et en ville. L'eau renvoie les personnages et les voitures,
// comme le sol mouillé de la vue 3D, mais dessiné à plat. Le réglage « reflets » les coupe.
import { dessinerObjet, quoiEst } from './decor.js';

// En unités du monde : le centre, la demi-largeur et la demi-profondeur
export const FLAQUES = [
    { x: -17.1, z: 24, rx: 1.8, rz: 1.6 },
    { x: -17, z: 30, rx: 3, rz: 1.5 },
    { x: -12.4, z: 27.6, rx: 2.1, rz: 1.4 },
    { x: -21.8, z: 27.2, rx: 1.9, rz: 1.1 },
    // La cour, l'allée et la rue
    { x: 1.2, z: 47, rx: 2.1, rz: 1.2 },
    { x: -1.6, z: 86, rx: 1.9, rz: 1.3 },
    { x: 23.4, z: 61.5, rx: 2.4, rz: 1.1 },
    { x: 3.4, z: 5, rx: 2.4, rz: 1.3 },
    { x: -4, z: -24, rx: 2.2, rz: 1.2 }
];

// Un bord irrégulier, toujours le même pour une flaque donnée
function contour(g, x, y, rx, ry, n) {
    const pts = [...Array(11)].map((_, i) => {
        const a = i / 11 * Math.PI * 2, r = 1 + 0.2 * Math.sin(a * 3 + n * 2.1) + 0.11 * Math.sin(a * 5 + n);
        return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r];
    });
    const milieu = (i) => [(pts[i][0] + pts[(i + 1) % 11][0]) / 2, (pts[i][1] + pts[(i + 1) % 11][1]) / 2];
    g.beginPath();
    g.moveTo(...milieu(10));
    for (let i = 0; i < 11; i++) g.quadraticCurveTo(...pts[i], ...milieu(i));
    g.closePath();
}

// Dessiner la tête en bas, autour de la ligne « y » où la chose touche le sol
export function renverser(g, y, dessiner) {
    g.save();
    g.translate(0, y * 2);
    g.scale(1, -1);
    dessiner();
    g.restore();
}

export function dessinerFlaques(g, { projeter, zoom, t, obstacles, agents, perso }) {
    const voitures = obstacles.filter((c) => quoiEst(c) === 'voiture' || quoiEst(c) === 'car');
    FLAQUES.forEach((f, n) => {
        const q = projeter(f.x, 0, f.z), rx = f.rx * zoom, ry = f.rz * zoom;
        // Hors de l'écran : rien à dessiner
        if (q.x < -rx * 2 || q.x > g.canvas.width + rx * 2 || q.y < -ry * 2 || q.y > g.canvas.height + ry * 2) return;
        g.save();
        contour(g, q.x, q.y, rx, ry, n);
        g.fillStyle = 'rgba(86,108,146,0.72)'; // on devine encore le marquage sous l'eau
        g.fill();
        g.clip();
        // Les reflets tremblent un peu
        g.globalAlpha = 0.55;
        for (const c of voitures) {
            if (c.x1 < f.x - f.rx || c.x0 > f.x + f.rx || c.z1 > f.z + f.rz || c.z1 < f.z - f.rz - 4) continue;
            const a = projeter(c.x0, 0, c.z0), b = projeter(c.x1, 0, c.z1);
            renverser(g, b.y, () => dessinerObjet(g, c, { x: a.x + Math.sin(t * 2 + n) * zoom * 0.07, y: a.y, l: b.x - a.x, h: b.y - a.y }, zoom, t));
        }
        g.globalAlpha = 0.65;
        for (const a of agents) {
            if (Math.abs(a.x - f.x) > f.rx + 1.5 || a.z > f.z + f.rz || a.z < f.z - f.rz - 4) continue;
            const p = projeter(a.x, 0, a.z);
            renverser(g, p.y, () => perso(a, p.x + Math.sin(t * 2.4 + a.x) * zoom * 0.07, p.y));
        }
        g.globalAlpha = 1;
        // Le ciel sur l'eau, plus clair au fond de la flaque
        const ciel = g.createLinearGradient(0, q.y - ry, 0, q.y + ry);
        ciel.addColorStop(0, 'rgba(200,225,255,0.45)');
        ciel.addColorStop(0.5, 'rgba(120,150,200,0.12)');
        ciel.addColorStop(1, 'rgba(40,55,90,0.18)');
        g.fillStyle = ciel;
        g.fillRect(q.x - rx * 1.4, q.y - ry * 1.4, rx * 2.8, ry * 2.8);
        // Une goutte fait un rond de temps en temps
        const age = (t * 0.45 + n * 0.37) % 1;
        g.strokeStyle = `rgba(235,245,255,${0.7 * (1 - age)})`;
        g.lineWidth = Math.max(1, zoom * 0.08);
        g.beginPath();
        g.ellipse(q.x + Math.sin(n * 5 + Math.floor(t * 0.45 + n * 0.37) * 2.7) * rx * 0.5, q.y, age * rx * 0.55, age * ry * 0.45, 0, 0, 7);
        g.stroke();
        // Et un trait de lumière
        g.strokeStyle = 'rgba(255,255,255,0.65)';
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(q.x - rx * 0.55, q.y - ry * 0.45);
        g.lineTo(q.x - rx * 0.1, q.y - ry * 0.55);
        g.stroke();
        g.restore();
        // Le bord mouillé
        contour(g, q.x, q.y, rx, ry, n);
        g.strokeStyle = 'rgba(225,235,250,0.55)';
        g.lineWidth = Math.max(1, zoom * 0.09);
        g.stroke();
    });
}
