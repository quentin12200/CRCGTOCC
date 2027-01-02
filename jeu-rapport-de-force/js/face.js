// Toute conversation avec quelqu’un se joue face à face : on voit son visage, et si la personne
// s’ouvre ou se ferme. Ce module pose ce visage sur des fenêtres écrites sans lui.

const HUMEURS = [['fermé', 'fermée'], ['sur la réserve', 'sur la réserve'], ['attentif', 'attentive'], ['ouvert', 'ouverte']];
// Ce que chaque réponse fait à la personne en face. Les autres ne la bougent pas
const SENS = { oui: 1, bon: 1, carte: 1, faits: 1, question: 1, droit: 1, rester: 1, esquive: -1, esquive2: -1, faux1: -1, faux2: -1, insister: -1, colere: -1, retour: -1, ceder: -1,
    accueil: 1, seul: -1, consulter: 1, chiffres: 1, terrain: 1, partage: 1, mandat: 1, menace: -1, plier: -1 };
const borner = (n) => Math.max(0, Math.min(3, n));

// Un visage tiré du prénom : le même d’une fois à l’autre
export const gens = (nom, elle) => `gens:${elle ? 'f' : 'h'}:${nom}`;

export const CHEF = { qui: 'chef', nom: 'Le chef', elle: false, caractere: 'Sûr de lui', lieu: 'Dans l’atelier' };
export const DIRECTION = { qui: 'direction', nom: 'La direction', elle: true, caractere: 'Ne lâche rien pour rien', lieu: 'Au bureau de la direction' };

// Qui parle pour un service quand on va à sa rencontre
const PORTE_PAROLE = {
    gardiennage: ['Moussa', false], maintenance: ['Régis', false], nettoyage: ['Zohra', true], bureaux: ['Pauline', true],
    nuit: ['Franck', false], montage: ['Djamila', true], logistique: ['Ludovic', false]
};
export function duService(zone) {
    const [nom, elle] = PORTE_PAROLE[zone.id] || ['Dominique', false];
    return { qui: gens(nom, elle), nom, elle, caractere: 'Parle pour les autres', lieu: zone.nom };
}

// La fiche et toutes ses suites, avec le visage. Une fiche qui a déjà sa scène n’est pas touchée
export function faceAFace(fiche, qui, humeur = 1, dit = []) {
    // « sansVisage » : la suite n’est plus une conversation (un cahier à remplir, une table de chiffres)
    if (!fiche || fiche.scene || fiche.sansVisage) return fiche;
    const ligne = fiche.texte || '';
    const { suite, choix } = fiche;
    return {
        ...fiche,
        scene: {
            qui: qui.qui, nom: qui.nom, lieu: qui.lieu, caractere: qui.caractere,
            humeur, elle: qui.elle, dispose: HUMEURS[humeur][qui.elle ? 1 : 0],
            pause: null, pauseMax: 0, ligne, fil: dit, mots: {}, notes: {}
        },
        suite: suite && ((ids) => {
            const c = choix.find((x) => x.id === ids[0]);
            // Ce qu’on vient de dire reste au-dessus de sa réponse
            const repris = c?.label.startsWith('«') ? [{ moi: true, t: c.label }] : [];
            return faceAFace(suite(ids), qui, borner(humeur + (SENS[ids[0]] || 0)), repris);
        })
    };
}
