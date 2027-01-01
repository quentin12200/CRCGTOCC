// Les personnages de la vue plan : qui ils sont (allure), ce qu'ils font (pose), et leur dessin.
// Tout est dessiné par le code, sans image à télécharger. Chaque dessin est gardé en mémoire
// et réutilisé : une grande foule reste fluide sur un téléphone.

// Un tirage qui ne change jamais pour la même personne
function tirage(i, k) {
    let x = (Math.imul(i + 1, 2654435761) ^ Math.imul(k + 7, 1597334677)) >>> 0;
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b) >>> 0;
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
const parmi = (liste, i, k) => liste[Math.floor(tirage(i, k) * liste.length)];

const COIFFURES_F = ['long', 'chignon', 'queue', 'carre', 'boucles', 'court'];
const COIFFURES_H = ['court', 'court', 'ras', 'chauve', 'boucles'];
// Ce qu'on porte selon le service
const TENUES = {
    montage: ['tshirt', 'pull', 'salopette', 'tshirt'],
    maintenance: ['salopette', 'salopette', 'tshirt'],
    logistique: ['gilet', 'gilet', 'pull'],
    bureaux: ['chemise', 'chemise', 'pull'],
    nettoyage: ['blouse'],
    gardiennage: ['uniforme'],
    nuit: ['sweat', 'sweat', 'pull']
};
const ORDINAIRES = ['tshirt', 'pull', 'sweat', 'chemise'];
const COULEURS = {
    gilet: ['#f7c600', '#ff8a1f', '#c6e81c'],
    salopette: ['#2f5d9b', '#3f6a8a', '#5b6770'],
    blouse: ['#4fa9c2', '#5fae7f', '#a97fc4'],
    chemise: ['#eef1f8', '#a9c4ee', '#f2b8c0'],
    sweat: ['#3f4a66', '#5b4563', '#2f5a55'],
    uniforme: ['#23304d'],
    costume: ['#1b2a4a', '#2c2c38']
};
const CASQUES = ['#ffcf24', '#ffcf24', '#f4f4f4', '#ff7a1a'];
const CASQUETTES = ['#31466b', '#7a2f3a', '#3a3a44', '#2f6b52'];

export function allure(a, { zone = null, perso = null, peaux = [], poils = [] } = {}) {
    const i = a.i, moi = a.type === 'joueur' ? perso : null;
    const chef = a.type === 'chef';
    // Les personnes nommées et les chefs sont les mêmes qu'en 3D
    const femme = moi?.femme ?? (a.modele ? a.modele.startsWith('F_') : tirage(i, 1) < 0.47);
    const usine = !perso; // un autre scénario n'est pas forcément une usine
    const haut = chef ? 'costume' : parmi((usine && TENUES[zone]) || ORDINAIRES, i, 2);
    let coiffe = null;
    if (!chef && a.type !== 'joueur') {
        if (usine && ['montage', 'maintenance', 'logistique'].includes(zone)) coiffe = a.casque || tirage(i, 3) < 0.12 ? 'casque' : null;
        else if (zone === 'gardiennage' && usine) coiffe = 'casquette';
        else if (zone === 'nuit' && tirage(i, 3) < 0.3) coiffe = 'bonnet';
        else if (tirage(i, 3) < 0.1) coiffe = 'casquette';
    }
    const coiffure = parmi(femme ? COIFFURES_F : COIFFURES_H, i, 4);
    return {
        femme,
        haut,
        couleurHaut: COULEURS[haut] ? parmi(COULEURS[haut], i, 5) : a.teinte || '#8a8f9a',
        // Sous un gilet ou une salopette, le vêtement de la personne
        dessous: a.teinte || '#8a8f9a',
        coiffure: coiffe && coiffure === 'chignon' ? 'queue' : coiffure,
        coiffe,
        couleurCoiffe: coiffe === 'casque' ? parmi(CASQUES, i, 6) : coiffe ? parmi(CASQUETTES, i, 6) : null,
        pantalon: a.pantalon || '#35384a',
        peau: peaux[moi?.peau] ?? a.peau ?? '#d9a47c',
        cheveux: poils[moi?.cheveux] ?? a.cheveux ?? '#2a1c14',
        // Rémi, qu'on joue, garde le visage dégagé
        barbe: !femme && a.type !== 'joueur' && tirage(i, 7) < 0.3 ? parmi(['barbe', 'moustache', 'barbe'], i, 8) : null,
        lunettes: a.type !== 'joueur' && tirage(i, 9) < (zone === 'bureaux' ? 0.5 : 0.2),
        carrure: moi || a.type === 'joueur' ? 1 : parmi([0.88, 1, 1, 1.14], i, 10),
        chasuble: !!a.chasuble,
        couleurChasuble: moi?.veste || '#e3121f',
        cravate: chef
    };
}

// Ce que la personne fait en ce moment, et l'image à montrer
export function pose(a, t) {
    const devant = Math.cos(a.yaw), cote = Math.sin(a.yaw);
    const face = devant > 0.5 ? 'avant' : devant < -0.5 ? 'dos' : cote > 0 ? 'droite' : 'gauche';
    if (a.poing > 0.1) return { geste: 'poing', face, image: Math.floor(t * 4 + a.alea * 2) % 2 };
    if (a.marche > 0.15) return { geste: 'marche', face, image: ((Math.floor(a.phase / (Math.PI / 2)) % 4) + 4) % 4 };
    if (a.travail > 0.5) return { geste: 'travail', face, image: Math.floor(a.phase * 1.3) % 2 };
    // Au repos : la respiration, et de temps en temps un clignement d'yeux
    const image = (t + a.alea * 7) % 4 < 0.16 ? 2 : Math.floor(t * 0.9 + a.alea * 5) % 2;
    return { geste: 'debout', face, image };
}

// ---------- Le dessin, les pieds en (0, 0), pour une taille u ----------

function plein(g, couleur, x, y, l, h, rond = 0) {
    g.fillStyle = couleur;
    g.beginPath();
    g.roundRect(x, y, l, h, Math.min(rond, l / 2, h / 2));
    g.fill();
}
function disque(g, couleur, x, y, rx, ry = rx, de = 0, a = Math.PI * 2) {
    g.fillStyle = couleur;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, de, a);
    g.fill();
}
function trait(g, couleur, large, ...points) {
    g.strokeStyle = couleur;
    g.lineWidth = large;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(points[0], points[1]);
    for (let k = 2; k < points.length; k += 2) g.lineTo(points[k], points[k + 1]);
    g.stroke();
}

function jambes(g, x, p, u, profil) {
    const marche = p.geste === 'marche';
    const leve = marche ? [1, 0, -1, 0][p.image] : 0;
    for (const s of [-1, 1]) {
        const haut = marche && s === leve ? u * 0.07 : 0;
        // De profil, les jambes s'écartent d'avant en arrière
        const dx = profil ? s * leve * u * 0.12 : s * u * 0.12;
        plein(g, x.pantalon, dx - u * 0.08, -u * 0.31, u * 0.16, u * 0.29 - haut, u * 0.05);
        plein(g, '#1d1b22', dx - u * 0.09 + (profil ? u * 0.03 : 0), -u * 0.07 - haut, u * 0.19, u * 0.08, u * 0.04);
    }
}

// Un bras : de l'épaule à la main
function bras(g, x, u, epaule, y, mx, my) {
    const manche = x.haut === 'gilet' || x.haut === 'salopette' ? x.dessous : x.couleurHaut;
    trait(g, manche, u * 0.14, epaule, y, mx, my);
    disque(g, x.peau, mx, my, u * 0.075);
}

function corps(g, x, p, u, large) {
    const h = -u * 0.73, l = u * 0.56 * large;
    plein(g, x.haut === 'gilet' || x.haut === 'salopette' ? x.dessous : x.couleurHaut, -l / 2, h, l, u * 0.46, u * 0.15);
    if (x.haut === 'gilet') {
        plein(g, x.couleurHaut, -l / 2, h + u * 0.04, l, u * 0.4, u * 0.08);
        plein(g, '#e9edf0', -l / 2, h + u * 0.26, l, u * 0.06);
    } else if (x.haut === 'salopette') {
        plein(g, x.couleurHaut, -l * 0.36, h + u * 0.18, l * 0.72, u * 0.28, u * 0.05);
        if (p.face !== 'dos') for (const s of [-1, 1]) trait(g, x.couleurHaut, u * 0.06, s * l * 0.24, h + u * 0.22, s * l * 0.3, h + u * 0.03);
    } else if (x.haut === 'blouse') {
        plein(g, x.couleurHaut, -l / 2, h + u * 0.3, l, u * 0.24, u * 0.06);
        if (p.face === 'avant' && u >= 18) trait(g, 'rgba(255,255,255,0.75)', u * 0.03, 0, h + u * 0.08, 0, h + u * 0.5);
    } else if (x.haut === 'sweat') {
        disque(g, 'rgba(0,0,0,0.22)', 0, h + u * 0.05, l * 0.34, u * 0.09);
        if (p.face === 'avant') plein(g, 'rgba(0,0,0,0.18)', -l * 0.26, h + u * 0.28, l * 0.52, u * 0.12, u * 0.04);
    } else if (x.haut === 'uniforme') {
        plein(g, '#11182b', -l / 2, h + u * 0.34, l, u * 0.07);
        if (p.face === 'avant') disque(g, '#ffd23f', -l * 0.22, h + u * 0.16, u * 0.05);
    } else if (p.face === 'avant' && (x.haut === 'chemise' || x.haut === 'costume')) {
        g.fillStyle = '#fff';
        g.beginPath(); g.moveTo(-u * 0.11, h); g.lineTo(u * 0.11, h); g.lineTo(0, h + u * 0.2); g.fill();
        if (x.cravate) trait(g, '#d31b2b', u * 0.06, 0, h + u * 0.05, 0, h + u * 0.34);
    } else if (x.haut === 'pull') plein(g, 'rgba(255,255,255,0.22)', -l / 2, h + u * 0.16, l, u * 0.07);
    if (x.chasuble) {
        plein(g, x.couleurChasuble, -l * 0.4, h + u * 0.02, l * 0.8, u * 0.4, u * 0.08);
        if (u >= 22 && (p.face === 'avant' || p.face === 'dos')) {
            g.fillStyle = '#fff';
            g.font = `800 ${u * 0.17}px system-ui, sans-serif`;
            g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText('CGT', 0, h + u * 0.24);
        }
    }
}

function tete(g, x, p, u, y) {
    const r = u * 0.3, dos = p.face === 'dos', profil = p.face === 'droite' || p.face === 'gauche';
    const poil = x.cheveux, f = x.coiffure;
    // Ce qui tombe derrière la tête
    if (f === 'long') plein(g, poil, -r * 1.1, y - r * 0.4, r * 2.2, r * 1.75, r * 0.7);
    if (f === 'carre') plein(g, poil, -r * 1.14, y - r * 0.5, r * 2.28, r * 1.3, r * 0.4);
    if (f === 'queue') disque(g, poil, profil ? -r * 1.05 : r * 0.9, y + r * 0.2, r * 0.34, r * 0.7);
    if (f === 'chignon') disque(g, poil, profil ? -r * 0.6 : 0, y - r * 1.05, r * 0.46);
    if (f === 'boucles' && !x.coiffe) for (const [dx, dy] of [[-0.85, -0.35], [-0.5, -0.85], [0, -1], [0.5, -0.85], [0.85, -0.35], [-1, 0.15], [1, 0.15]]) disque(g, poil, dx * r, y + dy * r, r * 0.4);
    disque(g, x.peau, 0, y, r);
    if (dos) {
        if (f !== 'chauve') disque(g, f === 'ras' ? 'rgba(30,22,18,0.55)' : poil, 0, y - r * 0.08, r * 1.02);
        if (f === 'long' || f === 'carre') plein(g, poil, -r * 1.05, y - r * 0.2, r * 2.1, f === 'long' ? r * 1.5 : r, r * 0.5);
        if (f === 'queue') disque(g, poil, 0, y + r * 0.85, r * 0.32, r * 0.62);
        if (f === 'chignon') disque(g, poil, 0, y - r * 0.55, r * 0.46);
    } else {
        if (f === 'ras') disque(g, 'rgba(30,22,18,0.4)', 0, y - r * 0.12, r * 1.01, r, Math.PI, Math.PI * 2);
        else if (f === 'chauve') disque(g, 'rgba(255,255,255,0.35)', -r * 0.3, y - r * 0.55, r * 0.22, r * 0.14);
        else {
            disque(g, poil, 0, y - r * 0.2, r * 1.04, r * 0.92, Math.PI, Math.PI * 2);
            if (profil) disque(g, poil, -r * 0.45, y - r * 0.05, r * 0.65, r * 0.8);
        }
        const yeux = profil ? [r * 0.52] : [-r * 0.36, r * 0.36];
        const ferme = p.geste === 'debout' && p.image === 2;
        for (const ex of yeux) {
            if (ferme) trait(g, '#1a1420', Math.max(1, u * 0.035), ex - r * 0.13, y + r * 0.08, ex + r * 0.13, y + r * 0.08);
            else plein(g, '#1a1420', ex - u * 0.035, y - u * 0.01, u * 0.07, u * 0.085, u * 0.03);
        }
        if (profil) disque(g, x.peau, r * 1.02, y + r * 0.22, r * 0.17);
        if (x.barbe === 'barbe') disque(g, poil, profil ? r * 0.25 : 0, y + r * 0.38, r * (profil ? 0.68 : 0.8), r * 0.62, 0, Math.PI);
        if (x.barbe === 'moustache') plein(g, poil, (profil ? r * 0.5 : 0) - r * 0.32, y + r * 0.42, r * 0.64, r * 0.17, r * 0.08);
        if (u >= 18) {
            if (!x.barbe) trait(g, 'rgba(90,30,30,0.6)', u * 0.028, (profil ? r * 0.5 : 0) - r * 0.18, y + r * 0.52, (profil ? r * 0.5 : 0) + r * 0.18, y + r * 0.52);
            if (x.femme) for (const ex of yeux) disque(g, 'rgba(230,80,90,0.28)', ex * 1.3, y + r * 0.35, r * 0.16);
            if (x.lunettes) {
                g.strokeStyle = '#2b2533';
                g.lineWidth = Math.max(1, u * 0.03);
                for (const ex of yeux) { g.beginPath(); g.arc(ex, y + r * 0.1, r * 0.25, 0, 7); g.stroke(); }
                if (!profil) trait(g, '#2b2533', Math.max(1, u * 0.03), -r * 0.11, y + r * 0.08, r * 0.11, y + r * 0.08);
            }
        }
    }
    if (x.coiffe === 'casque') {
        disque(g, x.couleurCoiffe, 0, y - r * 0.28, r * 1.08, r * 0.98, Math.PI, Math.PI * 2);
        plein(g, x.couleurCoiffe, -r * 1.25 + (profil ? r * 0.25 : 0), y - r * 0.4, r * 2.5, r * 0.24, r * 0.12);
        trait(g, 'rgba(0,0,0,0.18)', r * 0.1, 0, y - r * 1.15, 0, y - r * 0.5);
    } else if (x.coiffe === 'casquette') {
        disque(g, x.couleurCoiffe, 0, y - r * 0.38, r * 1.04, r * 0.82, Math.PI, Math.PI * 2);
        if (!dos) plein(g, x.couleurCoiffe, profil ? r * 0.2 : -r * 0.75, y - r * 0.48, profil ? r * 1.25 : r * 1.5, r * 0.22, r * 0.1);
    } else if (x.coiffe === 'bonnet') {
        disque(g, x.couleurCoiffe, 0, y - r * 0.3, r * 1.04, r * 1.05, Math.PI, Math.PI * 2);
        plein(g, x.couleurCoiffe, -r * 1.06, y - r * 0.48, r * 2.12, r * 0.28, r * 0.1);
    }
}

export function dessinerBonhomme(g, x, p, u, drapeau = false) {
    // Vers la gauche : le même dessin, en miroir
    g.save();
    if (p.face === 'gauche') g.scale(-1, 1);
    const profil = p.face === 'droite' || p.face === 'gauche';
    const large = x.carrure * (profil ? 0.76 : 1);
    const souffle = p.geste === 'debout' && p.image === 1 ? u * 0.018 : p.geste === 'marche' && p.image % 2 ? u * 0.04 : 0;
    jambes(g, x, p, u, profil);
    g.translate(0, -souffle);
    const ep = u * 0.27 * large, y = -u * 0.62;
    const pas = p.geste === 'marche' ? [1, 0, -1, 0][p.image] : 0;
    const outil = p.geste === 'travail' ? (p.image ? u * 0.08 : -u * 0.03) : 0;
    // La main de chaque bras, selon ce que fait la personne
    const main = (s) => {
        if (p.geste === 'poing' && s === 1) return [ep + u * 0.16, -u * (1.34 + p.image * 0.08)];
        if (p.geste === 'travail') return profil ? [u * 0.34, -u * 0.5 + s * outil] : [s * u * 0.12, -u * 0.4 + s * outil];
        if (profil) return [s * pas * u * 0.22, -u * 0.34];
        return [s * (ep + u * 0.07), -u * 0.34 + s * pas * u * 0.07];
    };
    // De profil, un bras passe derrière le corps
    if (profil) bras(g, x, u, -u * 0.04, y, ...main(-1));
    corps(g, x, p, u, large);
    if (!profil) bras(g, x, u, -ep, y, ...main(-1));
    const m = main(1);
    bras(g, x, u, profil ? u * 0.02 : ep, y, ...m);
    if (p.geste === 'poing') disque(g, x.peau, m[0], m[1], u * 0.11);
    tete(g, x, p, u, -u * 0.98);
    if (drapeau) {
        const vent = p.image % 2 ? u * 0.08 : -u * 0.02;
        const hx = -ep - u * 0.1;
        trait(g, '#6b5a48', u * 0.05, hx, -u * 0.3, hx, -u * 1.75);
        g.fillStyle = '#e3121f';
        g.beginPath();
        g.moveTo(hx, -u * 1.75); g.lineTo(hx - u * 0.52, -u * 1.7 + vent); g.lineTo(hx - u * 0.5, -u * 1.38 + vent); g.lineTo(hx, -u * 1.42);
        g.fill();
    }
    g.restore();
}

// ---------- La troupe : les dessins déjà faits sont réutilisés ----------
export function creerTroupe() {
    const dessins = new Map(), noms = new WeakMap();
    // La boîte d'un personnage, en multiples de u : de quoi loger un drapeau et un poing levé
    const GAUCHE = 1.15, LARGE = 2.3, HAUT = 1.9, DESSOUS = 0.15;
    // La mémoire est bornée en points dessinés (environ 48 Mo) : les plus anciens partent d'abord
    const LIMITE = 12e6;
    let points = 0;
    return {
        dessiner(g, x, p, px, py, u, dpr, drapeau = false) {
            const taille = Math.round(u);
            let nom = noms.get(x);
            if (!nom) noms.set(x, nom = Object.values(x).join());
            const cle = `${nom}|${p.geste}|${p.face}|${p.image}|${drapeau}|${taille}|${dpr}`;
            let d = dessins.get(cle);
            if (!d) {
                d = document.createElement('canvas');
                d.width = Math.ceil(LARGE * taille * dpr);
                d.height = Math.ceil((HAUT + DESSOUS) * taille * dpr);
                const c = d.getContext('2d');
                c.setTransform(dpr, 0, 0, dpr, GAUCHE * taille * dpr, HAUT * taille * dpr);
                dessinerBonhomme(c, x, p, taille, drapeau);
                dessins.set(cle, d);
                points += d.width * d.height;
                for (const [vieux, v] of dessins) {
                    if (points <= LIMITE) break;
                    dessins.delete(vieux);
                    points -= v.width * v.height;
                }
            }
            // Posé pile sur les points de l'écran : la copie est plus nette et plus rapide
            g.drawImage(d, Math.round((px - GAUCHE * taille) * dpr) / dpr, Math.round((py - HAUT * taille) * dpr) / dpr, d.width / dpr, d.height / dpr);
        }
    };
}
