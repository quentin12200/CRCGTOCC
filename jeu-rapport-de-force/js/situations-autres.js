// D’autres situations chez Korvane : entre collègues, dans la société, pas seulement face au chef.
// Propositions à relire avec l’union locale. Les noms sont inventés.
// Dans chaque liste de réponses, la première est la bonne.

export const AUTRES_SITUATIONS = [
    {
        id: 'sit-racisme', lieu: 'korvane', qui: 'Yanis', de: 'Atelier', titre: 'Des « blagues » sur les origines',
        entend: '« Tous les jours à la pause, ils imitent l’accent de mon père. »',
        ecouter: ['Écouter ce qui a été dit, depuis quand et devant qui', 'Lui dire que c’est pour rigoler', 'Aller engueuler les autres devant tout le monde'],
        frein: '« Si je me plains, je serai celui qui ne sait pas plaisanter. »',
        renseigner: ['Expliquer : les propos racistes et le harcèlement sont interdits, l’employeur doit les faire cesser, et qui témoigne de bonne foi est protégé', 'Lui dire que sans insulte, il n’y a rien à faire'],
        propose: 'Comment faire cesser ces propos sans me retrouver seul face à toute l’équipe ?',
        aider: ['Noter les faits, trouver des témoins, saisir les élu·es du CSE, qui ont un droit d’alerte, et en parler dans la section', 'Lui conseiller de prendre sa pause ailleurs'],
        loi: 'Code du travail, articles L1132-1, L1152-1 et L2312-59.',
        apprend: 'Un propos raciste n’est pas une querelle à relativiser. Protéger la personne, faire cesser les faits et construire l’égalité des droits sont des responsabilités syndicales.'
    },
    {
        id: 'sit-sexisme', lieu: 'korvane', qui: 'Sabrina', elle: true, de: 'Montage', titre: 'Notée au vestiaire',
        entend: '« Ils nous notent sur dix. Maintenant, ça rit quand je passe. »',
        ecouter: ['La croire, écouter, et demander ce qu’elle souhaite', 'Lui dire de ne pas y faire attention', 'Lui demander comment elle était habillée'],
        frein: '« On va dire que je cherche les histoires. »',
        renseigner: ['Expliquer : les agissements sexistes et le harcèlement sexuel sont interdits, l’employeur doit les prévenir, et le CSE a un référent', 'Lui dire que ce n’est grave que s’il y a un geste'],
        propose: 'Je veux que ça cesse, mais je ne veux pas que ma situation soit racontée partout. On fait comment ?',
        aider: ['Avec son accord, saisir le référent et les élu·es, noter les faits, et rappeler la règle à tout le service', 'Afficher les noms des auteurs à la cantine'],
        loi: 'Code du travail, articles L1142-2-1, L1153-1, L1153-5 et L2314-1.',
        apprend: 'Écouter sans juger, respecter la parole de la personne, protéger et agir contre les violences sexistes et sexuelles. En cas de danger, ne pas laisser la situation attendre.'
    },
    {
        id: 'sit-photo', lieu: 'korvane', qui: 'Cédric', de: 'Entrepôt', titre: 'Filmé à la pause',
        entend: '« Quelqu’un m’a filmé endormi. Ça tourne sur le groupe. »',
        ecouter: ['Écouter, et demander qui l’a envoyée et à qui', 'Lui dire qu’il n’avait qu’à ne pas dormir', 'Demander à voir la vidéo pour juger'],
        frein: '« Si j’en fais une histoire, ils en feront dix autres. »',
        renseigner: ['Expliquer : chacun a droit au respect de sa vie privée et de son image, et l’employeur doit protéger la santé, même face à des collègues', 'Dire que ce qui passe sur un téléphone personnel ne regarde pas le travail'],
        propose: 'Comment faire retirer la vidéo et éviter qu’une autre personne vive la même chose ?',
        aider: ['Garder des captures datées, demander le retrait par écrit, et alerter les élu·es et l’employeur', 'Publier en retour une photo de l’auteur'],
        loi: 'Code civil, article 9 ; Code du travail, article L4121-1.',
        apprend: 'Préserver la dignité et la confidentialité ; ne pas relayer la vidéo. Agir aussi sur les pratiques collectives et les risques psychosociaux.'
    },
    {
        id: 'sit-cantine', lieu: 'korvane', qui: 'Gérard', de: 'Maintenance', titre: 'La politique à la cantine',
        entend: '« Depuis les élections, ça s’engueule à table. Je mange dans ma voiture. »',
        ecouter: ['Écouter ce qui l’a blessé, sans demander pour qui il vote', 'Lui demander d’abord dans quel camp il est', 'Lui dire qu’il ne faut jamais parler politique'],
        frein: '« Et vous, à la CGT, vous allez prendre parti. »',
        renseigner: ['Expliquer : chacun a droit à ses opinions, le syndicat n’impose aucun bulletin, mais il refuse qu’on s’en prenne à quelqu’un pour ce qu’il est', 'Répondre qu’ici, mieux vaut voter comme les autres'],
        propose: 'Comment continuer à travailler ensemble sans laisser passer ces propos ?',
        aider: ['Repartir de ce que l’équipe vit en commun, et proposer des règles de respect à table', 'Prendre son camp contre les autres'],
        loi: 'Code du travail, article L1132-1.',
        apprend: 'La CGT rassemble sur des intérêts communs, dans le débat démocratique et sans tolérer les propos discriminatoires.'
    },
    {
        id: 'sit-aidant', lieu: 'korvane', qui: 'Laetitia', elle: true, de: 'Logistique', titre: 'Sa mère ne peut plus rester seule',
        entend: '« Je dors trois heures par nuit, et je fais des erreurs. »',
        ecouter: ['Écouter sa semaine, sans lui dire quoi faire pour sa mère', 'Lui conseiller de placer sa mère', 'Lui répondre que tout le monde est fatigué'],
        frein: '« C’est ma vie privée, pas le boulot. »',
        renseigner: ['Expliquer : il existe un congé de proche aidant, possible à temps partiel avec l’accord de l’employeur, et une allocation journalière', 'Lui dire que seul l’arrêt maladie existe'],
        propose: 'Comment faire pour aider ma mère sans devoir renoncer à mon travail ?',
        aider: ['Regarder ses droits, préparer la demande écrite, et porter au CSE la question des horaires des aidants', 'Lui dire de poser ses congés un par un'],
        loi: 'Code du travail, articles L3142-16 à L3142-27.',
        apprend: 'Organiser le travail en tenant compte de la vie réelle des salariés, et associer les personnes concernées aux revendications.'
    },
    {
        id: 'sit-dos', lieu: 'korvane', qui: 'Rachid', de: 'Atelier', titre: 'Le dos qui ne tient plus',
        entend: '« Huit heures debout, je n’y arrive plus. Je n’ai rien dit à personne. »',
        ecouter: ['Écouter ce qui est difficile, sans demander son dossier médical', 'Lui dire de serrer les dents', 'Prévenir l’équipe qu’il a un handicap'],
        frein: '« Reconnu handicapé ? On va me prendre pour un assisté. »',
        renseigner: ['Expliquer : il n’est pas obligé de le dire à ses collègues, et l’employeur doit prendre des mesures pour que la personne reconnue garde son emploi', 'Lui dire qu’il sera forcément déclaré inapte'],
        propose: 'Je ne veux pas seulement tenir avec la douleur. Comment faire changer le poste ?',
        aider: ['L’accompagner vers le médecin du travail, et demander l’aménagement du poste', 'Lui conseiller de changer de métier'],
        loi: 'Code du travail, articles L4624-3 et L5213-6.',
        apprend: 'Ne pas faire porter à l’individu la responsabilité de sa santé. Agir sur l’organisation, les moyens de travail et la prévention.'
    },
    {
        id: 'sit-trajet', lieu: 'korvane', qui: 'Emma', elle: true, de: 'Nettoyage', titre: 'Le trajet qui coûte trop',
        entend: '« Le plein me mange la moitié de ce que je gagne le samedi. »',
        ecouter: ['Lui demander son trajet et ses horaires', 'Lui dire de prendre le bus, sans savoir s’il y en a un', 'Lui répondre que le trajet ne regarde pas le syndicat'],
        frein: '« Ce n’est pas la faute de l’entreprise. »',
        renseigner: ['Expliquer : l’employeur rembourse une partie de l’abonnement aux transports publics, et d’autres aides se négocient : covoiturage, vélo, carburant', 'Dire que rien n’existe pour les trajets'],
        propose: 'Je ne suis sûrement pas la seule avec ces frais. On peut en parler aux autres ?',
        aider: ['Compter qui vient comment, et porter la demande à la négociation', 'Lui avancer de l’argent et ne plus en parler'],
        loi: 'Code du travail, articles L3261-2 et L3261-3.',
        apprend: 'Partir des dépenses et trajets réels permet de bâtir une revendication collective sur la mobilité et le pouvoir d’achat.'
    },
    {
        id: 'sit-prenom', lieu: 'korvane', qui: 'Mickaël', de: 'Entrepôt', titre: '« L’intérim », sans prénom',
        entend: '« Personne ne connaît mon prénom. On m’appelle “l’intérim”. »',
        ecouter: ['L’appeler par son prénom, et lui demander comment ça se passe', 'Lui dire que dans trois semaines il sera parti', 'Lui parler tout de suite de la carte'],
        frein: '« Je ne vais pas me faire remarquer, ma mission finit vendredi. »',
        renseigner: ['Expliquer : il a accès à la cantine et aux transports comme les autres, et à poste égal la même paie', 'Lui dire que les intérimaires n’ont pas de droits ici'],
        propose: 'Comment se faire entendre quand notre contrat peut s’arrêter la semaine prochaine ?',
        aider: ['Le présenter à l’équipe, l’inviter à la réunion, et lui donner le contact de l’union locale', 'Lui conseiller de ne parler à personne'],
        loi: 'Code du travail, articles L1251-18 et L1251-24.',
        apprend: 'L’intérimaire est un collègue à part entière. On organise la solidarité entre statuts et employeurs, et on propose l’adhésion.'
    },
    {
        id: 'sit-rumeur', lieu: 'korvane', qui: 'Chantal', elle: true, de: 'Bureaux', titre: 'Une rumeur sur le syndicat',
        entend: '« Il paraît que vous avez des arrangements. Je ne sais plus qui croire. »',
        ecouter: ['Lui demander ce qu’elle a entendu, et ce qui l’inquiète', 'S’énerver et exiger des noms', 'Lui dire de ne pas écouter les ragots'],
        frein: '« Vous n’allez quand même pas dire le contraire. »',
        renseigner: ['Répondre avec des faits : les comptes rendus, les comptes, ce qui a été signé ou non, et pourquoi', 'Répondre que la CGT ne se trompe jamais'],
        propose: 'Comment je peux savoir ce que vous faites réellement avec les cotisations ?',
        aider: ['Lire ensemble ce qui a été signé, et l’inviter à la réunion des syndiqués', 'Lancer une autre rumeur sur les autres syndicats'],
        loi: 'Code du travail, article L2135-1.',
        apprend: 'Face à une rumeur, expliquer les décisions, ouvrir les comptes selon les règles applicables et donner aux syndiqués les moyens de contrôler.'
    },
    {
        id: 'sit-ecran', lieu: 'korvane', qui: 'Amandine', elle: true, de: 'Bureaux', titre: 'Le télétravail sans fin',
        entend: '« On m’écrit jusqu’à 21 h. Et à l’atelier, on me croit en vacances. »',
        ecouter: ['Écouter ses journées, et demander à quelles heures on la sollicite', 'Lui dire qu’elle a de la chance d’être chez elle', 'Lui conseiller de ne plus allumer son ordinateur'],
        frein: '« Ceux de l’atelier diront que je me plains pour rien. »',
        renseigner: ['Expliquer : le repos s’applique aussi chez soi, et le droit à la déconnexion se négocie dans l’entreprise', 'Dire qu’en télétravail les horaires ne comptent plus'],
        propose: 'Comment faire pour qu’on n’attende plus de réponse le soir ?',
        aider: ['Relever les messages hors horaires, et porter la règle à la négociation avec l’atelier, qui a ses propres coupures', 'Lui dire de répondre à tout pour éviter les histoires'],
        loi: 'Code du travail, articles L1222-9, L2242-17 et L3131-1.',
        apprend: 'Les bureaux et les ateliers ont le même besoin de repos. Le numérique ne doit pas transférer la charge de travail sur la vie personnelle.'
    },
    {
        id: 'sit-jaune', lieu: 'korvane', qui: 'Nora', elle: true, de: 'Montage', titre: 'On ne lui dit plus bonjour',
        entend: '« J’ai travaillé pendant le débrayage, j’ai un crédit. Depuis, c’est le silence. »',
        ecouter: ['L’écouter sans lui faire la leçon', 'Lui dire que c’était à elle de débrayer', 'Lui répondre que ça leur passera'],
        frein: '« Vous aussi, vous me prenez pour une traîtresse. »',
        renseigner: ['Rappeler : faire grève est un droit, ne pas la faire aussi, et personne n’a à être mis à l’écart pour son choix', 'Dire que les grévistes ont gagné pour elle, et qu’elle peut s’excuser'],
        propose: 'Comment retrouver une place dans l’équipe, même si je n’ai pas fait grève ?',
        aider: ['Reparler à l’équipe de ce qui unit, et lui demander comment elle veut aider à sa façon', 'Lui conseiller de changer d’équipe'],
        loi: 'Préambule de la Constitution de 1946 ; Code du travail, article L2511-1.',
        apprend: 'Le rapport de force se construit par la conviction et la solidarité, pas par la pression sur les collègues non grévistes.'
    },
    {
        id: 'sit-apprenti', lieu: 'korvane', qui: 'Lilian', de: 'Maintenance', titre: 'L’apprenti au balai',
        entend: '« Je n’ai que le balai. Quand je demande à apprendre, ça rigole. »',
        ecouter: ['Écouter ce qu’il devait apprendre et ce qu’il fait vraiment', 'Lui dire que tout le monde est passé par là', 'Appeler ses parents sans lui en parler'],
        frein: '« Si je parle, je le paierai à l’examen. »',
        renseigner: ['Expliquer : l’apprentissage doit former à un métier, le maître d’apprentissage y veille, et des humiliations répétées peuvent être du harcèlement', 'Lui dire qu’un apprenti n’a pas son mot à dire'],
        propose: 'Je veux apprendre mon métier. Avec qui je peux en parler ?',
        aider: ['Faire le point avec son livret, en parler à son maître d’apprentissage et au CFA, et prévenir les élu·es', 'Lui conseiller de rompre son contrat'],
        loi: 'Code du travail, articles L6221-1, L6223-3 et L1152-1.',
        apprend: 'L’apprenti est un travailleur en formation. La transmission du métier, la qualification et le respect sont des revendications.'
    },
    {
        id: 'sit-accident', lieu: 'korvane', qui: 'Sofiane', de: 'Entrepôt', titre: 'L’accident qu’on ne déclare pas',
        entend: '« Je me suis bloqué le dos en déchargeant. Le chef dit de poser un jour, ça évitera les papiers. »',
        ecouter: ['Demander ce qui s’est passé, quand, où, et qui a vu', 'Lui dire de poser un jour, pour ne pas se faire remarquer', 'Lui dire qu’il n’avait qu’à faire attention'],
        frein: '« Si je fais des histoires, le chef me le fera payer. »',
        renseigner: ['Expliquer : il prévient l’employeur dans les 24 heures, l’employeur a 48 heures pour déclarer à la CPAM, et c’est la caisse qui reconnaît l’accident, pas le chef', 'Lui dire que sans arrêt de travail, il n’y a rien à déclarer'],
        propose: 'Comment faire reconnaître ce qui m’est arrivé avant qu’on perde les éléments ?',
        aider: ['Voir un médecin pour le certificat, écrire à l’employeur avec le nom du témoin, et saisir les élu·es sur la cause', 'Attendre de voir si la douleur passe'],
        loi: 'Code de la Sécurité sociale, articles L411-1, R441-2 et R441-3 ; Code du travail, article L2312-13.',
        apprend: 'Faire reconnaître les faits et préserver les droits sans délai ; agir ensuite sur les causes de l’accident pour tous.'
    },
    {
        id: 'sit-epaule', lieu: 'korvane', qui: 'Mélanie', elle: true, de: 'Montage', titre: 'L’épaule qui réveille la nuit',
        entend: '« Six ans à visser les bras en l’air. Maintenant mon épaule me réveille. »',
        ecouter: ['Lui demander ses gestes, ses postes et depuis quand, sans demander son dossier médical', 'Lui dire que c’est l’âge', 'Aller dire à son chef qu’elle ne peut plus visser'],
        frein: '« La direction dira que c’est le jardin ou le sport. »',
        renseigner: ['Expliquer : c’est elle qui déclare à la CPAM, avec un certificat médical, et si les conditions d’un tableau sont remplies, le lien avec le travail est présumé', 'Lui dire que seul l’employeur peut faire la déclaration'],
        propose: 'Je veux faire reconnaître ma situation et éviter que les autres aient les mêmes douleurs. On commence où ?',
        aider: ['L’accompagner : certificat, déclaration, liste de ses postes, médecin du travail, et faire inspecter le poste par les élu·es', 'Lui conseiller de changer de poste sans rien dire'],
        loi: 'Code de la Sécurité sociale, articles L461-1 et L461-5 ; tableau n° 57 du régime général.',
        apprend: 'Accompagner la personne dans la reconnaissance de ses droits et traiter l’exposition au risque à la source.',
        prudence: 'Les conditions du tableau (travaux, délai de prise en charge) se vérifient au cas par cas.'
    },
    {
        id: 'sit-refus', lieu: 'korvane', qui: 'Didier', de: 'Maintenance', titre: 'La caisse a dit non',
        entend: '« La CPAM refuse de reconnaître mon accident. C’est fini, alors ? »',
        ecouter: ['Lire avec lui la lettre : le motif du refus et la date de réception', 'Lui dire qu’on ne gagne jamais contre la caisse', 'Lui dire de refaire une déclaration, comme si de rien n’était'],
        frein: '« Les recours, les tribunaux… ce n’est pas pour des gens comme moi. »',
        renseigner: ['Expliquer : il a deux mois pour contester devant la commission de recours amiable (la commission médicale si le motif est médical), puis le tribunal judiciaire', 'Lui dire qu’il peut contester quand il veut'],
        propose: 'J’ai reçu le refus. Comment vérifier rapidement ce que je peux contester et avec qui ?',
        aider: ['Réunir le certificat, les témoignages et les horaires, envoyer le recours dans le délai, et se faire accompagner par le syndicat', 'Attendre que la caisse revienne d’elle-même sur sa décision'],
        loi: 'Code de la Sécurité sociale, articles L142-4, R142-1 et R142-8.',
        apprend: 'Un refus s’examine sans attendre : repérer les voies de recours et délais applicables, puis organiser l’accompagnement.'
    }
];
