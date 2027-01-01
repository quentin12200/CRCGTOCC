// Le parking : à la relève, on s'y attarde et on parle. On rejoint la discussion, ou on la laisse filer.

export const PARKING = { x0: -24.4, x1: -9.8, z0: 20.8, z1: 31.8 };
export const PRES_DU_PARKING = { x: -17, z: 29, nom: 'Discussion sur le parking' };

const PREMIERE = 70;     // secondes de jeu avant la première discussion
export const DEPART_PARKING = () => ({ dans: PREMIERE, reste: 0, n: 0 });
const ENTRE = 120;       // puis d'une relève à l'autre
export const DUREE = 60; // après, chacun est parti en voiture

// Ce qui se dit, et trois façons d'y répondre : écouter, botter en touche, braquer
const SUJETS = [
    ['« Mon planning a encore changé hier soir pour ce matin. Et les gosses, qui les garde ? »',
        'Ça arrive à combien d’entre vous ? On le note, et on regarde ce que dit l’accord.',
        'Je vous laisse un tract, tout est expliqué dedans.', 'Avec ta carte, on aurait pu t’aider.'],
    ['« Il paraît qu’ils vont supprimer des postes. Quelqu’un sait quelque chose ? »',
        'Je ne sais pas encore. On pose la question par écrit, et je reviens vous dire la réponse.',
        'On verra bien, ne vous en faites pas.', 'Oui, c’est sûr. Il faut tout arrêter demain !'],
    ['« Avec l’essence, une journée de paie par semaine part dans les trajets. »',
        'Qui fait la même route ? Les frais de transport, ça se réclame à plusieurs.',
        'C’est pareil pour tout le monde, hélas.', 'On l’a déjà écrit, tu n’as pas lu notre tract ?'],
    ['« Votre syndicat, à quoi il sert ? Ça ne changera rien. »',
        'Et toi, qu’est-ce que tu changerais en premier ?',
        'Viens voir, on a un local et des tracts.', 'Alors ne viens pas te plaindre après.'],
    ['« Encore une heure de plus aujourd’hui. Elle ne sera pas payée, comme la semaine dernière. »',
        'Note tes heures, et demande autour de toi : à plusieurs, ça se réclame.',
        'Ils n’ont pas le droit, c’est tout.', 'Pourquoi tu acceptes, aussi ?'],
    ['« Des places réservées vides toute la journée, et nous on se gare dans la boue. »',
        'Vous êtes combien à chercher une place ? C’est petit, mais ça se gagne ensemble.',
        'Arrive plus tôt, tu en auras une.', 'Le parking, ce n’est pas l’affaire d’un syndicat.']
];

export const PARKING_REGLES = {
    parkingOuvert() { return this.parking.reste > 0; },

    suivreParking(dt) {
        const k = this.parking;
        if (k.reste > 0) { k.reste -= dt; return; }
        if ((k.dans -= dt) > 0) return;
        k.dans = ENTRE;
        k.reste = DUREE;
        k.n++;
        this.annoncer('🅿️ C’est la relève : ça discute sur le parking.', 'bien');
    },

    discussionParking() {
        const k = this.parking, numero = k.n;
        const parti = () => this.info('Le parking s’est vidé', 'Chacun est monté dans sa voiture. Il y aura d’autres relèves.');
        if (!this.parkingOuvert()) return parti();
        const [texte, bon, tiede, froid] = SUJETS[(numero - 1) % SUJETS.length];
        let repondu = false;
        return {
            genre: 'dialogue',
            titre: 'Sur le parking, à la relève',
            texte,
            sousTexte: 'Ici, pas de chef pour écouter.',
            choix: this.melanger([['bon', bon], ['tiede', tiede], ['froid', froid]].map(([id, dis]) => ({ id, label: `« ${dis} »` }))),
            suite: ([c]) => {
                if (repondu || k.n !== numero) return null;
                repondu = true;
                k.reste = 0;
                if (c === 'bon') {
                    this.changer({ confiance: 2 });
                    this.reperer('parking');
                    return this.info('On reste à parler', 'La discussion dure encore un quart d’heure. Plusieurs te demandent quand tu repasses.');
                }
                if (c === 'froid') {
                    this.changer({ confiance: -3 });
                    return this.info('Les portières claquent', 'Le ton retombe, et chacun rentre chez soi. Il faudra s’y prendre autrement.');
                }
                return this.info('La discussion tourne court', 'Un hochement de tête, puis les voitures démarrent.');
            }
        };
    }
};
