// Textes et contenus du jeu « Rapport de force ».
// L'entreprise (Korvane Industries), la ville (Valmerande) et les personnages sont fictifs.

import { AUTRES_FREINS, AUTRES_RELANCES, AUTRES_PROCHES } from './freins-autres.js';
import { PERSO, appliquerServices } from './perso.js';

export const ENTREPRISE = PERSO?.entreprise || 'Korvane Industries';
export const VILLE = PERSO?.ville || 'Valmerande';
export const EFFECTIF = PERSO?.effectif || 500;
// Selon la taille : les sièges au CSE (article R2314-1) et les heures de délégation d'un·e titulaire
export const siegesCse = (n = EFFECTIF) => ({ 100: 6, 250: 11, 500: 13, 1000: 17 })[n] || 13;
export const HEURES_DELEGATION = { 100: 21, 250: 22, 500: 24, 1000: 24 }[EFFECTIF] || 24;

export const PROBLEMES = {
    salaire: { nom: 'Salaire' },
    horaires: { nom: 'Horaires' },
    fatigue: { nom: 'Santé au travail' },
    precarite: { nom: 'Contrat précaire' },
    harcelement: { nom: 'Harcèlement' },
    represailles: { nom: 'Peur des représailles' }
};

// Celles et ceux des autres entreprises ont leur propre histoire
export const VOISINS = {
    hugo: { probleme: 'horaires', accroche: '« Chez Ribelle aussi, les tournées débordent. On vous a vus sortir. »', recit: '« Le patron dit que si Korvane plie, il faudra bien qu’il discute aussi. »', oui: '« D’accord. J’en parle au dépôt, et on vient à plusieurs. »' },
    sandrine: { probleme: 'fatigue', accroche: '« À la clinique, on court toute la journée avec des effectifs en moins. »', recit: '« Nous, on ne peut pas laisser les patients. Mais on peut venir après le service. »', oui: '« Je viendrai après mon repos. Et pas toute seule. »' },
    mehdi: { probleme: 'precarite', accroche: '« À l’hyper, c’est temps partiel imposé et planning au dernier moment. »', recit: '« La “compétitivité”, je connais : moins d’heures payées, plus de travail. »', oui: '« Je viens. Je préviens ceux de la mise en rayon. »' },
    paul: { probleme: 'fatigue', accroche: '« Au lycée, les classes débordent et les postes manquent. »', recit: '« Les services publics, c’est aussi l’affaire de vos enfants. On marche ensemble ? »', oui: '« Soit. Je mets un mot en salle des profs. »' },
    yvette: { probleme: 'salaire', accroche: '« J’ai fait trente ans de métallurgie. Ma pension, je la compte au centime. »', recit: '« Ce qu’on a gagné, on l’a gagné à plusieurs. Vos luttes, ce sont les miennes. »', oui: '« Évidemment. Et j’amène mon carnet d’adresses. »' }
};

export const REPONSES_OUI = [
    '« D’accord, je viens. Mais on reste ensemble, hein. »',
    '« Ça fait trop longtemps que ça dure. Compte sur moi. »',
    '« Dans mon coin, je n’aurais jamais osé. À plusieurs, oui. »'
];

export const REPONSES_NON = {
    direct: ['« Doucement ! Tu ne sais même pas ce que je vis. »', '« Tu veux me faire virer ? Pas comme ça. »'],
    prepare: ['« Je t’entends, et tu n’as pas tort. Laisse-moi réfléchir. »', '« Pas encore. Je veux voir qu’on est assez nombreux. »']
};

// Quand un frein en cache un autre : ce qui s’ajoute, pour ceux de la première liste
// (les suivants ont déjà leurs « indice »)
export const AUSSI = {
    temps: '« Et puis je n’ai déjà pas une soirée à moi. »',
    peur: '« Et puis, si ça se sait là-haut… »',
    cout: '« Et puis une cotisation, en ce moment, ça compte. »',
    image: '« Et puis la CGT, on la voit surtout quand ça chauffe. »',
    politique: '« Et puis je n’ai pas envie qu’on me dise pour qui voter. »',
    greve: '« Et puis, avec une carte, on doit faire toutes les grèves, non ? »',
    resignation: '« Et puis, franchement, qu’est-ce que ça changera ? »'
};

// Les freins à l’adhésion. « devine » : la question fermée ; « argument » : la réponse qui le lève
export const FREINS = {
    // Politiques, société, jugement : dans leur fichier
    ...AUTRES_FREINS,
    temps: {
        nom: 'le manque de temps',
        devine: '« C’est une question de temps ? »',
        argument: '« Les contraintes ne sont pas les mêmes pour tout le monde. On doit adapter les horaires, partager les tâches et utiliser collectivement les moyens syndicaux au lieu d’imposer un seul modèle de militant. »'
    },
    peur: {
        nom: 'la peur des ennuis',
        devine: '« Tu as peur pour ta place ? »',
        argument: '« La discrimination syndicale est interdite. Tu choisis de parler de ton adhésion ou non ; on sécurise tes informations et on réfléchit avec toi aux risques et aux protections. »'
    },
    cout: {
        nom: 'le prix de la cotisation',
        devine: '« C’est le prix de la cotisation ? »',
        argument: '« Je comprends que chaque euro compte. On peut calculer ensemble ta cotisation selon les règles de la CGT, regarder le crédit d’impôt si tu y as droit et t’expliquer à quoi sert cet argent. Tu décides. »'
    },
    image: {
        nom: 'l’image du syndicat qui conteste tout',
        devine: '« C’est l’image de la CGT qui te gêne ? »',
        argument: '« On conteste ce qui dégrade le travail, et on propose ce qui répond aux besoins des salariés. Le syndicat construit des revendications, négocie, agit et fait vivre les droits conquis. »'
    },
    politique: {
        nom: 'la crainte d’un syndicat politique',
        devine: '« Tu trouves ça trop politique ? »',
        argument: '« La CGT est indépendante des partis, y compris lorsqu’elle prend position sur des choix de société. Ses orientations et revendications se construisent démocratiquement dans l’organisation. »'
    },
    greve: {
        nom: 'la peur d’être obligé de faire grève',
        devine: '« C’est la grève qui t’inquiète ? »',
        argument: '« La carte te permet de participer aux décisions, pas d’être contraint à faire grève. On cherche à convaincre nos collègues, à construire leur engagement libre. »'
    },
    resignation: {
        nom: 'le sentiment que rien ne changera',
        devine: '« Tu penses que ça ne sert à rien ? »',
        argument: '« On ne gagne pas à tous les coups. Mais les droits dont on bénéficie ont souvent été conquis collectivement. Regardons ce qu’on veut changer, les collègues concernés et les forces à construire. »'
    },

    // Les freins qui suivent sont tirés au sort à chaque partie : « indice » et « hesite »
    // sont donc écrits pour aller à plusieurs personnes. « qui » limite à celles que ça concerne
    precaire: {
        nom: 'le sentiment que la carte n’est pas pour les précaires',
        qui: ['lucas', 'kevin', 'ines'],
        devine: '« C’est à cause de ton contrat ? »',
        argument: '« CDI, CDD, intérim : le statut ne doit pas diviser les salariés. La CGT peut t’accompagner pendant et entre tes missions ; on fait le lien avec l’organisation qui correspond à ta situation. »',
        hesite: ['« Moi, la carte… je ne suis pas sûr d’être concerné. »'],
        indice: ['« Dans six mois je serai peut-être ailleurs. Un syndicat d’ici, pour quelqu’un de passage… »']
    },
    cadre: {
        nom: 'l’idée que la CGT, c’est seulement pour les ouvriers',
        qui: ['claire', 'olivier', 'leila', 'elodie', 'karim', 'thomas'],
        devine: '« Tu penses que ce n’est que pour l’atelier ? »',
        argument: '« Les ingénieurs, cadres et techniciens font aussi partie du salariat. L’Ugict-CGT porte leurs enjeux spécifiques avec l’ensemble de la CGT : qualifications, responsabilité, charge et sens du travail. »',
        hesite: ['« Je ne suis pas sûr d’avoir ma place là-dedans. »'],
        indice: ['« Les drapeaux, les parkas… Dans mon poste, les problèmes ne ressemblent pas à ceux de l’atelier. »']
    },
    delegation: {
        nom: 'l’idée que les élu·es suffisent',
        devine: '« Tu comptes sur les autres ? »',
        argument: '« Les mandats sont des moyens d’action, pas une force à eux seuls. Quand les syndiqués construisent les revendications et que les salariés les portent, les élus ne sont plus isolés. »',
        hesite: ['« Vous faites très bien le travail sans moi. »', '« Je vote pour vous, c’est déjà ça, non ? »'],
        indice: ['« De toute façon, s’il y a un accord, j’en profiterai comme tout le monde. »', '« Vous avez des élus, ils sont là pour ça. Qu’est-ce qu’une carte de plus changerait ? »']
    },
    experience: {
        nom: 'une mauvaise expérience passée',
        sauf: ['ines', 'lucas'],
        devine: '« Tu as été déçu d’un syndicat ? »',
        argument: '« Si tu as été oublié après ton adhésion, c’est un défaut de notre vie syndicale. On doit accueillir, informer, former et rendre compte. Tu peux mettre cette question en débat. »',
        hesite: ['« J’ai déjà donné. »', '« Les cartes, j’ai connu. »'],
        indice: ['« Dans ma boîte d’avant, on m’a fait signer, puis je n’ai plus jamais revu personne. »', '« Le jour où j’ai eu besoin, le délégué était aux abonnés absents. »']
    },
    competence: {
        nom: 'le sentiment de ne pas être à la hauteur',
        devine: '« Tu as peur de ne pas savoir faire ? »',
        argument: '« Tu connais ton travail et ce que vivent tes collègues. Les savoir-faire syndicaux, ça s’apprend par la pratique collective et la formation, sans devoir tout maîtriser dès le départ. »',
        hesite: ['« Je ne suis pas la bonne personne pour ça. »'],
        indice: ['« Vous parlez d’accords, d’articles de loi… Moi, dès qu’il faut parler devant trois personnes, je perds mes mots. »', '« Je n’ai jamais rien compris à ces histoires de négociation. Je ferais tache. »']
    },
    engagement: {
        nom: 'la crainte de devoir prendre des responsabilités',
        devine: '« Tu as peur qu’on t’en demande trop ? »',
        argument: '« Adhérer donne une place dans la décision ; cela ne te désigne pas automatiquement à un mandat. Tu choisis tes responsabilités, à ton rythme, et le collectif t’accompagne. »',
        hesite: ['« Je vois très bien comment ça finit. »'],
        indice: ['« On commence par la carte, et six mois après on se retrouve élu, trésorier et colleur d’affiches. »', '« À l’association du quartier, j’ai dit oui une fois. Depuis, je fais tout. »']
    },
    entourage: {
        nom: 'le regard des proches',
        devine: '« Chez toi, ça passerait mal ? »',
        argument: '« Ton adhésion est un choix personnel. Tu peux en parler chez toi à partir de ce que tu vis au travail, mais tu n’as pas à te justifier auprès de qui que ce soit. »',
        hesite: ['« C’est plus compliqué que ça pour moi. »'],
        indice: ['« À la maison, dès qu’on dit “syndicat”, ça finit en dispute à table. »', '« Mon père répète que ceux qui se font remarquer le paient toujours. Je n’ai pas envie de l’entendre. »']
    },
    carriere: {
        nom: 'la crainte pour son évolution',
        sauf: ['lucas', 'kevin'],
        devine: '« Tu penses à ta promotion ? »',
        argument: '« La discrimination liée à l’activité syndicale est interdite. On ne peut pas te promettre qu’elle n’arrivera jamais ; on peut identifier les risques et construire avec toi les moyens de les faire constater et cesser. »',
        hesite: ['« Ce n’est pas le bon moment pour moi. »'],
        indice: ['« On m’a parlé d’un poste de chef d’équipe l’an prochain. Alors les étiquettes… »', '« Mon entretien annuel est dans un mois. Je préfère ne pas me faire remarquer. »']
    },
    // En deux temps, comme dans la formation : ici « pourquoi se syndiquer ? », quel que soit le
    // syndicat ; « pourquoi à la CGT ? » est la question d’après (RELANCES)
    concurrence: {
        nom: 'l’hésitation entre les syndicats',
        devine: '« Tu hésites avec un autre syndicat ? »',
        argument: '« Se syndiquer, c’est passer de l’isolement à une organisation collective des salariés. La CGT lie l’amélioration de nos conditions de vie et de travail à la transformation de la société. »',
        hesite: ['« Il n’y a pas que vous, hein. »'],
        indice: ['« Les autres aussi m’ont donné un tract. Ils disent tous qu’ils défendent les salariés. Comment je sais ? »', '« Syndicat ou syndicat, c’est pareil, non ? Vous dites tous la même chose. »']
    },
    individuel: {
        nom: 'l’envie de se débrouiller seul',
        sauf: ['lucas'],
        devine: '« Tu préfères régler ça seul ? »',
        argument: '« Une solution individuelle peut être utile. Mais si l’on veut des droits durables pour tous les collègues, il faut construire des revendications et une force collective qui ne dépendent pas du bon vouloir du chef. »',
        hesite: ['« Je préfère faire à ma façon. »'],
        indice: ['« Jusqu’ici, quand je veux quelque chose, je vais voir le chef, on s’arrange entre nous. »', '« J’ai toujours su me défendre. Les affaires des autres, c’est les affaires des autres. »']
    },
    jamais: {
        nom: 'le fait qu’on ne lui ait jamais demandé',
        devine: '« On ne t’a jamais demandé ? »',
        argument: '« Tu as raison : c’est à nous de proposer clairement l’adhésion. Est-ce que tu veux rejoindre la CGT, participer aux décisions et construire avec nous ce qu’on revendique ? »',
        hesite: ['« Ah. Je ne m’attendais pas à ça. »'],
        indice: ['« La carte ? En vrai, personne ne m’a jamais posé la question. »', '« Je pensais que vous choisissiez vos gens. On ne m’a jamais rien proposé. »']
    },
    absents: {
        nom: 'le sentiment qu’on ne voit jamais la CGT',
        devine: '« Tu ne nous vois pas assez ? »',
        argument: '« Si on ne vient jamais dans ton service, c’est à nous de changer. On fixe une date pour revenir, on écoute les collègues et on réfléchit avec vous à une implantation durable. »',
        hesite: ['« Faudrait déjà qu’on se croise. »'],
        indice: ['« Votre syndicat, dans mon coin, on ne le voit jamais. »', '« La CGT, chez nous, c’est une vieille affiche sur un panneau. Personne ne passe. »']
    },
    connaitre: {
        nom: 'l’envie de connaître avant de s’engager',
        devine: '« Tu veux d’abord voir qui on est ? »',
        argument: '« Tu veux comprendre avant de décider, et c’est légitime. Je peux te présenter notre activité, les statuts, la cotisation, la formation et les décisions du syndicat. »',
        hesite: ['« Je ne signe rien comme ça. »'],
        indice: ['« Je veux savoir où je mets les pieds. Je ne vous connais pas. »', '« La CGT, j’en entends parler. Mais dedans, ça marche comment ? Qui fait quoi, qui décide ? »']
    },
    soutien: {
        nom: 'l’idée qu’aider sans carte suffit',
        devine: '« Tu aides déjà, ça te suffit ? »',
        argument: '« Merci de soutenir l’action. En adhérant, tu ne seras plus seulement un soutien : tu pourras prendre part aux décisions, proposer des revendications et développer la force du collectif. »',
        hesite: ['« Je vous donne déjà un coup de main, non ? »'],
        indice: ['« Quand il y a une manif, je viens. Quand il y a un loto, je prends des tickets. La carte, pour quoi faire de plus ? »', '« La pétition, je l’ai signée. La collecte, j’ai mis ma pièce. Je soutiens, à ma façon. »']
    },
    irrealiste: {
        nom: 'l’impression que les revendications sont impossibles',
        devine: '« Ça te paraît impossible ? »',
        argument: '« Beaucoup de droits qui semblaient impossibles ont été conquis par les luttes. Partons de vos besoins et de la richesse produite, examinons les moyens d’agir et construisons une revendication à plusieurs. »',
        hesite: ['« Faut pas rêver, hein. »'],
        indice: ['« Tout ce que vous demandez, la boîte ne le donnera jamais. »', '« Des augmentations, des embauches… Avec les chiffres qu’on nous montre, c’est croire au Père Noël. »']
    },
    loin: {
        nom: 'le sentiment que la CGT est loin de ses préoccupations',
        devine: '« On ne parle pas de ta vie à toi ? »',
        argument: '« Raconte-moi ta semaine. On part du travail réel, pas d’une liste préparée sans les salariés. Ce que tu vis peut devenir une revendication, même si on doit d’abord traiter une situation individuelle. »',
        hesite: ['« Tout ça, ça me paraît loin. »'],
        indice: ['« Les grandes annonces à la télé, d’accord. Mais ce qui me prend la tête, à moi, personne n’en parle. »', '« Vos sujets, ce ne sont pas les miens. »']
    },
    plustard: {
        nom: 'l’envie de remettre à plus tard',
        devine: '« Tu préfères attendre ? »',
        argument: '« Prends le temps dont tu as besoin. Qu’est-ce qui te manque pour prendre ta décision ? Avec ton accord, on peut convenir d’un moment pour en reparler. »',
        hesite: ['« Oui, peut-être… un de ces jours. »'],
        indice: ['« Je suis d’accord avec vous, hein. Mais plus tard. »', '« Reparle-m’en après l’été. Là, je ne le sens pas encore. »']
    },
    titulaire: {
        nom: 'l’idée qu’en CDI on ne risque rien',
        sauf: ['lucas', 'kevin', 'ines'],
        devine: '« Tu te sens à l’abri ? »',
        argument: '« Le CDI ne règle pas à lui seul les questions de rémunération, de charge de travail, de santé ou d’avenir de l’emploi. Les droits se défendent et se développent collectivement, tous statuts confondus. »',
        hesite: ['« Moi, ça va, je n’ai pas à me plaindre. »'],
        indice: ['« Je suis en CDI, je fais mon boulot, je ne risque rien. Le syndicat, c’est quand on est en danger. »', '« J’ai un CDI. Les soucis, c’est plutôt pour les contrats courts, non ? »']
    }
};

// Des freins voisins : la réponse de l’un passerait pour juste face à l’autre, on ne la
// propose donc jamais à côté
const PROCHES = [
    ...AUTRES_PROCHES,
    'absents experience', 'absents jamais', 'absents loin', 'absents cadre',
    'soutien delegation', 'plustard temps', 'loin image', 'loin cadre',
    'temps engagement', 'engagement competence', 'peur carriere', 'peur entourage',
    'resignation irrealiste', 'resignation individuel', 'resignation image',
    'irrealiste individuel', 'irrealiste image',
    'individuel delegation', 'individuel titulaire',
    'connaitre plustard', 'connaitre experience', 'connaitre concurrence',
    'concurrence individuel', 'concurrence resignation', 'concurrence delegation',
    'concurrence irrealiste', 'concurrence image'
];
// « Pourquoi se syndiquer ? » n’est jamais tout à fait à côté : ce n’est jamais une fausse piste
export const tropProches = (vrai, autre) => autre === 'concurrence'
    || PROCHES.includes(`${vrai} ${autre}`) || PROCHES.includes(`${autre} ${vrai}`);

// Les compétences gagnées en grandissant : seuil = nombre de syndiqué·es, une fois la section créée
export const COMPETENCES = [
    { id: 'journal', seuil: 5, nom: 'Le journal de la section', effet: 'Des tracts qui parlent du concret : chaque tractage mobilise bien plus.' },
    { id: 'formation', seuil: 10, nom: 'Le plan de formation de la section', effet: 'Deux fois plus de places à chaque session de formation.' },
    { id: 'referents', seuil: 15, nom: 'Des référent·es dans chaque service', effet: 'Les collègues viennent plus nombreux d’eux-mêmes.' },
    // Celui-là ne tombe pas tout seul : il se décide en assemblée (menu Actions)
    { id: 'syndicat', seuil: 20, manuelle: true, nom: 'Le syndicat CGT Korvane (métallurgie)', effet: 'À créer ensemble : confiance en hausse, collectes et rapport de force plus forts.' },
    { id: 'commission', seuil: 50, nom: 'La commission revendicative', effet: 'Des dossiers préparés : la direction lâche davantage à la NAO.' }
];

// Le parcours de formation syndicale CGT, dans l’ordre où on le suit
export const FORMATIONS = {
    decouvrir: { nom: 'Découvrir la CGT', pour: 'pour tou·tes les salarié·es', duree: '2 heures', effet: 'Des cartes suivent' },
    impliquer: { nom: 'S’impliquer dans la CGT', pour: 'pour chaque syndiqué·e, dès l’adhésion', duree: '1 journée', effet: 'Campagnes et élections plus fortes' },
    participer: { nom: 'Participer à la vie de la CGT', pour: 'pour prendre des responsabilités', duree: 'plusieurs jours', effet: 'Collecte meilleure, moins de départs' },
    mandat: { nom: 'Formation au mandat', pour: 'pour les élu·es du CSE', duree: 'plusieurs jours', effet: 'Plus de poids à la NAO' }
};

// L’histoire de Rémi, avant que la partie commence
export const PROLOGUE = [
    {
        titre: 'Korvane Industries, Valmerande',
        texte: 'Rémi est opérateur à l’atelier de montage depuis huit ans. Il aime son métier : fabriquer des pompes solides, avec des collègues qui connaissent leur travail.\n\nKorvane emploie 500 personnes. Depuis son rachat par un groupe financier, les objectifs de production augmentent sans que les moyens suivent. À chaque réunion revient le même mot : « compétitivité ». Rémi commence à se demander qui bénéficie de ces efforts.',
        suivant: 'Et puis ?'
    },
    {
        titre: 'Ce que Rémi a vu',
        texte: 'Les mêmes difficultés reviennent à chaque prise de poste. Chacun en parle dans son coin, mais personne n’a encore mis les situations bout à bout.',
        lignes: [
            { nom: 'La paie', texte: 'des heures supplémentaires faites, et pas payées.' },
            { nom: 'La pause', texte: 'sautée les jours de rush, même après six heures de travail.' },
            { nom: 'La presse n° 3', texte: 'une protection démontée pour gagner quelques secondes.' },
            { nom: 'Lucas', texte: 'intérimaire depuis deux ans sur le même poste.' }
        ],
        sousTexte: 'Le droit est écrit. Ici, il passe après l’argent et la compétitivité.',
        suivant: 'Rémi ne peut plus faire semblant'
    },
    {
        titre: 'Seul devant le chef',
        texte: 'Rémi va voir son responsable, sa fiche de paie à la main. « Je vais vérifier », lui répond-on. Quelques semaines plus tard, rien n’a changé.\n\nÀ la pause, il découvre que ses collègues ont le même problème. Seul, on peut avoir raison et ne rien obtenir. À plusieurs, on pourrait peser autrement.',
        suivant: 'Où aller ?'
    },
    {
        titre: 'La porte de l’union locale',
        texte: 'Rémi pousse la porte de l’union locale CGT. Josiane lui demande ce qui se passe, ce qu’il voudrait changer et si d’autres collègues vivent la même chose.\n\n« On va regarder tes droits ensemble. La CGT, ce n’est pas quelqu’un qui se bat à ta place : ce sont les salariés qui s’organisent pour décider et agir. Tu veux en faire partie ? »\n\nRémi prend sa carte.',
        sousTexte: 'Syndiqués à la CGT chez Korvane : 1. Tout reste à construire.',
        suivant: 'Et maintenant ?'
    },
    {
        titre: 'Découvrir la CGT',
        texte: 'Josiane propose à Rémi une première formation. Elle lui explique comment la richesse est produite, comment elle se répartit et pourquoi les travailleurs s’organisent. Il découvre la CGT, son histoire, son projet de transformation sociale et un parcours de formation à poursuivre.',
        lignes: [
            { nom: '1. Découvrir', texte: 'la CGT : pour tou·tes les salarié·es.' },
            { nom: '2. S’impliquer', texte: 'dans la CGT : pour chaque syndiqué·e, dès l’adhésion.' },
            { nom: '3. Participer', texte: 'à la vie de la CGT : pour prendre des responsabilités.' },
            { nom: 'Au mandat', texte: 'une formation pour les élu·es, comme au CSE.' }
        ],
        sousTexte: '« Une carte, c’est le début. On ne laisse personne se débrouiller seul avec. »',
        suivant: 'Et dans l’atelier, on fait comment ?'
    },
    {
        titre: 'La méthode, selon Josiane',
        texte: 'Avant son retour à l’atelier, Josiane lui propose trois repères : écouter les collègues, les renseigner sur ce qu’ils vivent, puis proposer de s’organiser et d’adhérer. À lui d’en faire une démarche collective.',
        lignes: [
            { nom: '1. Écouter', texte: '« Toi, s’il y a une chose que tu voudrais changer au travail ? » Partir du travail réel, des besoins et de l’expérience des collègues : personne ne connaît mieux leur travail qu’eux.' },
            { nom: '2. Renseigner', texte: 'Vérifier les droits concernés, expliquer avec des mots simples et rechercher les causes communes. Un droit doit être défendu, et d’autres restent à conquérir.' },
            { nom: '3. Proposer', texte: 'Proposer explicitement l’adhésion : expliquer ce que permet la carte, écouter les hésitations sans les deviner, respecter la décision et convenir d’un suivi avec l’accord de la personne.' }
        ],
        sousTexte: '« On apporte une aide quand elle est nécessaire, mais on construit avec les salariés, pas à leur place. On convainc sans jamais contraindre. »',
        suivant: 'Retourner à l’atelier'
    }
];

// Collègues et personnes à convaincre. zone = où ils attendent dans le monde.
const EQUIPE = [
    { id: 'samira', nom: 'Samira', role: 'Opératrice de montage', zone: 'atelier', niveau: 1 },
    { id: 'bruno', nom: 'Bruno', role: 'Soudeur', zone: 'atelier', niveau: 1 },
    { id: 'karim', nom: 'Karim', role: 'Régleur', zone: 'atelier', niveau: 1 },
    { id: 'elodie', nom: 'Élodie', role: 'Contrôleuse qualité', zone: 'atelier', niveau: 1 },
    { id: 'lucas', nom: 'Lucas', role: 'Intérimaire', zone: 'atelier', niveau: 1, probleme: 'precarite' },
    { id: 'nadia', nom: 'Nadia', role: 'Peintre industrielle', zone: 'atelier', niveau: 1 },
    { id: 'jeanmarc', nom: 'Jean-Marc', role: 'Cariste', zone: 'atelier', niveau: 1, relais: 'Son chariot traverse tous les services.' },
    { id: 'ines', nom: 'Inès', role: 'Apprentie', zone: 'atelier', niveau: 1 },

    { id: 'fatou', nom: 'Fatou', role: 'Agente de nettoyage (sous-traitance)', zone: 'cour', niveau: 2, relais: 'Le ménage passe partout : ateliers, bureaux, vestiaires.' },
    { id: 'thomas', nom: 'Thomas', role: 'Technicien de maintenance', zone: 'cour', niveau: 2 },
    { id: 'aurelie', nom: 'Aurélie', role: 'Magasinière', zone: 'cour', niveau: 2 },
    { id: 'said', nom: 'Saïd', role: 'Agent de sécurité', zone: 'cour', niveau: 2, relais: 'Au portail matin et soir, toute l’entreprise passe devant lui.' },

    { id: 'marc', nom: 'Marc', role: 'Chauffeur-livreur', zone: 'logistique', niveau: 3 },
    { id: 'julie', nom: 'Julie', role: 'Préparatrice de commandes', zone: 'logistique', niveau: 3 },
    { id: 'kevin', nom: 'Kévin', role: 'Intérimaire à la logistique', zone: 'logistique', niveau: 3, probleme: 'precarite' },
    { id: 'claire', nom: 'Claire', role: 'Ingénieure méthodes', zone: 'bureaux', niveau: 3 },
    { id: 'olivier', nom: 'Olivier', role: 'Comptable', zone: 'bureaux', niveau: 3 },
    { id: 'leila', nom: 'Leïla', role: 'Assistante commerciale', zone: 'bureaux', niveau: 3 },

    { id: 'hugo', nom: 'Hugo', role: 'Conducteur aux Transports Ribelle', zone: 'ribelle', niveau: 4 },
    { id: 'sandrine', nom: 'Sandrine', role: 'Aide-soignante à la clinique des Tilleuls', zone: 'clinique', niveau: 4 },
    { id: 'mehdi', nom: 'Mehdi', role: 'Employé à l’hyper Grandval', zone: 'hyper', niveau: 4 },
    { id: 'paul', nom: 'Paul', role: 'Enseignant au lycée du Belvédère', zone: 'lycee', niveau: 4 },
    { id: 'yvette', nom: 'Yvette', role: 'Retraitée de la métallurgie', zone: 'marche', niveau: 4 }
];
// Dans une partie sur mesure, les métiers peuvent changer ; les personnes restent
export const PERSONNES = EQUIPE.map((p) => (PERSO?.metiers[p.id] ? { ...p, role: PERSO.metiers[p.id] } : p));

export const REVENDICATIONS = [
    { id: 'salaires', nom: 'Salaires', detail: 'Augmentation générale, pas seulement des primes.', entreprise: true },
    { id: 'temps', nom: 'Temps de travail', detail: 'Travailler moins pour travailler mieux et toutes et tous : cap sur les 32 heures.', entreprise: true },
    { id: 'embauches', nom: 'Embauches', detail: 'CDI pour les précaires, remplacement des départs.', entreprise: true },
    { id: 'conditions', nom: 'Conditions de travail', detail: 'Cadences, sécurité, prévention, respect.', entreprise: true },
    { id: 'egalite', nom: 'Égalité femmes-hommes', detail: 'À travail de valeur égale, salaire égal.', entreprise: true },
    { id: 'retraite', nom: 'Retraite', detail: 'Droit à un départ plus tôt, pénibilité reconnue. Se gagne aussi avec l’interpro.', entreprise: false },
    { id: 'services', nom: 'Services publics', detail: 'École, santé, transports. Se gagne avec toutes et tous.', entreprise: false }
];

export const CONCERNE = {
    salaire: 'salaires', horaires: 'temps', fatigue: 'conditions',
    precarite: 'embauches', harcelement: 'conditions', represailles: null
};

// Le refrain de Rémi : lui d’abord, puis les syndiqué·es et le cortège
export const REFRAIN = 'On fait tout ça pour gagner';

export const SLOGANS = [
    `${REFRAIN} !`,
    'On lâche rien !',
    'Tous ensemble, tous ensemble, oui !',
    'Public, privé, même combat !',
    'À travail égal, salaire égal !',
    'De l’argent, il y en a, dans les caisses du patronat !',
    'Les salaires, pas les dividendes !',
    'So-so-solidarité !',
    'C’est dans la rue que ça se passe !'
];

export const MOTS = [
    `${REFRAIN}.`,
    'T’as vu le monde ?',
    'Jamais j’aurais cru venir.',
    'On tient, on tient !',
    'Ma fille est fière.',
    'Cette fois, on est ensemble.',
    'Passe-moi un drapeau.',
    'On vote ce soir en AG.',
    'Même les bureaux sortent !'
];

export const NIVEAUX = [
    null,
    {
        titre: 'L’atelier',
        heure: 'Petit matin',
        texte: 'À la prise de poste, va à la rencontre des collègues. Écoute ce qu’ils vivent, vérifie les droits qui les concernent et identifie les besoins communs. Propose d’agir ensemble et d’adhérer ; prépare dès maintenant la suite pour accueillir les nouveaux syndiqués.',
        repere: 'Le syndicat est la base de toute la CGT : ce sont les syndiqué·es qui y décident.'
    },
    {
        titre: 'La section syndicale',
        heure: 'Matin',
        texte: 'Rémi n’est plus [seul|seule] : à la pause, les collègues commencent à relier leurs difficultés. Construisez la section et les revendications, proposez l’adhésion, accueillez et formez. Dans le jeu, votre implantation, la vie syndicale et vos résultats électoraux ouvrent de nouvelles possibilités, dont la caisse de grève.',
        repere: 'Depuis la loi du 27 décembre 1968, la section syndicale a sa place reconnue dans l’entreprise. Les délégués du personnel, nés en 1936, sont aujourd’hui fondus dans le CSE.'
    },
    {
        titre: 'Toute l’entreprise',
        heure: 'Après-midi',
        texte: 'Le bruit a fait le tour de l’usine. Production, logistique, bureaux, intérim et sous-traitance : chacun travaille à sa façon, mais les droits doivent concerner tous les salariés. L’assemblée construit et décide des suites, en associant les personnes concernées.',
        repere: '1936 : les grèves de juin arrachent les congés payés et la semaine de 40 heures.'
    },
    {
        titre: 'La ville',
        heure: 'Fin de journée',
        texte: 'Les difficultés de Korvane se retrouvent ailleurs dans Valmerande. L’union locale rassemble les métiers, l’union départementale coordonne les solidarités. Construisez avec eux les revendications communes, les convergences et les mobilisations.',
        repere: 'La CGT est née à Limoges en 1895. La charte d’Amiens (1906) affirme l’indépendance du syndicat à l’égard des partis.'
    },
    {
        titre: 'Le bras de fer',
        heure: 'Nuit',
        texte: 'La négociation s’ouvre. On ne vient pas avec une revendication improvisée : les syndiqué·es ont construit un mandat, des priorités et les suites possibles. Implantation, audience, mobilisation et solidarité pèsent sur les discussions. La délégation rend compte et le collectif décide de la suite.',
        repere: 'La grève est un droit constitutionnel. Dans le privé ordinaire, il n’y a pas de préavis général ; les revendications professionnelles doivent être connues de l’employeur. Vérifier les règles spécifiques, notamment dans certains services publics.'
    }
];

export const REPERES = [
    ['1895', 'Fondation de la CGT au congrès de Limoges.'],
    ['1906', 'Charte d’Amiens : indépendance syndicale et double besogne, défendre les intérêts immédiats des travailleurs et préparer leur émancipation par la transformation sociale.'],
    ['1936', 'Réunification de la CGT, grèves de juin, accords de Matignon : congés payés, 40 heures, délégués du personnel.'],
    ['1945', 'Création de la Sécurité sociale.'],
    ['1968', 'La section syndicale d’entreprise est reconnue par la loi.'],
    ['Aujourd’hui', 'Le CSE réunit les anciennes instances (délégués du personnel, comité d’entreprise, CHSCT) depuis les ordonnances de 2017.']
];

export const ORGANISATION = [
    ['Section syndicale', 'Les syndiqué·es d’un lieu de travail.'],
    ['Syndicat', 'Organisation de base de la CGT : les syndiqué·es y sont auteurs, acteurs et décideurs de leurs revendications, de leurs actions et de leur vie syndicale.'],
    ['Union locale (UL)', 'Rassemble les syndicats sur un territoire, développe la CGT et la solidarité interprofessionnelle, favorise la formation et les convergences, accompagne les salariés et les syndicats.'],
    ['Union départementale (UD)', 'Coordonne la CGT dans le département et soutient la vie des unions locales et des syndicats, le développement, la formation et les mobilisations interprofessionnelles.'],
    ['Fédération', 'Rassemble les syndicats selon le champ professionnel statutaire : revendications professionnelles, conventions et accords, développement et solidarité.'],
    ['Confédération', 'Rassemble les organisations de la CGT autour de ses orientations, de ses revendications et de son projet de transformation sociale, pour l’ensemble du salariat.']
];

// Article L4121-2 du Code du travail : les neuf principes généraux de prévention
export const PRINCIPES = [
    'Éviter les risques',
    'Évaluer les risques qui ne peuvent pas être évités',
    'Combattre les risques à la source',
    'Adapter le travail à l’homme (postes, équipements, méthodes), notamment pour limiter le travail monotone et cadencé',
    'Tenir compte de l’état d’évolution de la technique',
    'Remplacer ce qui est dangereux par ce qui ne l’est pas ou l’est moins',
    'Planifier la prévention : technique, organisation et conditions de travail, relations sociales, harcèlement moral et sexuel et agissements sexistes compris',
    'Faire passer la protection collective avant la protection individuelle',
    'Donner les instructions appropriées aux travailleurs'
];

// La tournée sécurité : où aller, ce qu'on y voit, ce qu'on demande
export const DANGERS = [
    { id: 'presse', nom: 'La presse n° 3', x: -40, z: 76, principe: 8,
      constat: 'Le carter de protection a été démonté pour gagner quelques secondes par pièce.',
      bon: 'Remettre une protection collective conforme et traiter le risque avant reprise du poste concerné',
      faux: ['Distribuer des gants aux opérateurs', 'Afficher « Attention aux mains »'] },
    { id: 'soudure', nom: 'La cabine de soudure', x: -17, z: 74.5, principe: 3,
      constat: 'L’aspiration est en panne. Les fumées restent dans la cabine.',
      bon: 'Faire réparer et vérifier l’aspiration : traiter le risque à la source avant de poursuivre dans des conditions dangereuses',
      faux: ['Donner des masques en papier', 'Ouvrir la porte quand il fait beau'] },
    { id: 'chariots', nom: 'L’allée des chariots', x: 32, z: 80.5, principe: 1,
      constat: 'Piétons et chariot élévateur se croisent au milieu de l’entrepôt.',
      bon: 'Séparer les circulations pour supprimer le croisement',
      faux: ['Demander aux piétons de faire attention', 'Faire klaxonner plus fort'] },
    { id: 'cadence', nom: 'La préparation de commandes', x: 37.6, z: 87.6, principe: 2,
      constat: '140 colis par heure affichés au-dessus du convoyeur. Personne n’a mesuré ce que ça fait aux dos et aux épaules.',
      bon: 'Évaluer la charge et l’inscrire au document unique, avec un plan d’action',
      faux: ['Une prime pour les plus rapides', 'Des étirements avant la prise de poste, et rien d’autre'] },
    { id: 'magasin', nom: 'Le magasin', x: 9.5, z: 63.5, principe: 4,
      constat: 'Le transpalette électrique est en panne depuis mars. Les caisses de 25 kg se portent à la main.',
      bon: 'Réparer le transpalette et revoir l’organisation : le travail s’adapte aux personnes',
      faux: ['Une affiche « Pliez les genoux »', 'Faire les caisses plus vite pour en finir'] },
    { id: 'menage', nom: 'Le chariot de ménage', x: -17, z: 55.5, principe: 6,
      constat: 'Un décapant très agressif, versé à la main, pour aller plus vite.',
      bon: 'Le remplacer par un produit moins dangereux',
      faux: ['Ne l’utiliser que le soir', 'Changer de personne chaque semaine'] },
    { id: 'bureaux', nom: 'Devant les bureaux', x: 43, z: 53, principe: 7,
      constat: 'Des remarques sexistes répétées à l’étage. « C’est pour rire », dit un responsable.',
      bon: 'Un plan de prévention qui inclut le harcèlement et les agissements sexistes',
      faux: ['Conseiller de ne pas le prendre mal', 'Attendre qu’une plainte soit déposée'] }
];

export const AUTRES_SYNDICATS = ['les Transports Ribelle', 'la clinique des Tilleuls', 'l’hyper Grandval', 'le lycée du Belvédère', 'les retraité·es'];

// Ce que les syndiqué·es viennent demander, en plus des promesses déjà faites
export const DEMANDES = [
    { id: 'planning', texte: '« Mon planning de la semaine prochaine a changé hier soir. Ils ont le droit ? »',
      oui: 'Vérifier ensemble l’accord et le délai de prévenance, puis l’écrire à la direction', non: 'Répondre que c’est comme ça partout',
      relance: ['« Et si le chef refuse de revenir dessus ? »', 'Y retourner à deux, l’accord sous le bras, et saisir les élu·es', 'Dire qu’on ne pourra rien faire de plus'],
      suite: 'Le délai applicable est rappelé par écrit. Le planning est revu cette fois ; le syndicat prévoit de suivre les prochains changements.' },
    { id: 'paie', texte: '« Il manque des heures sur ma fiche de paie. Tu peux regarder avec moi ? »',
      oui: 'Comparer avec les relevés d’heures et demander la régularisation', non: 'Envoyer voir les ressources humaines, sans accompagnement',
      relance: ['« Et si la direction dit que c’est moi qui me trompe ? »', 'Garder les relevés et demander une réponse écrite ; il reste le conseil de prud’hommes', 'Conseiller de laisser tomber'],
      suite: 'Les heures sont régularisées dans ce scénario. La personne propose de vérifier si des collègues ont vécu la même chose.' },
    { id: 'reunion', texte: '« On ne se voit jamais entre syndiqué·es. On pourrait se réunir ? »',
      oui: 'Fixer une date et préparer l’ordre du jour ensemble', non: 'Remettre à après les actions',
      suite: 'Les syndiqué·es se réunissent, fixent les suites et une répartition des tâches. Le compte rendu revient aussi à celles et ceux qui n’ont pas pu venir.', infos: 90 },
    { id: 'formation', texte: '« J’aimerais comprendre mes droits. Il y a une formation ? »',
      oui: 'Déposer une demande pour « S’impliquer dans la CGT »', non: 'Conseiller de chercher sur internet',
      suite: 'La demande est déposée. Un suivi est prévu pour préparer la formation, vérifier qu’elle a lieu et partager ce qui sera appris.', formation: 'impliquer' },
    { id: 'collegue', texte: '« Quelqu’un de mon service est à bout. Tu peux passer ? »',
      oui: 'Y aller à deux, écouter, et alerter les élu·es si besoin', non: 'Dire que ce n’est pas le rôle du syndicat',
      relance: ['« Et si la personne ne veut pas qu’on en parle ? »', 'Respecter, rester à ses côtés, et ne rien faire sans son accord', 'En parler au chef quand même'],
      suite: 'La personne n’est plus seule. Son service l’a vu.', gens: 2 },
    { id: 'cotisation', texte: '« Ma cotisation, elle sert à quoi exactement ? »',
      oui: 'Montrer comment elle se répartit et ce qu’elle finance ici', non: 'Dire que c’est compliqué',
      suite: 'La personne comprend le financement de la CGT et la répartition des cotisations. Elle sait comment participer au contrôle de leur utilisation.' },
    { id: 'parole', texte: '« Je voudrais dire un mot à la prochaine assemblée, mais je n’ose pas. »',
      oui: 'Préparer son intervention avec la personne', non: 'Proposer de parler à sa place',
      relance: ['« Et si on me coupe au milieu ? »', 'La présidence de séance garantit la parole : chacun est écouté jusqu’au bout', 'Lui dire de parler plus fort que les autres'],
      suite: 'La camarade prend la parole à son rythme. La salle écoute et d’autres proposent de contribuer à leur tour.' },
    { id: 'tract', texte: '« Dans les tracts, on ne parle jamais de notre service. »',
      oui: 'Proposer d’en écrire un passage ensemble', non: 'Répondre que le bureau s’en occupe',
      suite: 'Le tract reprend les préoccupations du service avec ses salarié·es ; la tournée permet de recueillir leurs réactions et de poursuivre le débat.' },
    { id: 'f-decouvrir', texte: '« Quelqu’un de mon équipe n’est pas syndiqué mais voudrait comprendre la CGT. Il y a quelque chose ? »',
      oui: 'Proposer « Découvrir la CGT » et y aller ensemble', non: 'Dire qu’on en parlera quand la carte sera prise',
      suite: 'Deux heures autour d’une table, et beaucoup de questions.', formation: 'decouvrir' },
    { id: 'f-participer', texte: '« J’ai suivi “S’impliquer”. J’aimerais prendre des responsabilités, c’est quoi la suite ? »',
      oui: 'Inscrire à « Participer à la vie de la CGT »', non: 'Répondre que le bureau est au complet',
      suite: 'La demande est déposée ; un accompagnement est prévu pour que le nouveau camarade acquière ses propres savoir-faire.', formation: 'participer' },
    { id: 'f-mandat', texte: '« Je viens d’être élu·e au CSE et je ne sais pas par où commencer. Il y a une formation ? »',
      oui: 'Demander la formation au mandat', non: 'Conseiller de regarder faire les autres',
      suite: 'La demande est déposée. Au prochain CSE, les questions seront préparées.', formation: 'mandat' }
];

// Prénoms des camarades qu’on ne croise pas dans les ateliers : la section grandit au-delà des visages connus
export const PRENOMS = ['Aline', 'Farid', 'Julie', 'Marc', 'Sonia', 'Yannick', 'Chloé', 'Denis', 'Amel', 'Pierre', 'Léa', 'Hamid', 'Nathalie', 'Cédric', 'Rosa', 'Bastien', 'Gwen', 'Idriss', 'Manon', 'Serge'];

// La relance : la bonne réponse ne suffit pas toujours, la personne revient avec une question
export const RELANCES = {
    ...AUTRES_RELANCES,
    temps: ['Et les réunions, c’est le soir ? Moi, le soir, je ne peux pas.', 'Choisissons avec les syndiqué·es des horaires et formats adaptés aux contraintes : relève, pause, compte rendu, binômes. Tu ne dois pas sacrifier ta vie pour avoir une voix.', 'Les réunions du soir sont plus simples pour la majorité ; on pourrait te transmettre un compte rendu.', 'Tu peux prendre ta carte et ne jamais venir, les autres s’en occuperont.'],
    peur: ['Et si quelqu’un le dit au chef ?', 'Si cela se produit, on t’écoute, on protège les informations et on examine ensemble les faits et les démarches possibles. Les discriminations syndicales sont interdites.', 'Je pense que le chef ne prendra pas le risque de te sanctionner.', 'On peut être plus visible pour montrer que l’on assume tous notre adhésion.'],
    cout: ['Et si un mois je suis juste ?', 'On regarde sans gêne la cotisation, les modalités statutaires, le calendrier des prélèvements et le crédit d’impôt éventuel. Les difficultés financières ne diminuent pas ta place.', 'Je peux te montrer le montant annuel après avantage fiscal.', 'On pourra toujours s’arranger sur les versements plus tard.'],
    image: ['Et quand la CGT dit non à tout, au national, tu défends ?', 'On peut en débattre sans suivre aveuglément une position. Regarde aussi les propositions et les revendications, à tous les niveaux de la CGT.', 'Je préfère te présenter l’argumentaire national avant que tu te fasses un avis.', 'Concentrons-nous seulement sur ce qui se décide à Korvane.'],
    politique: ['Et on ne va pas me dire pour qui voter ?', 'Non, ton vote t’appartient. La CGT défend les intérêts des salariés en toute indépendance ; tu participes aux débats sans adhérer à un parti.', 'Tu recevras les prises de position de la CGT et tu verras les choix proposés.', 'Je peux t’expliquer mon propre choix avant qu’on reprenne la discussion.'],
    greve: ['Et si les autres débrayent et pas moi, on me regardera de travers ?', 'Chacun décide librement, selon sa situation. On débat de l’action et de la solidarité, notamment des pertes de salaire, sans mettre à l’écart les non-grévistes.', 'Je peux essayer de l’expliquer aux autres si tu me préviens avant.', 'On privilégiera la négociation, tu ne devrais pas avoir à choisir souvent.'],
    resignation: ['Et si on perd, encore ?', 'On fera le bilan avec les collègues : ce qui a été obtenu, ce qui bloque et ce qu’il reste à construire. On ne peut pas garantir la victoire, mais on peut renforcer notre capacité d’agir.', 'Je pense que cette fois nous avons suffisamment de soutien pour gagner.', 'On doit d’abord rassembler les collègues qui croient à la démarche.'],
    precaire: ['Et si mon contrat s’arrête le mois prochain ?', 'On prépare le relais avec le syndicat ou l’UL qui correspond à ta situation et on regarde ce que tu peux faire valoir avant la fin de ta mission.', 'On consacrera le premier dossier à essayer d’obtenir ton embauche.', 'On peut se revoir lorsque tu connaîtras le renouvellement de ta mission.'],
    cadre: ['Et à l’atelier, on ne va pas me prendre pour quelqu’un de la direction ?', 'On part des qualifications, de la charge, du sens et des conditions du travail. Les enjeux propres aux cadres peuvent être portés avec ceux de tout le salariat.', 'On pourrait te proposer d’abord des rencontres entre cadres seulement.', 'Il vaut mieux attendre que les collègues de l’atelier te connaissent.'],
    delegation: ['Concrètement, ma carte, elle change quoi à la table ?', 'Ce sont les syndiqués qui construisent le mandat et les revendications, qui rendent visible la force collective et qui suivent les suites. Ce n’est pas une carte brandie devant le patron.', 'Elle montre surtout ton soutien aux élus déjà en place.', 'Elle finance le matériel dont se servent les élus.'],
    experience: ['Et si ça recommence, qu’on m’oublie une fois la carte prise ?', 'Tu le dis à la réunion des syndiqués : c’est à nous de rendre des comptes. Et on se fixe tout de suite un point dans un mois.', 'Je serai ton interlocuteur personnel, tu pourras m’appeler directement.', 'On peut te donner toutes nos coordonnées dès maintenant, ça devrait suffire.'],
    competence: ['Et si on me pose une question et que je ne sais pas ?', 'Tu peux répondre que tu dois vérifier. Personne n’a à tout savoir : on cherche avec le collectif et on utilise la formation pour gagner en autonomie.', 'On te donnera un argumentaire à mémoriser pour les questions fréquentes.', 'Tu pourras renvoyer toutes les questions vers un élu.'],
    engagement: ['Et quand le bureau cherchera du monde, on viendra me voir ?', 'On pourra te proposer une responsabilité, libre à toi d’accepter. Tu peux être accompagné et te former ; un refus ne retire rien à tes droits comme syndiqué.', 'On pourrait commencer avec une petite responsabilité pour voir si tu y prends goût.', 'On n’a pas besoin de nouvelles responsabilités pour l’instant, tu seras tranquille.'],
    entourage: ['Et si chez moi ils l’apprennent quand même ?', 'Tu choisis ce que tu souhaites partager et quand. Si la situation est difficile, on peut réfléchir ensemble à ce qui te protège sans te mettre davantage en difficulté.', 'Tu pourrais éviter d’en parler à la maison le plus longtemps possible.', 'On peut leur donner un tract pour qu’ils comprennent ton choix.'],
    carriere: ['Et si la promotion passe quand même à quelqu’un d’autre ?', 'On examinera les critères et les éléments de comparaison, avec ton accord et les personnes compétentes. On ne présume pas le motif d’une décision, on établit les faits.', 'Le chef connaît le droit, il ne devrait pas prendre ce risque.', 'On pourra discuter de ta promotion après ton adhésion.'],
    concurrence: ['Et pourquoi la CGT, alors ?', 'La CGT part du travail et des besoins, construit des revendications avec les syndiqués, négocie et agit. Elle cherche aussi à transformer les rapports sociaux. Compare les pratiques et choisis librement.', 'Regarde les résultats des derniers accords, tu verras pourquoi notre méthode vaut mieux.', 'Je pourrais t’expliquer en premier notre conception du syndicalisme de classe et de masse.'],
    individuel: ['Moi, mon chef m’a déjà accordé des choses.', 'Tant mieux si tu as pu obtenir quelque chose. Mais lorsque les règles et les garanties sont écrites et collectives, leur application ne repose pas sur une simple faveur personnelle.', 'Tu devrais profiter tant que la relation avec ton chef est bonne.', 'Tu peux continuer à négocier avec lui et nous appeler si cela ne suffit plus.'],
    jamais: ['Et pourquoi maintenant ?', 'Parce que tu as autant de raisons et de légitimité que les autres d’être acteur de l’organisation. Si tu veux, je t’explique ce que permet l’adhésion.', 'On souhaite atteindre un objectif d’adhésions ce mois-ci.', 'On pourra reprendre la discussion après avoir complété ton bulletin.'],
    absents: ['Et après aujourd’hui, vous reviendrez ?', 'On fixe une date ensemble, on identifie des collègues volontaires et on s’engage à rendre compte. Si on ne peut pas tenir le rendez-vous, on te prévient.', 'Nous pouvons augmenter la fréquence des publications sur le panneau.', 'On te donnera les coordonnées de l’élu qui suit votre secteur.'],
    connaitre: ['Et chez vous, qui décide ?', 'Les syndiqués débattent et choisissent leurs orientations et responsabilités. Les élus et mandatés portent les décisions et rendent compte.', 'Les orientations nationales donnent les priorités, on les décline localement.', 'Le bureau et les élus ont l’expérience des décisions à prendre.'],
    soutien: ['Et avec la carte, ça change quoi ?', 'Tu peux proposer et décider des revendications, être informé, te former et choisir ton implication. La cotisation rend possible l’activité indépendante de la CGT.', 'Une adhésion de plus représente un soutien visible pour nos campagnes.', 'On commence par demander l’adhésion à celles et ceux qui participent déjà aux actions.'],
    irrealiste: ['Et s’ils disent que les caisses sont vides ?', 'On utilise les informations disponibles au CSE, on vérifie les chiffres et on part des besoins. Ensuite, le collectif décide de la revendication et de la manière de la porter.', 'On peut dénoncer le discours de la direction sans attendre les données.', 'On devrait d’emblée ajuster la revendication aux moyens que la direction annonce.'],
    loin: ['Et si mon souci ne concerne que moi ?', 'On t’accompagne sur ce problème même s’il est individuel. Avec ton accord, on regarde si ses causes concernent aussi d’autres salariés, sans divulguer tes informations.', 'On pourrait le mettre sur la liste des sujets à traiter quand les urgences seront passées.', 'Apporte ton problème à la prochaine réunion, on verra à ce moment-là.'],
    plustard: ['Et après, vous allez me relancer ?', 'Seulement si tu souhaites qu’on en reparle : on convient d’une date, tu poses tes questions et tu restes libre de ta décision.', 'Une adhésion dès aujourd’hui permettrait de participer à la prochaine réunion.', 'Je te laisse mon numéro, ce sera à toi de reprendre contact.'],
    titulaire: ['Alors ma carte, elle servirait à qui ?', 'À toi comme aux autres : les salariés ont des intérêts communs, quels que soient leurs contrats. Tes décisions et revendications comptent aussi.', 'C’est un moyen de soutenir surtout celles et ceux dont le contrat est précaire.', 'Une carte peut servir de protection si la direction annonce un jour un plan social.']
};

// Le plan de l'entreprise. « x, z » : où aller dans le monde ; « plan » : sa case sur la carte dessinée
const SERVICES_KORVANE = [
    { id: 'gardiennage', court: 'Gardiennage', nom: 'Gardiennage et accueil', effectif: 12, x: 8, z: 29, plan: [112, 6, 86, 40],
      sujet: '« Douze heures seul à la guérite, la nuit et le week-end. Et tout le monde passe devant moi sans s’arrêter. »',
      bon: 'Passer à la relève et regarder ensemble le travail isolé', faux: ['Laisser un tract sur le comptoir et repartir', 'Promettre une prime à la prochaine négociation'],
      relance: ['« Je ne peux pas quitter mon poste pour vos réunions. »', 'La réunion vient à toi : quelques minutes à la relève, et un compte rendu à chaque fois', 'Ce n’est pas grave, on te racontera un jour'] },
    { id: 'maintenance', court: 'Maintenance', nom: 'Maintenance et magasin', effectif: 60, x: -30, z: 50, plan: [6, 58, 100, 62],
      sujet: '« On nous appelle à toute heure pour dépanner, et personne ne sait plus qui est d’astreinte. »',
      bon: 'Rassembler les plannings et les comparer avec l’accord', faux: ['Dire que dépanner, c’est le métier', 'Leur demander d’abord de prendre leur carte'],
      relance: ['« Si je parle, on me collera les pires interventions. »', 'On porte la demande à plusieurs, les élu·es la présentent : pas ton nom seul', 'C’est un risque à prendre'] },
    { id: 'nettoyage', court: 'Nettoyage', nom: 'Nettoyage (sous-traitance)', effectif: 18, x: -14, z: 46, plan: [116, 58, 74, 62],
      sujet: '« On arrive à 5 h, on repart à 8 h. Personne ne nous dit bonjour, et on n’est même pas Korvane. »',
      bon: 'Venir à 5 h, écouter, et voir avec l’union locale comment agir ensemble', faux: ['Répondre qu’on ne s’occupe que des salarié·es de Korvane', 'Envoyer un mail à leur encadrement'],
      relance: ['« Et mon employeur, ce n’est pas le vôtre. »', 'La sécurité sur ce site concerne tous ceux qui y travaillent : on la porte ensemble', 'Alors on ne pourra rien faire'] },
    { id: 'bureaux', court: 'Bureaux', nom: 'Bureaux et méthodes', effectif: 110, x: 37, z: 56, plan: [200, 58, 94, 62],
      sujet: '« La CGT, on croyait que c’était pour l’atelier. Nous, ce sont les soirées qui passent en mails. »',
      bon: 'Parler de la charge, du temps de travail et du droit à la déconnexion', faux: ['Distribuer le même tract que pour la ligne', 'Leur reprocher de ne jamais débrayer'],
      relance: ['« Je ne me vois pas manifester avec un gilet. »', 'Personne ne vous le demande : on commence par un questionnaire anonyme sur la charge', 'Il faudra bien, pourtant'] },
    { id: 'nuit', court: 'Nuit', nom: 'Équipe de nuit', effectif: 60, x: -42, z: 94, plan: [6, 132, 72, 92],
      sujet: '« La nuit, on ne voit jamais personne. Les réunions, les tracts, tout est pour le jour. »',
      bon: 'Venir à leur prise de poste et fixer une réunion à leurs horaires', faux: ['Leur dire de passer au local en journée', 'Laisser une pile de tracts en salle de pause'],
      relance: ['« Une fois, et après vous disparaissez ? »', 'On désigne ensemble un relais de nuit, et on revient à date fixe', 'On essaiera de repasser'] },
    { id: 'montage', court: 'Montage', nom: 'Atelier de montage', effectif: 150, x: -28, z: 84, plan: [88, 132, 102, 92],
      sujet: '« Les cadences ont encore monté sur la ligne. On n’a même plus le temps de souffler. »',
      bon: 'Noter les cadences poste par poste, avec elles et eux, pour les porter au CSE', faux: ['Conseiller de ralentir sans rien dire', 'Promettre que ça changera après les élections'],
      relance: ['« Le chef dira que tout est dans les normes. »', 'On arrivera avec les relevés, et le CSE pourra faire examiner les conditions de travail', 'Alors il faudra le croire'] },
    { id: 'logistique', court: 'Entrepôt', nom: 'Entrepôt et quais', effectif: 90, x: 33, z: 84, plan: [200, 132, 94, 92],
      sujet: '« On porte, on court, et on gèle quand le quai reste ouvert. »',
      bon: 'Relever les charges et les températures avec l’équipe', faux: ['Dire que la logistique a toujours été comme ça', 'Leur demander d’attendre la négociation'],
      relance: ['« Et les intérimaires, ils comptent ? »', 'Oui : mêmes risques, mêmes protections, et la carte leur est ouverte', 'On verra quand ils seront embauchés'] }
];

export const ZONES = appliquerServices(SERVICES_KORVANE);

// Dans quel service travaille chaque personne. Un service fermé : la personne compte à l'atelier
const serviceDe = (p) => p.id === 'fatou' ? 'nettoyage' : p.id === 'said' ? 'gardiennage'
    : ({ atelier: 'montage', cour: 'maintenance', logistique: 'logistique', bureaux: 'bureaux' })[p.zone] || null;
const ouvert = (id) => ZONES.some((z) => z.id === id);
export const zoneDe = (p) => { const z = serviceDe(p); return z && !ouvert(z) ? 'montage' : z; };

// Ce que les syndiqué·es proposent en assemblée. « zone » : d'où vient l'idée
const IDEES = [
    { id: 'permanence', zone: 'nuit', titre: 'Une permanence à la prise de poste de nuit',
      pitch: '« Qu’on nous voie, à nos heures, et à date fixe. »', fait: 'La permanence commence à la relève ; des collègues de nuit proposent à leur tour d’assurer le lien avec le syndicat.', effet: { confiance: 4 }, infos: true },
    { id: 'journal', zone: 'montage', titre: 'Un journal du syndicat, écrit par les syndiqué·es',
      pitch: '« Chaque service raconte ce qu’il vit, avec ses mots. »', fait: 'Le premier numéro circule d’un poste à l’autre. On s’y reconnaît.', effet: { confiance: 3, opinion: 3 }, infos: true },
    { id: 'questionnaire', zone: 'bureaux', titre: 'Un questionnaire sur la charge de travail',
      pitch: '« Anonyme, et les résultats reviennent à tout le monde. »', fait: 'Les réponses affluent. Le sujet n’est plus une affaire privée.', effet: { confiance: 3, interne: 8 }, cartes: 3 },
    { id: 'egalite', zone: 'logistique', titre: 'Un collectif pour l’égalité entre les femmes et les hommes',
      pitch: '« Salaires, promotions, vestiaires : on regarde poste par poste. »', fait: 'Le collectif compare les situations et prépare des demandes précises.', effet: { confiance: 4, opinion: 3 } },
    { id: 'accueil', zone: 'maintenance', titre: 'Accueillir chaque nouvel·le syndiqué·e et proposer une formation',
      pitch: '« Une carte et puis plus rien, c’est comme ça qu’on perd du monde. »', fait: 'Chaque nouvel·le syndiqué·e connaît un contact, la prochaine réunion et les possibilités de formation. Le collectif suit les renouvellements.', effet: { confiance: 3 }, cartes: 2, forme: true },
    { id: 'repas', zone: 'nettoyage', titre: 'Un repas partagé ouvert à tous les métiers du site',
      pitch: '« Se parler avant d’avoir un problème. »', fait: 'Des gens qui se croisaient sans se voir restent à table. La caisse de solidarité se remplit.', effet: { confiance: 4, caisse: 300 } },
    { id: 'isole', zone: 'gardiennage', titre: 'Recenser les situations de travail isolé',
      pitch: '« Si je tombe à trois heures du matin, qui le sait ? »', fait: 'La liste est portée au CSE. La direction doit répondre.', effet: { confiance: 3, opinion: 2, pression: -2 } },
    { id: 'comptes', zone: 'montage', titre: 'Présenter les comptes et à quoi sert la cotisation',
      pitch: '« C’est notre argent : on veut le voir et en décider. »', fait: 'Les comptes et leur utilisation sont présentés, discutés et approuvés selon les règles du syndicat. Les syndiqué·es fixent les priorités.', effet: { confiance: 4, caisse: 150 }, cartes: 2 }
];
export const PROPOSITIONS = IDEES.filter((p) => ouvert(p.zone));

// La messagerie : l’union locale accompagne les premiers pas, l’union départementale prend aussi
// sa part quand le syndicat existe. « adherents » compte Rémi
export const COURRIERS = [
    { id: 'premier', de: 'Union locale CGT', objet: 'Une première adhésion : le début d’un collectif', quand: (p) => p.adherents >= 2,
        texte: 'Une première adhésion, c’est une voix de plus dans l’organisation.\n\nAccueille ton ou ta camarade, propose une formation, invite à décider des revendications et identifiez ensemble les prochains collègues à rencontrer. La porte de l’union locale est ouverte.' },
    { id: 'cinq', de: 'Union locale CGT', objet: 'Cinq : vous êtes une équipe', quand: (p) => p.adherents >= 5,
        texte: 'Réunissez les syndiqué·es pour identifier vos forces, vos besoins et les services où vous n’êtes pas encore. Répartissez les premières responsabilités et proposez la formation à chacun·e.' },
    { id: 'dix', de: 'Union locale CGT', objet: 'Dix : regardez où vous n’êtes pas', quand: (p) => p.adherents >= 10,
        texte: 'Ouvrez le plan : dans quels services n’avez-vous encore personne ? C’est là qu’il faut aller.\n\nPour les élections du CSE, il faudra des candidat·es partout.' },
    { id: 'vingt', de: 'Union locale CGT', objet: 'Et si vous créiez votre syndicat ?', quand: (p) => p.adherents >= 20 && !p.faits.syndicat,
        texte: 'À vingt, la question se pose. Ce n’est ni à moi ni à toi d’y répondre : mettez-la à l’ordre du jour d’une assemblée des syndiqué·es.\n\nSi elle le décide, on vous accompagne pour les statuts, avec l’union départementale et la fédération.' },
    { id: 'syndicat', de: 'Union départementale CGT', objet: 'Bienvenue au syndicat CGT Korvane', quand: (p) => !!p.faits.syndicat,
        texte: 'Votre syndicat est né, décidé par ses syndiqué·es.\n\nLes prochains chantiers : faire vivre le bureau, organiser la politique financière, tenir vos assemblées. Appelez-nous quand vous en avez besoin.' },
    { id: 'cinquante', de: 'Union départementale CGT', objet: 'Votre syndicat grandit', quand: (p) => !!p.faits.syndicat && p.adherents >= 50,
        texte: 'Pensez aux sections par service, pour que chacun·e ait un endroit où parler de son travail.\n\nEt préparez des camarades à prendre la relève.' }
];
