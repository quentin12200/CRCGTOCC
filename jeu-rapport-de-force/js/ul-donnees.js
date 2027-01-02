// L’union locale de Valmerande : le territoire et les demandes de la semaine.
// Tout est fictif : les personnes, les entreprises, la ville.

import { SITUATIONS } from './situations.js';
import { BUREAUX_UL } from './bureaux-donnees.js';

// autonomie : 0 fragile, 1 tient mais a besoin d’aide, 2 et plus : tient debout
export const SYNDICATS = [
    { id: 'korvane', nom: 'CGT Korvane', adherents: 62, autonomie: 1 },
    { id: 'ribelle', nom: 'Transports Ribelle', adherents: 34, autonomie: 1 },
    { id: 'tilleuls', nom: 'Clinique des Tilleuls', adherents: 12, autonomie: 0 },
    { id: 'grandval', nom: 'Hyper Grandval', adherents: 9, autonomie: 0 },
    { id: 'belvedere', nom: 'Lycée du Belvédère', adherents: 21, autonomie: 1 },
    { id: 'retraites', nom: 'Retraité·es', adherents: 96, autonomie: 3 },
    { id: 'cheminots', nom: 'Cheminots', adherents: 44, autonomie: 2 },
    { id: 'energie', nom: 'Énergie', adherents: 39, autonomie: 2 },
    { id: 'mairie', nom: 'Territoriaux de la mairie', adherents: 41, autonomie: 1 },
    { id: 'hopital', nom: 'Hôpital de Valmerande', adherents: 38, autonomie: 1 },
    { id: 'poste', nom: 'La Poste', adherents: 22, autonomie: 1 },
    { id: 'ehpad', nom: 'EHPAD Les Glycines', adherents: 7, autonomie: 0 },
    { id: 'collecte', nom: 'Collecte des déchets', adherents: 16, autonomie: 1 },
    { id: 'carriere', nom: 'Carrière Rocheblave', adherents: 11, autonomie: 1 },
    { id: 'domicile', nom: 'Aide à domicile', adherents: 6, autonomie: 0 }
];

// Là où la CGT n’est pas encore. 0 : personne ; 1 : des contacts ; 2 : la CGT y est.
export const ENTREPRISES = [
    { id: 'quaivert', nom: 'Plateforme logistique Quaivert' },
    { id: 'maurel', nom: 'Conserveries Maurel' },
    { id: 'phonea', nom: 'Centre d’appels Phonéa' }
];

// L’arrivée de Rémi, avant la première semaine
export const INTRO = [
    {
        titre: 'De l’autre côté du bureau',
        texte: 'Il y a un an, Rémi venait demander de l’aide à l’union locale. Les salariés de Korvane ont depuis créé leur syndicat CGT et commencé à se répartir les responsabilités.\n\nSur proposition de son syndicat, le congrès l’a élu à la commission exécutive de l’union locale. Sa nouvelle responsabilité : aider d’autres collectifs à grandir, sans les remplacer.',
        suivant: 'Et l’union locale, c’est quoi ?'
    },
    {
        titre: 'L’union locale',
        texte: 'L’union locale réunit les syndicats CGT du même territoire, tous métiers confondus. À Valmerande : environ 10 000 habitants, quinze syndicats et des lieux de travail où la CGT reste à construire. Elle organise la solidarité, le développement syndical, la formation et la convergence des revendications.',
        lignes: [
            { nom: 'Martine', texte: 'la secrétaire générale.' },
            { nom: 'Josiane', texte: 'à la permanence, pour qui pousse la porte.' },
            { nom: 'La commission exécutive', texte: 'des camarades proposé·es par les syndicats. Rémi en est.' }
        ],
        suivant: 'Entrer au local'
    }
];

export const SEMAINES = 4;
export const CAMARADES = 3;

// « faire » : l’UL s’en charge, un·e camarade suffit. « accompagner » : avec les
// intéressé·es, ça en demande deux. « si » : la demande n’arrive que selon les choix passés.
export const DEMANDES = [
    // ---------- Semaine 1 ----------
    {
        id: 'ribelle-piquet', lutte: true, semaine: 1, qui: 'Karine', de: 'Transports Ribelle', syndicat: 'ribelle',
        titre: 'Un débrayage demain à 5 heures',
        texte: '« Les plannings tombent la veille pour le lendemain. On débraie demain à l’embauche. C’est notre premier. Vous pouvez venir ? »',
        choix: [
            { id: 'faire', label: 'Prendre en charge l’essentiel du piquet pour cette première mobilisation', detail: 'La banderole, la prise de parole, la discussion avec le chef.', cout: 1, rapport: 3, adherents: 1,
                suite: 'Le premier piquet a tenu avec l’appui de l’UL. Les salariés ont toutefois peu pris la parole : il faudra préparer avec eux l’étape suivante.' },
            { id: 'accompagner', label: 'Préparer avec le syndicat son premier débrayage et y être à ses côtés', detail: 'Qui prend la parole, qui accueille, quelles demandes porter. Puis y être à leurs côtés.', cout: 2, autonomie: 1, rapport: 2, adherents: 4,
                suite: 'Karine a parlé devant le dépôt. Les salariés ont animé leur assemblée, décidé des suites et commencé à accueillir de nouveaux syndiqués.' }
        ],
        report: { adherents: -2, rapport: -3, suite: 'Ils ont débrayé seuls, peu nombreux. Karine n’a pas rappelé.' }
    },
    {
        id: 'tilleuls-liste', semaine: 1, qui: 'Sonia', de: 'Clinique des Tilleuls', syndicat: 'tilleuls',
        titre: 'Des élections au CSE dans deux mois',
        texte: '« La direction vient d’annoncer les élections. On n’a jamais fait de liste. Je ne sais même pas par où commencer. »',
        choix: [
            { id: 'faire', label: 'Préparer rapidement un projet de liste et de profession de foi au local', detail: 'Ce sera prêt demain matin.', cout: 1, adherents: 1,
                suite: 'Le projet est produit dans les délais. Sonia le trouve bien, mais les collègues ne se l’approprient pas encore.' },
            { id: 'accompagner', label: 'Accompagner la construction de la liste et de la profession de foi', detail: 'Le mandat, les revendications, les candidatures, les règles de représentation femmes-hommes et la campagne dans les services.', cout: 2, autonomie: 1, adherents: 3, rapport: 1,
                suite: 'Cinq collègues ont construit les documents et les défendent ensemble. Deux nouvelles cartes aux Tilleuls.' }
        ],
        report: { rapport: -2, suite: 'Sonia a déposé une liste incomplète, seule, la veille de la date limite.' }
    },
    {
        id: 'perm-yanis', semaine: 1, qui: 'Yanis', de: 'Plateforme Quaivert — à la permanence', entreprise: 'quaivert', permanence: true,
        titre: 'Des heures supplémentaires jamais payées',
        texte: '« J’ai fait des semaines de 44 heures, ma fiche de paie dit 35. Il n’y a pas de syndicat chez nous. »\n\nJosiane a sorti la chaise et posé deux cafés.',
        choix: [
            { id: 'faire', label: 'Préparer le courrier à l’employeur pour ne pas laisser Yanis sans réponse', detail: 'En recommandé, dès ce soir.', cout: 1,
                suite: 'Le courrier avance dans les délais. Yanis remercie l’UL ; aucun relais n’a encore été construit dans l’entreprise.' },
            { id: 'accompagner', label: 'Examiner ensemble les relevés, les droits et les possibilités d’organisation', detail: 'Compter les heures ensemble, et lui demander qui d’autre est concerné.', cout: 2, implanter: { quaivert: 1 }, adherents: 1,
                suite: 'Yanis a pris sa carte, identifié six collègues concernés et convenu avec l’UL d’un premier échange collectif.' }
        ],
        report: { rapport: -1, suite: 'Yanis a attendu, puis il est parti. Il n’est pas revenu.' }
    },
    {
        id: 'belvedere-tresorier', semaine: 1, qui: 'Didier', de: 'Lycée du Belvédère', syndicat: 'belvedere',
        titre: 'Plus personne pour la trésorerie',
        texte: '« Notre trésorière a muté cet été. Les cotisations ne sont plus reversées et personne n’ose toucher au fichier. »',
        choix: [
            { id: 'faire', label: 'Remettre temporairement les comptes à jour pour éviter un blocage financier', detail: 'Une soirée, et les comptes sont à jour.', cout: 1,
                suite: 'Les comptes sont à jour pour cette fois. Le lycée dépend encore de l’UL pour la prochaine échéance.' },
            { id: 'accompagner', label: 'Accompagner deux camarades à reprendre ensemble la trésorerie', detail: 'Le fichier, les reversements, la part de la cotisation qui revient à chaque structure.', cout: 2, autonomie: 1, adherents: 2,
                suite: 'Deux enseignants ont appris la procédure et tiennent la trésorerie en binôme ; le suivi reste possible si une difficulté survient.' }
        ],
        report: { adherents: -3, rapport: -1, suite: 'Des syndiqué·es du Belvédère pensent avoir été oublié·es.' }
    },

    // ---------- Semaine 2 ----------
    {
        id: 'ribelle-retour', lutte: true, semaine: 2, qui: 'Karine', de: 'Transports Ribelle', syndicat: 'ribelle',
        si: (c) => c['ribelle-piquet'] === 'faire',
        titre: 'La direction nous convoque',
        texte: '« Depuis le piquet, ils veulent nous recevoir jeudi. C’est vous qui avez parlé la dernière fois… vous venez à notre place ? »',
        choix: [
            { id: 'faire', label: 'Se déplacer à l’entretien pour porter le dossier en urgence', cout: 1, rapport: 2,
                suite: 'La direction a entendu le dossier. Karine attend le compte rendu et ne sait pas encore comment préparer la suite avec ses collègues.' },
            { id: 'accompagner', label: 'Préparer avec le syndicat le mandat et accompagner la délégation', detail: 'Qui dit quoi, ce qu’on accepte, comment rendre compte aux collègues.', cout: 2, autonomie: 1, adherents: 3, rapport: 3,
                suite: 'Ils ont négocié à trois et obtenu des plannings annoncés une semaine à l’avance dans ce scénario. Ils font le compte rendu aux collègues et suivent l’application.' }
        ],
        report: { adherents: -3, rapport: -2, suite: 'Personne n’est allé à l’entrevue. La direction dit que le sujet est clos.' }
    },
    {
        id: 'hopital-manif', lutte: true, semaine: 2, qui: 'Hélène', de: 'Hôpital de Valmerande', syndicat: 'hopital',
        titre: 'Les urgences ferment la nuit',
        texte: '« Ils veulent fermer les urgences la nuit. On veut manifester samedi en quinze. L’hôpital, c’est toute la ville. »',
        choix: [
            { id: 'faire', label: 'Centraliser la préparation pour gagner du temps', detail: 'Rapide : on a l’habitude.', cout: 1, rapport: 3, adherents: 1,
                suite: 'Le tract est sorti et la manifestation a eu lieu. L’essentiel des participants vient de l’hôpital : la mobilisation de toute la ville reste à construire.' },
            { id: 'accompagner', label: 'Construire avec les syndicats une mobilisation interprofessionnelle', detail: 'Chacun prend une tâche, et les habitants sont invités.', cout: 2, autonomie: 1, rapport: 9, adherents: 5,
                suite: 'Les cheminots, territoriaux, retraités et enseignants ont participé à la préparation. La mobilisation a pris de l’ampleur et le collectif fixe une prochaine rencontre.' }
        ],
        report: { rapport: -5, suite: 'La manifestation de l’hôpital est passée inaperçue. On demande où était la CGT.' }
    },
    {
        id: 'tilleuls-tract', semaine: 2, qui: 'Sonia', de: 'Clinique des Tilleuls', syndicat: 'tilleuls',
        si: (c) => c['tilleuls-liste'] !== 'accompagner',
        titre: 'Et la campagne ?',
        texte: '« La liste est déposée. Mais les collègues me demandent ce qu’il y a dedans, et je ne sais pas quoi répondre. »',
        choix: [
            { id: 'faire', label: 'Renforcer la distribution avec des militants de l’UL', cout: 1, rapport: 1, adherents: 1,
                suite: 'Rémi a distribué les tracts. Ils circulent, mais les personnels identifient encore mal les candidates et leurs revendications.' },
            { id: 'accompagner', label: 'Préparer avec le syndicat des tournées dans les services', detail: 'Pour qu’elles sachent la défendre.', cout: 2, autonomie: 1, adherents: 3, rapport: 2,
                suite: 'Les candidates ont rencontré les équipes de jour et de nuit, recueilli des réactions et organisé un retour aux syndiqué·es.' }
        ],
        report: { adherents: -1, rapport: -2, suite: 'La campagne des Tilleuls s’est faite sans nous.' }
    },
    {
        id: 'tilleuls-campagne', semaine: 2, qui: 'Sonia', de: 'Clinique des Tilleuls', syndicat: 'tilleuls',
        si: (c) => c['tilleuls-liste'] === 'accompagner',
        titre: 'On veut faire campagne',
        texte: '« On a la liste. On voudrait aller dans chaque service, mais on a peur des questions. Vous nous entraînez ? »',
        choix: [
            { id: 'faire', label: 'Transmettre le matériel de campagne déjà disponible', cout: 1, adherents: 1,
                suite: 'Le matériel est prêt et disponible, mais faute de tournées prévues il est peu distribué.' },
            { id: 'accompagner', label: 'Préparer des mises en situation et des tournées avec les candidates', detail: 'Le temps, la peur, le prix : écouter avant de répondre.', cout: 2, autonomie: 1, adherents: 5, rapport: 3,
                suite: 'Elles ont parcouru les services de jour et de nuit, identifié les hésitations et prévu un suivi des collègues rencontrés.' }
        ],
        report: { rapport: -1, suite: 'Elles ont fait campagne comme elles ont pu.' }
    },
    {
        id: 'perm-quaivert', semaine: 2, qui: 'Yanis', de: 'Plateforme Quaivert — à la permanence', entreprise: 'quaivert', permanence: true,
        si: (c) => c['perm-yanis'] === 'accompagner',
        titre: 'Ils sont revenus à trois',
        texte: '« J’ai amené Léa et Moussa. On veut faire quelque chose, mais sans se griller. »',
        choix: [
            { id: 'faire', label: 'Organiser rapidement une diffusion extérieure', cout: 1, rapport: 1,
                suite: 'Le tract a circulé. Léa et Moussa l’ont lu, sans encore prendre part à la construction du syndicat.' },
            { id: 'accompagner', label: 'Préparer une première rencontre avec les salariés concernés', detail: 'Leurs revendications, leurs droits, qui contacter, comment se protéger.', cout: 2, implanter: { quaivert: 2 }, adherents: 2, rapport: 3,
                suite: 'Une section CGT existe chez Quaivert dans ce scénario. Les syndiqué·es se répartissent les responsabilités et préparent leur demande d’élections.' }
        ],
        report: { adherents: -1, rapport: -2, implanter: { quaivert: 0 }, suite: 'Sans réunion, les trois de Quaivert ont laissé tomber.' }
    },
    {
        id: 'perm-nathalie', semaine: 2, qui: 'Nathalie', de: 'Conserveries Maurel — à la permanence', entreprise: 'maurel', permanence: true,
        titre: 'Convoquée lundi, sans élu·es',
        texte: '« J’ai une lettre pour un entretien préalable. Chez Maurel il n’y a pas de CSE, personne pour m’accompagner. »',
        choix: [
            { id: 'faire', label: 'Assurer l’accompagnement urgent par une conseillère du salarié habilitée', detail: 'Vérifier les conditions et le courrier de convocation ; en l’absence de représentants du personnel, orienter vers la liste administrative applicable.', cout: 1, rapport: 1,
                suite: 'Nathalie a bénéficié d’un accompagnement et conserve son poste dans ce scénario. Elle n’a pas encore évoqué les autres salariés ni la suite syndicale.' },
            { id: 'accompagner', label: 'Assurer l’accompagnement et proposer un suivi syndical à Nathalie', detail: 'Elle n’est sans doute pas la seule.', cout: 2, implanter: { maurel: 1 }, adherents: 1, rapport: 1,
                suite: 'Nathalie conserve son poste et prend sa carte. Avec son accord, l’UL prévoit de rencontrer les collègues intéressés et de les organiser.' }
        ],
        report: { rapport: -3, suite: 'Nathalie est allée seule à son entretien.' }
    },

    // ---------- Semaine 3 ----------
    {
        id: 'korvane-tract', semaine: 3, qui: 'Samira', de: 'CGT Korvane, ton syndicat', syndicat: 'korvane',
        titre: 'Toi qui es à l’UL…',
        texte: '« La négociation annuelle arrive. Toi qui es à l’union locale maintenant, tu nous écris le tract ? Tu fais ça mieux que nous. »',
        choix: [
            { id: 'faire', label: 'Rédiger un document prêt à diffuser pour tenir le délai', detail: 'Tu connais la maison.', cout: 1, rapport: 1,
                suite: 'Le document est prêt. Faute de débat en amont, les militants de Korvane attendent de nouveau l’aide de l’UL.' },
            { id: 'accompagner', label: 'Accompagner le syndicat pour produire son propre tract', detail: 'Partir de ce que les services font remonter.', cout: 2, autonomie: 1, adherents: 4, rapport: 2,
                suite: 'Les collègues des services reconnaissent leurs demandes. Trois syndiqués ont préparé le tract, le distribuent et recueillent les réactions.' }
        ],
        report: { adherents: -2, rapport: -1, suite: 'À Korvane, la négociation a commencé sans tract.' }
    },
    {
        id: 'ehpad-effectifs', lutte: true, semaine: 3, qui: 'Rachida', de: 'EHPAD Les Glycines', syndicat: 'ehpad',
        titre: 'Deux pour un étage entier',
        texte: '« La nuit on est deux pour quarante résidents. On est épuisées. On a besoin que quelqu’un parle à la direction. »',
        choix: [
            { id: 'faire', label: 'Intervenir immédiatement par écrit en appui du dossier', cout: 1, rapport: 2,
                suite: 'La réponse est arrivée : la direction étudie la question. Les salariés ne disposent pas encore d’un cadre collectif pour décider de la suite.' },
            { id: 'accompagner', label: 'Construire avec les équipes le cahier revendicatif et la délégation', detail: 'Réunir les collègues, noter les faits, choisir qui porte quoi.', cout: 2, autonomie: 2, adherents: 6, rapport: 3,
                suite: 'Quinze collègues ont remis leur cahier revendicatif. Elles ont fixé une date pour rendre compte des réponses et décider de la suite.' }
        ],
        report: { adherents: -2, rapport: -2, suite: 'Rachida parle d’arrêter : « de toute façon, on est seules ».' }
    },
    {
        id: 'retraites-permanence', semaine: 3, qui: 'Michel', de: 'Retraité·es', syndicat: 'retraites',
        titre: 'On a du temps, nous',
        texte: '« Deux camarades viennent de partir à la retraite et ne veulent pas raccrocher. La section peut les accueillir. Et si on tenait une permanence ? »',
        choix: [
            { id: 'faire', label: 'Les installer à la permanence du jeudi', detail: 'Leur montrer le local, les fiches, qui appeler.', cout: 1, adherents: 2, aide: 1,
                suite: 'La permanence du jeudi tourne. Un camarade de plus chaque semaine.' }
        ],
        report: { adherents: -2, suite: 'Les deux nouveaux retraités se sont éloignés.' }
    },
    {
        id: 'grandval-nao', semaine: 3, qui: 'Julie', de: 'Hyper Grandval', syndicat: 'grandval',
        titre: 'Une proposition dérisoire',
        texte: '« À la NAO, ils proposent presque rien. Je suis seule autour de la table et je dois répondre vendredi. »',
        choix: [
            { id: 'faire', label: 'Aider Julie à préparer une réponse écrite dans les délais', cout: 1, rapport: 1,
                suite: 'La réponse est structurée et présentée à temps ; Julie reste néanmoins seule dans la négociation.' },
            { id: 'accompagner', label: 'Préparer avec le syndicat un mandat de négociation et une délégation', detail: 'Un questionnaire, un point à la sortie, puis une délégation.', cout: 2, autonomie: 1, adherents: 5, rapport: 3,
                suite: 'Quatre collègues accompagnent Julie. Ils portent le mandat ensemble et préparent un retour aux syndiqué·es.' }
        ],
        report: { rapport: -2, suite: 'Julie a signé parce qu’elle ne savait pas quoi faire d’autre.' }
    },
    {
        id: 'belvedere-retour', semaine: 3, qui: 'Didier', de: 'Lycée du Belvédère', syndicat: 'belvedere',
        si: (c) => c['belvedere-tresorier'] === 'faire',
        titre: 'Les cotisations, encore',
        texte: '« C’est la fin du trimestre. Tu repasses faire les comptes ? »',
        choix: [
            { id: 'faire', label: 'Régulariser provisoirement les comptes', cout: 1,
                suite: 'Les comptes sont faits, mais personne au lycée ne maîtrise encore la procédure.' },
            { id: 'accompagner', label: 'Accompagner une camarade du lycée et préparer un binôme', cout: 2, autonomie: 1, adherents: 2,
                suite: 'Une surveillante reprend la trésorerie ; elle transmettra la méthode à un deuxième camarade avec le soutien ponctuel de l’UL.' }
        ],
        report: { adherents: -3, rapport: -1, suite: 'Le Belvédère n’a toujours personne pour les comptes.' }
    },
    {
        id: 'perm-maurel', semaine: 3, qui: 'Nathalie', de: 'Conserveries Maurel — à la permanence', entreprise: 'maurel', permanence: true,
        si: (c) => c['perm-nathalie'] === 'accompagner',
        titre: 'Ils veulent des élections',
        texte: '« On est sept maintenant. On a plus de onze salariés depuis des années : on peut demander un CSE, non ? »',
        choix: [
            { id: 'faire', label: 'Préparer le courrier de demande d’élections au nom de l’UL', cout: 1, rapport: 1,
                suite: 'Le courrier est parti. Les salariés attendent toujours le calendrier et n’ont pas encore préparé leur campagne.' },
            { id: 'accompagner', label: 'Préparer avec les syndiqué·es la demande et le plan de campagne', cout: 2, implanter: { maurel: 2 }, adherents: 4, rapport: 3,
                suite: 'La CGT est implantée chez Maurel. Les syndiqués connaissent les démarches à suivre et commencent à construire la campagne.' }
        ],
        report: { rapport: -2, suite: 'Chez Maurel, l’élan retombe.' }
    },

    // ---------- Semaine 4 ----------
    {
        id: 'formation-nouveaux', semaine: 4, qui: 'Martine', de: 'Secrétaire générale de l’UL',
        titre: 'Les nouvelles cartes de l’année',
        texte: '« Des syndiqué·es sont arrivé·es dans plusieurs bases et n’ont encore eu aucune formation. On fait quoi ? »',
        choix: [
            { id: 'faire', label: 'Inscrire les camarades à la prochaine session départementale disponible', cout: 1, adherents: 2,
                suite: 'Les inscriptions sont envoyées, mais la formation ne commence que dans quelques mois. Il reste à organiser le suivi des nouvelles cartes.' },
            { id: 'accompagner', label: 'Construire une session de proximité avec les syndicats et la formation départementale', detail: 'Avec des camarades de plusieurs syndicats pour l’animer.', cout: 2, adherents: 8, rapport: 5,
                suite: 'Les syndiqués ont rencontré des camarades d’autres métiers et identifié des suites dans leurs syndicats.' }
        ],
        report: { adherents: -4, rapport: -1, suite: 'Des nouvelles cartes n’ont pas été renouvelées.' }
    },
    {
        id: 'poste-bureau', lutte: true, semaine: 4, qui: 'Olivier', de: 'La Poste', syndicat: 'poste',
        titre: 'Le bureau du quartier haut va fermer',
        texte: '« Ils ferment le bureau des Hauts-Prés. Pour les anciens du quartier, c’est le dernier service public. »',
        choix: [
            { id: 'faire', label: 'Lancer une pétition pour donner rapidement de la visibilité', cout: 1, rapport: 2,
                suite: 'La pétition est remise à la mairie. Il reste à construire un cadre où les habitants et les postiers puissent décider des suites.' },
            { id: 'accompagner', label: 'Construire une réunion publique avec les acteurs concernés', detail: 'Postiers et habitants autour de la même table.', cout: 2, autonomie: 1, adherents: 3, rapport: 6,
                suite: 'Les postiers et les habitants ont adopté des revendications communes et organisé la prochaine réunion du collectif.' }
        ],
        report: { rapport: -3, suite: 'Le bureau des Hauts-Prés a fermé sans bruit.' }
    },
    {
        id: 'congres-preparation', semaine: 4, qui: 'Martine', de: 'Secrétaire générale de l’UL',
        titre: 'Préparer le congrès',
        texte: '« Le congrès approche : le bilan de l’année, l’orientation, et des candidatures pour la commission exécutive, proposées par les syndicats. Comment on s’y prend ? »',
        choix: [
            { id: 'faire', label: 'Préparer un projet de bilan avec les responsables disponibles', cout: 1,
                suite: 'Le document est prêt pour le congrès. Faute de rencontres préalables, plusieurs syndicats le découvrent le jour même.' },
            { id: 'accompagner', label: 'Préparer le congrès en rencontrant les syndicats', detail: 'Ce qu’ils ont vécu, ce qu’ils attendent, qui veut s’engager.', cout: 2, rapport: 3,
                suite: 'Le bilan reflète l’activité réelle des syndicats. Des propositions d’orientation et de nouvelles candidatures arrivent.' }
        ],
        report: { rapport: -2, suite: 'Le congrès se prépare à la dernière minute.' }
    },
    {
        id: 'ehpad-retour', lutte: true, semaine: 4, qui: 'Rachida', de: 'EHPAD Les Glycines', syndicat: 'ehpad',
        si: (c) => c['ehpad-effectifs'] === 'faire',
        titre: '« Et maintenant ? »',
        texte: '« La direction “étudie”. Les collègues me demandent ce que fait le syndicat. Vous pouvez la relancer ? »',
        choix: [
            { id: 'faire', label: 'Relancer la direction avant la prochaine échéance', cout: 1, rapport: 1,
                suite: 'Une relance écrite est partie. Les collègues ne sont pas encore associés au choix de la suite.' },
            { id: 'accompagner', label: 'Organiser le point d’étape avec les collègues et leur délégation', cout: 2, autonomie: 2, adherents: 4, rapport: 3,
                suite: 'Elles ont examiné les réponses de la direction, décidé à douze de construire une nouvelle démarche et préparé un compte rendu.' }
        ],
        report: { adherents: -2, rapport: -2, suite: 'Aux Glycines, on n’y croit plus.' }
    },
    {
        id: 'phonea-sortie', semaine: 4, qui: 'Josiane', de: 'La permanence', entreprise: 'phonea', permanence: true,
        titre: 'Personne chez Phonéa',
        texte: '« Au centre d’appels, pas une carte, et deux personnes sont passées me voir ce mois-ci. On tente quelque chose ? »',
        choix: [
            { id: 'faire', label: 'Distribuer un tract de contact à la sortie du centre', cout: 1, implanter: { phonea: 1 }, rapport: 1,
                suite: 'Des tracts ont été distribués et deux personnes intéressées ont laissé un contact. Il faut convenir d’une suite avec leur accord.' },
            { id: 'accompagner', label: 'Construire une tournée interprofessionnelle et une rencontre avec les salariés', detail: 'Et proposer aux deux personnes de revenir avec leurs collègues.', cout: 2, implanter: { phonea: 2 }, adherents: 3, rapport: 4,
                suite: 'Cinq salariés de Phonéa se retrouvent à l’UL. Ils commencent à identifier leurs revendications, les collègues à rencontrer et la possibilité de se syndiquer.' }
        ],
        report: { suite: 'Phonéa attendra.' }
    }
];

// Les situations de la permanence : des salarié·es sans CSE. Rémi les reçoit lui-même, sans
// prendre de camarade ; ce qui compte, c’est la façon de répondre
DEMANDES.push(...SITUATIONS.filter((x) => x.lieu === 'ul').map((x) => ({
    id: x.id, semaine: x.semaine, qui: x.qui, de: x.de, titre: x.titre, permanence: true, situation: true,
    choix: [
        { id: 'bien', cout: 0, rapport: 2, adherents: 1, suite: `${x.qui} a été accompagné·e et choisit de prendre sa carte. L’UL prépare un accueil et un suivi.` },
        { id: 'moyen', cout: 0, suite: `${x.qui} avance dans ses démarches et souhaite réfléchir. On convient d’un suivi si la personne le souhaite.` },
        { id: 'mal', cout: 0, rapport: -2, suite: `${x.qui} est reparti·e avec son problème.` }
    ],
    report: { rapport: -1, suite: `${x.qui} n’est pas revenu·e.` }
})));

// Et ce qui se décide dans les bureaux du local
DEMANDES.push(...BUREAUX_UL);

// Tout ce qui distingue ce point de vue d’un autre : les règles et l’écran sont communs
export const SCENARIO_UL = {
    vue: 'ul', sigle: 'UL', syndicats: SYNDICATS, entreprises: ENTREPRISES, demandes: DEMANDES, intro: INTRO,
    semaines: SEMAINES, camarades: CAMARADES, rapportDepart: 32, cartesParPoint: 4,
    periode: { nom: 'Semaine', le: 'la semaine', cette: 'cette semaine', suivante: 'Semaine suivante' },
    ou: 'sur la ville',
    nouveauDebout: 'Le syndicat tient debout, et propose un·e camarade pour aider les autres.',
    conseil: 'À la permanence, tu reçois toi-même : cela ne prend pas de camarade.',
    refaire: 'Refaire l’année autrement',
    apres: 'L’année est finie',
    territoire: (u) => ({
        titre: 'Valmerande : la CGT sur le territoire',
        texte: `Environ 10 000 habitants. ${u.syndicats.length} syndicats CGT, ${u.adherents} syndiqué·es. La CGT est la première organisation de la ville, mais elle n’est pas partout.`
    }),
    niveaux: ['pas de CGT', 'des premiers contacts', 'la CGT y est'],
    congres: {
        seuils: [5, 2],
        titres: ['Une union locale plus forte', 'Une année tenue', 'Une union locale essoufflée'],
        textes: [
            'Au congrès, les délégué·es arrivent nombreux et nombreuses. Des syndicats qui appelaient à l’aide proposent des candidat·es pour la commission exécutive.',
            'Au congrès, le bilan est discuté franchement. Quelques syndicats ont grandi ; d’autres attendent encore beaucoup de l’union locale.',
            'Au congrès, la salle est clairsemée. L’année s’est passée à courir après l’urgence, et plusieurs syndicats attendent toujours qu’on vienne.'
        ],
        etiquette: 'Le congrès de l’union locale',
        debout: 'Syndicats debout', bases: 'Nouvelles bases', basesSur: 'entreprises sans CGT au départ'
    },
    hud: {
        debout: ['Syndicats ', 'debout', 'Syndicats qui tiennent debout'],
        bases: ['Nouvelles ', 'bases', 'Nouvelles bases : entreprises où la CGT est entrée'],
        rapport: 'Rapport de force sur la ville'
    },
    // Qui est toujours là, et à quelle place ; la première personne fait le point avec Rémi
    residents: [{ nom: 'Martine', place: 'martine' }, { nom: 'Josiane', place: 'josiane' }],
    lieu: {
        enseigne: 'UNION LOCALE CGT · VALMERANDE', accueil: 'PERMANENCE', accent: '#8f3b36',
        affiches: [['ÉLECTIONS CSE', -5.1], ['SALAIRES', -3.7], ['RETRAITES', 3.7], ['SERVICE PUBLIC', 5.1]],
        plan: {
            titre: 'VALMERANDE',
            parrainer: true, // les entreprises sans CGT y sont à parrainer
            legende: '● tient debout   ◐ a besoin d’aide   ○ fragile   ■ sans CGT au départ',
            // Où se trouve chaque base sur le plan (en points de l’image), et son nom court
            bases: {
                korvane: [150, 140, 'Korvane'], ribelle: [120, 390, 'Ribelle'], tilleuls: [360, 120, 'Tilleuls'], grandval: [880, 420, 'Grandval'],
                belvedere: [610, 110, 'Belvédère'], retraites: [500, 300, 'Retraité·es'], cheminots: [300, 300, 'Cheminots'], energie: [830, 130, 'Énergie'],
                mairie: [500, 220, 'Mairie'], hopital: [690, 270, 'Hôpital'], poste: [400, 420, 'La Poste'], ehpad: [880, 260, 'Glycines'],
                collecte: [240, 480, 'Collecte'], carriere: [90, 260, 'Rocheblave'], domicile: [650, 390, 'Aide à domicile'],
                quaivert: [200, 215, 'Quaivert'], maurel: [760, 500, 'Maurel'], phonea: [560, 490, 'Phonéa']
            }
        }
    }
};
