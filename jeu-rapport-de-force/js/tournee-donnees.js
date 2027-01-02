// Les gens des trois établissements et ce qu’ils disent. Noms inventés ; propositions à relire
// avec l’union locale. Dans chaque liste : ce que dit la personne, la réponse qui ouvre,
// la réponse tiède, puis celle qui braque. « i » : la silhouette dans sites-donnees.js.

const qui = (site, i, id, nom, role, elle, reste) => ({ site, i, id, nom, role, elle, portrait: `t_${id}`, ...reste });

export const PERSONNES = [
    // ---------- La clinique : les heures en plus ----------
    qui('clinique', 0, 'nadege', 'Nadège', 'Aide-soignante', true, {
        caractere: 'Elle parle en refaisant un lit.',
        temps: [
            ['« Je finis à 15 h sur le planning. Je pars à 16 h, presque tous les jours. »', 'Et qu’est-ce qui te retient après 15 h ?', 'C’est partout pareil dans la santé.', 'Il faut apprendre à partir à l’heure.'],
            ['« La transmission. Si je pars, les patients en pâtissent. Et l’heure n’est écrite nulle part. »', 'Une heure travaillée se paie ou se récupère, et c’est à l’employeur de suivre le temps de travail. Tu peux aussi tout noter.', 'Tu devrais en parler à la cadre.', 'Si tu ne la déclares pas, c’est cadeau.'],
            ['« Toute seule, je ne vais pas réclamer. »', 'On note à plusieurs pendant un mois, et on porte les relevés ensemble.', 'On en parlera un jour au CSE.', 'Alors ne te plains pas.']
        ],
        demande: 'Que chaque heure faite en plus soit notée, puis payée ou récupérée',
        adhesion: ['« La carte… Mon mari dit que ça me fera mal voir. »', 'Se syndiquer est un droit, et personne n’a à le savoir sans toi. Qu’est-ce qui l’inquiète ?', 'Réfléchis encore.', 'Ton mari ne travaille pas ici.']
    }),
    qui('clinique', 1, 'tony', 'Tony', 'Infirmier', false, {
        caractere: 'Il regarde son téléphone, inquiet.',
        temps: [
            ['« Troisième appel sur un repos ce mois-ci. »', 'Qu’est-ce que ça change chez toi, quand le téléphone sonne ?', 'C’est le métier, non ?', 'Tu n’as qu’à ne pas répondre.'],
            ['« Si je dis non, ce sont les collègues qui trinquent. »', 'Un repos, c’est fait pour se reposer : refuser n’est pas lâcher l’équipe. Le manque de remplaçants, c’est à la direction de le régler.', 'Réponds une fois sur deux.', 'Les collègues s’arrangeront.'],
            ['« Et on fait quoi, alors ? »', 'On compte les rappels du service et on demande un planning tenu et des remplaçants.', 'On verra au prochain planning.', 'Rien, on ne change pas une clinique.']
        ],
        demande: 'Des plannings tenus, sans rappels sur les repos',
        adhesion: ['« Vous, les syndicats, vous passez quand il y a des élections. »', 'Alors viens vérifier : la réunion est ouverte, et tu nous diras ce qui manque.', 'Pas seulement, je t’assure.', 'C’est facile de critiquer.']
    }),
    qui('clinique', 2, 'awa', 'Awa', 'Infirmière de nuit', true, {
        caractere: 'Les yeux cernés, elle chuchote.',
        temps: [
            ['« La nuit, je suis seule pour vingt-huit lits. »', 'Qu’est-ce qui te fait le plus peur, ces nuits-là ?', 'La nuit, c’est plus calme quand même.', 'C’est toi qui as choisi la nuit.'],
            ['« Et on ne me parle jamais de repos compensateur. »', 'Le travail de nuit ouvre droit à des contreparties, en repos, et à un suivi par la médecine du travail. On vérifie ta fiche de paie et l’accord.', 'Regarde sur internet.', 'Tu as déjà la prime, non ?'],
            ['« Personne de jour ne sait ce qu’on vit. »', 'On vient à la relève, et la nuit aura sa ligne dans le cahier.', 'Envoie un mail au syndicat.', 'La nuit, on ne peut pas venir.']
        ],
        demande: 'Les contreparties du travail de nuit, et ne plus être seule',
        adhesion: ['« Vos réunions sont à 14 h. Moi, je dors. »', 'Tu as raison : on en fera une à la relève, et on t’écrit le compte rendu.', 'On essaiera d’y penser.', 'Tu peux bien te lever une fois.']
    }),
    qui('clinique', 3, 'pascal', 'Pascal', 'Agent de service de nuit', false, {
        caractere: 'Il pousse son chariot sans s’arrêter.',
        temps: [
            ['« La relève, c’est sur mon temps. Personne ne l’a jamais comptée. »', 'Ça te prend combien, chaque matin ?', 'Un quart d’heure, ce n’est pas la mort.', 'Pars sans rien dire à personne.'],
            ['« Vingt minutes. On me dit que c’est de la conscience professionnelle. »', 'Passer les consignes, c’est travailler : ce temps compte. Sur un an, ça fait des journées entières.', 'C’est vrai que c’est discutable.', 'La conscience, ça ne se paie pas.'],
            ['« Je suis le seul agent à le dire. »', 'On demande aux autres de nuit, et on porte la relève ensemble.', 'Si d’autres se plaignent, fais signe.', 'Alors laisse tomber.']
        ],
        demande: 'La relève comptée dans le temps de travail',
        adhesion: ['« Un pour cent de ma paie, c’est des courses en moins. »', 'La cotisation se calcule sur ton salaire, et elle est en partie déduite des impôts. C’est elle qui nous rend libres.', 'Tu donnes ce que tu veux.', 'Un café par jour, ne pleure pas.']
    }),
    qui('clinique', 4, 'lucie', 'Lucie', 'Accueil, syndiquée', true, {
        syndiquee: true,
        mot: '« Ici, tout le monde fait des heures en plus. Commence par les soins, et reviens : les gens se souviennent de qui est repassé. »'
    }),
    qui('clinique', 5, 'visiteur', 'Un visiteur', 'Venu voir sa mère', false, {
        mot: '« Moi ? Je viens voir ma mère. Les dames courent tellement que je n’ose rien demander. »'
    }),

    // ---------- La résidence : il manque du monde ----------
    qui('residence', 0, 'berenice', 'Bérénice', 'Aide-soignante', true, {
        caractere: 'Essoufflée, elle s’adosse au mur.',
        temps: [
            ['« Deux pour trente résidents, ce matin. »', 'Qu’est-ce que vous n’arrivez plus à faire ?', 'On manque de monde partout.', 'Organisez-vous mieux.'],
            ['« Les toilettes à la chaîne. Monsieur Albert a déjeuné à 11 h. J’ai honte. »', 'Ce n’est pas ta faute. La charge de travail est un risque : il doit figurer dans le document unique, et les élu·es peuvent s’en saisir.', 'Tu fais de ton mieux.', 'Si tu as honte, change de métier.'],
            ['« Et on demande quoi ? »', 'Une personne de plus le matin : on écrit ce qui n’est pas fait, jour par jour, avec les collègues.', 'Des moyens, comme toujours.', 'De travailler plus vite.']
        ],
        demande: 'Une personne de plus aux soins le matin',
        adhesion: ['« Si je me syndique, la directrice ne renouvellera pas ma sœur. »', 'La discrimination syndicale est interdite, et ton adhésion reste entre nous. On avance à ton rythme.', 'C’est un risque, oui.', 'Tu dois penser à toi, pas à ta sœur.']
    }),
    qui('residence', 1, 'cyril', 'Cyril', 'Aide-soignant', false, {
        caractere: 'Il vérifie la porte avant de parler.',
        temps: [
            ['« Quand une résidente tombe la nuit, je suis seul pour la relever. »', 'Comment tu fais, quand ça arrive ?', 'Appelle les pompiers.', 'Il faut te muscler.'],
            ['« Je me débrouille. Mon dos, lui, ne se débrouille plus. »', 'L’employeur doit protéger ta santé. Chaque chute et chaque douleur se déclare, ça fait des preuves.', 'Fais attention à toi.', 'Tout le monde a mal au dos.'],
            ['« Déclarer, on me regarde de travers. »', 'On le fait à plusieurs, et on demande un binôme ou du matériel de transfert.', 'Garde un carnet pour toi.', 'Alors serre les dents.']
        ],
        demande: 'Ne plus être seul la nuit, et du matériel pour relever',
        adhesion: ['« J’ai déjà eu la carte ailleurs. Personne ne m’a jamais rappelé. »', 'C’est un vrai défaut. Ici, tu auras un contact précis, et une réunion le mois prochain.', 'Ce n’était pas nous.', 'Tu n’avais qu’à appeler.']
    }),
    qui('residence', 2, 'fatima', 'Fatima', 'Cuisine', true, {
        caractere: 'Elle ne lâche pas sa louche.',
        temps: [
            ['« Soixante repas, et ma collègue pas remplacée depuis trois semaines. »', 'Qu’est-ce qui saute, quand tu es seule ?', 'Ça va bien finir par s’arranger.', 'Faites des plats plus simples.'],
            ['« Ma pause. Et le nettoyage, je le finis après l’heure. »', 'La pause est un droit, et l’heure en plus se paie. L’absence d’une collègue ne doit pas retomber sur toi.', 'Prends-la quand tu peux.', 'Les résidents passent avant ta pause.'],
            ['« La directrice dit qu’on ne trouve personne. »', 'On demande par écrit un remplacement à chaque absence, et ce qui est fait pour recruter.', 'Elle a peut-être raison.', 'Alors propose une amie.']
        ],
        demande: 'Un remplacement à chaque absence en cuisine',
        adhesion: ['« Je ne lis pas bien le français. Vos papiers, je n’y comprends rien. »', 'On en parle ensemble, de vive voix, et tu poses toutes tes questions.', 'Demande à tes enfants.', 'Il faudrait prendre des cours.']
    }),
    qui('residence', 3, 'jocelyne', 'Jocelyne', 'Lingerie', true, {
        caractere: 'Elle plie sans lever la tête.',
        temps: [
            ['« Les sacs de linge font vingt kilos, et le chariot a une roue morte. »', 'Depuis quand la roue est cassée, et à qui tu l’as dit ?', 'Le matériel, c’est toujours long.', 'Fais deux voyages.'],
            ['« Depuis Noël. Trois fois. »', 'Trois signalements, c’est un dossier : l’employeur doit fournir un matériel en état. On l’écrit et on date.', 'Redis-le une quatrième fois.', 'Ça ne changera rien.'],
            ['« Pour une roue, vous allez déranger le CSE ? »', 'Ton dos vaut une réunion. On y porte la roue et le poids des sacs.', 'Si on a le temps.', 'C’est vrai que c’est petit.']
        ],
        demande: 'Un matériel en état à la lingerie',
        adhesion: ['« Je pars en retraite dans quatre ans. À quoi bon ? »', 'Quatre ans, c’est long, et la retraite se prépare maintenant. Les retraité·es ont aussi leur place à la CGT.', 'Comme tu veux.', 'C’est sûr, pense aux jeunes.']
    }),
    qui('residence', 4, 'albert', 'Monsieur Albert', 'Résident', false, {
        mot: '« Vous cherchez les filles ? Elles courent toute la journée. Avant, elles s’asseyaient cinq minutes avec moi. »'
    }),

    // ---------- L’aide à domicile : les trajets ----------
    qui('domicile', 0, 'mireille', 'Mireille', 'Planning', true, {
        tours: [1, 2],
        caractere: 'Le combiné coincé contre l’épaule.',
        temps: [
            ['« On m’engueule des deux côtés : les familles et les filles. »', 'Qu’est-ce qui te coince quand tu fais les tournées ?', 'C’est un poste ingrat.', 'C’est toi qui fais les plannings, assume.'],
            ['« Le logiciel compte cinq minutes entre deux maisons. Il en faut vingt. »', 'Le trajet entre deux interventions qui se suivent est du temps de travail. Avec les vrais temps, tu as de quoi discuter avec la direction.', 'Mets-en dix, personne ne verra.', 'Dis aux filles de rouler plus vite.'],
            ['« Si je le dis, on dira que je ne sais pas faire. »', 'On le porte au nom du syndicat, avec les relevés des collègues.', 'Essaie d’en toucher un mot.', 'Alors ne dis rien.']
        ],
        demande: 'Des tournées faites avec les vrais temps de trajet',
        adhesion: ['« Je suis au bureau. Les filles vont croire que je les surveille. »', 'Vous êtes prises dans le même logiciel. Viens à la réunion, elles le verront.', 'C’est possible.', 'Tu n’es pas vraiment des leurs.']
    }),
    qui('domicile', 1, 'kadija', 'Kadija', 'Intervenante', true, {
        tours: [1],
        caractere: 'Les clés de la voiture à la main.',
        temps: [
            ['« Je pars à 7 h, je rentre à 19 h, et on me paie six heures. »', 'Où passe le reste de la journée ?', 'C’est le temps partiel.', 'Trouve un deuxième travail.'],
            ['« Dans la voiture, à attendre entre deux mamies. »', 'Entre deux interventions qui s’enchaînent, la route se paie. Les coupures ont aussi des limites dans la convention.', 'C’est dommage, en effet.', 'Attendre n’est pas travailler, c’est tout.'],
            ['« On ne se voit jamais entre nous. Qui va réclamer ? »', 'On compare vos feuilles de route et on se donne un rendez-vous au local.', 'Écris à la direction.', 'Chacune voit avec sa fiche de paie.']
        ],
        demande: 'Le temps entre deux interventions payé',
        adhesion: ['« Avec ce que je gagne, une cotisation… »', 'Elle suit ton salaire, donc elle est petite quand il est petit, et elle compte autant.', 'Je comprends.', 'Tu as bien de quoi mettre de l’essence.']
    }),
    qui('domicile', 2, 'solene', 'Solène', 'Intervenante', true, {
        tours: [1, 2],
        caractere: 'Jeune, sur ses gardes.',
        temps: [
            ['« J’ai changé deux pneus cette année. Sur mes sous. »', 'Tu fais combien de kilomètres pour le travail ?', 'Les pneus, ça s’use.', 'Fallait pas prendre un métier à voiture.'],
            ['« Trois cents par semaine, on m’en rembourse la moitié, je crois. »', 'Les kilomètres du travail se remboursent selon la convention collective. On compare tes trajets avec ton bulletin.', 'Vérifie ta fiche de paie.', 'La moitié, c’est déjà ça.'],
            ['« Je suis en essai jusqu’au mois prochain. »', 'Rien ne presse : note tout dès maintenant, et on le porte au nom de toutes.', 'On en reparlera.', 'Alors tais-toi jusque-là.']
        ],
        demande: 'Les kilomètres remboursés comme le prévoit la convention',
        adhesion: ['« Je ne sais même pas ce que c’est, un syndicat. »', 'Des collègues qui se mettent ensemble pour se défendre. Viens voir une réunion, sans rien signer.', 'Je te donnerai un tract.', 'On ne t’a rien appris à l’école ?']
    }),
    qui('domicile', 3, 'ghislaine', 'Ghislaine', 'Intervenante', true, {
        tours: [2],
        caractere: 'Vingt ans de métier, la voix usée.',
        temps: [
            ['« Quand un monsieur est hospitalisé, je perds ses heures. »', 'Et ça arrive souvent, ces heures qui sautent ?', 'C’est le métier qui veut ça.', 'Tu n’as qu’à mettre de côté.'],
            ['« Tous les mois. On ne sait jamais ce qu’on va gagner. »', 'Ton contrat fixe une durée de travail : on regarde ce qu’il garantit, et ce qui a été retiré.', 'Demande des heures en plus.', 'Les malades, tu n’y peux rien, nous non plus.'],
            ['« J’ai tout vu passer. Rien ne change. »', 'Alors raconte-nous ce qui a été essayé : tu sais ce qui ne marche pas, on a besoin de ça.', 'Cette fois sera peut-être la bonne.', 'Avec cet esprit, c’est sûr.']
        ],
        demande: 'Des heures garanties par le contrat',
        adhesion: ['« J’ai déjà payé une carte dix ans. Pour rien. »', 'Qu’est-ce qui t’a manqué ? Dis-le à la réunion, tu as une mémoire que personne n’a.', 'Essaie encore.', 'Dix ans, et tu n’as rien fait non plus ?']
    })
];

// Sur chaque parking, quelqu’un qui s’en va. Bien mené, un collègue vous attend.
export const PARKINGS = {
    clinique: {
        nom: 'Hervé', portrait: 'sympa_il2', elle: false, caractere: 'Ambulancier, la main sur la portière.', vers: 'nadege',
        temps: [
            ['« Encore vous ? Moi, j’ai fini. Enfin, normalement. »', 'Normalement ? Tu finis à quelle heure, en vrai ?', 'Bonne soirée alors.', 'Deux minutes, c’est important.'],
            ['« Demandez à Nadège, aux soins. Elle reste tous les soirs. Mais pas un mot sur moi. »', 'Promis. Et si tu veux en reparler, tu me trouves ici.', 'D’accord, on verra.', 'Tu pourrais venir le dire toi-même.']
        ]
    },
    residence: {
        nom: 'Monique', portrait: 'sympa_elle0', elle: true, caractere: 'Elle cherche ses clés en soupirant.', vers: 'berenice',
        temps: [
            ['« Vous tombez mal, je n’ai plus de jambes. »', 'Grosse matinée ?', 'On ne vous retient pas.', 'Nous aussi on est fatigués.'],
            ['« Allez voir Bérénice. Elle pleurait dans le couloir tout à l’heure. »', 'Merci de me le dire. Je vais l’écouter, sans la brusquer.', 'On ira quand on pourra.', 'Et vous l’avez laissée comme ça ?']
        ]
    },
    domicile: {
        nom: 'Aïcha', portrait: 'sympa_elle1', elle: true, caractere: 'Le moteur tourne déjà.', vers: 'solene',
        temps: [
            ['« Soixante kilomètres ce matin. On m’en paiera vingt. »', 'Les quarante autres, c’était entre quelles maisons ?', 'Ça fait beaucoup, oui.', 'Vous n’aviez qu’à compter avant.'],
            ['« La petite Solène est pire que moi, elle n’ose rien dire. »', 'J’irai la voir, tranquillement. Et vos kilomètres, notez-les.', 'Bon courage à elle.', 'Qu’elle vienne nous voir.']
        ]
    }
};

// Demander à quelqu’un d’entrer à la direction du syndicat, une version par site
export const DIRECTIONS = {
    clinique: ['« Moi, à la direction ? Je n’ai jamais fait ça. »', 'Personne ne porte un site sans les autres : une réunion par mois, une formation, et tu parles pour la clinique.', 'Il nous manque surtout un nom.', 'Il faut bien que quelqu’un se dévoue.'],
    residence: ['« Et je ferais ça quand ? »', 'On regarde ton planning ensemble, et tu commences par une réunion, pour voir.', 'Tu trouveras bien un moment.', 'Sur tes repos, comme tout le monde.'],
    domicile: ['« Je ne vois déjà jamais les collègues… »', 'Justement : à la direction, tu porteras leur voix, et on t’aidera à les réunir.', 'Tu nous enverras des messages.', 'Ce sera vite fait, ne t’inquiète pas.']
};
