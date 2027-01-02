// Le local de l’union locale et celui de l’union départementale, vus de dessus : les bureaux en haut,
// la salle de la commission exécutive et l’accueil en bas, le couloir au milieu. En mètres.

const o = (quoi, x0, z0, x1, z1) => ({ quoi, x0, z0, x1, z1 });
const mur = (x0, z0, x1, z1) => o('mur', x0, z0, x1, z1);
const SOLS = { sg: ['#f4d9d6', 'montage'], tresorier: ['#dcefdc', 'bureaux'], secretariat: ['#e2dcf4', 'bureaux'], formation: ['#f7e1c4', 'nettoyage'], local: ['#f3ddd2', 'montage'], ce: ['#d5e8f7', 'montage'], accueil: ['#f3e6cb', 'nettoyage'] };

// Des murs percés : chaque pièce a sa porte sur le couloir, et l’accueil donne sur la rue
function murs(x0, x1, haut, bas, porte) {
    const liste = [
        mur(x0 - 0.6, -12.6, x1 + 0.6, -12), mur(x0 - 0.6, -12, x0, 10), mur(x1, -12, x1 + 0.6, 10),
        mur(x0 - 0.6, 10, porte - 2.2, 10.6), mur(porte + 2.2, 10, x1 + 0.6, 10.6)
    ];
    for (const [bords, z, de, a] of [[haut, -2.6, -12, -2.6], [bas, 1, 1.6, 10]]) {
        for (const [g, d] of bords) {
            const milieu = (g + d) / 2;
            liste.push(mur(g, z, milieu - 2, z + 0.6), mur(milieu + 2, z, d, z + 0.6));
        }
        for (const [g] of bords.slice(1)) liste.push(mur(g - 0.3, de, g + 0.3, a));
    }
    return liste;
}

const zone = (id, nom, x0, z0, x1, z1) => ({ id, nom, x0, z0, x1, z1, sol: SOLS[id][0], motif: SOLS[id][1], point: { x: (x0 + x1) / 2, z: id === 'ce' || id === 'accueil' ? z0 + 2 : z1 - 2 } });
const personne = (piece, portrait, role, x, z, elle, yaw = 0) => ({ piece, portrait, role, x, z, elle, yaw });
// Le mobilier d’un bureau, d’après son bord gauche et sa largeur
const bureau = (g, l, classeur = 'armoire') => [o('bureau', g + l / 2 - 2, -8.6, g + l / 2 + 2, -6.8), o('affichage', g + 1.2, -11.4, g + 4.4, -10.8), o(classeur, g + l - 2.4, -11.6, g + l - 0.6, -9.4)];
const DEHORS = [o('banc', -13, 13, -10, 14.2), o('poteau', -2, 13.4, -1.6, 13.8)];

export const LOCAUX = {
    // Le local de la section, dans l’entreprise : une seule pièce, et tout le matériel
    section: {
        nom: 'Le local syndical CGT', bornes: { x0: -14, x1: 14, z0: -15, z1: 17 }, porte: 0, monte: 5,
        arrivee: { x: 0, z: 8.2 },
        zones: [zone('local', 'Local syndical CGT', -10, -12, 10, 10)],
        objets: [
            mur(-10.6, -12.6, 10.6, -12), mur(-10.6, -12, -10, 10), mur(10, -12, 10.6, 10), mur(-10.6, 10, -2.2, 10.6), mur(2.2, 10, 10.6, 10.6),
            o('banderole', -4.4, -7.8, 2.8, -7.2), o('drapeau', -8.4, -7.8, -7.8, -7.2), o('drapeau', 3.4, -7.8, 4, -7.2),
            o('imprimante', -9.2, -4.6, -6.2, -2.6), o('tracts', -3.6, -3.6, 3, -1.4), o('ordinateur', 5.4, -1.8, 9, 0),
            o('affichage', -9.4, 1.4, -6.2, 2), o('reunion', -4, 2, 2.4, 4.2), o('casiers', 8, 2.4, 9.6, 5),
            // Posé sur la table de réunion, au milieu : nul bouton de l’écran ne le cache
            o('reperes', -2.4, 2.6, 0.8, 4.25),
            o('gilets', -9.2, 6, -6.2, 6.8), o('megaphone', -5, 7.6, -3.2, 9), o('cafe', 3.6, 7.6, 5.2, 9)
        ],
        places: {}, visiteurs: []
    },
    ul: {
        nom: 'Union locale de Valmerande', bornes: { x0: -20, x1: 20, z0: -15, z1: 17 }, porte: 7,
        arrivee: { x: 7, z: 8.4 },
        zones: [
            zone('sg', 'Secrétaire générale', -16, -12, -5, -2), zone('tresorier', 'Trésorier', -5, -12, 5, -2), zone('formation', 'Formation', 5, -12, 16, -2),
            zone('ce', 'Salle de la CE', -16, 1, -1, 10), zone('accueil', 'Permanence', -1, 1, 16, 10)
        ],
        objets: [
            ...murs(-16, 16, [[-16, -5], [-5, 5], [5, 16]], [[-16, -1], [-1, 16]], 7),
            ...bureau(-16, 11), ...bureau(-5, 10, 'casiers'), ...bureau(5, 11),
            o('reunion', -12, 4.6, -5, 6.8), o('affichage', -15, 2.4, -11.8, 3), o('cafe', -3.4, 7.6, -1.8, 9.2),
            o('banc', 12, 7.6, 15, 8.8), o('bureau', 10, 3.4, 13.4, 5), o('bac', 0.2, 7.8, 2.2, 9.2),
            ...DEHORS
        ],
        places: {
            Martine: personne('sg', 'ul_martine', 'Secrétaire générale', -10.5, -5.6, true),
            Alain: personne('tresorier', 'ul_alain', 'Trésorier', 0, -5.6, false),
            Nassima: personne('formation', 'ul_nassima', 'Responsable de la formation', 10.5, -5.6, true),
            Yvan: personne('ce', 'ul_yvan', 'Membre de la commission exécutive', -8.5, 8.4, false, 3.1),
            Josiane: personne('accueil', 'ul_josiane', 'À la permanence', 11.6, 6.4, true)
        },
        visiteurs: [{ x: 4, z: 4 }, { x: 6.5, z: 5.5 }, { x: 2.5, z: 5.8 }, { x: 9, z: 7.6 }, { x: 14.4, z: 3.4 }]
    },
    ud: {
        nom: 'Union départementale de la Vallonne', bornes: { x0: -22, x1: 22, z0: -15, z1: 17 }, porte: 9,
        arrivee: { x: 9, z: 8.4 },
        zones: [
            zone('sg', 'Secrétaire général', -18, -12, -9, -2), zone('tresorier', 'Trésorier', -9, -12, 0, -2),
            zone('secretariat', 'Secrétariat', 0, -12, 9, -2), zone('formation', 'Formation', 9, -12, 18, -2),
            zone('ce', 'Salle de la CE', -18, 1, 0, 10), zone('accueil', 'Accueil', 0, 1, 18, 10)
        ],
        objets: [
            ...murs(-18, 18, [[-18, -9], [-9, 0], [0, 9], [9, 18]], [[-18, 0], [0, 18]], 9),
            ...bureau(-18, 9), ...bureau(-9, 9, 'casiers'), ...bureau(0, 9, 'casiers'), ...bureau(9, 9),
            o('reunion', -14, 4.6, -5, 6.8), o('affichage', -17, 2.4, -13.8, 3),
            o('banc', 14, 7.6, 17, 8.8), o('bureau', 12, 3.4, 15.4, 5), o('bac', 1.2, 7.8, 3.2, 9.2), o('cafe', -2.4, 7.6, -0.8, 9.2),
            ...DEHORS
        ],
        places: {
            Bruno: personne('sg', 'ud_bruno', 'Secrétaire général', -13.5, -5.6, false),
            Joël: personne('tresorier', 'ud_joel', 'Trésorier', -4.5, -5.6, false),
            Christine: personne('secretariat', 'ud_christine', 'Secrétaire administrative', 4.5, -5.6, true),
            Farida: personne('formation', 'ud_farida', 'Formation syndicale', 13.5, -5.6, true),
            Malika: personne('ce', 'ud_malika', 'Membre de la commission exécutive', -10, 8.4, true, 3.1)
        },
        visiteurs: [{ x: 5, z: 4 }, { x: 7.5, z: 5.5 }, { x: 3.5, z: 5.8 }, { x: 11, z: 7.6 }, { x: 16.4, z: 3.4 }]
    }
};

// Dans quelle pièce attend la personne d’une demande
export const piecesDe = (lieu, demande) => lieu.places[demande.qui]?.piece || (demande.permanence ? 'accueil' : 'ce');
