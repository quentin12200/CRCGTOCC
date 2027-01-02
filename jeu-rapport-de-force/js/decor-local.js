// Le matériel du local syndical, vu de dessus : mêmes outils de dessin que decor.js.

export const ANIMES_LOCAL = ['imprimante', 'ordinateur', 'drapeau'];

export function dessinsDuLocal({ cadre, rond, ligne, boite, voyant, ENCRE }) {
    const ROUGE = '#e3121f';
    // Un mot écrit au milieu, qui ne déborde jamais de sa place
    const mot = (g, texte, x, y, large, taille, couleur) => {
        g.fillStyle = couleur;
        g.font = `900 ${taille}px system-ui, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(texte, x, y, large);
    };
    const pile = (g, x, y, l, h, u, e, couleur) => {
        for (let k = 3; k >= 0; k--) cadre(g, x, y - k * u * 0.14, l, h, k ? '#d9d4c6' : couleur, u * 0.06, e * 0.5);
        const haut = y - 0;
        ligne(g, x + l * 0.15, haut + h * 0.32, x + l * 0.85, haut + h * 0.32, '#ffffff', u * 0.12);
        ligne(g, x + l * 0.15, haut + h * 0.64, x + l * 0.6, haut + h * 0.64, '#ffffff', u * 0.08);
    };
    return {
        // Le copieur, et les tracts qui sortent l'un après l'autre
        imprimante(g, r, { u, e, t, n }) {
            const d = boite(g, r, u * 1.1, '#e7e9ee', '#b7bcc8', e, u * 0.25);
            cadre(g, d.x + d.l * 0.08, d.y + d.h * 0.1, d.l * 0.62, d.h * 0.36, '#3a3f49', u * 0.12, e * 0.6);
            voyant(g, d.x + d.l * 0.84, d.y + d.h * 0.24, u * 0.16, t, n);
            const sortie = (t * 0.5) % 1;
            cadre(g, d.x + d.l * 0.22, d.y + d.h * 0.5, d.l * 0.42, d.h * (0.2 + sortie * 0.34), '#fdf9ee', u * 0.05, e * 0.5);
            ligne(g, d.x + d.l * 0.27, d.y + d.h * 0.62, d.x + d.l * 0.58, d.y + d.h * 0.62, ROUGE, u * 0.14);
            cadre(g, r.x + r.l * 0.08, r.y + r.h - u * 0.75, r.l * 0.84, u * 0.4, '#8d949e', u * 0.08, e * 0.5);
        },
        // Le bureau avec l'écran, le clavier et la souris
        ordinateur(g, r, { u, e, t }) {
            const d = boite(g, r, u * 0.6, '#c99a5f', '#8f6a40', e, u * 0.12);
            cadre(g, d.x + d.l * 0.46, d.y - u * 0.35, d.l * 0.08, u * 0.6, '#5a606c', 0, e * 0.5);
            cadre(g, d.x + d.l * 0.24, d.y - u * 1.6, d.l * 0.52, u * 1.35, '#2b303c', u * 0.12, e);
            cadre(g, d.x + d.l * 0.28, d.y - u * 1.47, d.l * 0.44, u * 1.05, '#7fd0ff', u * 0.06);
            cadre(g, d.x + d.l * 0.28, d.y - u * 1.47, d.l * 0.44, u * 0.28, ROUGE, u * 0.04);
            for (let k = 0; k < 3; k++) ligne(g, d.x + d.l * 0.32, d.y - u * (1.05 - k * 0.24), d.x + d.l * (0.5 + 0.18 * Math.abs(Math.sin(t * 0.8 + k))), d.y - u * (1.05 - k * 0.24), '#243049', u * 0.09);
            cadre(g, d.x + d.l * 0.3, d.y + d.h * 0.52, d.l * 0.36, d.h * 0.3, '#e7e9ee', u * 0.1, e * 0.6);
            rond(g, d.x + d.l * 0.77, d.y + d.h * 0.66, u * 0.18, '#e7e9ee', e * 0.5);
        },
        // La table des tracts : des piles bien rangées
        tracts(g, r, { u, e }) {
            const d = boite(g, r, u * 0.55, '#b9824a', '#7d5630', e, u * 0.2);
            const nb = Math.max(2, Math.min(5, Math.floor(d.l / (u * 1.4)))), pas = d.l / nb;
            for (let k = 0; k < nb; k++) pile(g, d.x + pas * (k + 0.18), d.y + d.h * 0.3, pas * 0.64, d.h * 0.52, u, e, [ROUGE, '#f6c945', ROUGE, '#fdf9ee', ROUGE][k]);
        },
        // Le classeur des repères revendicatifs, debout sur la table
        reperes(g, r, { u, e }) {
            const large = Math.min(r.l * 0.8, u * 2.6), haut = u * 2, x = r.x + (r.l - large) / 2, y = r.y + r.h * 0.55 - u * 0.55 - haut;
            cadre(g, x - u * 0.15, y + haut - u * 0.2, large + u * 0.3, u * 0.4, '#7d5630', u * 0.15, e * 0.7);
            cadre(g, x, y, large, haut, ROUGE, u * 0.18, e * 1.2);
            ligne(g, x + large * 0.16, y + u * 0.15, x + large * 0.16, y + haut - u * 0.15, '#a30d18', u * 0.14);
            cadre(g, x + large * 0.24, y + u * 0.32, large * 0.68, haut - u * 0.7, '#fff8ea', u * 0.1);
            mot(g, 'REPÈRES', x + large * 0.58, y + u * 0.75, large * 0.62, u * 0.6, ROUGE);
            mot(g, 'CGT', x + large * 0.58, y + u * 1.35, large * 0.62, u * 0.55, ENCRE);
        },
        // Le drapeau rouge, sur sa hampe
        drapeau(g, r, { u, e, t, n }) {
            const x = r.x + r.l / 2, y = r.y + r.h / 2, haut = y - u * 3.6;
            rond(g, x, y, u * 0.34, '#5a606c', e, u * 0.18);
            ligne(g, x, y, x, haut - u * 0.2, ENCRE, u * 0.24);
            ligne(g, x, y, x, haut - u * 0.2, '#c9a227', u * 0.12);
            const vent = Math.sin(t * 3 + n) * u * 0.18, large = u * 2.1;
            g.fillStyle = ROUGE;
            g.beginPath();
            g.moveTo(x, haut);
            g.quadraticCurveTo(x + large * 0.5, haut + vent, x + large, haut - vent * 0.4);
            g.lineTo(x + large, haut + u * 1.35 - vent * 0.4);
            g.quadraticCurveTo(x + large * 0.5, haut + u * 1.35 + vent, x, haut + u * 1.35);
            g.closePath();
            g.fill();
            g.strokeStyle = ENCRE;
            g.lineWidth = e;
            g.stroke();
            mot(g, 'CGT', x + large * 0.5, haut + u * 0.7 + vent * 0.4, large * 0.85, u * 0.72, '#ffffff');
        },
        // La banderole tendue entre deux perches
        banderole(g, r, { u, e }) {
            const y = r.y + r.h / 2, haut = y - u * 3, h = u * 1.9;
            for (const x of [r.x, r.x + r.l]) {
                ligne(g, x, y, x, haut - u * 0.3, ENCRE, u * 0.28);
                ligne(g, x, y, x, haut - u * 0.3, '#b9824a', u * 0.14);
            }
            cadre(g, r.x + u * 0.1, haut, r.l - u * 0.2, h, ROUGE, u * 0.15, e * 1.2);
            cadre(g, r.x + u * 0.4, haut + u * 0.25, r.l - u * 0.8, h - u * 0.5, '#fff8ea', u * 0.1);
            mot(g, 'ON VA GAGNER !', r.x + r.l / 2, haut + h * 0.52, r.l - u * 1.2, u * 1.05, ROUGE);
        },
        // Le mégaphone, posé sur un tabouret
        megaphone(g, r, { u, e }) {
            const d = boite(g, r, u * 0.6, '#c99a5f', '#8f6a40', e, u * 0.2);
            const x = d.x + d.l * 0.3, y = d.y + d.h * 0.4;
            g.fillStyle = '#f4f1e4';
            g.beginPath();
            g.moveTo(x, y - u * 0.18);
            g.lineTo(x + u * 0.85, y - u * 0.55);
            g.lineTo(x + u * 0.85, y + u * 0.55);
            g.lineTo(x, y + u * 0.18);
            g.closePath();
            g.fill();
            g.strokeStyle = ENCRE;
            g.lineWidth = e;
            g.stroke();
            rond(g, x + u * 0.85, y, u * 0.2, ROUGE, e * 0.7, u * 0.55);
            cadre(g, x - u * 0.24, y - u * 0.2, u * 0.28, u * 0.4, ROUGE, u * 0.08, e * 0.6);
            ligne(g, x + u * 0.2, y + u * 0.2, x + u * 0.1, y + u * 0.6, ENCRE, u * 0.2);
        },
        // Les chasubles sur leur portant
        gilets(g, r, { u, e }) {
            const y = r.y + r.h / 2, barre = y - u * 2;
            for (const x of [r.x, r.x + r.l]) ligne(g, x, y, x, barre, ENCRE, u * 0.2);
            ligne(g, r.x, barre, r.x + r.l, barre, ENCRE, u * 0.2);
            const nb = Math.max(2, Math.floor(r.l / (u * 0.8))), pas = r.l / nb;
            for (let k = 0; k < nb; k++) {
                const x = r.x + pas * k + pas * 0.1;
                cadre(g, x, barre + u * 0.12, pas * 0.8, u * 1.35, k % 3 === 2 ? '#f6c945' : ROUGE, u * 0.18, e * 0.6);
                ligne(g, x + pas * 0.1, barre + u * 0.95, x + pas * 0.7, barre + u * 0.95, '#ffffff', u * 0.1);
            }
        }
    };
}
