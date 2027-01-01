// Le parking : à la relève, on s'y attarde et on parle. On rejoint la discussion, ou on la laisse filer.

export const PARKING = { x0: -24.4, x1: -9.8, z0: 20.8, z1: 31.8 };
export const PRES_DU_PARKING = { x: -17, z: 29, nom: 'Discussion sur le parking' };

const PREMIERE = 70;     // secondes de jeu avant la première discussion
export const DEPART_PARKING = () => ({ dans: PREMIERE, reste: 0, n: 0 });
const ENTRE = 120;       // puis d'une relève à l'autre
export const DUREE = 60; // après, chacun est parti en voiture

const HUMEURS = [['fermé', 'fermée'], ['sur la réserve', 'sur la réserve'], ['attentif', 'attentive'], ['ouvert', 'ouverte']];

// Qui l'on croise, ce qui se dit en deux temps, et trois façons de répondre à chaque fois :
// écouter (bon), botter en touche (tiède), braquer (froid)
const DISCUSSIONS = [
    {
        nom: 'Sonia', qui: 'sympa_elle2', caractere: 'Pressée, ses clés à la main.',
        dit: '« Mon planning a encore changé hier soir pour ce matin. Et les gosses, qui les garde ? »',
        reponses: ['Ça arrive à combien d’entre vous ? On le note, et on regarde ce que dit l’accord.', 'Je te laisse un tract, tout est expliqué dedans.', 'Avec ta carte, on aurait pu t’aider.'],
        relance: '« Noter, noter… La dernière fois, ça n’a rien donné. »',
        ensuite: ['Cette fois on le porte à plusieurs, et je te dis ce qu’on nous répond.', 'On verra bien ce qu’on peut faire.', 'La dernière fois, vous n’avez pas été assez à suivre.']
    },
    {
        nom: 'Farid', qui: 'sympa_il1', caractere: 'Inquiet, il parle à voix basse.',
        dit: '« Il paraît qu’ils vont supprimer des postes. Quelqu’un sait quelque chose ? »',
        reponses: ['Je ne sais pas encore. On pose la question par écrit, et je reviens te dire la réponse.', 'On verra bien, ne t’en fais pas.', 'Oui, c’est sûr. Il faut tout arrêter demain !'],
        relance: '« Et s’ils répondent à côté, comme d’habitude ? »',
        ensuite: ['On compare avec ce que chacun voit dans son service, et on décide ensemble de la suite.', 'Alors on reposera la question.', 'Tu te poses trop de questions.']
    },
    {
        nom: 'Manon', qui: 'sympa_elle0', caractere: 'Fatiguée, elle a de la route à faire.',
        dit: '« Avec l’essence, une journée de paie par semaine part dans les trajets. »',
        reponses: ['Qui fait la même route ? Les frais de transport, ça se réclame à plusieurs.', 'C’est pareil pour tout le monde, hélas.', 'On l’a déjà écrit, tu n’as pas lu notre tract ?'],
        relance: '« Je dois être la seule à venir d’aussi loin. »',
        ensuite: ['Demande autour de toi, tu n’es sûrement pas la seule. Et je t’accompagne.', 'C’est bien possible.', 'Il fallait habiter plus près.']
    },
    {
        nom: 'Serge', qui: 'sympa_il2', caractere: 'Méfiant, il en a vu passer.',
        dit: '« Votre syndicat, à quoi il sert ? Ça ne changera rien. »',
        reponses: ['Et toi, qu’est-ce que tu changerais en premier ?', 'Viens voir, on a un local et des tracts.', 'Alors ne viens pas te plaindre après.'],
        relance: '« Les horaires, tiens. Mais vous allez encore faire des réunions. »',
        ensuite: ['On part de tes horaires : dix minutes ici, et tu me racontes.', 'Les réunions, c’est important.', 'Sans réunions on n’obtient rien, c’est comme ça.']
    },
    {
        nom: 'Aline', qui: 'sympa_elle1', caractere: 'Agacée, elle regarde sa montre.',
        dit: '« Encore une heure de plus aujourd’hui. Elle ne sera pas payée, comme la semaine dernière. »',
        reponses: ['Note tes heures, et demande autour de toi : à plusieurs, ça se réclame.', 'Ils n’ont pas le droit, c’est tout.', 'Pourquoi tu acceptes, aussi ?'],
        relance: '« Et si on me le reproche ? »',
        ensuite: ['On le demande à plusieurs, pas avec ton nom tout seul.', 'Ils ne devraient pas.', 'Il faut un peu de courage.']
    },
    {
        nom: 'Denis', qui: 'sympa_il0', caractere: 'Les chaussures pleines de boue.',
        dit: '« Des places réservées vides toute la journée, et nous on se gare dans la boue. »',
        reponses: ['Vous êtes combien à chercher une place ? C’est petit, mais ça se gagne ensemble.', 'Arrive plus tôt, tu en auras une.', 'Le parking, ce n’est pas l’affaire d’un syndicat.'],
        relance: '« Pour des places de parking, les gens ne vont pas bouger. »',
        ensuite: ['On leur demande. Si ça les agace tous les matins, c’est déjà un début.', 'Peut-être, on verra.', 'Alors tant pis pour la boue.']
    }
];

const NOTES = { bon: 1, tiede: 0, froid: -1 };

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

    // La conversation se joue comme avec les collègues : la personne en face s'ouvre ou se ferme
    discussionParking() {
        const k = this.parking, numero = k.n;
        const parti = () => this.info('Le parking s’est vidé', 'Chacun est monté dans sa voiture. Il y aura d’autres relèves.');
        if (!this.parkingOuvert()) return parti();
        const d = DISCUSSIONS[(numero - 1) % DISCUSSIONS.length];
        const elle = d.qui.startsWith('sympa_elle');
        let temps = 0, humeur = 1, chaleur = 0, dit = '';
        const fil = [];
        const partir = () => { k.reste = 0; };
        const jouer = (ligne, reponses) => {
            const rang = temps;
            const choix = this.melanger(['bon', 'tiede', 'froid'].map((id, i) => ({ id, dis: reponses[i] })));
            return {
                genre: 'dialogue',
                titre: `${d.nom} — sur le parking`,
                texte: ligne,
                sousTexte: dit ? `Rémi : « ${dit} »` : 'Ici, pas de chef pour écouter.',
                scene: {
                    qui: d.qui, nom: d.nom, lieu: 'Sur le parking', caractere: d.caractere,
                    humeur, elle, dispose: HUMEURS[humeur][elle ? 1 : 0],
                    pause: null, pauseMax: 0, ligne, fil: fil.slice(-1), mots: {}, notes: NOTES
                },
                choix: choix.map((c) => ({ id: c.id, label: `« ${c.dis} »` })),
                suite: ([c]) => {
                    const o = choix.find((x) => x.id === c);
                    // Une réponse déjà donnée, ou une relève passée : rien ne se rejoue
                    if (!o || rang !== temps || k.n !== numero) return null;
                    temps++;
                    chaleur += NOTES[c];
                    humeur = Math.max(0, Math.min(3, humeur + NOTES[c]));
                    fil.push({ moi: false, t: ligne }, { moi: true, t: o.dis });
                    dit = o.dis;
                    if (c === 'froid') {
                        partir();
                        this.noterErreur('Sur le parking, une réponse qui braque : la personne monte dans sa voiture.', 'ecouter');
                        this.changer({ confiance: -3 });
                        return this.info('La portière claque', `${d.nom} démarre sans un mot de plus. Il faudra s’y prendre autrement.`);
                    }
                    if (rang === 0) return jouer(d.relance, d.ensuite);
                    partir();
                    if (chaleur >= 2) {
                        this.changer({ confiance: 2 });
                        this.reperer('parking', d.nom);
                        return this.info('On reste à parler', `La discussion dure encore un quart d’heure. ${d.nom} demande quand tu repasses.`);
                    }
                    if (chaleur === 1) {
                        this.changer({ confiance: 1 });
                        return this.info('Un premier contact', `${d.nom} hoche la tête avant de démarrer. À revoir.`);
                    }
                    return this.info('La discussion tourne court', 'Un haussement d’épaules, puis les voitures démarrent.');
                }
            };
        };
        return jouer(d.dit, d.reponses);
    }
};
