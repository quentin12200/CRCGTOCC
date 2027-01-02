// Les gens des trois établissements et ce qu’ils disent. Noms inventés ; propositions à relire
// avec l’union locale. Dans chaque liste : ce que dit la personne, la réponse qui ouvre,
// la réponse tiède, puis celle qui braque. « i » : la silhouette dans sites-donnees.js.

const qui = (site, i, id, nom, role, elle, reste) => ({ site, i, id, nom, role, elle, portrait: `t_${id}`, ...reste });

export const PERSONNES = [
    // ---------- La clinique : les heures en plus ----------
    qui('clinique', 0, 'nadege', 'Nadège', 'Aide-soignante', true, {
        caractere: 'Elle parle en refaisant un lit.',
        temps: [
            ['« Je finis à 15 h sur le planning. Je pars à 16 h, presque tous les jours. »', 'Et qu’est-ce qui te retient après 15 h ?', 'Les équipes de jour sont souvent contraintes de rester, on pourrait recenser les heures.', 'Regardons si tu peux demander à organiser une relève différente avec ton encadrement.'],
            ['« La transmission. Si je pars, les patients en pâtissent. Et l’heure n’est écrite nulle part. »', 'Une heure travaillée se paie ou se récupère, et c’est à l’employeur de suivre le temps de travail. Tu peux aussi tout noter.', 'Je peux demander une réponse à la cadre pour toi, sans qu’on ait encore discuté avec les collègues.', 'Tu pourrais commencer par ne noter que les journées où tu dépasses beaucoup.'],
            ['« Toute seule, je ne vais pas réclamer. »', 'On note à plusieurs pendant un mois, et on porte les relevés ensemble.', 'On en parlera un jour au CSE.', 'On peut attendre que les autres viennent eux-mêmes nous voir.']
        ],
        demande: 'Que chaque heure faite en plus soit notée, puis payée ou récupérée',
        adhesion: ['« La carte… Mon mari dit que ça me fera mal voir. »', 'Se syndiquer est un droit. Je comprends sa crainte : on peut discuter des risques, des protections et de ton choix sur la confidentialité avant toute démarche.', 'Réfléchis encore.', 'Ton mari ne travaille pas ici.']
    }),
    qui('clinique', 1, 'tony', 'Tony', 'Infirmier', false, {
        caractere: 'Il regarde son téléphone, inquiet.',
        temps: [
            ['« Troisième appel sur un repos ce mois-ci. »', 'Qu’est-ce que ça change chez toi, quand le téléphone sonne ?', 'C’est le métier, non ?', 'Tu n’as qu’à ne pas répondre.'],
            ['« Si je dis non, ce sont les collègues qui trinquent. »', 'Le repos est nécessaire à la santé et à la qualité des soins. Vérifions les obligations éventuelles d’astreinte et les règles de planning ; le remplacement est une question d’organisation.', 'Réponds une fois sur deux.', 'Les collègues s’arrangeront.'],
            ['« Et on fait quoi, alors ? »', 'On recense les rappels, écoute les équipes de jour et de nuit, et construit une revendication sur le planning, les effectifs et le respect des repos.', 'On verra au prochain planning.', 'Rien, on ne change pas une clinique.']
        ],
        demande: 'Des plannings tenus, sans rappels sur les repos',
        adhesion: ['« Vous, les syndicats, vous passez quand il y a des élections. »', 'Tu as raison de demander une présence toute l’année. Fixons une tournée à la relève et une date de retour, et viens dire ce que tu attends du syndicat.', 'Pas seulement, je t’assure.', 'C’est facile de critiquer.']
    }),
    qui('clinique', 2, 'awa', 'Awa', 'Infirmière de nuit', true, {
        caractere: 'Les yeux cernés, elle chuchote.',
        temps: [
            ['« La nuit, je suis seule pour vingt-huit lits. »', 'Qu’est-ce qui te fait le plus peur, ces nuits-là ?', 'La nuit, c’est plus calme quand même.', 'C’est toi qui as choisi la nuit.'],
            ['« Et on ne me parle jamais de repos compensateur. »', 'Le travail de nuit ouvre droit à des contreparties, en repos, et à un suivi par la médecine du travail. On vérifie ta fiche de paie et l’accord.', 'Regarde sur internet.', 'Tu as déjà la prime, non ?'],
            ['« Personne de jour ne sait ce qu’on vit. »', 'On rencontre l’équipe à la relève, on recueille vos besoins et on porte dans le cahier une revendication que vous aurez construite.', 'Envoie un mail au syndicat.', 'La nuit, on ne peut pas venir.']
        ],
        demande: 'Les contreparties du travail de nuit, et ne plus être seule',
        adhesion: ['« Vos réunions sont à 14 h. Moi, je dors. »', 'On doit adapter nos réunions aux différents horaires. Organisons un temps à la relève avec les collègues de nuit et un compte rendu accessible.', 'On essaiera d’y penser.', 'Tu peux bien te lever une fois.']
    }),
    qui('clinique', 3, 'pascal', 'Pascal', 'Agent de service de nuit', false, {
        caractere: 'Il pousse son chariot sans s’arrêter.',
        temps: [
            ['« La relève, c’est sur mon temps. Personne ne l’a jamais comptée. »', 'Ça te prend combien, chaque matin ?', 'Un quart d’heure, ce n’est pas la mort.', 'Pars sans rien dire à personne.'],
            ['« Vingt minutes. On me dit que c’est de la conscience professionnelle. »', 'Passer les consignes, c’est travailler : ce temps compte. Sur un an, ça fait des journées entières.', 'C’est vrai que c’est discutable.', 'La conscience, ça ne se paie pas.'],
            ['« Je suis le seul agent à le dire. »', 'On demande aux autres de nuit, et on porte la relève ensemble.', 'Si d’autres se plaignent, fais signe.', 'Alors laisse tomber.']
        ],
        demande: 'La relève comptée dans le temps de travail',
        adhesion: ['« Un pour cent de ma paie, c’est des courses en moins. »', 'La cotisation compte dans ton budget et je ne vais pas minimiser ça. On peut la calculer selon les règles de la CGT, expliquer ce qu’elle finance et le crédit d’impôt éventuel.', 'Tu donnes ce que tu veux.', 'Un café par jour, ne pleure pas.']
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
            ['« Les toilettes à la chaîne. Monsieur Albert a déjeuné à 11 h. J’ai honte. »', 'La charge ne repose pas sur toi seule. On doit regarder les moyens, les effectifs, les risques et les conditions réelles d’accompagnement des résidents avec les acteurs compétents.', 'Tu fais de ton mieux.', 'Si tu as honte, change de métier.'],
            ['« Et on demande quoi ? »', 'On documente ce qui n’est plus possible de faire, avec l’équipe. On construit des revendications d’effectifs adaptées à la charge et aux besoins des résidents.', 'Des moyens, comme toujours.', 'De travailler plus vite.']
        ],
        demande: 'Une personne de plus aux soins le matin',
        adhesion: ['« Si je me syndique, la directrice ne renouvellera pas ma sœur. »', 'La discrimination syndicale est interdite. Ta peur pour ta sœur est réelle ; on réfléchit ensemble à la confidentialité, aux protections et à la suite que tu souhaites.', 'C’est un risque, oui.', 'Tu dois penser à toi, pas à ta sœur.']
    }),
    qui('residence', 1, 'cyril', 'Cyril', 'Aide-soignant', false, {
        caractere: 'Il vérifie la porte avant de parler.',
        temps: [
            ['« Quand une résidente tombe la nuit, je suis seul pour la relever. »', 'Comment tu fais, quand ça arrive ?', 'Appelle les pompiers.', 'Il faut te muscler.'],
            ['« Je me débrouille. Mon dos, lui, ne se débrouille plus. »', 'L’employeur doit protéger ta santé. Chaque chute et chaque douleur se déclare, ça fait des preuves.', 'On peut commencer par examiner ce qui te fait mal et signaler les difficultés au travail.', 'Tout le monde a mal au dos.'],
            ['« Déclarer, on me regarde de travers. »', 'On recueille les situations avec les équipes de nuit et on demande des moyens de prévention adaptés, sans attendre si quelqu’un est en danger.', 'Garde un carnet pour toi.', 'Alors serre les dents.']
        ],
        demande: 'Ne plus être seul la nuit, et du matériel pour relever',
        adhesion: ['« J’ai déjà eu la carte ailleurs. Personne ne m’a jamais rappelé. »', 'Tu as raison de le dire : l’accueil ne suffit pas. On fixe un contact et une prochaine rencontre, puis on te propose une place dans les décisions et la formation.', 'Ce n’était pas nous.', 'Tu n’avais qu’à appeler.']
    }),
    qui('residence', 2, 'fatima', 'Fatima', 'Cuisine', true, {
        caractere: 'Elle ne lâche pas sa louche.',
        temps: [
            ['« Soixante repas, et ma collègue pas remplacée depuis trois semaines. »', 'Qu’est-ce qui saute, quand tu es seule ?', 'Ça va bien finir par s’arranger.', 'Faites des plats plus simples.'],
            ['« Ma pause. Et le nettoyage, je le finis après l’heure. »', 'Vérifions la durée de travail, les pauses et les heures effectivement faites. Le manque de personnel ne doit pas te priver de droits ou détériorer ta santé.', 'Prends-la quand tu peux.', 'Les résidents passent avant ta pause.'],
            ['« La directrice dit qu’on ne trouve personne. »', 'Relevons les besoins de remplacement avec l’équipe et leur effet sur le travail. On construit la demande de moyens, de recrutement et de continuité du service.', 'Elle a peut-être raison.', 'Alors propose une amie.']
        ],
        demande: 'Un remplacement à chaque absence en cuisine',
        adhesion: ['« Je ne lis pas bien le français. Vos papiers, je n’y comprends rien. »', 'On t’explique de vive voix, dans des mots accessibles, sans te mettre en difficulté. Tu peux participer aux décisions, poser tes questions et te former.', 'Demande à tes enfants.', 'Il faudrait prendre des cours.']
    }),
    qui('residence', 3, 'jocelyne', 'Jocelyne', 'Lingerie', true, {
        caractere: 'Elle plie sans lever la tête.',
        temps: [
            ['« Les sacs de linge font vingt kilos, et le chariot a une roue morte. »', 'Depuis quand la roue est cassée, et à qui tu l’as dit ?', 'Le matériel, c’est toujours long.', 'Fais deux voyages.'],
            ['« Depuis Noël. Trois fois. »', 'Conservons les signalements, vérifions le risque et demandons le matériel adapté sans attendre. Prévenir les manutentions dangereuses concerne toute la lingerie.', 'Redis-le une quatrième fois.', 'Ça ne changera rien.'],
            ['« Pour une roue, vous allez déranger le CSE ? »', 'On part de ton travail réel : la roue, le poids des sacs et les conséquences sur votre santé. On intervient avec l’équipe et les personnes compétentes.', 'Si on a le temps.', 'C’est vrai que c’est petit.']
        ],
        demande: 'Un matériel en état à la lingerie',
        adhesion: ['« Je pars en retraite dans quatre ans. À quoi bon ? »', 'Ta situation compte aujourd’hui. Et quand tu partiras, on pourra préparer avec toi le lien vers l’organisation des retraité·es, si tu le souhaites.', 'Comme tu veux.', 'C’est sûr, pense aux jeunes.']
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
            ['« Le logiciel compte cinq minutes entre deux maisons. Il en faut vingt. »', 'Comparons les temps réels entre interventions, la rémunération et les règles applicables. Ton expérience des plannings peut aider à faire évoluer l’organisation.', 'Mets-en dix, personne ne verra.', 'Dis aux filles de rouler plus vite.'],
            ['« Si je le dis, on dira que je ne sais pas faire. »', 'On recueille les trajets réels et prépare ensemble le dossier, sans t’exposer. On porte les revendications du bureau et des intervenantes.', 'Essaie d’en toucher un mot.', 'Alors ne dis rien.']
        ],
        demande: 'Des tournées faites avec les vrais temps de trajet',
        adhesion: ['« Je suis au bureau. Les filles vont croire que je les surveille. »', 'Le logiciel impose des contraintes au bureau et aux intervenantes. On peut en parler ensemble, mettre à plat les besoins et décider d’une revendication commune.', 'C’est possible.', 'Tu n’es pas vraiment des leurs.']
    }),
    qui('domicile', 1, 'kadija', 'Kadija', 'Intervenante', true, {
        tours: [1],
        caractere: 'Les clés de la voiture à la main.',
        temps: [
            ['« Je pars à 7 h, je rentre à 19 h, et on me paie six heures. »', 'Où passe le reste de la journée ?', 'C’est le temps partiel.', 'Trouve un deuxième travail.'],
            ['« Dans la voiture, à attendre entre deux mamies. »', 'Distinguons les trajets professionnels entre interventions, les coupures et les temps de disponibilité. Vérifions les feuilles de route et la convention applicable.', 'C’est dommage, en effet.', 'Attendre n’est pas travailler, c’est tout.'],
            ['« On ne se voit jamais entre nous. Qui va réclamer ? »', 'Comparons vos feuilles de route avec votre accord et organisons une rencontre adaptée aux horaires de chacune. On construit la revendication ensemble.', 'Écris à la direction.', 'Chacune voit avec sa fiche de paie.']
        ],
        demande: 'Le temps entre deux interventions payé',
        adhesion: ['« Avec ce que je gagne, une cotisation… »', 'Je comprends que la cotisation pèse dans ton budget. On regarde son calcul selon ta situation, ce qu’elle finance et l’avantage fiscal éventuel ; tu décides.', 'Je comprends.', 'Tu as bien de quoi mettre de l’essence.']
    }),
    qui('domicile', 2, 'solene', 'Solène', 'Intervenante', true, {
        tours: [1, 2],
        caractere: 'Jeune, sur ses gardes.',
        temps: [
            ['« J’ai changé deux pneus cette année. Sur mes sous. »', 'Tu fais combien de kilomètres pour le travail ?', 'Les pneus, ça s’use.', 'Fallait pas prendre un métier à voiture.'],
            ['« Trois cents par semaine, on m’en rembourse la moitié, je crois. »', 'Comparons les déplacements professionnels, le bulletin et les règles conventionnelles de remboursement. Avec les collègues, on peut vérifier l’étendue du problème.', 'Commence par comparer ton bulletin et tes trajets, puis reviens nous voir.', 'On pourrait demander à la direction de t’expliquer son calcul avant de relever les autres trajets.'],
            ['« Je suis en essai jusqu’au mois prochain. »', 'Ta période d’essai rend ta crainte compréhensible. On vérifie les droits et délais dès maintenant, préserve les éléments et discute avec toi d’une démarche qui limite l’exposition.', 'On en reparlera.', 'Alors tais-toi jusque-là.']
        ],
        demande: 'Les kilomètres remboursés comme le prévoit la convention',
        adhesion: ['« Je ne sais même pas ce que c’est, un syndicat. »', 'Un syndicat, ce sont des collègues qui construisent des revendications, décident et agissent pour leurs intérêts. Veux-tu découvrir la CGT et en parler, sans engagement imposé ?', 'Je te donnerai un tract.', 'On ne t’a rien appris à l’école ?']
    }),
    qui('domicile', 3, 'ghislaine', 'Ghislaine', 'Intervenante', true, {
        tours: [2],
        caractere: 'Vingt ans de métier, la voix usée.',
        temps: [
            ['« Quand un monsieur est hospitalisé, je perds ses heures. »', 'Et ça arrive souvent, ces heures qui sautent ?', 'C’est le métier qui veut ça.', 'Tu n’as qu’à mettre de côté.'],
            ['« Tous les mois. On ne sait jamais ce qu’on va gagner. »', 'Ton contrat fixe une durée de travail : on regarde ce qu’il garantit, et ce qui a été retiré.', 'Demande des heures en plus.', 'Les malades, tu n’y peux rien, nous non plus.'],
            ['« J’ai tout vu passer. Rien ne change. »', 'Ton expérience nous intéresse : qu’avez-vous déjà tenté ? Regardons ce qui n’a pas tenu et les moyens collectifs qu’il faudrait construire cette fois.', 'Cette fois sera peut-être la bonne.', 'Avec cet esprit, c’est sûr.']
        ],
        demande: 'Des heures garanties par le contrat',
        adhesion: ['« J’ai déjà payé une carte dix ans. Pour rien. »', 'Qu’est-ce qui t’a manqué après l’adhésion ? On doit entendre ce défaut possible. Si tu le souhaites, on fixe une rencontre et on te présente le fonctionnement et le suivi.', 'Essaie encore.', 'Dix ans, et tu n’as rien fait non plus ?']
    })
];

// Sur chaque parking, quelqu’un qui s’en va. Bien mené, un collègue vous attend.
export const PARKINGS = {
    clinique: {
        nom: 'Hervé', portrait: 'sympa_il2', elle: false, caractere: 'Ambulancier, la main sur la portière.', vers: 'nadege',
        temps: [
            ['« Encore vous ? Moi, j’ai fini. Enfin, normalement. »', 'Normalement ? Tu finis à quelle heure, en vrai ?', 'Bonne soirée alors.', 'Deux minutes, c’est important.'],
            ['« Demandez à Nadège, aux soins. Elle reste tous les soirs. Mais pas un mot sur moi. »', 'Merci de me l’avoir dit. Je ne mentionnerai pas ton nom sans ton accord ; si tu veux en reparler, convenons d’un moment qui te convient.', 'D’accord, on verra.', 'Tu pourrais venir le dire toi-même.']
        ]
    },
    residence: {
        nom: 'Monique', portrait: 'sympa_elle0', elle: true, caractere: 'Elle cherche ses clés en soupirant.', vers: 'berenice',
        temps: [
            ['« Vous tombez mal, je n’ai plus de jambes. »', 'Grosse matinée ?', 'On ne vous retient pas.', 'Nous aussi on est fatigués.'],
            ['« Allez voir Bérénice. Elle pleurait dans le couloir tout à l’heure. »', 'Merci de me l’avoir dit. Je vais voir si elle souhaite parler, prendre au sérieux sa situation et chercher les moyens de l’accompagner.', 'On ira quand on pourra.', 'Et vous l’avez laissée comme ça ?']
        ]
    },
    domicile: {
        nom: 'Aïcha', portrait: 'sympa_elle1', elle: true, caractere: 'Le moteur tourne déjà.', vers: 'solene',
        temps: [
            ['« Soixante kilomètres ce matin. On m’en paiera vingt. »', 'Les quarante autres, c’était entre quelles maisons ?', 'Ça fait beaucoup, oui.', 'Vous n’aviez qu’à compter avant.'],
            ['« La petite Solène est pire que moi, elle n’ose rien dire. »', 'Je rencontrerai Solène sans te désigner. Si tu souhaites aussi vérifier tes trajets, on peut convenir d’un moment et construire une revendication avec les collègues concernés.', 'Bon courage à elle.', 'Je peux lui transmettre les coordonnées du syndicat si tu penses qu’elle préférera prendre contact elle-même.']
        ]
    }
};

// Demander à quelqu’un d’entrer à la direction du syndicat, une version par site
export const DIRECTIONS = {
    clinique: ['« Moi, à la direction ? Je n’ai jamais fait ça. »', 'Personne ne doit porter un site seul. On définit les responsabilités avec les syndiqué·es, on prévoit un binôme, du temps et une formation.', 'Il nous manque surtout un nom.', 'Il faut bien que quelqu’un se dévoue.'],
    residence: ['« Et je ferais ça quand ? »', 'On regarde ensemble la charge, les horaires et les moyens disponibles. Tu peux découvrir une réunion puis décider de la responsabilité que tu souhaites.', 'Tu trouveras bien un moment.', 'Sur tes repos, comme tout le monde.'],
    domicile: ['« Je ne vois déjà jamais les collègues… »', 'Tu as besoin de liens réguliers dans les services. On organise des tournées, des relais et un compte rendu aux syndiqué·es, sans tout te faire porter.', 'Tu nous enverras des messages.', 'Ce sera vite fait, ne t’inquiète pas.']
};
