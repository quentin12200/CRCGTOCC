// La première fois que les collègues se réunissent sur le temps de travail, la direction retient
// l'heure sur la paie. Nombreux, on va tous au bureau du patron ; sinon, cela va au cahier.
import { SEUIL_SYNDICAT } from './vie.js';
import { faceAFace, DIRECTION } from './face.js';

const DELAI = 25;      // secondes de jeu entre l'assemblée et la fiche de paie
const RAPPEL = 60;     // fiche refermée sans réponse : elle revient
export const HEURES = 'le remboursement des heures d’assemblée';

export const RETENUE = {
    assembleeTenue() { if (!this.retenue) this.retenue = { dans: DELAI, vue: false, regle: null }; },

    retenuePrete() { return !!this.retenue && !this.retenue.regle && this.retenue.dans <= 0; },

    ficheRetenue() {
        const r = this.retenue;
        r.dans = RAPPEL;
        if (!r.vue) { r.vue = true; this.changer({ confiance: -4 }); }
        const assez = this.adherents >= SEUIL_SYNDICAT;
        return faceAFace({
            genre: 'patron',
            titre: 'La direction retient l’heure d’assemblée',
            texte: 'Sur les fiches de paie, le temps passé à l’assemblée a disparu. « Vous n’étiez pas à votre poste. » Dans les ateliers, ça grogne.',
            sousTexte: `Syndiqué·es : ${this.adherents}`,
            choix: [
                { id: 'bureau', bon: assez, label: 'On va tous dans le bureau du patron', detail: 'Demander ensemble le paiement des heures.', bloque: assez ? null : `Pas encore assez nombreux (${this.adherents}/${SEUIL_SYNDICAT} syndiqué·es)` },
                { id: 'cahier', bon: !assez, label: 'Mettre le remboursement au cahier revendicatif', detail: 'Il sera réclamé avec le reste.' }
            ],
            suite: ([c]) => {
                if (r.regle) return null;
                if (c === 'bureau' && this.adherents >= SEUIL_SYNDICAT) {
                    r.regle = 'payee';
                    this.changer({ confiance: 9, interne: 4, opinion: 2, pression: -3 });
                    this.effets.push({ type: 'delegation' });
                    return this.info('Les heures sont payées', 'Le bureau du patron ne peut pas contenir tout le monde. La direction recule : les heures seront payées.');
                }
                if (c !== 'cahier') return null;
                r.regle = 'cahier';
                this.changer({ confiance: 1 });
                return this.info('C’est noté', 'Le remboursement des heures ira au cahier revendicatif, à réclamer quand le rapport de force sera là.');
            }
        }, DIRECTION, 0);
    }
};
