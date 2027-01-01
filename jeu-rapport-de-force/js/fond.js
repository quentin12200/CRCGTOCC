// Le fond de la vue plan (sol, décor, arbres) est peint par carreaux, une fois, puis simplement
// recopié à chaque image : le décor peut être détaillé sans ralentir le téléphone.
//
// peindre(ctx, x0, z0, cote, zoom) dessine le carré de ville qui commence en (x0, z0) et mesure
// « cote » points d'écran. La vue : { cx, cz, zoom, l, h, dpr, version }.

const COTE = 256;              // un carreau, en points d'écran
const LIMITE = 14e6;           // mémoire bornée (environ 56 Mo)
const ATTENTE = 160;           // le zoom doit s'arrêter avant de repeindre

export function creerFond({ peindre, feuille = () => document.createElement('canvas') }) {
    let carreaux = new Map(), anciens = null;
    let zoom = 0, dpr = 0, version = null, px = 0, image = 0, points = 0;
    let pince = 0, bouge = 0; // le dernier zoom vu, et depuis quand

    function peindreUn(i, j) {
        const c = feuille();
        c.width = c.height = px;
        const ctx = c.getContext('2d', { alpha: false }); // opaque : la copie est plus rapide
        const monde = px / dpr / zoom; // la taille du carreau en mètres
        peindre(ctx, i * monde, j * monde, px / dpr, zoom);
        carreaux.set(`${i},${j}`, { c, i, j, vu: image });
        points += px * px;
    }

    // Les carreaux touchés par la vue, avec « bord » carreaux de marge
    function zone(v, z, bord = 0) {
        const monde = px / dpr / z, dx = v.l / 2 / z, dz = v.h / 2 / z;
        const liste = [];
        for (let j = Math.floor((v.cz - dz) / monde) - bord; j <= Math.floor((v.cz + dz) / monde) + bord; j++) {
            for (let i = Math.floor((v.cx - dx) / monde) - bord; i <= Math.floor((v.cx + dx) / monde) + bord; i++) liste.push([i, j]);
        }
        return liste;
    }

    // Posés sur les points de l'écran, sans jour entre eux ; étirés si le zoom a changé depuis
    function poser(g, liste, z, v) {
        const k = v.zoom / z, cote = px * k;
        const ox = Math.round((v.l / 2 - v.cx * v.zoom) * v.dpr), oy = Math.round((v.h / 2 - v.cz * v.zoom) * v.dpr);
        for (const t of liste) {
            if (!t) continue;
            g.drawImage(t.c, ox + t.i * cote, oy + t.j * cote, cote + (k === 1 ? 0 : 1), cote + (k === 1 ? 0 : 1));
        }
    }

    // Là où aucun carreau n'est encore prêt : de l'herbe, plutôt que l'image d'avant
    function herbe(g, v) {
        g.fillStyle = '#8fd17a';
        g.fillRect(0, 0, v.l * v.dpr, v.h * v.dpr);
    }

    function oublier() { carreaux = new Map(); anciens = null; points = 0; }

    function dessiner(g, v, maintenant) {
        image++;
        if (v.dpr !== dpr || v.version !== version) {
            oublier();
            zoom = v.zoom; dpr = v.dpr; version = v.version; px = Math.round(COTE * dpr);
        }
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        if (v.zoom !== zoom) {
            // En train de zoomer : on étire ce qu'on a. On repeint quand le doigt s'arrête (ou si c'est trop étiré).
            if (v.zoom !== pince) { pince = v.zoom; bouge = maintenant; }
            const rapport = v.zoom / zoom;
            if (maintenant - bouge < ATTENTE && rapport > 0.7 && rapport < 1.45) {
                herbe(g, v);
                poser(g, [...carreaux.values()], zoom, v);
                g.restore();
                return;
            }
            anciens = { liste: [...carreaux.values()], zoom };
            carreaux = new Map(); points = 0;
            zoom = v.zoom;
        }
        const voulus = zone(v, zoom), manquent = voulus.filter(([i, j]) => !carreaux.has(`${i},${j}`));
        // Après un zoom, les anciens restent dessous pendant qu'on repeint quelques carreaux par image
        const debut = anciens ? 3 : manquent.length;
        for (const [i, j] of manquent.slice(0, debut)) peindreUn(i, j);
        if (anciens && manquent.length > debut) { herbe(g, v); poser(g, anciens.liste, anciens.zoom, v); }
        else anciens = null;
        // Rien à repeindre sous les yeux : on prépare un carreau de plus, juste à côté
        if (!manquent.length) {
            const autour = zone(v, zoom, 1).find(([i, j]) => !carreaux.has(`${i},${j}`));
            if (autour && points + px * px <= LIMITE) peindreUn(...autour);
        }
        const montres = voulus.map(([i, j]) => carreaux.get(`${i},${j}`));
        for (const t of montres) if (t) t.vu = image;
        poser(g, montres, zoom, v);
        g.restore();
        // Les carreaux vus il y a le plus longtemps partent d'abord
        if (points > LIMITE) {
            for (const [cle, t] of [...carreaux].sort((a, b) => a[1].vu - b[1].vu)) {
                if (points <= LIMITE || t.vu === image) break;
                carreaux.delete(cle);
                points -= px * px;
            }
        }
    }

    return { dessiner, points: () => points };
}

// Les objets qui bougent : chacun sur sa petite feuille, redessinée quelques fois par seconde
// (chacun à son tour) et recopiée à chaque image.
const CADENCE = 8;                                   // dessins par seconde
const COTES = 2.5, DESSUS = 4.5, DESSOUS = 1.5;      // la marge autour de l'objet, en mètres

export function creerVivants({ dessiner, feuille = () => document.createElement('canvas') }) {
    const feuilles = new Map();
    let rang = 0;
    return {
        dessiner(g, objet, r, u, t, dpr) {
            let f = feuilles.get(objet);
            if (!f) feuilles.set(objet, f = { c: feuille(), retard: (rang++ % 7) / 7, etape: null, u: 0 });
            const etape = Math.floor(t * CADENCE + f.retard);
            const x = r.x - COTES * u, y = r.y - DESSUS * u;
            if (etape !== f.etape || u !== f.u) {
                const l = Math.ceil((r.l + 2 * COTES * u) * dpr), h = Math.ceil((r.h + (DESSUS + DESSOUS) * u) * dpr);
                if (f.c.width !== l || f.c.height !== h) { f.c.width = l; f.c.height = h; }
                const ctx = f.c.getContext('2d');
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, l, h);
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                dessiner(ctx, objet, { x: COTES * u, y: DESSUS * u, l: r.l, h: r.h }, u, t);
                f.etape = etape;
                f.u = u;
            }
            g.drawImage(f.c, Math.round(x * dpr) / dpr, Math.round(y * dpr) / dpr, f.c.width / dpr, f.c.height / dpr);
        }
    };
}
