// Les freins politiques, de société et de jugement. Propositions à relire avec l’union locale.
// « indice » et « hesite » vont à n’importe qui : ils ne s’accordent ni au masculin ni au féminin.
// RELANCES : la question d’après, la bonne réponse, puis deux mauvaises.

const FEMMES = ['samira', 'elodie', 'nadia', 'ines', 'fatou', 'aurelie', 'julie', 'claire', 'leila'];

export const AUTRES_FREINS = {
    // ---------- Les freins politiques ----------
    communisme: {
        famille: 'politique',
        nom: 'l’idée que la CGT, c’est le Parti communiste',
        devine: '« Pour toi, la CGT c’est un parti ? »',
        argument: '« La CGT a une histoire, et des syndiqués de toutes les opinions. Elle ne dépend d’aucun parti : ce qu’on revendique, ce sont les syndiqués qui le décident. »',
        hesite: ['« La CGT, on sait bien de quel bord c’est. »'],
        indice: ['« Mon grand-père disait : CGT égale communistes. Je ne veux pas m’encarter dans un parti. »', '« Prendre la carte chez vous, c’est prendre la carte au Parti, non ? »']
    },
    votes: {
        famille: 'politique',
        nom: 'la peur qu’on juge son vote',
        devine: '« Tu crois qu’on va te juger sur ton vote ? »',
        argument: '« Ton bulletin, personne ne te le demande. Ici on défend tous les collègues, d’où qu’ils viennent : on ne les laisse pas opposer entre eux. »',
        hesite: ['« On n’est sans doute pas d’accord sur tout, vous et moi. »'],
        indice: ['« Je ne vote pas comme vous. Le jour où ça se saura, je serai mal vu dans votre réunion. »', '« Aux dernières élections, j’ai mis un bulletin que vous n’aimez pas. Alors votre carte… »']
    },
    apolitique: {
        famille: 'politique',
        nom: 'l’idée que le syndicat ne devrait parler que de la boîte',
        devine: '« Tu trouves qu’on se mêle de trop de choses ? »',
        argument: '« La retraite, la Sécu, le SMIC se décident hors de l’entreprise, et ça tombe sur ta paie. On part d’ici, et on regarde aussi qui décide. »',
        hesite: ['« Pour la boîte, d’accord. Le reste… »'],
        indice: ['« Les retraites, les élections, les guerres… Un syndicat devrait s’occuper de l’atelier et c’est tout. »', '« Dès qu’il y a une loi, vous êtes dans la rue. Ce n’est pas votre rôle. »']
    },
    vendus: {
        famille: 'politique',
        nom: 'la méfiance envers tous ceux qui représentent',
        devine: '« Tu penses qu’ils finissent tous par s’arranger ? »',
        argument: '« Tu as raison de vouloir vérifier. Chez nous, rien ne se signe sans que les syndiqués en parlent, et le compte rendu est pour tout le monde. »',
        hesite: ['« Les grands discours, je connais. »'],
        indice: ['« Politiques, syndicats, patrons : à la fin, ils mangent ensemble et nous on paie. »', '« Ceux d’en haut s’arrangent toujours entre eux. Pourquoi vous seriez différents ? »']
    },
    sanspapiers: {
        famille: 'politique',
        nom: 'l’idée que la CGT défend les autres avant soi',
        devine: '« Tu penses qu’on s’occupe des autres avant toi ? »',
        argument: '« À travail égal, droits égaux : tant qu’on peut sous-payer quelqu’un, ça tire tout le monde vers le bas. Et ton souci à toi, on le porte pareil. »',
        hesite: ['« Vous avez déjà beaucoup de monde à défendre. »'],
        indice: ['« La CGT, on la voit se battre pour les sans-papiers. Et nos salaires à nous, alors ? »', '« Il y en a toujours qui passent avant : les étrangers, les autres boîtes… »']
    },

    urnes: {
        famille: 'politique',
        nom: 'l’idée que tout se règle aux élections',
        devine: '« Tu attends que ça se décide dans les urnes ? »',
        argument: '« Voter compte, et ça n’arrive pas tous les jours. Au travail, les horaires, la paie et la sécurité se discutent toute l’année, et là c’est nous qui pouvons agir. »',
        hesite: ['« Moi, je fais confiance aux élections. »'],
        indice: ['« Ce qui change les choses, c’est le gouvernement. Je vote, le reste ne sert à rien. »', '« Attendons la prochaine présidentielle. À notre niveau, on ne peut rien. »']
    },

    // ---------- Les freins de société ----------
    depasse: {
        famille: 'societe',
        nom: 'l’idée que le syndicat est d’un autre temps',
        devine: '« Tu trouves ça dépassé ? »',
        argument: '« Le télétravail, les horaires hachés, les algorithmes : ce sont des sujets d’aujourd’hui, et ils se négocient. La forme, c’est à ta génération aussi de l’inventer. »',
        hesite: ['« C’est un peu une autre époque, non ? »'],
        indice: ['« Les drapeaux, les mégaphones, les tracts… On dirait les photos de mes parents. »', '« Aujourd’hui on change de boîte tous les trois ans. Le syndicat, c’était pour ceux qui restaient toute la vie. »']
    },
    casse: {
        famille: 'societe',
        nom: 'la peur des manifestations qui tournent mal',
        devine: '« Ce sont les images de casse qui t’inquiètent ? »',
        argument: '« Nos cortèges ont leur service d’ordre, et la casse dessert ceux qui manifestent. La carte n’oblige à aucune manif : beaucoup de choses se font ici, à la pause. »',
        hesite: ['« Moi, la rue, très peu pour moi. »'],
        indice: ['« Quand je vois les vitrines cassées et les gaz à la télé, je n’ai pas envie d’être là-dedans. »', '« Une manif, ça finit toujours mal. J’ai des enfants. »']
    },
    argent: {
        famille: 'societe',
        nom: 'la rumeur que les syndicats vivent de l’argent des autres',
        devine: '« Tu te demandes qui nous paie ? »',
        argument: '« Les syndicats doivent tenir des comptes et les publier : on peut les lire ensemble. Et ta cotisation, c’est ce qui nous permet de ne rien devoir au patron. »',
        hesite: ['« L’argent, dans ces histoires, on ne sait jamais où il va. »'],
        indice: ['« J’ai lu que les syndicats étaient payés par le patronat et par l’État. Alors forcément… »', '« Ma cotisation, elle part à Paris dans les poches de je ne sais qui. »']
    },
    femmes: {
        famille: 'societe',
        qui: FEMMES,
        nom: 'l’impression que c’est un monde d’hommes',
        devine: '« Tu nous vois comme un club d’hommes ? »',
        argument: '« L’égalité de paie, les horaires, le sexisme : il faut des femmes pour les porter, et décider. On change aussi nos façons de faire, à commencer par l’heure des réunions. »',
        hesite: ['« Vos réunions, je les imagine très bien. »'],
        indice: ['« Les chefs sont des hommes, les délégués aussi. Entre eux, ils parlent fort et on n’en place pas une. »', '« Le syndicat, c’est un truc de mecs. Le soir, c’est moi qui récupère les enfants. »']
    },
    avantages: {
        famille: 'societe',
        nom: 'l’idée que le syndicat, ce sont les chèques cadeaux',
        devine: '« Pour toi, le syndicat, c’est le comité et ses bons d’achat ? »',
        argument: '« Les chèques, c’est le CSE, et tout le monde y a droit avec ou sans carte. Le syndicat, lui, négocie la paie et les conditions de travail. »',
        hesite: ['« J’ai déjà mes chèques de Noël sans carte. »'],
        indice: ['« Les syndicats, c’est les places de cinéma et le colis de fin d’année, non ? »', '« Je ne vois ce que vous faites qu’en décembre, avec les bons d’achat. »']
    },
    planete: {
        famille: 'societe',
        nom: 'la crainte qu’on défende l’emploi contre la planète',
        devine: '« Tu penses à l’environnement ? »',
        argument: '« Tu as raison d’y penser. Des emplois qui durent, ça suppose de produire autrement, et ceux qui font le travail savent par où commencer. »',
        hesite: ['« Il y a des sujets plus grands que nos primes. »'],
        indice: ['« Moi, ce qui m’inquiète, c’est la planète. Vous, vous voulez juste que l’usine tourne plus. »', '« Défendre des emplois qui polluent, je ne sais pas si je peux signer pour ça. »']
    },
    otage: {
        famille: 'societe',
        nom: 'l’idée que les grèves pénalisent les gens',
        devine: '« Tu penses aux gens que ça bloque ? »',
        argument: '« Personne ne fait grève de gaieté de cœur : on y perd de la paie. On commence par demander à discuter, et ce qu’on gagne sert aussi à ceux du dehors. »',
        hesite: ['« Les autres, on y pense, quand on bloque tout ? »'],
        indice: ['« Le jour de la grève des trains, j’ai raté l’enterrement de ma tante. Depuis, les syndicats… »', '« Bloquer les gens qui n’y sont pour rien, je trouve ça injuste. »']
    },

    // ---------- Les freins du jugement ----------
    collegues: {
        famille: 'jugement',
        nom: 'la peur du regard des collègues',
        devine: '« Tu as peur de ce qu’on dira de toi ? »',
        argument: '« Ta carte, tu le dis à qui tu veux. Et ceux qui râlent sont souvent contents, au bout du compte, que quelqu’un pose la question. »',
        hesite: ['« Vous savez comment ça parle, à la pause. »'],
        indice: ['« Ici, dès que tu as la carte, tu deviens la grande gueule du service. »', '« À la cantine, on se moque de “ceux du syndicat”. Je n’ai pas envie d’être à cette table. »']
    },
    tireflanc: {
        famille: 'jugement',
        nom: 'l’idée que le syndicat couvre ceux qui ne font rien',
        devine: '« Tu trouves qu’on défend n’importe qui ? »',
        argument: '« On défend des droits : que personne ne soit puni sans pouvoir s’expliquer. Et quand quelqu’un ne suit plus, on cherche aussi pourquoi, car ça pèse sur toute l’équipe. »',
        hesite: ['« Vous défendez tout le monde, même ceux que vous devriez pas. »'],
        indice: ['« Il y en a qui ne fichent rien, et le syndicat les soutient. Moi je bosse, je ne veux pas payer pour eux. »', '« Les délégués, on ne les voit jamais à leur poste. Je ne veux pas passer pour quelqu’un qui tire au flanc. »']
    },
    nongreviste: {
        famille: 'jugement',
        nom: 'le souvenir d’avoir été mal jugé pour avoir travaillé pendant une grève',
        devine: '« On t’a fait la leçon, un jour de grève ? »',
        argument: '« Ça n’aurait pas dû arriver. Chacun choisit, et personne n’a à montrer l’autre du doigt : on a besoin de convaincre, pas de trier. »',
        hesite: ['« Vos collègues et moi, on a un passif. »'],
        indice: ['« La dernière fois, j’ai travaillé pendant la grève. On m’a traité de jaune devant tout le monde. »', '« Avec un loyer, on ne débraye pas comme on veut. Et ça, certains ne le pardonnent pas. »']
    },
    ecrit: {
        famille: 'jugement',
        nom: 'la peur qu’on se moque de sa façon de parler ou d’écrire',
        devine: '« Tu as peur qu’on se moque ? »',
        argument: '« Ici on ne note pas l’orthographe. Tu dis les choses avec tes mots, on écrit ensemble, et il y a la formation pour qui veut. »',
        hesite: ['« Moi, les papiers et les discours… »'],
        indice: ['« Je fais des fautes à chaque ligne. Dans vos réunions avec des comptes rendus, on va rire. »', '« Quand je parle, je cherche mes mots et on me coupe. Je préfère me taire. »']
    },
    anciennete: {
        famille: 'jugement',
        nom: 'la crainte qu’on lui reproche son passé',
        sauf: ['lucas', 'ines', 'kevin'],
        devine: '« Tu crois qu’on va te ressortir le passé ? »',
        argument: '« On a tous fait des choix avec ce qu’on savait. Ce que tu as vu de l’autre côté, ça peut même beaucoup nous servir. »',
        hesite: ['« On se connaît depuis longtemps, ici. Trop, peut-être. »'],
        indice: ['« J’ai remplacé le chef pendant un an. Certains ne l’ont pas oublié, ils me diraient quoi, maintenant ? »', '« J’ai longtemps dit du mal du syndicat. Arriver avec une carte, ça ferait bien rire. »']
    },
    discretion: {
        famille: 'jugement',
        nom: 'la peur qu’on se mêle de sa vie',
        devine: '« Tu ne veux pas que tes histoires se sachent ? »',
        argument: '« Ce que tu me confies ne sort pas sans ton accord. Tu dis ce que tu veux, et rien de plus. »',
        hesite: ['« Je garde mes affaires pour moi. »'],
        indice: ['« Vous aidez les gens, mais après tout le service sait qui a des dettes ou qui divorce. »', '« Demander de l’aide, c’est avouer qu’on n’y arrive pas. Je ne veux pas qu’on me regarde comme ça. »']
    },
    lecons: {
        famille: 'jugement',
        nom: 'le sentiment qu’on va lui faire la leçon',
        devine: '« Tu as l’impression qu’on te fait la morale ? »',
        argument: '« Si on t’a parlé comme ça, on a eu tort. Je ne suis pas là pour te dire quoi penser : dis-moi ce qui ne va pas à ton poste. »',
        hesite: ['« Je n’ai pas besoin qu’on m’explique la vie. »'],
        indice: ['« Vous avez l’air de penser que ceux qui n’ont pas la carte n’ont rien compris. »', '« Chaque fois, on me parle comme à un gamin : “tu ne te rends pas compte”. Si, je me rends compte. »']
    }
};

export const AUTRES_RELANCES = {
    communisme: ['Et il y a des gens qui ne sont pas communistes, chez vous ?', 'Oui : on se syndique pour défendre son travail, quelles que soient ses idées. Viens à une réunion, tu entendras qu’on n’est pas toujours d’accord.', 'Ça viendra, avec le temps.', 'On ne parle pas de ces choses-là, signe.'],
    votes: ['Et si quelqu’un tient des propos qui me choquent, ou que j’en tiens ?', 'On en parle franchement. Les idées, on en débat ; s’en prendre à un collègue pour ce qu’il est, on ne le laisse pas passer.', 'Ici tout le monde pense pareil, tu verras.', 'Chacun dit ce qu’il veut sur qui il veut.'],
    apolitique: ['Et si je ne suis pas d’accord avec un mot d’ordre ?', 'Tu le dis, et rien ne t’oblige à le suivre. Les syndiqués en discutent, et ta voix compte comme les autres.', 'Tu suivras quand même, c’est la règle.', 'Alors on évitera de t’en parler.'],
    vendus: ['Et comment je sais que vous ne ferez pas pareil ?', 'Tu n’as pas à me croire sur parole : on fixe ensemble ce qu’on demande, et tu vois ce qu’on en fait.', 'Parce que moi, je suis honnête.', 'Tu ne peux pas savoir.'],
    urnes: ['Et si le bon gouvernement arrive, à quoi servira la carte ?', 'Même une bonne loi, il faut la faire appliquer ici. Sans personne dans l’entreprise, elle reste sur le papier.', 'Alors tu pourras la rendre.', 'Aucun gouvernement n’est bon, laisse tomber.'],
    sanspapiers: ['Et mon salaire, vous le mettez où dans vos priorités ?', 'Dans le cahier, avec les chiffres d’ici. C’est toi qui nous dis ce qui manque, et on le porte à la négociation.', 'Après les urgences, on verra.', 'Les salaires, ça se décide au national.'],
    depasse: ['Et si je n’ai pas envie de faire comme les anciens ?', 'Tant mieux si tu apportes autre chose : un groupe, une vidéo, un questionnaire. Les anciens ont aussi à apprendre.', 'Ici on a toujours fait comme ça.', 'Alors fais à côté, tout seul.'],
    casse: ['Et si je ne veux jamais manifester ?', 'Tu ne manifesteras jamais. Il reste mille façons d’aider, et de décider.', 'Une fois que tu auras essayé, tu aimeras.', 'Ce n’est pas très courageux.'],
    argent: ['Et ma cotisation, qui vérifie ?', 'Le syndicat a un trésorier et une commission qui contrôle les comptes, et les syndiqués peuvent demander à les voir.', 'Fais-moi confiance, c’est bien géré.', 'Ce n’est pas ton problème.'],
    femmes: ['Et si je prends la parole et qu’on me coupe ?', 'Je demande qu’on te laisse finir, et on se donne une règle de tour de parole. Tu peux aussi venir à deux.', 'Il faudra parler plus fort.', 'C’est rare, n’y pense pas.'],
    avantages: ['Alors à quoi sert la carte, si les chèques sont pour tout le monde ?', 'À peser : plus on a de cartes, plus la direction écoute à la négociation, et c’est toi qui dis quoi demander.', 'À avoir les chèques avant les autres.', 'À rien de précis, c’est un soutien.'],
    planete: ['Et si produire mieux, ça supprime des postes ?', 'Alors ça se prépare avec les salariés, avec des formations et des garanties, au lieu de le subir le jour venu.', 'Ça n’arrivera pas de sitôt.', 'L’emploi d’abord, le reste on s’en fiche.'],
    otage: ['Et vous, vous faites grève pour un oui pour un non ?', 'Non : les syndiqués en discutent et votent, et on regarde d’abord tout ce qu’on peut obtenir autrement.', 'Dès que le national le demande.', 'Ceux qui ne sont pas contents n’ont qu’à marcher.'],
    collegues: ['Et si on me met dans une case quand même ?', 'Tu montreras par ce que tu fais. Et tu ne seras pas seul à la table : on s’y met à plusieurs.', 'Réponds-leur aussi fort qu’eux.', 'Ne le dis à personne, jamais.'],
    tireflanc: ['Et celui qui laisse tout le travail aux autres, vous faites quoi ?', 'On en parle avec l’équipe et avec lui. Un droit pour lui ne retire rien au tien : on demande aussi que la charge soit juste.', 'On le défend sans se poser de questions.', 'On le signale au chef.'],
    nongreviste: ['Et au prochain débrayage, on me regardera comment ?', 'Comme un collègue qui fait son choix. Et si quelqu’un te tombe dessus, je le reprends.', 'Cette fois, fais grève, ça ira mieux.', 'Ça dépendra de ce que tu feras.'],
    ecrit: ['Et s’il faut lire un papier devant tout le monde ?', 'Personne ne t’y obligera. Si un jour tu veux, on le prépare à deux et je reste à côté.', 'Tu verras, ce n’est pas si dur.', 'Quelqu’un d’autre parlera toujours à ta place, n’essaie pas.'],
    anciennete: ['Et si quelqu’un me le reproche en réunion ?', 'Je rappellerai que la porte est ouverte à tous ceux qui veulent défendre les collègues, aujourd’hui.', 'Tu l’auras un peu mérité.', 'Évite les réunions au début.'],
    discretion: ['Et le dossier, qui le lira ?', 'Seulement les personnes que tu acceptes. On garde le strict nécessaire, et il est à toi.', 'Toute la section, pour bien t’aider.', 'Ça ne restera pas secret, autant le savoir.'],
    lecons: ['Et si je n’ai pas envie qu’on me convainque ?', 'Alors on ne te convainc pas. On reste voisins de poste, et tu viens quand tu as une question.', 'Tu finiras par comprendre.', 'C’est dommage pour toi.']
};

// Les réponses trop proches pour être proposées côte à côte
export const AUTRES_PROCHES = [
    'communisme politique', 'communisme votes', 'communisme apolitique', 'communisme vendus', 'communisme depasse', 'communisme image',
    'votes politique', 'votes sanspapiers', 'votes lecons', 'votes collegues',
    'apolitique politique', 'apolitique loin', 'apolitique sanspapiers', 'apolitique planete',
    'vendus experience', 'vendus argent', 'vendus concurrence', 'vendus politique', 'vendus resignation',
    'urnes politique', 'urnes apolitique', 'urnes resignation', 'urnes individuel', 'urnes irrealiste', 'urnes vendus',
    'sanspapiers politique', 'sanspapiers loin', 'sanspapiers absents',
    'depasse image', 'depasse individuel', 'depasse irrealiste', 'depasse loin',
    'casse greve', 'casse image', 'casse otage', 'casse peur',
    'argent cout', 'argent experience', 'argent connaitre',
    'femmes cadre', 'femmes entourage', 'femmes temps',
    'avantages soutien', 'avantages delegation', 'avantages titulaire', 'avantages loin',
    'planete image', 'planete loin',
    'otage greve', 'otage image',
    'collegues entourage', 'collegues image', 'collegues peur', 'collegues carriere', 'collegues anciennete',
    'tireflanc image', 'tireflanc experience', 'tireflanc collegues',
    'nongreviste greve', 'nongreviste lecons', 'nongreviste experience', 'nongreviste collegues',
    'ecrit competence', 'ecrit collegues', 'ecrit engagement',
    'anciennete cadre', 'anciennete carriere', 'anciennete experience', 'anciennete nongreviste',
    'discretion peur', 'discretion entourage', 'discretion individuel', 'discretion collegues',
    'lecons politique', 'lecons image', 'lecons connaitre'
];
