// Les services tels qu'ils sont chez Korvane, et les scénarios préremplis d'une partie sur mesure.
// Les exemples sont des propositions : à relire et changer. Tous les noms sont inventés.
export const SERVICES_NOMS = {
    montage: 'Atelier de montage', maintenance: 'Maintenance et magasin', logistique: 'Entrepôt et quais',
    bureaux: 'Bureaux et méthodes', nuit: 'Équipe de nuit', nettoyage: 'Nettoyage (sous-traitance)', gardiennage: 'Gardiennage et accueil'
};

const s = (nom, court, sujet) => ({ nom, court, sujet });

export const EXEMPLES = {
    sante: {
        decor: 'sante',
        titre: 'Santé : une clinique',
        entreprise: 'Santéval', ville: 'Brumont', produit: 'des soins', sujet: 'fatigue',
        histoire: 'Santéval est une clinique privée de Brumont, rachetée il y a un an par un groupe financier. Les équipes doivent accueillir plus de patients avec des effectifs serrés. On parle d’« efficience » ; les salariés interrogent le sens des soins et les choix de financement.',
        services: {
            montage: s('Urgences', 'Urgences', '« On ouvre des lits en plus, sans personne en plus. On ne prend même plus le temps de s’asseoir. »'),
            maintenance: s('Services techniques', 'Technique', '« Une panne la nuit, et c’est mon téléphone qui sonne. On ne sait plus qui est d’astreinte. »'),
            logistique: s('Pharmacie et brancardage', 'Brancardage', '« Des kilomètres dans la journée, seul avec le brancard, et l’ascenseur en panne. »'),
            bureaux: s('Bureau des admissions', 'Admissions', '« Les dossiers s’empilent, et on finit chez soi le soir. »'),
            nuit: s('Équipe de nuit', 'Nuit', '« La nuit, on est deux pour un étage. Personne de la direction ne l’a jamais vu. »'),
            nettoyage: s('Ménage (sous-traitance)', 'Ménage', '« On nettoie les chambres en douze minutes, et on n’est même pas de la maison. »'),
            gardiennage: s('Accueil et sécurité', 'Accueil', '« Les familles à bout, c’est sur moi que ça tombe, et je suis seul à l’entrée. »')
        },
        metiers: {
            samira: 'Aide-soignante', bruno: 'Infirmier', karim: 'Brancardier des urgences', elodie: 'Infirmière', lucas: 'Aide-soignant en contrat court',
            nadia: 'Agente d’accueil des urgences', jeanmarc: 'Ambulancier interne', ines: 'Élève aide-soignante', fatou: 'Agente de ménage (sous-traitance)',
            thomas: 'Technicien biomédical', aurelie: 'Lingère', said: 'Agent de sécurité', marc: 'Brancardier', julie: 'Préparatrice en pharmacie',
            kevin: 'Brancardier en contrat court', claire: 'Cadre qualité', olivier: 'Comptable', leila: 'Secrétaire des admissions'
        },
        constats: [
            { nom: 'La paie', texte: 'des heures faites en plus, et pas payées.' },
            { nom: 'La pause', texte: 'sautée dès qu’il manque quelqu’un.' },
            { nom: 'Le lève-malade', texte: 'en panne depuis des semaines : on porte à la main.' },
            { nom: 'Lucas', texte: 'en contrat court depuis deux ans sur le même poste.' }
        ]
    },
    commerce: {
        decor: 'commerce',
        titre: 'Commerce : un grand magasin',
        entreprise: 'Distrival', ville: 'Valroche', produit: 'la vente', sujet: 'horaires',
        histoire: 'Distrival est le grand magasin de Valroche, racheté par une enseigne nationale. On exige des objectifs de vente plus élevés avec des horaires instables. La direction parle de « flexibilité » ; les salariés se demandent pourquoi leurs vies devraient s’adapter à chaque variation de chiffre d’affaires.',
        services: {
            montage: s('Caisses', 'Caisses', '« Mon planning arrive le jeudi pour le lundi. Je ne peux plus rien prévoir. »'),
            maintenance: s('Entretien et technique', 'Technique', '« On répare avec des bouts de ficelle, et on nous appelle à toute heure. »'),
            logistique: s('Réserve et quais', 'Réserve', '« Les palettes arrivent d’un coup, et on porte tout avec un seul transpalette. »'),
            bureaux: s('Bureaux et comptabilité', 'Bureaux', '« Les objectifs montent, et les soirées passent en mails. »'),
            nuit: s('Mise en rayon de nuit', 'Rayons nuit', '« On remplit les rayons de nuit, et personne ne nous demande jamais rien. »'),
            nettoyage: s('Nettoyage (sous-traitance)', 'Nettoyage', '« Deux heures le matin, deux heures le soir, et rien entre les deux. »'),
            gardiennage: s('Sécurité et accueil', 'Sécurité', '« Debout toute la journée à l’entrée, seul quand ça s’énerve. »')
        },
        metiers: {
            samira: 'Hôtesse de caisse', bruno: 'Vendeur au rayon bricolage', karim: 'Chef de file des caisses', elodie: 'Vendeuse', lucas: 'Intérimaire en caisse',
            nadia: 'Hôtesse d’accueil', jeanmarc: 'Vendeur conseil', ines: 'Apprentie vendeuse', fatou: 'Agente de nettoyage (sous-traitance)',
            thomas: 'Technicien d’entretien', aurelie: 'Magasinière', said: 'Agent de sécurité', marc: 'Chauffeur-livreur', julie: 'Préparatrice de commandes',
            kevin: 'Intérimaire à la réserve', claire: 'Gestionnaire des stocks', olivier: 'Comptable', leila: 'Assistante commerciale'
        },
        constats: [
            { nom: 'La paie', texte: 'des heures faites à la fermeture, et pas payées.' },
            { nom: 'La pause', texte: 'sautée les jours d’affluence.' },
            { nom: 'La réserve', texte: 'une issue de secours encombrée par les palettes.' },
            { nom: 'Lucas', texte: 'intérimaire depuis deux ans sur le même poste.' }
        ]
    },
    transports: {
        decor: 'transports',
        titre: 'Transports : une société de cars',
        entreprise: 'Autocars Sorbier', ville: 'Pontaride', produit: 'du transport', sujet: 'horaires',
        histoire: 'Autocars Sorbier assure les lignes et les cars scolaires autour de Pontaride. Depuis le rachat par un groupe de transport, les journées se fragmentent et les amplitudes pèsent sur les conducteurs. La direction parle de « productivité » ; les salariés parlent, eux, de sécurité, de rémunération et de temps de vie.',
        services: {
            montage: s('Conducteurs de ligne', 'Conducteurs', '« Je pars à six heures, je finis à vingt heures, et on ne me paie pas le milieu. »'),
            maintenance: s('Mécanique', 'Mécanique', '« On fait rouler des cars fatigués avec des pièces qui n’arrivent pas. »'),
            logistique: s('Cars scolaires', 'Scolaires', '« Deux heures le matin, deux heures le soir, et un salaire qui va avec. »'),
            bureaux: s('Régulation et bureaux', 'Régulation', '« Les plannings changent dans la nuit, et c’est moi qui appelle les gens. »'),
            nuit: s('Lignes du soir', 'Soir', '« Le soir, on est seul dans le car, même quand ça tourne mal. »'),
            nettoyage: s('Lavage (sous-traitance)', 'Lavage', '« On lave vingt cars par nuit, à deux, et l’eau est froide. »'),
            gardiennage: s('Accueil et billetterie', 'Billetterie', '« Les retards, c’est sur moi qu’on crie, seul derrière le guichet. »')
        },
        metiers: {
            samira: 'Conductrice scolaire', bruno: 'Mécanicien', karim: 'Conducteur de ligne', elodie: 'Conductrice', lucas: 'Conducteur en contrat court',
            nadia: 'Agente de billetterie', jeanmarc: 'Contrôleur', ines: 'Apprentie conductrice', fatou: 'Agente de lavage (sous-traitance)',
            thomas: 'Électricien du dépôt', aurelie: 'Magasinière', said: 'Agent de sécurité', marc: 'Conducteur de grand tourisme', julie: 'Régulatrice',
            kevin: 'Conducteur intérimaire', claire: 'Responsable qualité', olivier: 'Comptable', leila: 'Secrétaire d’exploitation'
        },
        constats: [
            { nom: 'La paie', texte: 'des temps d’attente entre deux services, jamais payés.' },
            { nom: 'La pause', texte: 'sautée dès qu’un car a du retard.' },
            { nom: 'Les freins', texte: 'signalés sur le carnet, et le car repart quand même.' },
            { nom: 'Lucas', texte: 'en contrat court depuis deux ans sur la même ligne.' }
        ]
    },
    mairie: {
        titre: 'Service public : une mairie',
        // Pas encore proposé : les passages sur le droit parlent encore du privé, à valider avant de le proposer
        brouillon: true,
        entreprise: 'Mairie de Rocheval', ville: 'Rocheval', produit: 'le service public', sujet: 'precarite', secteur: 'public',
        histoire: 'La mairie de Rocheval fait tourner les écoles, la cantine, la voirie et l’accueil. Il y a un an, une nouvelle équipe est arrivée. Depuis, les départs ne sont plus remplacés, et un mot revient à toutes les réunions : « économies ».',
        services: {
            montage: s('Services techniques', 'Technique', '« On était douze à la voirie, on est huit, et la liste des travaux n’a pas bougé. »'),
            maintenance: s('Espaces verts et ateliers', 'Verts', '« Le matériel tombe en panne, et on nous dit qu’il n’y a plus de budget. »'),
            logistique: s('Cantines scolaires', 'Cantines', '« On sert deux cents repas à trois, debout, sans pause avant quinze heures. »'),
            bureaux: s('Administration et accueil', 'Accueil', '« Les dossiers s’empilent, et le public attend de plus en plus longtemps. »'),
            nuit: s('Astreintes et police', 'Astreintes', '« On m’appelle la nuit, et les heures ne sont ni payées ni rendues. »'),
            nettoyage: s('Entretien des locaux', 'Entretien', '« Contrat après contrat, depuis des années, sans savoir si je reviens en septembre. »'),
            gardiennage: s('Gymnases et gardiens', 'Gardiens', '« Seul pour ouvrir, fermer et calmer tout le monde. »')
        },
        metiers: {
            samira: 'Agente d’animation', bruno: 'Maçon à la voirie', karim: 'Chef d’équipe voirie', elodie: 'Secrétaire de mairie', lucas: 'Agent contractuel',
            nadia: 'Agente d’accueil', jeanmarc: 'Jardinier', ines: 'Apprentie en cuisine', fatou: 'Agente d’entretien',
            thomas: 'Électricien municipal', aurelie: 'Cuisinière', said: 'Gardien de gymnase', marc: 'Conducteur d’engins', julie: 'Agente de restauration',
            kevin: 'Saisonnier aux espaces verts', claire: 'Responsable du personnel', olivier: 'Agent des finances', leila: 'Agente d’état civil'
        },
        constats: [
            { nom: 'La paie', texte: 'des heures supplémentaires ni payées ni récupérées.' },
            { nom: 'La pause', texte: 'sautée à la cantine, faute de monde.' },
            { nom: 'L’échelle', texte: 'cassée, et toujours utilisée pour élaguer.' },
            { nom: 'Lucas', texte: 'contractuel depuis deux ans sur un poste permanent.' }
        ]
    }
};
