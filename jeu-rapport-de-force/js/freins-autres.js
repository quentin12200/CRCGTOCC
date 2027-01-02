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
        argument: '« La CGT a une histoire et un projet de transformation sociale, mais elle ne dépend d’aucun parti. Ce sont les syndiqués qui débattent, décident des revendications et des actions. »',
        hesite: ['« La CGT, on sait bien de quel bord c’est. »'],
        indice: ['« Mon grand-père disait : CGT égale communistes. Je ne veux pas m’encarter dans un parti. »', '« Prendre la carte chez vous, c’est prendre la carte au Parti, non ? »']
    },
    votes: {
        famille: 'politique',
        nom: 'la peur qu’on juge son vote',
        devine: '« Tu crois qu’on va te juger sur ton vote ? »',
        argument: '« Ton vote t’appartient. Dans le syndicat, on débat des choix qui concernent les travailleurs. Notre unité repose sur des intérêts communs et sur le refus du racisme, du sexisme et des discriminations. »',
        hesite: ['« On n’est sans doute pas d’accord sur tout, vous et moi. »'],
        indice: ['« Je ne vote pas comme vous. Le jour où ça se saura, je serai mal vu dans votre réunion. »', '« Aux dernières élections, j’ai mis un bulletin que vous n’aimez pas. Alors votre carte… »']
    },
    apolitique: {
        famille: 'politique',
        nom: 'l’idée que le syndicat ne devrait parler que de la boîte',
        devine: '« Tu trouves qu’on se mêle de trop de choses ? »',
        argument: '« Ta paie et ton repos dépendent aussi du SMIC, de la Sécurité sociale, des retraites et des services publics. Défendre notre travail, c’est donc aussi agir sur les choix de société, sans dépendre d’un parti. »',
        hesite: ['« Pour la boîte, d’accord. Le reste… »'],
        indice: ['« Les retraites, les élections, les guerres… Un syndicat devrait s’occuper de l’atelier et c’est tout. »', '« Dès qu’il y a une loi, vous êtes dans la rue. Ce n’est pas votre rôle. »']
    },
    vendus: {
        famille: 'politique',
        nom: 'la méfiance envers tous ceux qui représentent',
        devine: '« Tu penses qu’ils finissent tous par s’arranger ? »',
        argument: '« Tu as raison de demander des comptes. Un mandat se prépare avec les syndiqués : objectifs, limites, compte rendu et décision sur les suites. Tu pourras vérifier comment on travaille. »',
        hesite: ['« Les grands discours, je connais. »'],
        indice: ['« Politiques, syndicats, patrons : à la fin, ils mangent ensemble et nous on paie. »', '« Ceux d’en haut s’arrangent toujours entre eux. Pourquoi vous seriez différents ? »']
    },
    sanspapiers: {
        famille: 'politique',
        nom: 'l’idée que la CGT défend les autres avant soi',
        devine: '« Tu penses qu’on s’occupe des autres avant toi ? »',
        argument: '« Défendre les travailleurs les plus exposés, ce n’est pas renoncer à tes revendications. Si on laisse des salariés être sous-payés ou privés de droits, l’employeur peut opposer les uns aux autres. On porte aussi ton salaire. »',
        hesite: ['« Vous avez déjà beaucoup de monde à défendre. »'],
        indice: ['« La CGT, on la voit se battre pour les sans-papiers. Et nos salaires à nous, alors ? »', '« Il y en a toujours qui passent avant : les étrangers, les autres boîtes… »']
    },

    urnes: {
        famille: 'politique',
        nom: 'l’idée que tout se règle aux élections',
        devine: '« Tu attends que ça se décide dans les urnes ? »',
        argument: '« Voter est important, mais la démocratie ne s’arrête pas aux urnes. Les salariés peuvent aussi agir toute l’année sur les salaires, les droits et la manière dont le travail est organisé. »',
        hesite: ['« Moi, je fais confiance aux élections. »'],
        indice: ['« Ce qui change les choses, c’est le gouvernement. Je vote, le reste ne sert à rien. »', '« Attendons la prochaine présidentielle. À notre niveau, on ne peut rien. »']
    },

    // ---------- Les freins de société ----------
    depasse: {
        famille: 'societe',
        nom: 'l’idée que le syndicat est d’un autre temps',
        devine: '« Tu trouves ça dépassé ? »',
        argument: '« Les métiers changent : télétravail, plateformes, contrats courts, algorithmes. Les questions de salaire, de santé et de pouvoir sur le travail restent. À nous d’inventer les formes d’organisation adaptées. »',
        hesite: ['« C’est un peu une autre époque, non ? »'],
        indice: ['« Les drapeaux, les mégaphones, les tracts… On dirait les photos de mes parents. »', '« Aujourd’hui on change de boîte tous les trois ans. Le syndicat, c’était pour ceux qui restaient toute la vie. »']
    },
    casse: {
        famille: 'societe',
        nom: 'la peur des manifestations qui tournent mal',
        devine: '« Ce sont les images de casse qui t’inquiètent ? »',
        argument: '« Je comprends que ces images t’inquiètent. Une mobilisation se prépare et se décide collectivement. Manifester est une forme d’action, pas une condition d’adhésion. »',
        hesite: ['« Moi, la rue, très peu pour moi. »'],
        indice: ['« Quand je vois les vitrines cassées et les gaz à la télé, je n’ai pas envie d’être là-dedans. »', '« Une manif, ça finit toujours mal. J’ai des enfants. »']
    },
    argent: {
        famille: 'societe',
        nom: 'la rumeur que les syndicats vivent de l’argent des autres',
        devine: '« Tu te demandes qui nous paie ? »',
        argument: '« On te présente les comptes et les règles de financement. La cotisation des syndiqués permet notamment de faire vivre la CGT et de garantir son autonomie. Tu peux en discuter l’utilisation. »',
        hesite: ['« L’argent, dans ces histoires, on ne sait jamais où il va. »'],
        indice: ['« J’ai lu que les syndicats étaient payés par le patronat et par l’État. Alors forcément… »', '« Ma cotisation, elle part à Paris dans les poches de je ne sais qui. »']
    },
    femmes: {
        famille: 'societe',
        qui: FEMMES,
        nom: 'l’impression que c’est un monde d’hommes',
        devine: '« Tu nous vois comme un club d’hommes ? »',
        argument: '« Ce que tu décris est aussi un problème de vie syndicale. Les femmes doivent participer aux décisions et aux responsabilités à égalité. À nous d’adapter les horaires, la prise de parole et l’organisation. »',
        hesite: ['« Vos réunions, je les imagine très bien. »'],
        indice: ['« Les chefs sont des hommes, les délégués aussi. Entre eux, ils parlent fort et on n’en place pas une. »', '« Le syndicat, c’est un truc de mecs. Le soir, c’est moi qui récupère les enfants. »']
    },
    avantages: {
        famille: 'societe',
        nom: 'l’idée que le syndicat, ce sont les chèques cadeaux',
        devine: '« Pour toi, le syndicat, c’est le comité et ses bons d’achat ? »',
        argument: '« Le CSE gère notamment les activités sociales et culturelles selon leurs règles, sans condition d’adhésion syndicale. Le syndicat organise les salariés autour des revendications, des luttes et de la négociation. »',
        hesite: ['« J’ai déjà mes chèques de Noël sans carte. »'],
        indice: ['« Les syndicats, c’est les places de cinéma et le colis de fin d’année, non ? »', '« Je ne vois ce que vous faites qu’en décembre, avec les bons d’achat. »']
    },
    planete: {
        famille: 'societe',
        nom: 'la crainte qu’on défende l’emploi contre la planète',
        devine: '« Tu penses à l’environnement ? »',
        argument: '« L’emploi et l’environnement ne doivent pas être opposés. Les travailleurs ont leur mot à dire sur ce qu’on produit, comment on le produit, son utilité et les transformations nécessaires. »',
        hesite: ['« Il y a des sujets plus grands que nos primes. »'],
        indice: ['« Moi, ce qui m’inquiète, c’est la planète. Vous, vous voulez juste que l’usine tourne plus. »', '« Défendre des emplois qui polluent, je ne sais pas si je peux signer pour ça. »']
    },
    otage: {
        famille: 'societe',
        nom: 'l’idée que les grèves pénalisent les gens',
        devine: '« Tu penses aux gens que ça bloque ? »',
        argument: '« Je comprends ce que tu as vécu. Une grève a des conséquences et coûte aussi aux grévistes. Elle sert à rendre visibles des revendications quand les travailleurs décident de peser collectivement. »',
        hesite: ['« Les autres, on y pense, quand on bloque tout ? »'],
        indice: ['« Le jour de la grève des trains, j’ai raté l’enterrement de ma tante. Depuis, les syndicats… »', '« Bloquer les gens qui n’y sont pour rien, je trouve ça injuste. »']
    },

    // ---------- Les freins du jugement ----------
    collegues: {
        famille: 'jugement',
        nom: 'la peur du regard des collègues',
        devine: '« Tu as peur de ce qu’on dira de toi ? »',
        argument: '« Tu choisis à qui tu parles de ton adhésion. L’activité syndicale ne devrait pas exposer aux moqueries ni aux représailles. On peut réfléchir ensemble à une manière d’agir qui te convienne. »',
        hesite: ['« Vous savez comment ça parle, à la pause. »'],
        indice: ['« Ici, dès que tu as la carte, tu deviens la grande gueule du service. »', '« À la cantine, on se moque de “ceux du syndicat”. Je n’ai pas envie d’être à cette table. »']
    },
    tireflanc: {
        famille: 'jugement',
        nom: 'l’idée que le syndicat couvre ceux qui ne font rien',
        devine: '« Tu trouves qu’on défend n’importe qui ? »',
        argument: '« On défend les droits de chacun et l’égalité de traitement. Quand la charge retombe sur certains, on cherche les causes : organisation, moyens, formation, difficultés individuelles. On construit une réponse avec l’équipe. »',
        hesite: ['« Vous défendez tout le monde, même ceux que vous devriez pas. »'],
        indice: ['« Il y en a qui ne fichent rien, et le syndicat les soutient. Moi je bosse, je ne veux pas payer pour eux. »', '« Les délégués, on ne les voit jamais à leur poste. Je ne veux pas passer pour quelqu’un qui tire au flanc. »']
    },
    nongreviste: {
        famille: 'jugement',
        nom: 'le souvenir d’avoir été mal jugé pour avoir travaillé pendant une grève',
        devine: '« On t’a fait la leçon, un jour de grève ? »',
        argument: '« Ce que tu racontes n’est pas acceptable. On peut débattre de la grève et chercher à convaincre, sans humilier ni contraindre quelqu’un qui n’y participe pas. »',
        hesite: ['« Vos collègues et moi, on a un passif. »'],
        indice: ['« La dernière fois, j’ai travaillé pendant la grève. On m’a traité de jaune devant tout le monde. »', '« Avec un loyer, on ne débraye pas comme on veut. Et ça, certains ne le pardonnent pas. »']
    },
    ecrit: {
        famille: 'jugement',
        nom: 'la peur qu’on se moque de sa façon de parler ou d’écrire',
        devine: '« Tu as peur qu’on se moque ? »',
        argument: '« On n’a pas besoin de parler comme un juriste pour faire du syndicalisme. Ton expérience du travail compte. On écrit à plusieurs et la formation est là pour que chacun puisse progresser. »',
        hesite: ['« Moi, les papiers et les discours… »'],
        indice: ['« Je fais des fautes à chaque ligne. Dans vos réunions avec des comptes rendus, on va rire. »', '« Quand je parle, je cherche mes mots et on me coupe. Je préfère me taire. »']
    },
    anciennete: {
        famille: 'jugement',
        nom: 'la crainte qu’on lui reproche son passé',
        sauf: ['lucas', 'ines', 'kevin'],
        devine: '« Tu crois qu’on va te ressortir le passé ? »',
        argument: '« On ne demande pas aux gens d’avoir le même parcours. Ce que tu as vécu peut nous aider à comprendre le travail et à construire les revendications. »',
        hesite: ['« On se connaît depuis longtemps, ici. Trop, peut-être. »'],
        indice: ['« J’ai remplacé le chef pendant un an. Certains ne l’ont pas oublié, ils me diraient quoi, maintenant ? »', '« J’ai longtemps dit du mal du syndicat. Arriver avec une carte, ça ferait bien rire. »']
    },
    discretion: {
        famille: 'jugement',
        nom: 'la peur qu’on se mêle de sa vie',
        devine: '« Tu ne veux pas que tes histoires se sachent ? »',
        argument: '« Tu choisis ce que tu souhaites partager et avec qui. Avant toute démarche, on vérifie ensemble les informations nécessaires et les règles de confidentialité ; en situation de danger, on cherche aussi comment te protéger. »',
        hesite: ['« Je garde mes affaires pour moi. »'],
        indice: ['« Vous aidez les gens, mais après tout le service sait qui a des dettes ou qui divorce. »', '« Demander de l’aide, c’est avouer qu’on n’y arrive pas. Je ne veux pas qu’on me regarde comme ça. »']
    },
    lecons: {
        famille: 'jugement',
        nom: 'le sentiment qu’on va lui faire la leçon',
        devine: '« Tu as l’impression qu’on te fait la morale ? »',
        argument: '« Si nous t’avons parlé de haut, nous devons changer notre pratique. Toi, tu connais ton travail. Je voudrais d’abord comprendre ce que tu y vis, si tu veux en parler. »',
        hesite: ['« Je n’ai pas besoin qu’on m’explique la vie. »'],
        indice: ['« Vous avez l’air de penser que ceux qui n’ont pas la carte n’ont rien compris. »', '« Chaque fois, on me parle comme à un gamin : “tu ne te rends pas compte”. Si, je me rends compte. »']
    }
};

export const AUTRES_RELANCES = {
    communisme: ['Et il y a des gens qui ne sont pas communistes, chez vous ?', 'Oui. On ne demande pas une carte de parti : on s’organise sur nos intérêts communs. Viens discuter, tu verras que les désaccords existent et que chacun a sa voix.', 'Je peux te montrer les statuts, tu pourras te faire une idée par toi-même.', 'On est ici pour parler de ton poste ; on gardera cette question pour plus tard.'],
    votes: ['Et si quelqu’un tient des propos qui me choquent, ou que j’en tiens ?', 'On peut débattre de nos désaccords. Mais on ne laisse pas un collègue être attaqué pour ses origines, son sexe, sa religion ou ce qu’il est. On défend les mêmes droits pour tous.', 'On évite en général les discussions qui nous divisent pour rester concentrés sur le travail.', 'On laisse les opinions s’exprimer sans intervenir, même si les échanges sont tendus.'],
    apolitique: ['Et si je ne suis pas d’accord avec un mot d’ordre ?', 'Tu peux exprimer ton désaccord et participer au débat ; les décisions se construisent collectivement. Personne n’a à te dicter ton vote ou à te contraindre à te mobiliser.', 'Le syndicat a une orientation nationale ; le plus simple est de la suivre localement.', 'On pourrait ne discuter que de ce qui fait consensus dans l’entreprise.'],
    vendus: ['Et comment je sais que vous ne ferez pas pareil ?', 'Tu n’as pas à croire un responsable sur parole. Viens construire la revendication, demander un compte rendu et prendre part aux décisions du syndicat.', 'Je te donne mon engagement personnel : avec moi, il n’y aura pas d’accord caché.', 'Tu verras bien après la prochaine négociation.'],
    urnes: ['Et si le bon gouvernement arrive, à quoi servira la carte ?', 'Il faudra encore faire vivre les droits, en conquérir d’autres et intervenir sur les choix de l’entreprise. Le syndicat reste l’organisation indépendante des salariés.', 'Si de meilleures lois arrivent, l’activité du syndicat pourra se réduire.', 'Il vaut mieux ne rien attendre des décisions politiques.'],
    sanspapiers: ['Et mon salaire, vous le mettez où dans vos priorités ?', 'On part de ce que tu vis, des salaires et de la richesse produite ici. On construit une revendication commune avec tous les collègues concernés.', 'On pourrait traiter d’abord les situations les plus urgentes, puis reprendre les salaires.', 'Une augmentation générale doit surtout être portée au niveau national.'],
    depasse: ['Et si je n’ai pas envie de faire comme les anciens ?', 'Tu as toute ta place pour proposer de nouvelles formes d’action, à condition de les construire avec les collègues. L’expérience circule dans les deux sens.', 'Les tracts ont fait leurs preuves ; restons sur ces méthodes avant d’en inventer d’autres.', 'Tu peux lancer ton propre groupe à côté de l’activité du syndicat.'],
    casse: ['Et si je ne veux jamais manifester ?', 'Tu peux t’impliquer autrement : écouter les collègues, débattre, construire les revendications ou participer au suivi. Tu restes libre de tes choix.', 'Je peux t’inviter à une manifestation pour que tu voies que l’ambiance est différente de la télévision.', 'Si on veut gagner, il faudra bien un jour occuper la rue.'],
    argent: ['Et ma cotisation, qui vérifie ?', 'Les règles de contrôle et d’approbation des comptes permettent aux syndiqués de vérifier l’utilisation des moyens. On peut te présenter celles du syndicat.', 'On peut te montrer le solde de la caisse ; tu verras que tout est utilisé pour l’activité.', 'La trésorerie est tenue par des camarades élus, autant les laisser faire.'],
    femmes: ['Et si je prends la parole et qu’on me coupe ?', 'On veille à ce que chacun puisse parler sans être coupé. Si la règle ne fonctionne pas, on doit la faire évoluer ensemble, pas te demander de t’adapter seule.', 'On pourrait te préparer un texte à lire en réunion.', 'Je vais en parler aux camarades ; tu verras que ça se passera mieux.'],
    avantages: ['Alors à quoi sert la carte, si les chèques sont pour tout le monde ?', 'Avec la carte, tu ne fais pas que soutenir un élu : tu participes aux décisions du syndicat et à la force collective qui permet de porter les revendications.', 'Le syndicat peut aussi t’aider à comprendre le fonctionnement des activités du CSE.', 'C’est principalement un geste de soutien aux élus qui te représentent.'],
    planete: ['Et si produire mieux, ça supprime des postes ?', 'On construit des alternatives avec celles et ceux qui travaillent, en revendiquant des garanties d’emploi, de qualification, de revenu et de formation.', 'Il est trop tôt pour discuter de suppressions de postes : la direction n’a pas encore annoncé de plan.', 'On peut défendre l’emploi aujourd’hui et laisser les questions de production pour plus tard.'],
    otage: ['Et vous, vous faites grève pour un oui pour un non ?', 'On discute de l’objectif, des moyens et du moment. Une action collective se construit ; la grève est une possibilité parmi d’autres, dont chacun reste libre de prendre sa part.', 'On suit les appels nationaux ; c’est ce qui permet d’être ensemble au même moment.', 'Une mobilisation doit déranger pour être efficace, sinon elle ne sera pas entendue.'],
    collegues: ['Et si on me met dans une case quand même ?', 'Tu montreras par ce que tu fais. Et tu ne seras pas seul à la table : on s’y met à plusieurs.', 'Le mieux serait de leur expliquer toi-même que tu es libre de te syndiquer.', 'Tu peux garder ton adhésion discrète et ne pas en parler dans le service.'],
    tireflanc: ['Et celui qui laisse tout le travail aux autres, vous faites quoi ?', 'On en parle avec l’équipe et avec lui. Un droit pour lui ne retire rien au tien : on demande aussi que la charge soit juste.', 'On peut mener une défense individuelle sans faire de lien avec le reste de l’équipe.', 'Si ça vous surcharge, on pourrait en parler au responsable.'],
    nongreviste: ['Et au prochain débrayage, on me regardera comment ?', 'Tu restes un collègue à part entière. On peut débattre sans jugement de la mobilisation : l’unité se construit en respectant les choix.', 'Je te propose de venir avec nous cette fois, cela dissipera les tensions.', 'On verra comment les discussions se passent au moment du débrayage.'],
    ecrit: ['Et s’il faut lire un papier devant tout le monde ?', 'Personne ne t’y obligera. Si un jour tu veux, on le prépare à deux et je reste à côté.', 'Je peux relire ton intervention avant la réunion, ça te rassurera peut-être.', 'Au début, je parlerai pour toi, tu n’auras pas à te poser cette question.'],
    anciennete: ['Et si quelqu’un me le reproche en réunion ?', 'Je rappellerai que la porte est ouverte à tous ceux qui veulent défendre les collègues, aujourd’hui.', 'Il faudra expliquer ton parcours aux camarades dès ton arrivée.', 'Tu pourrais attendre de bien connaître le syndicat avant d’aller en réunion.'],
    discretion: ['Et le dossier, qui le lira ?', 'On définit avec toi les informations nécessaires et les personnes habilitées à les connaître. On limite leur diffusion et on sécurise le dossier.', 'On pourrait en parler anonymement à toute la section avant de décider.', 'Dès que le dossier avance, il sera difficile de maîtriser tous les échanges.'],
    lecons: ['Et si je n’ai pas envie qu’on me convainque ?', 'Alors je respecte ton choix. On reste collègues, je peux te renseigner si tu le souhaites, et tu décides si tu veux en reparler.', 'Je te laisse notre brochure : tu pourras comprendre notre démarche en la lisant.', 'On ne reviendra vers toi que si tu viens nous voir.']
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
