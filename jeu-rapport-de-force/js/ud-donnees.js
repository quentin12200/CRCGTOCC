// L’union départementale de la Vallonne : le territoire et les demandes du mois.
// Tout est fictif : le département, les villes, les personnes.

import { BUREAUX_UD } from './bureaux-donnees.js';

// Les unions locales. autonomie : 0 fragile, 1 tient mais a besoin d’aide, 2 et plus : tient debout
const UNIONS_LOCALES = [
    { id: 'valmerande', nom: 'UL de Valmerande', adherents: 452, autonomie: 1 },
    { id: 'lormel', nom: 'UL de Port-Lormel', adherents: 1180, autonomie: 1 },
    { id: 'castelvanne', nom: 'UL de Castelvanne', adherents: 610, autonomie: 2 },
    { id: 'montbrisac', nom: 'UL de Montbrisac', adherents: 240, autonomie: 1 },
    { id: 'sainteorve', nom: 'UL de Sainte-Orve', adherents: 130, autonomie: 1 },
    { id: 'aubrieres', nom: 'UL des Aubrières', adherents: 90, autonomie: 0 }
];

// Là où l’organisation manque. 0 : rien ; 1 : des contacts ; 2 : la CGT y est organisée
const MANQUES = [
    { id: 'quatrevents', nom: 'Zone des Quatre-Vents : des syndicats loin de toute union locale' },
    { id: 'plateau', nom: 'Le plateau : aucune présence CGT' },
    { id: 'tpe', nom: 'Les salarié·es des très petites entreprises' }
];

const INTRO = [
    {
        titre: 'Construire à l’échelle du département',
        texte: 'Rémi a appris à construire l’activité interprofessionnelle avec les syndicats de son union locale. Le congrès de l’union départementale l’a élu à la commission exécutive, sur proposition des syndicats.',
        suivant: 'Et l’union départementale, c’est quoi ?'
    },
    {
        titre: 'L’union départementale',
        texte: 'L’union départementale rassemble les syndicats CGT du département et soutient la vie des unions locales. Elle coordonne le développement, la formation, la solidarité et les mobilisations. Sa réussite se mesure à ce que les syndicats et les UL savent construire durablement eux-mêmes.',
        lignes: [
            { nom: 'Bruno', texte: 'le secrétaire général de l’union départementale.' },
            { nom: 'Farida', texte: 'chargée de la formation syndicale.' },
            { nom: 'La commission exécutive', texte: 'des camarades proposé·es par les syndicats. Rémi en est.' }
        ],
        suivant: 'Entrer à l’union départementale'
    }
];

// « faire » : l’UD s’en charge, un·e camarade suffit. « accompagner » : avec les unions locales,
// ça en demande deux. « semaine » : ici, c’est le mois
const DEMANDES = [
    // ---------- Mois 1 ----------
    {
        id: 'montbrisac-souffle', semaine: 1, qui: 'Gérard', de: 'UL de Montbrisac', syndicat: 'montbrisac',
        titre: 'Seul pour tenir le local',
        texte: '« La permanence ferme un jeudi sur deux. Je fais le fichier, les comptes, les clés. Envoyez quelqu’un, sinon je lâche. »',
        choix: [
            { id: 'faire', label: 'Assurer une permanence de secours pour éviter une fermeture', detail: 'Un·e camarade du chef-lieu fait la route le jeudi.', cout: 1, rapport: 1, adherents: 2,
                suite: 'La permanence rouvre provisoirement grâce à l’UD. Gérard reste seul pour organiser le reste : le relais local doit être construit.' },
            { id: 'accompagner', label: 'Réunir les syndicats et construire un roulement accompagné', detail: 'Qui tient un jeudi par mois, qui prend le fichier, qui la trésorerie.', cout: 2, autonomie: 1, adherents: 12, rapport: 2,
                suite: 'Quatre syndicats se partagent les permanences et prévoient un point de formation. Gérard n’est plus l’unique personne à tenir l’UL.' }
        ],
        report: { adherents: -15, rapport: -3, suite: 'Le local de Montbrisac reste fermé des semaines.' }
    },
    {
        id: 'quatrevents-loin', semaine: 1, qui: 'Aline', de: 'Syndicat des Quatre-Vents', entreprise: 'quatrevents',
        titre: 'À quarante kilomètres de tout',
        texte: '« Notre première union locale est à quarante kilomètres. Personne ne vient jamais, et on est trois syndicats à côté sans se connaître. »',
        choix: [
            { id: 'faire', label: 'Envoyer des ressources utiles pour une première réponse', cout: 1,
                suite: 'Les documents sont arrivés mais les trois syndicats ne se sont pas rencontrés. L’implantation territoriale n’a pas encore progressé.' },
            { id: 'accompagner', label: 'Rassembler les syndicats de la zone à partir de leurs besoins', detail: 'Ce qu’ils ont en commun, et qui fera le lien avec une union locale.', cout: 2, implanter: { quatrevents: 1 }, adherents: 6, rapport: 1,
                suite: 'Les trois syndicats se sont rencontrés, ont fait un état des lieux de la zone et fixé une date pour poursuivre ensemble.' }
        ],
        report: { rapport: -2, suite: 'Aux Quatre-Vents, on ne compte plus sur l’union départementale.' }
    },
    {
        id: 'defense-dossiers', semaine: 1, qui: 'Sylvain', de: 'Défenseur syndical',
        titre: 'Les dossiers s’empilent',
        texte: '« Je suis le seul défenseur syndical du sud du département. Des salarié·es attendent, et les délais des prud’hommes n’attendent pas. »',
        choix: [
            { id: 'faire', label: 'Prendre en charge les dossiers les plus urgents', cout: 1, rapport: 1,
                suite: 'Les dossiers urgents ont été orientés. Faute de relais de proximité, la charge de Sylvain risque de se reconstituer.' },
            { id: 'accompagner', label: 'Sécuriser les délais et développer avec les UL un réseau de défense syndicale', detail: 'Repérer les échéances urgentes, puis solliciter et former des volontaires avec les structures compétentes.', cout: 2, adherents: 6, rapport: 3, aide: 1,
                suite: 'Trois camarades se proposent. Le réseau organise leur formation et la préparation des démarches de désignation, tout en suivant les dossiers urgents.' }
        ],
        report: { rapport: -3, suite: 'Des dossiers sont partis hors délai.' }
    },
    {
        id: 'formation-attente', semaine: 1, qui: 'Farida', de: 'Formation syndicale',
        titre: 'Les stages sont complets',
        texte: '« Des syndiqué·es attendent depuis un an leur première formation. Je ne peux pas animer plus. »',
        choix: [
            { id: 'faire', label: 'Ajouter un stage départemental pour répondre à la liste d’attente', cout: 1, adherents: 6,
                suite: 'Un stage supplémentaire répond à des besoins immédiats. La liste d’attente reste longue ailleurs dans le département.' },
            { id: 'accompagner', label: 'Développer des collectifs de formation et des animateur·rices de proximité', detail: 'Pour que la formation se fasse aussi sur place.', cout: 2, adherents: 24, rapport: 3, aide: 1,
                suite: 'Des stages se préparent dans trois UL avec des animateurs formés et un accompagnement départemental. La capacité de formation se développe.' }
        ],
        report: { adherents: -20, rapport: -1, suite: 'Des nouvelles cartes n’ont pas été renouvelées.' }
    },

    // ---------- Mois 2 ----------
    {
        id: 'lormel-annonce', semaine: 2, qui: 'Florian', de: 'UL de Port-Lormel', syndicat: 'lormel',
        titre: 'Deux cents emplois menacés',
        texte: '« Une usine annonce deux cents suppressions de postes. Toute la ville est concernée. L’union départementale vient ? »',
        choix: [
            { id: 'faire', label: 'Assurer une réponse médiatique départementale rapide', cout: 1, rapport: 3,
                suite: 'La presse relaie la situation. Le syndicat local n’a pas encore construit de cadre commun avec les autres métiers et habitants.' },
            { id: 'accompagner', label: 'Construire la solidarité autour des salarié·es, avec le syndicat et l’UL', detail: 'Le syndicat de l’usine, les autres syndicats, les habitant·es.', cout: 2, autonomie: 1, adherents: 30, rapport: 8,
                suite: 'Le syndicat de l’usine anime le comité soutenu par l’UL, les autres organisations et des habitants. Une prochaine réunion et des revendications sont prévues.' }
        ],
        report: { adherents: -20, rapport: -6, suite: 'Le plan est passé sans que la CGT du département se montre.' }
    },
    {
        id: 'aubrieres-bureau', semaine: 2, qui: 'Aurélie', de: 'UL des Aubrières', syndicat: 'aubrieres',
        titre: 'Le bureau ne se réunit plus',
        texte: '« On reste deux, et le fichier n’est à jour de personne. »',
        choix: [
            { id: 'faire', label: 'Remettre provisoirement le fichier et les comptes à jour au siège', cout: 1,
                suite: 'Les informations sont actualisées, mais l’UL reste dépendante de l’UD pour les tenir.' },
            { id: 'accompagner', label: 'Construire avec les syndicats un plan de remise en activité de l’UL', detail: 'Pour élire un bureau qui se partage le travail.', cout: 2, autonomie: 2, adherents: 10, rapport: 1,
                suite: 'Cinq syndiqué·es entrent dans la direction locale. Les permanences sont planifiées et des responsabilités sont partagées et accompagnées.' }
        ],
        report: { adherents: -12, rapport: -1, suite: 'L’union locale des Aubrières s’éteint doucement.' }
    },
    {
        id: 'tpe-scrutin', semaine: 2, qui: 'Farida', de: 'Élections dans les très petites entreprises', entreprise: 'tpe',
        titre: 'Le scrutin approche',
        texte: '« Les salarié·es des entreprises de moins de onze votent pour une organisation syndicale, et ce vote compte pour la représentativité. Personne ne va les voir. »',
        choix: [
            { id: 'faire', label: 'Adresser le matériel de campagne aux structures', cout: 1, implanter: { tpe: 1 }, rapport: 1,
                suite: 'Le matériel est arrivé, mais plusieurs UL n’ont pas encore identifié les rues, commerces et horaires à couvrir.' },
            { id: 'accompagner', label: 'Construire avec les UL un plan de rencontres des salarié·es des TPE', detail: 'Commerces, artisans, aide à domicile : chaque union locale choisit ses rues.', cout: 2, implanter: { tpe: 2 }, adherents: 14, rapport: 3,
                suite: 'Les UL réalisent des tournées régulières et fixent des rendez-vous de suivi avec les salariés rencontrés, au-delà du scrutin.' }
        ],
        report: { rapport: -3, suite: 'La campagne des très petites entreprises n’a pas eu lieu.' }
    },
    {
        id: 'sainteorve-maternite', semaine: 2, qui: 'Nadia', de: 'UL de Sainte-Orve', syndicat: 'sainteorve',
        titre: 'La maternité va fermer',
        texte: '« On a besoin d’un tract, et on n’a pas le temps. Vous l’écrivez ? »',
        choix: [
            { id: 'faire', label: 'Rédiger rapidement un projet de tract au siège', cout: 1, rapport: 2,
                suite: 'Le tract est prêt ; certains exemplaires restent au local faute d’une distribution préparée collectivement.' },
            { id: 'accompagner', label: 'Construire avec les syndicats le tract et les tournées', detail: 'Les hospitalier·es d’abord, puis les autres syndicats.', cout: 2, autonomie: 1, adherents: 12, rapport: 4,
                suite: 'Vingt personnes participent à la diffusion. Hospitaliers, autres métiers et habitants se retrouvent pour préparer les suites.' }
        ],
        report: { rapport: -2, suite: 'La fermeture s’est annoncée sans tract de la CGT.' }
    },

    // ---------- Mois 3 ----------
    {
        id: 'journee-mobilisation', semaine: 3, qui: 'Martine', de: 'UL de Valmerande', syndicat: 'valmerande',
        titre: 'Une journée d’action arrive',
        texte: '« Salaires et services publics. Un seul rassemblement au chef-lieu, ou un dans chaque ville ? »',
        choix: [
            { id: 'faire', label: 'Concentrer les moyens sur un seul rassemblement départemental', cout: 1, rapport: 3,
                suite: 'Le rassemblement réunit des militants, mais plusieurs territoires éloignés n’ont pas pu y participer.' },
            { id: 'accompagner', label: 'Construire avec chaque UL une réponse adaptée et coordonnée', detail: 'Chacune choisit son lieu, ses mots, ses prises de parole.', cout: 2, autonomie: 1, adherents: 20, rapport: 9,
                suite: 'Six cortèges rendent visibles les revendications dans le département. Les UL partagent ensuite le bilan et construisent les suites.' }
        ],
        report: { rapport: -5, suite: 'La journée d’action est passée presque inaperçue dans le département.' }
    },
    {
        id: 'montbrisac-jeudi', semaine: 3, qui: 'Gérard', de: 'UL de Montbrisac', syndicat: 'montbrisac',
        si: (c) => c['montbrisac-souffle'] !== 'accompagner',
        titre: '« Tu repasses jeudi ? »',
        texte: '« Les gens viennent, maintenant, et je suis toujours seul à les recevoir. »',
        choix: [
            { id: 'faire', label: 'Maintenir une permanence de secours jusqu’au mois prochain', cout: 1, adherents: 2,
                suite: 'La permanence reste ouverte, mais le relais local n’est toujours pas formé.' },
            { id: 'accompagner', label: 'Former des volontaires avec Gérard et les syndicats', cout: 2, autonomie: 2, adherents: 10, rapport: 2,
                suite: 'Deux retraité·es et une jeune postière prennent des jeudis ; un binôme et une date de bilan sont convenus.' }
        ],
        report: { adherents: -10, rapport: -2, suite: 'Gérard a rendu les clés.' }
    },
    {
        id: 'montbrisac-congres', semaine: 3, qui: 'Gérard', de: 'UL de Montbrisac', syndicat: 'montbrisac',
        si: (c) => c['montbrisac-souffle'] === 'accompagner',
        titre: 'On veut tenir notre congrès',
        texte: '« On n’en a pas fait depuis des années. Comment on s’y prend ? »',
        choix: [
            { id: 'faire', label: 'Proposer un projet de bilan préparé par l’UD', cout: 1,
                suite: 'Le bilan est prêt. À Montbrisac, peu l’ont lu.' },
            { id: 'accompagner', label: 'Accompagner les rencontres de préparation du congrès', detail: 'Le bilan part de ce que les syndicats disent.', cout: 2, autonomie: 1, adherents: 14, rapport: 2,
                suite: 'Les syndicats ont débattu du bilan et des responsabilités. Le congrès élit une CE de neuf personnes qui se répartissent les premiers dossiers.' }
        ],
        report: { rapport: -1, suite: 'Le congrès de Montbrisac est repoussé.' }
    },
    {
        id: 'quatrevents-suite', semaine: 3, qui: 'Aline', de: 'Syndicat des Quatre-Vents', entreprise: 'quatrevents',
        si: (c) => c['quatrevents-loin'] === 'accompagner',
        titre: '« On fait quoi, maintenant ? »',
        texte: '« On a tenu deux réunions à trois syndicats. On voudrait quelque chose qui dure. »',
        choix: [
            { id: 'faire', label: 'Maintenir un suivi départemental périodique', cout: 1, rapport: 1,
                suite: 'La visite est inscrite dans le calendrier de l’UD, mais aucun rendez-vous entre les syndicats de la zone n’est encore fixé.' },
            { id: 'accompagner', label: 'Organiser un collectif de proximité relié à une UL', detail: 'Une date fixe, des référent·es, un local prêté.', cout: 2, implanter: { quatrevents: 2 }, adherents: 10, rapport: 3,
                suite: 'Le collectif des Quatre-Vents dispose de référents, d’un lieu et d’un calendrier. Les syndicats peuvent poursuivre l’activité entre les visites.' }
        ],
        report: { implanter: { quatrevents: 0 }, rapport: -2, suite: 'Sans suite, les réunions des Quatre-Vents s’arrêtent.' }
    },
    {
        id: 'castelvanne-jeunes', semaine: 3, qui: 'Samuel', de: 'UL de Castelvanne', syndicat: 'castelvanne',
        titre: 'Des jeunes veulent leur place',
        texte: '« Cinq jeunes syndiqué·es viennent aux réunions. On ne sait pas quoi leur confier. »',
        choix: [
            { id: 'faire', label: 'Inviter les jeunes camarades à découvrir la réunion départementale', cout: 1, adherents: 3,
                suite: 'Ils découvrent une réunion, mais repartent sans responsabilité ni accompagnement identifié.' },
            { id: 'accompagner', label: 'Proposer des responsabilités choisies et un accompagnement en binôme', detail: 'Une responsabilité chacun·e, avec quelqu’un à côté.', cout: 2, adherents: 16, rapport: 2, aide: 1,
                suite: 'Plusieurs jeunes prennent progressivement en charge des activités. L’une d’entre eux aide ensuite une UL, accompagnée par un camarade.' }
        ],
        report: { adherents: -8, suite: 'Les jeunes de Castelvanne ne reviennent pas.' }
    },
    {
        id: 'plateau-appel', semaine: 3, qui: 'Josiane', de: 'UL de Valmerande', entreprise: 'plateau',
        titre: 'Un appel du plateau',
        texte: '« Une salariée d’un abattoir du plateau est venue à la permanence, à une heure de route. Là-haut, il n’y a rien. »',
        choix: [
            { id: 'faire', label: 'Traiter le dossier urgent depuis le siège', cout: 1, implanter: { plateau: 1 },
                suite: 'Le dossier avance, mais les collègues de l’abattoir restent éloignés de toute présence CGT.' },
            { id: 'accompagner', label: 'Assurer le suivi et construire une tournée de proximité avec l’UL', detail: 'Une réunion avec elle et ses collègues, sur place.', cout: 2, implanter: { plateau: 2 }, adherents: 9, rapport: 2,
                suite: 'Neuf adhésions sur le plateau : le collectif prépare sa propre organisation et garde un lien régulier avec l’UL.' }
        ],
        report: { rapport: -1, suite: 'Sur le plateau, rien n’a bougé.' }
    },

    // ---------- Mois 4 ----------
    {
        id: 'lormel-caisse', semaine: 4, qui: 'Florian', de: 'UL de Port-Lormel', syndicat: 'lormel',
        titre: 'La grève dure, la caisse se vide',
        texte: '« À l’usine, ils tiennent depuis une semaine. Il leur faut de l’aide pour continuer. »',
        choix: [
            { id: 'faire', label: 'Lancer rapidement une souscription départementale', cout: 1, rapport: 2,
                suite: 'La souscription est ouverte ; les sympathisants peuvent donner, mais l’implication des syndicats reste limitée.' },
            { id: 'accompagner', label: 'Construire une campagne de solidarité avec les UL et les grévistes', detail: 'Des collectes devant les entreprises, dans chaque ville.', cout: 2, autonomie: 1, adherents: 18, rapport: 6,
                suite: 'Les collectes se multiplient dans le département. Les grévistes font le bilan des moyens disponibles et décident eux-mêmes des suites de leur action.' }
        ],
        report: { adherents: -15, rapport: -4, suite: 'Les grévistes ont repris, seuls, sans avoir obtenu.' }
    },
    {
        id: 'conseillers-salarie', semaine: 4, qui: 'Sylvain', de: 'Défense des salarié·es',
        titre: 'Des conseiller·es du salarié à proposer',
        texte: '« La liste se renouvelle. Sans élu·es dans l’entreprise, c’est la personne qui peut accompagner à un entretien préalable. Qui propose-t-on ? »',
        choix: [
            { id: 'faire', label: 'Actualiser et reprendre les noms déjà connus du siège', cout: 1,
                suite: 'La liste est préparée mais reste inégalement répartie. Certains territoires éloignés ne disposent pas de relais identifié.' },
            { id: 'accompagner', label: 'Préparer les renouvellements et les propositions avec toutes les UL', cout: 2, adherents: 8, rapport: 3,
                suite: 'Chaque secteur a identifié des volontaires ; leur formation et les formalités de proposition et désignation sont préparées avec les structures compétentes.' }
        ],
        report: { rapport: -2, suite: 'La liste est partie incomplète.' }
    },
    {
        id: 'retraites-releve', semaine: 4, qui: 'Michel', de: 'Union syndicale des retraité·es', syndicat: 'sainteorve',
        titre: 'On a du temps, nous',
        texte: '« Des retraité·es proposent de tenir des permanences à Sainte-Orve. Il leur faut un coup de main pour démarrer. »',
        choix: [
            { id: 'faire', label: 'Accueillir les retraités dans la permanence existante', cout: 1, adherents: 5, aide: 1,
                suite: 'La permanence fonctionne et un retraité aide l’UD. Il reste à formaliser le lien avec les syndicats actifs locaux.' },
            { id: 'accompagner', label: 'Construire la continuité syndicale et le planning avec l’UL', cout: 2, autonomie: 1, adherents: 10, rapport: 2,
                suite: 'Actifs et retraités tiennent une permanence de proximité avec des responsabilités réparties, dans le respect des compétences de chacun.' }
        ],
        report: { adherents: -5, suite: 'Les volontaires se sont découragés.' }
    },
    {
        id: 'congres-ud', semaine: 4, qui: 'Bruno', de: 'Secrétaire général de l’UD',
        titre: 'Préparer le congrès',
        texte: '« Le congrès approche : le bilan, l’orientation, les candidatures proposées par les syndicats. On écrit au siège, ou on va chercher la matière sur place ? »',
        choix: [
            { id: 'faire', label: 'Préparer un projet de bilan au siège pour tenir les délais', cout: 1,
                suite: 'Le projet de bilan est prêt, mais plusieurs syndicats le découvrent au congrès sans avoir pu le discuter.' },
            { id: 'accompagner', label: 'Faire vivre la préparation du congrès dans les syndicats et les UL', detail: 'Ce qu’elles ont vécu, ce qu’elles attendent, qui veut s’engager.', cout: 2, rapport: 3,
                suite: 'Les UL et syndicats ont participé aux échanges sur le bilan et les orientations. De nouvelles candidatures et propositions arrivent de tout le territoire.' }
        ],
        report: { rapport: -2, suite: 'Le congrès se prépare à la dernière minute.' }
    }
];

// Et ce qui se décide dans les bureaux de l’union départementale
DEMANDES.push(...BUREAUX_UD);

export const SCENARIO_UD = {
    vue: 'ud', sigle: 'UD', syndicats: UNIONS_LOCALES, entreprises: MANQUES, demandes: DEMANDES, intro: INTRO,
    semaines: 4, camarades: 3, rapportDepart: 30, cartesParPoint: 12, // à l’échelle du département
    periode: { nom: 'Mois', le: 'le mois', cette: 'ce mois-ci', suivante: 'Mois suivant' },
    ou: 'dans le département',
    nouveauDebout: 'L’union locale tient debout, et propose un·e camarade pour aider les autres.',
    conseil: 'L’union départementale ne peut pas être partout : choisis où aller, et ce que les unions locales peuvent faire elles-mêmes.',
    refaire: 'Refaire les quatre mois autrement',
    apres: 'Les quatre mois sont passés',
    territoire: (u) => ({
        titre: 'La Vallonne : la CGT dans le département',
        texte: `${u.syndicats.length} unions locales, ${u.adherents} syndiqué·es. Certaines tiennent seules, d’autres reposent sur une ou deux personnes, et il reste des manques.`
    }),
    niveaux: ['rien pour le moment', 'des premiers contacts', 'la CGT y est organisée'],
    congres: {
        seuils: [5, 3],
        titres: ['Une union départementale plus forte', 'Quatre mois tenus', 'Une union départementale essoufflée'],
        textes: [
            'Au congrès, les unions locales arrivent avec leurs propres bilans et des candidatures. L’union départementale s’appuie sur elles.',
            'Au congrès, le bilan est discuté franchement. Des unions locales vont mieux ; d’autres attendent encore qu’on les aide à tenir.',
            'Au congrès, plusieurs unions locales manquent à l’appel. Le siège a couru partout, et peu de choses tiennent sans lui.'
        ],
        etiquette: 'Le congrès de l’union départementale',
        debout: 'Unions locales debout', bases: 'Manques comblés', basesSur: 'là où l’organisation manquait'
    },
    hud: {
        debout: ['Unions locales ', 'debout', 'Unions locales qui tiennent debout'],
        bases: ['Manques ', 'comblés', 'Là où l’organisation manquait et où la CGT est maintenant organisée'],
        rapport: 'Rapport de force dans le département'
    },
    residents: [{ nom: 'Bruno', place: 'martine' }, { nom: 'Farida', place: 'josiane' }],
    lieu: {
        enseigne: 'UNION DÉPARTEMENTALE CGT · LA VALLONNE', accueil: 'ACCUEIL', accent: '#2f4a63',
        affiches: [['FORMATION', -5.1], ['ÉLECTIONS TPE', -3.7], ['PRUD’HOMMES', 3.7], ['SALAIRES', 5.1]],
        plan: {
            titre: 'LA VALLONNE',
            legende: '● tient debout   ◐ a besoin d’aide   ○ fragile   ■ là où l’organisation manque',
            bases: {
                valmerande: [300, 200, 'Valmerande'], lormel: [620, 280, 'Port-Lormel'], castelvanne: [830, 140, 'Castelvanne'],
                montbrisac: [210, 420, 'Montbrisac'], sainteorve: [720, 480, 'Sainte-Orve'], aubrieres: [500, 120, 'Les Aubrières'],
                quatrevents: [900, 380, 'Quatre-Vents'], plateau: [120, 130, 'Le plateau'], tpe: [450, 380, 'Très petites entreprises']
            }
        }
    }
};
