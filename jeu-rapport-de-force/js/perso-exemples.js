// Les services tels qu'ils sont chez Korvane, et deux exemples préremplis pour une partie sur mesure.
// Les exemples sont des propositions : à relire et changer. Tous les noms sont inventés.
export const SERVICES_NOMS = {
    montage: 'Atelier de montage', maintenance: 'Maintenance et magasin', logistique: 'Entrepôt et quais',
    bureaux: 'Bureaux et méthodes', nuit: 'Équipe de nuit', nettoyage: 'Nettoyage (sous-traitance)', gardiennage: 'Gardiennage et accueil'
};

const s = (nom, court, sujet) => ({ nom, court, sujet });

export const EXEMPLES = {
    sante: {
        titre: 'Santé : une clinique',
        entreprise: 'Santéval', ville: 'Brumont', produit: 'des soins', sujet: 'fatigue',
        histoire: 'Santéval est une clinique privée de Brumont. Il y a un an, un groupe financier l’a rachetée. Depuis, les lits se remplissent plus vite que les plannings, et un mot revient à toutes les réunions : « efficience ».',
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
        titre: 'Commerce : un grand magasin',
        entreprise: 'Distrival', ville: 'Valroche', produit: 'la vente', sujet: 'horaires',
        histoire: 'Distrival est le grand magasin de la zone de Valroche. Il y a un an, une enseigne nationale l’a racheté. Depuis, les plannings changent d’une semaine à l’autre, et un mot revient à toutes les réunions : « flexibilité ».',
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
    }
};
