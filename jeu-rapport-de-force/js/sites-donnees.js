// Les trois établissements du mode « Plusieurs établissements » (noms inventés), vus de dessus.
// En mètres : le bâtiment en haut, le parking en dessous, la route en bas. Rien ne touche à l'écran.

export const BORNES = { x0: -32, x1: 32, z0: -28, z1: 27 };
export const ROUTE = { z0: 20, z1: 26 };
export const RAYON = 0.45; // la place que prend une personne

const o = (quoi, x0, z0, x1, z1, teinte) => ({ quoi, x0, z0, x1, z1, ...(teinte ? { teinte } : {}) });
const mur = (x0, z0, x1, z1, teinte) => o('mur', x0, z0, x1, z1, teinte);
const auto = (x, teinte) => o('voiture', x, 10, x + 2.2, 14.4, teinte);

// Un bâtiment : ses quatre murs (porte au milieu en bas), puis des salles en haut, chacune avec sa porte
function batiment({ x0, x1, z0, cloison, z1, coupures }) {
    const murs = [
        mur(x0 - 0.6, z0 - 0.6, x1 + 0.6, z0), mur(x0 - 0.6, z0, x0, z1), mur(x1, z0, x1 + 0.6, z1),
        mur(x0 - 0.6, z1, -3, z1 + 0.6), mur(3, z1, x1 + 0.6, z1 + 0.6)
    ];
    const bords = [x0, ...coupures, x1];
    for (let i = 0; i < bords.length - 1; i++) {
        const milieu = (bords[i] + bords[i + 1]) / 2;
        murs.push(mur(bords[i], cloison - 0.6, milieu - 2.2, cloison), mur(milieu + 2.2, cloison - 0.6, bords[i + 1], cloison));
    }
    for (const x of coupures) murs.push(mur(x - 0.3, z0, x + 0.3, cloison - 0.6));
    return murs;
}

// Le dehors : des arbres et des lampadaires, aux mêmes endroits partout
const DEHORS = [o('poteau', -17.2, 17, -16.8, 17.4), o('poteau', 16.8, 17, 17.2, 17.4), o('banc', -11, 5.4, -8, 6.6)];
export const ARBRES = [[-29, -24], [-29, -12], [-29, 0], [-28, 12], [29, -22], [29, -9], [29, 3], [28, 14], [-20, 14], [21, 15]];

const site = ({ zones, objets, gens, ...reste }) => ({
    ...reste,
    zones: zones.map(([id, nom, x0, z0, x1, z1, sol, motif, px, pz]) => ({ id, nom, x0, z0, x1, z1, sol, motif, point: { x: px, z: pz } })),
    bornes: BORNES,
    objets: [...objets, ...DEHORS],
    gens: gens.map(([x, z, haut, yaw = 0]) => ({ x, z, haut, yaw })),
    parking: { x0: -14, x1: 14, z0: 8.4, z1: 17.6 },
    arrivee: { x: reste.voiture.x1 + 1.1, z: 12.2 },
    rencontre: { x: -6, z: 16 } // là où l’on croise quelqu’un qui s’en va
});

export const SITES = {
    clinique: site({
        nom: 'Clinique Santéval', court: 'Clinique', carte: { x: 70, y: 150 },
        voiture: auto(-1.1, '#e3121f'),
        zones: [
            ['soins', 'Soins', -26, -22, 0, -4, '#d5e8f7', 'bureaux', -6, -9],
            ['nuit', 'Nuit', 0, -22, 26, -4, '#c9c6ea', 'montage', 6, -9],
            ['accueil', 'Accueil', -26, -4, 26, 4, '#f3e6cb', 'nettoyage', -6, 0]
        ],
        objets: [
            ...batiment({ x0: -26, x1: 26, z0: -22, cloison: -4, z1: 4, coupures: [0] }),
            o('lit', -23, -20, -13, -17), o('lit', -23, -13, -13, -10), o('soins', -10, -20, -4, -18), o('pharmacie', -25.4, -8, -23.4, -5.4),
            o('lit', 13, -20, 23, -17), o('moniteur', 4, -20, 6.4, -18), o('brancard', 14, -12, 22, -10), o('armoire', 23.4, -8, 25.4, -5.4),
            o('bureau', -15, -1.4, -10.4, 0.6), o('banc', 9, 1.8, 14, 3), o('banc', 16, 1.8, 21, 3), o('cafe', 23, -2.8, 25, -0.8), o('affichage', -23, -2, -18, -1.2),
            auto(-12.5, '#2f6fd0'), auto(-8.7, '#6b7280'), auto(6.5, '#1f8a70')
        ],
        gens: [[-19, -8, 'blouse'], [-7, -15, 'blouse', -1.5], [9, -14, 'blouse', 1.5], [19, -7, 'blouse'], [-12, 2, 'chemise', 3.1], [12, -0.6, 'pull']]
    }),
    residence: site({
        nom: 'Résidence Les Tilleuls', court: 'Les Tilleuls', carte: { x: 215, y: 55 },
        voiture: auto(-1.1, '#e3121f'),
        zones: [
            ['soins', 'Soins', -26, -22, 4, -4, '#dcefdc', 'bureaux', -8, -9],
            ['cuisine', 'Cuisine et lingerie', 4, -22, 26, -4, '#f7e1c4', 'nettoyage', 12, -9],
            ['salon', 'Salon', -26, -4, 26, 4, '#efd9cf', 'montage', -6, 0]
        ],
        objets: [
            ...batiment({ x0: -26, x1: 26, z0: -22, cloison: -4, z1: 4, coupures: [4] }),
            o('lit', -23, -20, -20, -15), o('lit', -15, -20, -12, -15), o('lit', -7, -20, -4, -15), o('brancard', -23, -10, -17, -8), o('pharmacie', 0.4, -12, 2.4, -7),
            o('table', 8, -19, 11, -16), o('table', 14, -19, 17, -16), o('linge', 21, -20, 24, -17), o('linge', 21, -15, 24, -12), o('casiers', 23.6, -9, 25.6, -5.4),
            o('table', -20, -2.6, -17, 0.4), o('table', -13, -1.6, -10, 1.4), o('banc', 10, 1.8, 15, 3), o('fontaine', 20, -2, 23, 1),
            auto(-8.7, '#f2b630'), auto(2.7, '#6b7280'), auto(10.5, '#2f6fd0')
        ],
        gens: [[-17, -13, 'blouse'], [-9, -7, 'blouse', 1.5], [12, -14, 'blouse'], [19, -8, 'blouse', -1.5], [-6, 2.4, 'pull']]
    }),
    domicile: site({
        nom: 'Aide à domicile du Vallon', court: 'Aide à domicile', carte: { x: 240, y: 235 },
        voiture: auto(-1.1, '#e3121f'),
        zones: [
            ['planning', 'Planning', -17, -16, 0, -4, '#d5e8f7', 'bureaux', -8, -7],
            ['intervenantes', 'Intervenantes', 0, -16, 17, -4, '#f6dbe6', 'montage', 8, -7],
            ['entree', 'Entrée', -17, -4, 17, 4, '#f3e6cb', 'nettoyage', -6, 0]
        ],
        objets: [
            ...batiment({ x0: -17, x1: 17, z0: -16, cloison: -4, z1: 4, coupures: [0] }),
            o('bureau', -14, -13, -10, -11), o('bureau', -7, -13, -3, -11), o('affichage', -14, -15, -9, -14.2), o('armoire', -16.4, -9, -14.4, -6),
            o('table', 6, -12.4, 10, -8.4), o('cafe', 13.6, -15.4, 15.8, -13.4), o('casiers', 2, -15.4, 7, -13.6),
            o('banc', 8, 1.8, 13, 3), o('bac', -15, -2.4, -12, -0.4),
            auto(-12.5, '#f2b630'), auto(-8.7, '#1f8a70'), auto(-4.9, '#6b7280'), auto(2.7, '#2f6fd0'), auto(6.5, '#b48ad0'), auto(10.5, '#f08a3c')
        ],
        gens: [[-9, -9, 'chemise'], [12, -7, 'blouse', -1.5], [4, -9, 'blouse', 1.5], [-7, 6.6, 'blouse']]
    })
};

// Peut-on se tenir là ? Dans le lieu, et à distance de tout ce qui est posé (sa voiture comprise)
export function libreDans(lieu) {
    const obstacles = lieu.voiture ? [...lieu.objets, lieu.voiture] : lieu.objets;
    const { x0, x1, z0, z1 } = lieu.bornes || BORNES;
    return (x, z) => x > x0 && x < x1 && z > z0 && z < z1
        && !obstacles.some((c) => x > c.x0 - RAYON && x < c.x1 + RAYON && z > c.z0 - RAYON && z < c.z1 + RAYON);
}
