// Le décor des autres scénarios : mêmes emplacements que l'usine, mais la clinique a ses lits,
// le grand magasin ses caisses et les transports leurs cars. Mêmes outils de dessin que decor.js.

// Quel objet de l'usine devient quoi
export const LIEUX_DECOR = {
    sante: {
        machine: 'moniteur', presse: 'scanner', soudure: 'lit', cabine: 'box', chaine: 'lit', ligne: 'soins', controle: 'soins', etabli: 'soins',
        rayonnage: 'pharmacie', stock: 'pharmacie', etagere: 'pharmacie', convoyeur: 'brancard', filmeuse: 'soins', palette: 'linge', caisses: 'linge',
        chariot: 'brancard', transpalette: 'brancard', camion: 'ambulance'
    },
    commerce: {
        machine: 'caisse', presse: 'caisse', soudure: 'caisse', cabine: 'essayage', chaine: 'caisse', ligne: 'rayon', controle: 'caisse',
        etabli: 'portant', filmeuse: 'portant', armoire: 'portant'
    },
    transports: {
        presse: 'pont', soudure: 'pont', cabine: 'lavage', chaine: 'car', ligne: 'car', controle: 'guichet', convoyeur: 'car', camion: 'car',
        rayonnage: 'pneus', stock: 'pneus', etagere: 'pneus', palette: 'pneus', filmeuse: 'pompe'
    }
};

export const ANIMES_LIEUX = ['moniteur', 'scanner', 'lit', 'caisse', 'lavage', 'guichet', 'pompe'];

export function dessinsDesLieux({ cadre, rond, ligne, boite, ombre, voyant, carton, hasard, ENCRE }) {
    // Autant d'éléments que la place en permet, le long du plus grand côté
    const rangee = (r, taille, dessiner) => {
        const debout = r.h > r.l, long = debout ? r.h : r.l, nb = Math.max(1, Math.round(long / taille)), pas = long / nb;
        for (let k = 0; k < nb; k++) dessiner(debout ? { x: r.x, y: r.y + k * pas, l: r.l, h: pas * 0.88 } : { x: r.x + k * pas, y: r.y, l: pas * 0.88, h: r.h }, k, debout);
    };
    const roues = (g, r, u, e) => {
        for (const x of [r.x - u * 0.12, r.x + r.l - u * 0.22]) for (const y of [r.y + r.h * 0.12, r.y + r.h * 0.7]) cadre(g, x, y, u * 0.34, Math.min(r.h * 0.22, u * 1.1), '#22232a', u * 0.12, e * 0.6);
    };
    // Un écran avec son tracé qui défile
    const ecran = (g, x, y, l, h, u, e, t) => {
        cadre(g, x, y, l, h, '#243049', u * 0.1, e * 0.7);
        const a = (t * 0.7) % 1;
        ligne(g, x + l * 0.08, y + h * 0.6, x + l * (0.2 + a * 0.4), y + h * 0.6, '#5ee0a0', u * 0.08);
        ligne(g, x + l * (0.2 + a * 0.4), y + h * 0.6, x + l * (0.28 + a * 0.4), y + h * 0.18, '#5ee0a0', u * 0.08);
        ligne(g, x + l * (0.28 + a * 0.4), y + h * 0.18, x + l * (0.36 + a * 0.4), y + h * 0.6, '#5ee0a0', u * 0.08);
    };
    return {
        // ---------- La clinique ----------
        moniteur(g, r, { u, e, t, n }) {
            const d = boite(g, r, u * 0.9, '#eef2f7', '#b9c4d3', e, u * 0.3);
            ecran(g, d.x + d.l * 0.14, d.y + d.h * 0.14, d.l * 0.72, d.h * 0.5, u, e, t + n);
            voyant(g, d.x + d.l * 0.5, d.y + d.h * 0.82, u * 0.14, t, n);
        },
        lit(g, r, { u, e, t, n }) {
            rangee(r, u * 2.6, (p, k) => {
                const d = boite(g, p, u * 0.5, '#f7f9fc', '#9fb2c9', e, u * 0.3);
                const debout = d.h >= d.l;
                // Drap, oreiller et quelqu'un dedans
                cadre(g, d.x + d.l * (debout ? 0.08 : 0.34), d.y + d.h * (debout ? 0.36 : 0.1), d.l * (debout ? 0.84 : 0.6), d.h * (debout ? 0.58 : 0.8), ['#7fb8e0', '#8fd0b4', '#b9a8e0'][(n + k) % 3], u * 0.25, e * 0.6);
                cadre(g, d.x + d.l * (debout ? 0.22 : 0.06), d.y + d.h * (debout ? 0.07 : 0.22), d.l * (debout ? 0.56 : 0.2), d.h * (debout ? 0.2 : 0.56), '#ffffff', u * 0.2, e * 0.6);
                rond(g, d.x + d.l * (debout ? 0.5 : 0.22), d.y + d.h * (debout ? 0.23 : 0.5), Math.min(d.l, d.h) * 0.15, ['#f2c9a0', '#d9a066', '#a86f46'][(n + k) % 3], e * 0.6);
                voyant(g, d.x + d.l * 0.9, d.y + d.h * 0.08, u * 0.16, t, n + k);
            });
        },
        scanner(g, r, { u, e, t }) {
            boite(g, { x: r.x + r.l * 0.3, y: r.y + r.h * 0.4, l: r.l * 0.4, h: r.h * 0.6 }, u * 0.5, '#dfe6ef', '#9fb2c9', e, u * 0.3);
            const x = r.x + r.l / 2, y = r.y + r.h * 0.28 - u * 0.5, rayon = Math.min(r.l, r.h) * 0.42;
            rond(g, x, y, rayon, '#eef2f7', e * 1.2);
            rond(g, x, y, rayon * 0.52, '#243049', e);
            rond(g, x + Math.cos(t * 2.5) * rayon * 0.74, y + Math.sin(t * 2.5) * rayon * 0.74, u * 0.18, '#5ee0a0', 0);
        },
        box(g, r, { u, e }) {
            const d = boite(g, r, u * 0.25, '#e9f1f6', '#9fb2c9', e, u * 0.4);
            // Les rideaux plissés tout autour, ouverts devant
            for (let k = 0; k * u * 0.8 < d.l - u * 0.5; k++) cadre(g, d.x + u * 0.25 + k * u * 0.8, d.y + u * 0.2, u * 0.6, u * 1.1, k % 2 ? '#6fb3ac' : '#85c7bf', u * 0.15, e * 0.5);
            for (const x of [d.x + u * 0.25, d.x + d.l - u * 0.85]) for (let k = 0; k * u * 0.8 < d.h - u * 2.2; k++) cadre(g, x, d.y + u * 1.5 + k * u * 0.8, u * 0.6, u * 0.65, k % 2 ? '#6fb3ac' : '#85c7bf', u * 0.15, e * 0.5);
            const lit = { x: d.x + d.l * 0.36, y: d.y + d.h * 0.36, l: d.l * 0.28, h: d.h * 0.46 };
            cadre(g, lit.x, lit.y, lit.l, lit.h, '#ffffff', u * 0.3, e);
            cadre(g, lit.x + lit.l * 0.08, lit.y + lit.h * 0.38, lit.l * 0.84, lit.h * 0.56, '#7fb8e0', u * 0.25, e * 0.6);
        },
        soins(g, r, { u, e, n }) {
            rangee(r, u * 2.4, (p, k) => {
                const d = boite(g, p, u * 0.7, '#cfe8e4', '#7fb0aa', e, u * 0.25);
                // Flacons et boîtes sur le plateau
                for (let i = 0; i < 3; i++) cadre(g, d.x + d.l * (0.1 + i * 0.3), d.y + d.h * (0.18 + hasard(n + k + i) * 0.3), d.l * 0.18, d.h * 0.4, ['#ffffff', '#f3a6a0', '#9fc6f0'][i], u * 0.1, e * 0.5);
            });
        },
        pharmacie(g, r, { u, e, n }) {
            const d = boite(g, r, u * 1.2, '#f4f6f9', '#b9c4d3', e, u * 0.15);
            rangee({ x: d.x + d.l * 0.1, y: d.y + u * 0.15, l: d.l * 0.8, h: d.h - u * 0.3 }, u * 0.9, (p, k) => {
                if (hasard(n + k) < 0.12) return;
                cadre(g, p.x, p.y, p.l, p.h, ['#ffffff', '#cfe3f7', '#d8f0dc'][(n + k) % 3], u * 0.12, e * 0.6);
                // La croix verte des pharmacies
                cadre(g, p.x + p.l * 0.42, p.y + p.h * 0.2, p.l * 0.16, p.h * 0.6, '#2f9e55', 0);
                cadre(g, p.x + p.l * 0.28, p.y + p.h * 0.4, p.l * 0.44, p.h * 0.2, '#2f9e55', 0);
            });
        },
        brancard(g, r, { u, e, n }) {
            rangee(r, u * 2.8, (p, k, debout) => {
                roues(g, p, u, e);
                const d = boite(g, p, u * 0.55, '#dfe6ef', '#8d949e', e, u * 0.35);
                cadre(g, d.x + d.l * 0.12, d.y + d.h * 0.12, d.l * 0.76, d.h * 0.76, '#7fb8e0', u * 0.3, e * 0.6);
                if (hasard(n + k) < 0.5) cadre(g, d.x + d.l * (debout ? 0.25 : 0.1), d.y + d.h * (debout ? 0.08 : 0.25), d.l * (debout ? 0.5 : 0.2), d.h * (debout ? 0.16 : 0.5), '#ffffff', u * 0.18, e * 0.5);
            });
        },
        linge(g, r, { u, e, n }) {
            roues(g, r, u, e);
            const d = boite(g, r, u * 0.75, '#5b7fae', '#3f5d85', e, u * 0.3);
            for (let i = 0; i < 4; i++) rond(g, d.x + d.l * (0.28 + (i % 2) * 0.44), d.y + d.h * (0.3 + (i > 1 ? 0.38 : 0)), Math.min(d.l, d.h) * 0.24, ['#ffffff', '#dfe6ef', '#cfe8e4'][(n + i) % 3], e * 0.6);
        },
        ambulance(g, r, { u, e }) {
            const debout = r.h > r.l;
            roues(g, r, u, e);
            const d = boite(g, r, u * 1.1, '#fbfcfe', '#c9d2de', e, u * 0.6);
            // La bande bleue, le pare-brise et le gyrophare
            cadre(g, d.x + d.l * (debout ? 0.1 : 0.08), d.y + d.h * (debout ? 0.08 : 0.38), d.l * (debout ? 0.22 : 0.6), d.h * (debout ? 0.6 : 0.24), '#2f6fd0', u * 0.15);
            cadre(g, d.x + d.l * (debout ? 0.12 : 0.74), d.y + d.h * (debout ? 0.76 : 0.14), d.l * (debout ? 0.76 : 0.18), d.h * (debout ? 0.16 : 0.72), '#7fc4e8', u * 0.25, e * 0.8);
            cadre(g, d.x + d.l * 0.38, d.y + d.h * 0.4, d.l * 0.24, Math.min(d.h * 0.12, u * 0.8), '#3b8cff', u * 0.2, e * 0.7);
        },

        // ---------- Le grand magasin ----------
        caisse(g, r, { u, e, t, n }) {
            rangee(r, u * 3.4, (p, k, debout) => {
                const d = boite(g, p, u * 0.75, '#e8ecf2', '#d8454d', e, u * 0.25);
                // Le tapis qui avance, avec les courses, puis l'écran
                const tapis = { x: d.x + d.l * 0.08, y: d.y + d.h * 0.1, l: d.l * (debout ? 0.5 : 0.6), h: d.h * (debout ? 0.6 : 0.5) };
                cadre(g, tapis.x, tapis.y, tapis.l, tapis.h, '#3a3d46', u * 0.12, e * 0.6);
                for (let i = 0; i < 3; i++) {
                    const a = (i / 3 + t * 0.15) % 1;
                    cadre(g, tapis.x + tapis.l * (debout ? 0.2 : a * 0.8), tapis.y + tapis.h * (debout ? a * 0.8 : 0.2), tapis.l * (debout ? 0.6 : 0.16), tapis.h * (debout ? 0.16 : 0.6), ['#f2c230', '#5fa876', '#5b9bd5'][(n + k + i) % 3], u * 0.08, e * 0.4);
                }
                cadre(g, d.x + d.l * 0.68, d.y + d.h * 0.62, d.l * 0.26, d.h * 0.28, '#243049', u * 0.1, e * 0.6);
                voyant(g, d.x + d.l * 0.81, d.y + d.h * 0.46, u * 0.14, t, n + k);
            });
        },
        rayon(g, r, { u, e, n }) {
            const d = boite(g, r, u * 1.1, '#cfd5de', '#8d949e', e, u * 0.15);
            rangee({ x: d.x + d.l * 0.08, y: d.y + d.h * 0.08, l: d.l * 0.84, h: d.h * 0.84 }, u * 0.65, (p, k, debout) => {
                for (let i = 0; i < 2; i++) cadre(g, p.x + (debout ? i * p.l * 0.52 : 0), p.y + (debout ? 0 : i * p.h * 0.52), p.l * (debout ? 0.46 : 1), p.h * (debout ? 1 : 0.46), ['#e0574f', '#f2c230', '#5fa876', '#5b9bd5', '#b48ad0', '#f08a3c'][Math.floor(hasard(n + k * 2 + i) * 6)], u * 0.08, e * 0.5);
            });
        },
        portant(g, r, { u, e, n }) {
            ombre(g, r, u * 0.4);
            rangee(r, u * 2.2, (p, k, debout) => {
                const x0 = p.x, y0 = p.y + p.h * 0.5, x1 = debout ? p.x : p.x + p.l, y1 = debout ? p.y + p.h : y0;
                ligne(g, x0 + (debout ? p.l * 0.5 : 0), debout ? p.y : y0 - u, x1 + (debout ? p.l * 0.5 : 0), debout ? y1 : y1 - u, ENCRE, u * 0.18);
                for (let i = 0; i < 4; i++) cadre(g, p.x + (debout ? p.l * 0.12 : i * p.l * 0.25), p.y + (debout ? i * p.h * 0.25 : p.h * 0.5 - u * 0.95), debout ? p.l * 0.76 : p.l * 0.2, debout ? p.h * 0.2 : u * 1.2, ['#e0574f', '#5b9bd5', '#5fa876', '#f2c230', '#b48ad0'][(n + k + i) % 5], u * 0.18, e * 0.6);
            });
        },
        essayage(g, r, { u, e }) {
            const d = boite(g, r, u * 0.35, '#efe4d2', '#c9b491', e, u * 0.35);
            for (let k = 0; k < 3; k++) {
                const p = { x: d.x + d.l * (0.06 + k * 0.31), y: d.y + d.h * 0.1, l: d.l * 0.26, h: d.h * 0.42 };
                cadre(g, p.x, p.y, p.l, p.h, '#fbf6ec', u * 0.2, e);
                cadre(g, p.x + p.l * 0.1, p.y + p.h * 0.55, p.l * (k === 1 ? 0.35 : 0.8), p.h * 0.38, '#b3495f', u * 0.15, e * 0.6);
            }
            // Un banc et un grand miroir
            cadre(g, d.x + d.l * 0.2, d.y + d.h * 0.72, d.l * 0.34, d.h * 0.12, '#b58d57', u * 0.15, e);
            cadre(g, d.x + d.l * 0.66, d.y + d.h * 0.66, d.l * 0.2, d.h * 0.24, '#bfe3f5', u * 0.2, e);
        },

        // ---------- Les transports ----------
        car(g, r, { u, e, n }) {
            const debout = r.h > r.l, teinte = ['#1f8a70', '#2f6fd0', '#d8454d', '#f2b630'][n % 4];
            rangee(r, u * 7, (p) => {
                roues(g, p, u, e);
                const d = boite(g, p, u * 1.1, teinte, '#3a3d46', e, u * 0.6);
                // Le toit avec ses trappes, les vitres sur les côtés, le pare-brise
                cadre(g, d.x + d.l * 0.14, d.y + d.h * 0.14, d.l * 0.72, d.h * 0.72, 'rgba(255,255,255,0.75)', u * 0.4, e * 0.6);
                rangee({ x: d.x + d.l * (debout ? 0.34 : 0.22), y: d.y + d.h * (debout ? 0.22 : 0.34), l: d.l * (debout ? 0.32 : 0.52), h: d.h * (debout ? 0.52 : 0.32) }, u * 1.6,
                    (v) => cadre(g, v.x, v.y, v.l, v.h, '#cdd2dc', u * 0.15, e * 0.5));
                cadre(g, d.x + d.l * (debout ? 0.1 : 0.86), d.y + d.h * (debout ? 0.86 : 0.1), d.l * (debout ? 0.8 : 0.11), d.h * (debout ? 0.11 : 0.8), '#7fc4e8', u * 0.2, e * 0.7);
            });
        },
        pont(g, r, { u, e, n }) {
            // Un car levé sur ses colonnes, un mécanicien peut passer dessous
            cadre(g, r.x, r.y, r.l, r.h, 'rgba(42,34,51,0.18)', u * 0.4);
            for (const x of [r.x - u * 0.1, r.x + r.l - u * 0.4]) for (const y of [r.y + r.h * 0.15, r.y + r.h * 0.75]) {
                cadre(g, x, y - u * 1.3, u * 0.5, u * 1.6, '#f2c230', u * 0.1, e);
            }
            const d = boite(g, { x: r.x + r.l * 0.16, y: r.y + r.h * 0.1 - u * 0.9, l: r.l * 0.68, h: r.h * 0.8 }, u * 0.6, ['#1f8a70', '#2f6fd0', '#d8454d'][n % 3], '#3a3d46', e, u * 0.6);
            cadre(g, d.x + d.l * 0.14, d.y + d.h * 0.72, d.l * 0.72, d.h * 0.18, '#7fc4e8', u * 0.2, e * 0.7);
            cadre(g, d.x + d.l * 0.2, d.y + d.h * 0.18, d.l * 0.6, d.h * 0.4, 'rgba(255,255,255,0.7)', u * 0.3, e * 0.5);
        },
        pneus(g, r, { u, e, n }) {
            ombre(g, r, u * 0.4);
            rangee(r, u * 1.5, (p, k) => {
                const rayon = Math.min(p.l, p.h, u * 1.8) * 0.46, x = p.x + p.l / 2, y = p.y + p.h / 2;
                for (let i = 0; i < 1 + Math.floor(hasard(n + k) * 3); i++) {
                    rond(g, x, y - i * u * 0.4, rayon, '#2a2b32', e);
                    rond(g, x, y - i * u * 0.4, rayon * 0.45, '#9aa1ad', e * 0.6);
                }
            });
        },
        lavage(g, r, { u, e, t }) {
            cadre(g, r.x, r.y, r.l, r.h, 'rgba(90,170,220,0.35)', u * 0.5, e);
            // Deux portiques et des brosses qui tournent
            for (const x of [r.x + r.l * 0.08, r.x + r.l * 0.74]) {
                boite(g, { x, y: r.y + r.h * 0.12, l: r.l * 0.18, h: r.h * 0.76 }, u * 0.9, '#5b9bd5', '#3f6db0', e, u * 0.3);
                for (let k = 0; k < 3; k++) {
                    const y = r.y + r.h * (0.22 + k * 0.28) - u * 0.9, rayon = Math.min(r.l * 0.11, r.h * 0.11);
                    rond(g, x + r.l * 0.09, y, rayon, '#f2c230', e * 0.7);
                    for (let i = 0; i < 3; i++) ligne(g, x + r.l * 0.09, y, x + r.l * 0.09 + Math.cos(t * 5 + i * 2.1) * rayon, y + Math.sin(t * 5 + i * 2.1) * rayon, ENCRE, u * 0.1);
                }
            }
            for (let k = 0; k < 7; k++) rond(g, r.x + r.l * (0.34 + hasard(k) * 0.32), r.y + r.h * hasard(k + 9), u * (0.15 + hasard(k + 3) * 0.2), 'rgba(255,255,255,0.75)', 0);
        },
        guichet(g, r, { u, e, t }) {
            const d = boite(g, r, u * 1.1, '#f2b630', '#b9851c', e, u * 0.25);
            cadre(g, d.x + d.l * 0.1, d.y + d.h * 0.16, d.l * 0.5, d.h * 0.6, '#bfe3f5', u * 0.15, e);
            carton(g, d.x + d.l * 0.68, d.y + d.h * 0.3, d.l * 0.22, d.h * 0.4, 2, e * 0.6);
            voyant(g, d.x + d.l * 0.9, d.y + d.h * 0.18, u * 0.14, t, 1);
        },
        pompe(g, r, { u, e, t }) {
            const d = boite(g, { x: r.x + r.l * 0.2, y: r.y, l: r.l * 0.6, h: r.h }, u * 1.3, '#d8454d', '#a83038', e, u * 0.3);
            cadre(g, d.x + d.l * 0.14, d.y + d.h * 0.12, d.l * 0.72, d.h * 0.34, '#243049', u * 0.1, e * 0.6);
            voyant(g, d.x + d.l * 0.5, d.y + d.h * 0.66, u * 0.18, t, 2);
            ligne(g, d.x + d.l, d.y + d.h * 0.5, d.x + d.l + u * 0.8, d.y + d.h, ENCRE, u * 0.2);
        }
    };
}
