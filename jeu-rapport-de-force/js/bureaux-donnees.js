// Ce qui se dit dans les bureaux du local. Propositions à relire avec les responsables concernés.
// Chaque sujet : trois temps (écouter, renseigner, proposer) ; dans chaque liste, la réponse qui ouvre,
// la réponse tiède, puis celle qui braque. Bien mené, un·e camarade s’en charge.

// gains : ce que donne la réussite ; cout : les camarades que cela demande ; suites : bien, moyen, mal, oublié
function sujet(id, semaine, qui, bureau, titre, caractere, temps, gains, [bien, moyen, mal, oubli], apprend) {
    return {
        id, semaine, qui, de: titre, titre, bureau, caractere,
        temps: temps.map(([ligne, ...reponses]) => ({ ligne, reponses })),
        choix: [
            { id: 'bien', cout: 1, ...gains, suite: bien },
            { id: 'moyen', cout: 0, suite: moyen },
            { id: 'mal', cout: 0, rapport: -2, suite: mal }
        ],
        report: { rapport: -1, suite: oubli },
        apprend
    };
}

export const BUREAUX_UL = [
    sujet('b-ul-sg-1', 1, 'Martine', 'sg', 'Tout repose sur trois personnes', 'Elle parle vite, un œil sur son téléphone.', [
        ['« Je réponds à tout, Josiane fait la permanence, Alain les comptes. Le reste attend. »',
            'Qu’est-ce qui prend le plus de temps ? Faisons avec toi un état des lieux des tâches, des syndicats à suivre et des camarades à associer.', 'Je peux assurer les permanences quelques semaines pour que tu souffles.', 'Pour alléger, on pourrait mettre en pause certaines activités non urgentes.'],
        ['« Les syndicats m’appellent moi. Si je délègue, ils vont se sentir lâchés. »',
            'La CE doit décider d’une répartition claire : des camarades référents, des binômes et une transmission aux syndicats. Il faut les accompagner, pas seulement déléguer.', 'On peut faire passer toutes les demandes par une adresse commune, sans changer l’organisation du suivi.', 'Pour garder la continuité, tu pourrais rester le seul contact des syndicats et les orienter au cas par cas.'],
        ['« Et concrètement, on commence comment ? »',
            'On inscrit le point à la prochaine CE : priorités, responsables, binômes, échéances et suivi de la charge. On en rend compte aux syndicats.', 'Je propose qu’on commence après la mobilisation en cours, pour ne pas tout bousculer maintenant.', 'Je reprends quelques fonctions et tu continues à coordonner le reste.']
    ], { rapport: 2 },
    ['La CE se répartit les syndicats et désigne des binômes. Une date de bilan est fixée ; Martine retrouve du temps sans rester seule responsable.', 'Martine a noté l’idée. Rien ne change encore.', 'Martine reprend tout seule, plus fermée qu’avant.', 'Martine s’épuise : des appels restent sans réponse.'],
    'Une UL n’est pas son secrétaire général ou sa secrétaire générale. Elle tient par la direction collective, le partage des responsabilités et l’activité de ses syndicats.'),
    sujet('b-ul-tres-1', 1, 'Alain', 'tresorier', 'Des cotisations qui ne remontent pas', 'Il aligne ses papiers avant de parler.', [
        ['« Deux syndicats n’ont rien reversé depuis six mois. Sans ça, je ne boucle pas. »',
            'Sais-tu ce qui bloque chez eux : un trésorier parti, un doute, un oubli ?', 'On peut commencer par un mail indiquant les sommes et demander une réponse.', 'On pourrait conditionner une partie de nos interventions à la régularité des reversements.'],
        ['« Chez Grandval, celui qui encaissait est parti. Personne n’a repris. »',
            'La cotisation est politique : elle finance la vie de chaque organisation et garantit son indépendance. Aidons Grandval à construire une équipe de trésorerie et à comprendre les reversements.', 'Leur syndicat est autonome ; attendons qu’il trouve lui-même une personne.', 'On devrait leur transmettre la procédure sans se déplacer.'],
        ['« Je veux bien, mais je ne peux pas y aller tout seul. »',
            'J’y vais avec toi : proposer des responsables, expliquer la cotisation et le reversement, montrer les outils et convenir d’un suivi régulier.', 'Envoie d’abord un tutoriel et propose une permanence d’aide à la demande.', 'L’UL pourrait reprendre leur collecte et leurs reversements de façon centralisée.']
    ], { rapport: 2, adherents: 2 },
    ['À Grandval, une nouvelle trésorière s’est proposée, et les cotisations repartent.', 'Alain enverra un courrier. On verra.', 'Les syndicats se sentent sommés de payer, et se taisent.', 'Le trou dans la caisse grandit, on annule une sortie.'],
    'La cotisation est politique : l’expliquer, la collecter et la répartir régulièrement rend l’organisation autonome et permet l’activité à tous ses niveaux.'),
    sujet('b-ul-form-1', 2, 'Nassima', 'formation', 'Des cartes sans formation', 'Elle a son calendrier sous les yeux.', [
        ['« Douze nouveaux syndiqués cette année, et pas un n’a fait la première formation. »',
            'Les a-t-on rencontrés pour connaître leurs contraintes, leur parcours et les modalités de formation qui leur correspondent ?', 'On peut réannoncer les stages dans le prochain calendrier de l’UL.', 'Sans formation, ils ne servent à rien.'],
        ['« Ils disent : deux jours, mon chef ne voudra jamais. »',
            'Il y a un congé de formation syndicale, payé : la demande se fait au moins trente jours avant. On peut la remplir avec eux.', 'Qu’ils posent des congés.', 'Alors tant pis pour eux.'],
        ['« Et qui va les relancer un par un ? »',
            'Chaque syndicat désigne quelqu’un pour la formation, et on fixe une date près de chez eux.', 'Une affiche au local suffira.', 'Fais-le toi, c’est ton rôle.']
    ], { rapport: 1, adherents: 4 },
    ['Huit inscrits à la session de printemps. Deux veulent déjà donner un coup de main.', 'Une affiche est au mur. Deux inscrits.', 'Les nouveaux se sentent jugés, personne ne s’inscrit.', 'La session est annulée, faute d’inscrits.'],
    'La formation syndicale est un outil d’émancipation ; proposer à tous les nouveaux syndiqués, lever les freins et organiser le retour de formation.'),
    sujet('b-ul-ce-1', 2, 'Yvan', 'ce', 'La moitié de la CE ne vient plus', 'Il range les chaises vides.', [
        ['« On était douze au congrès. Ce soir, cinq. Je me demande si ça sert. »',
            'Qu’est-ce que disent ceux qui ne viennent plus ?', 'Les absents ont toujours tort.', 'Il faut les remplacer.'],
        ['« Les réunions finissent à 22 heures, et on ne parle que de courrier. »',
            'Un ordre du jour court, envoyé avant, où l’on décide quelque chose à chaque fois.', 'C’est comme ça, une CE.', 'Ceux qui partent tôt n’avaient pas qu’à venir.'],
        ['« Et ceux qui sont déjà partis ? »',
            'On va les voir un par un, et on leur demande ce qu’ils veulent suivre.', 'Un mail à tout le monde.', 'On note les absences au compte rendu.']
    ], { rapport: 2 },
    ['Deux membres reviennent. La CE décide enfin quelque chose.', 'Le prochain ordre du jour est plus court. Les absents le restent.', 'La liste des absents circule mal : un membre démissionne.', 'La CE se réunit à quatre, sans rien décider.'],
    'La CE dirige entre les congrès selon les orientations décidées. Un ordre du jour préparé, des débats réels et des responsabilités partagées donnent du sens à la participation.'),
    sujet('b-ul-tres-2', 3, 'Alain', 'tresorier', 'Le budget ne passe pas', 'Il tapote sa calculette.', [
        ['« La formation, le tract, le car pour la manif : je ne peux pas tout payer. »',
            'Mettons les dépenses en regard des objectifs adoptés : conquérir des droits, former, s’organiser, développer et agir. Où sont les urgences ?', 'Priorisons les actions qui coûtent le moins cette année.', 'Prépare un arbitrage financier et présente-le seulement quand il sera prêt.'],
        ['« Si je choisis, on dira que c’est moi qui fais la politique. »',
            'La direction collective débat, selon les règles de l’UL, du budget et de ses priorités ; les syndiqué·es doivent pouvoir en connaître et contrôler l’utilisation.', 'Demande à Martine en douce.', 'Dépense tout, on verra bien.'],
        ['« Il manque quand même de l’argent. »',
            'On cherche avec les syndicats : le car se partage, et on suit les reversements chaque mois.', 'On fera une tombola.', 'Coupe la formation pour toujours.']
    ], { rapport: 2 },
    ['La CE a voté les priorités, et deux syndicats partagent le car.', 'Le budget est reporté à la prochaine réunion.', 'On dépense sans décider : le mois suivant, la caisse est vide.', 'Personne ne tranche : le car n’est pas réservé.'],
    'La trésorerie est au service du projet syndical. Arbitrer les dépenses collectivement, c’est choisir les moyens de développer et d’agir.'),
    sujet('b-ul-sg-2', 3, 'Martine', 'sg', 'Deux syndicats se marchent dessus', 'Elle ferme la porte avant de commencer.', [
        ['« Les territoriaux et l’hôpital se disputent les mêmes agents. Ils veulent que je tranche. »',
            'Qu’est-ce que chacun craint de perdre ?', 'Donne raison au plus gros.', 'Laisse-les se battre.'],
        ['« L’un dit qu’on lui prend ses syndiqués, l’autre qu’il est seul à faire le travail. »',
            'Partons des salariés concernés, des règles d’affiliation et de leurs besoins. Réunissons les organisations compétentes sur des revendications communes.', 'Qu’ils se partagent la liste.', 'On écrit à la fédération pour en exclure un.'],
        ['« Et s’ils refusent de venir ? »',
            'J’appelle chacun avant, on part d’une revendication commune, et on fixe la suite avec eux.', 'Alors on laisse tomber.', 'On décidera sans eux.']
    ], { rapport: 2, adherents: 2 },
    ['Les deux syndicats préparent ensemble un tract sur les horaires.', 'Ils se sont parlé, sans rien décider.', 'Des syndiqués rendent leur carte, lassés de la querelle.', 'La querelle arrive jusqu’au marché : les gens s’en moquent.'],
    'L’interprofessionnel rassemble sans confisquer l’autonomie des syndicats. Résoudre un désaccord par des faits, le débat et les besoins des salariés.'),
    sujet('b-ul-form-2', 4, 'Nassima', 'formation', 'Un congé de formation refusé', 'Elle tient la lettre du patron.', [
        ['« On a refusé son congé à une nouvelle élue. Elle veut laisser tomber. »',
            'Qu’est-ce que la lettre donne comme raison, et quand l’a-t-elle demandé ?', 'Elle ira une autre année.', 'Elle a dû mal s’y prendre.'],
        ['« Ils disent juste que ce n’est pas le moment. »',
            'Vérifions la nature du congé, le motif, les documents et les délais applicables. On peut accompagner la camarade dans la contestation ou la recherche d’une date.', 'Le patron décide, c’est tout.', 'Qu’elle y aille sans rien dire.'],
        ['« Elle a peur de passer pour une emmerdeuse. »',
            'On prépare la réponse avec elle et son syndicat, on vérifie les voies de recours et on prévoit un accompagnement jusqu’à la formation.', 'Qu’elle écrive, on relira.', 'Si elle a peur, ce n’est pas la peine d’être élue.']
    ], { rapport: 2, adherents: 2 },
    ['Le congé est accordé aux dates suivantes. Deux collègues veulent en faire autant.', 'Elle attend la prochaine session.', 'Elle démissionne de son mandat.', 'La lettre reste sans réponse : elle ne se forme pas.'],
    'Le droit à la formation doit être rendu effectif et la personne accompagnée pour ne pas renoncer à se former.'),
    sujet('b-ul-ce-2', 4, 'Yvan', 'ce', 'Le congrès approche', 'Il déplie une feuille de papier.', [
        ['« Qui se présente à la future CE ? Toujours les mêmes, et surtout des hommes. »',
            'Qui, dans les syndicats, n’a jamais été sollicité ?', 'On reprend ceux qui veulent bien.', 'Les femmes n’ont qu’à se proposer.'],
        ['« À l’hôpital et à l’aide à domicile, il y a du monde. On n’a jamais demandé. »',
            'Faisons un appel à propositions dans tous les syndicats, en allant voir les femmes, les jeunes, les précaires et les métiers peu présents. Adaptions aussi la vie de la CE.', 'Deux noms suffiront pour l’affichage.', 'La CE n’est pas une garderie.'],
        ['« Elles diront qu’elles n’ont pas le temps. »',
            'On propose des responsabilités choisies, des binômes et une formation. On examine la charge et les horaires pour que chacun puisse s’impliquer durablement.', 'On insistera un peu.', 'Alors on s’en passera.']
    ], { rapport: 2 },
    ['Trois candidatures nouvelles, dont deux femmes de l’aide à domicile.', 'Une candidature de plus, au dernier moment.', 'Les syndicats à majorité de femmes ne proposent personne.', 'La liste est bouclée à la va-vite, avec les mêmes.'],
    'Le renouvellement et l’égalité dans les responsabilités se construisent toute l’année : inventorier les forces, solliciter, former, transmettre.')
];

export const BUREAUX_UD = [
    sujet('b-ud-sg-1', 1, 'Bruno', 'sg', 'Une union locale veut qu’on signe à sa place', 'Il parle posément, les bras croisés.', [
        ['« Castelvanne nous demande de tout écrire et de tout signer. »',
            'Qu’est-ce qui leur manque : du temps, des gens, la confiance ?', 'Écris-le, ça ira plus vite.', 'Leur organisation est autonome ; on peut attendre qu’ils nous recontactent.'],
        ['« Leur nouveau secrétaire dit qu’il ne sait pas faire. »',
            'L’UD soutient l’autonomie de l’UL : on l’aide à préparer et à valider ses propres écrits selon ses mandats, en préservant les délais urgents.', 'On peut reprendre ses écrits les prochains mois pour lui laisser le temps de se former.', 'Il n’avait qu’à ne pas se présenter.'],
        ['« Et la prochaine fois ? »',
            'On fixe un accompagnement limité dans le temps, un binôme et une formation ; il garde la responsabilité de ce qui relève de son organisation.', 'On lui transmet des exemples pour qu’il puisse préparer lui-même le document.', 'La prochaine fois, on refuse.']
    ], { rapport: 2 },
    ['Le secrétaire de Castelvanne a signé son premier courrier. Il reviendra seul.', 'Le courrier est parti, signé par l’UD.', 'Castelvanne n’appelle plus, et ne fait plus rien.', 'Le dossier attend sur le bureau de Bruno.'],
    'L’UD doit aider les unions locales à développer leurs propres capacités. On intervient dans l’urgence si nécessaire, sans rendre la structure dépendante.'),
    sujet('b-ud-sec-1', 1, 'Christine', 'secretariat', 'Des mandats qui expirent', 'Elle a trois classeurs ouverts.', [
        ['« Des défenseurs syndicaux, des conseillers du salarié : les dates passent, et personne ne me dit rien. »',
            'Lesquels arrivent à échéance dans l’année, et qui les suit ?', 'Tu verras bien quand ils appelleront.', 'C’est ton travail, pas le mien.'],
        ['« Je n’ai que de vieilles listes, avec des gens partis à la retraite. »',
            'Créons un tableau de suivi des mandats et échéances, avec les informations strictement nécessaires. Les organisations compétentes préparent les propositions et les démarches de renouvellement.', 'Refais une liste quand tu peux.', 'Jette tout et attends les demandes.'],
        ['« Je ne peux pas vérifier soixante noms toute seule. »',
            'Chaque UL actualise les informations qui la concernent, avec l’accord et les protections nécessaires ; on fait un point départemental régulier.', 'Fais-en dix par semaine.', 'Reste un peu le soir.']
    ], { rapport: 2, adherents: 3 },
    ['Le tableau est à jour : deux remplaçants sont désignés à temps.', 'La liste est recopiée, pas vérifiée.', 'Christine reste le soir, seule, et se ferme.', 'Un mandat expire : un salarié se présente seul à l’entretien.'],
    'Préparer les renouvellements, former et organiser les relais, c’est garantir l’accès des salariés à un accompagnement.'),
    sujet('b-ud-tres-1', 2, 'Joël', 'tresorier', 'Un local qu’on ne peut plus payer', 'Il pose les factures une par une.', [
        ['« Les Aubrières n’ont plus de quoi payer leur local. Ils demandent une avance. »',
            'Où en sont leurs cotisations, et qu’est-ce que le local permet de faire ?', 'On peut prévoir une avance pour régler le loyer dans l’immédiat.', 'Pas un euro aux mauvais gestionnaires.'],
        ['« Ils ne sont plus que trois à s’en occuper, sans trésorier. »',
            'On cherche avec eux un trésorier, et la CE décide d’une aide avec une durée et un point régulier.', 'On paie cette fois, sans en parler.', 'Il faudrait réduire les dépenses du local avant d’envisager une aide.'],
        ['« Et la mairie qui prêtait une salle ? »',
            'On demande la salle avec les syndicats du coin, et on aide à relancer les reversements.', 'On écrira au maire un jour.', 'Ce n’est pas notre problème.']
    ], { rapport: 2, adherents: 4 },
    ['La mairie prête une salle, et les Aubrières ont un trésorier.', 'Une avance est versée, sans suite prévue.', 'Les Aubrières rendent les clés.', 'La facture revient avec des pénalités.'],
    'La solidarité financière se décide collectivement, avec un objectif, une durée et un suivi qui développent l’autonomie de la structure aidée.'),
    sujet('b-ud-form-1', 2, 'Farida', 'formation', 'Des stages pleins ici, vides ailleurs', 'Elle montre une carte piquée d’épingles.', [
        ['« Au chef-lieu je refuse du monde. À Sainte-Orve, j’annule. »',
            'Qu’est-ce qui empêche ceux de Sainte-Orve de venir ?', 'Ils ne sont pas motivés.', 'Supprime les stages là-bas.'],
        ['« Le trajet, les enfants à récupérer, et on ne les a pas prévenus à temps. »',
            'Une session sur place, aux heures qui conviennent, annoncée assez tôt pour poser le congé.', 'Qu’ils covoiturent.', 'Quand on veut, on peut.'],
        ['« Il me faudrait un relais là-bas. »',
            'L’union locale désigne un responsable formation, et on prépare la session avec lui.', 'Envoie le calendrier par courrier.', 'Tu feras tout d’ici.']
    ], { rapport: 1, adherents: 12 },
    ['La session de Sainte-Orve est complète, et l’union locale a son responsable formation.', 'Le calendrier est envoyé. Trois inscrits.', 'Sainte-Orve se sent méprisée, personne ne vient.', 'La session est annulée une fois de plus.'],
    'La formation doit être accessible dans les territoires : proximité, calendrier, accompagnement et animateurs formés.'),
    sujet('b-ud-ce-1', 2, 'Malika', 'ce', 'Deux camps sur la mobilisation', 'Elle attend que la salle se calme.', [
        ['« La moitié veut débrayer jeudi, l’autre samedi. Plus personne n’écoute. »',
            'Qu’est-ce que chaque union locale voit chez les salariés ?', 'On vote tout de suite et on n’en parle plus.', 'Que chacun fasse ce qu’il veut.'],
        ['« Le public peut jeudi, le commerce plutôt samedi. »',
            'Ce n’est pas forcément l’un contre l’autre : la CE peut décider d’un appel qui laisse chacun venir, et le dire clairement.', 'On prendra le jour du plus gros syndicat.', 'Le commerce n’a qu’à suivre.'],
        ['« Et ceux qui seront mis en minorité ? »',
            'Ils disent leurs réserves, c’est noté, et on prépare ensemble ce qui est décidé.', 'Ils s’y feront.', 'Qu’ils quittent la CE.']
    ], { rapport: 2, adherents: 6 },
    ['La CE sort avec un appel commun, porté par tout le monde.', 'Une date est votée, sans enthousiasme.', 'Deux appels circulent, et les gens ne viennent à aucun.', 'Faute de décision, chacun fait dans son coin.'],
    'Construire l’unité d’action par le débat sur les revendications, décider collectivement et rendre compte, sans effacer les désaccords.'),
    sujet('b-ud-sec-2', 3, 'Christine', 'secretariat', 'Les soirées de la secrétaire', 'Elle enfile son manteau, puis le retire.', [
        ['« Je suis salariée de l’UD. Les tracts arrivent à 18 heures, et je pars à 21. »',
            'Depuis quand, et est-ce que tes heures sont notées ?', 'C’est ça, le militantisme.', 'Tu n’es pas obligée de tout faire.'],
        ['« On ne les note pas. Entre camarades, ça se fait pas. »',
            'L’union départementale est ton employeur : le droit du travail s’applique chez nous comme ailleurs. On note, et on paie ou on récupère.', 'Prends un jour quand tu peux.', 'Si ça ne te plaît pas, il y a d’autres emplois.'],
        ['« Et les tracts de dernière minute ? »',
            'Un délai décidé en CE pour les demandes, et des militants pour les urgences.', 'Essaie de dire non.', 'Les urgences passent avant tout.']
    ], { rapport: 2 },
    ['Les heures sont notées, et les demandes arrivent deux jours avant.', 'Christine récupère une journée. Le reste continue.', 'Christine demande à partir.', 'Christine tombe malade : les convocations ne partent plus.'],
    'La CGT défend les droits des salariés, y compris ceux qu’elle emploie. Organiser une relation de travail respectueuse des droits et de la santé.'),
    sujet('b-ud-tres-2', 3, 'Joël', 'tresorier', 'Les comptes à présenter', 'Il tient un carton de justificatifs.', [
        ['« La commission financière de contrôle passe dans un mois. Il manque des factures. »',
            'Lesquelles, et qui a engagé ces dépenses ?', 'Ils ne verront rien.', 'Tu as vraiment laissé faire ça ?'],
        ['« Des camarades avancent de leur poche et oublient le reste. »',
            'Une règle simple, votée en CE : pas de remboursement sans justificatif, et un délai pour l’envoyer.', 'Fais une attestation globale.', 'Ne rembourse plus personne.'],
        ['« Et pour le mois qui reste ? »',
            'On reprend la liste ensemble, on relance chacun, et on dit à la commission ce qui manque encore.', 'On rangera après.', 'On arrange les chiffres.']
    ], { rapport: 2, adherents: 3 },
    ['La commission valide les comptes, et salue la règle nouvelle.', 'Les comptes passent avec des réserves.', 'La rumeur d’une mauvaise gestion fait le tour du département.', 'Les comptes ne sont pas présentés : des syndicats retiennent leurs reversements.'],
    'Les moyens syndicaux appartiennent à l’organisation ; transparence, contrôle, approbation et choix collectifs permettent la confiance et l’indépendance.'),
    sujet('b-ud-sg-2', 4, 'Bruno', 'sg', 'Des absents dans la direction', 'Il regarde la liste du bureau.', [
        ['« Au bureau, personne du privé de Port-Lormel, et une seule femme. »',
            'Qui, dans les syndicats, n’a jamais été sollicité ?', 'Les places sont à ceux qui viennent.', 'Les femmes ne se présentent pas, voilà tout.'],
        ['« On a toujours pris ceux qui avaient du temps. »',
            'On demande aux syndicats des candidatures de femmes, de jeunes, du privé, et on revoit les horaires des réunions.', 'On en ajoute une pour la photo.', 'La compétence d’abord, le reste après.'],
        ['« Ils diront qu’ils ne savent pas faire. »',
            'Un parcours de formation et un binôme pour chaque nouveau.', 'Ils apprendront sur le tas.', 'Alors gardons les anciens.']
    ], { rapport: 2 },
    ['Quatre candidatures nouvelles arrivent avant le congrès.', 'Une candidature de plus.', 'Les syndicats du privé se détournent.', 'Le congrès reconduit les mêmes, sans débat.'],
    'Diversifier les responsabilités par la sollicitation, la formation et des conditions d’engagement accessibles à toutes et tous.'),
    sujet('b-ud-form-2', 4, 'Farida', 'formation', 'Pas assez de formateurs', 'Elle compte sur ses doigts.', [
        ['« Nous sommes deux à animer. En septembre, je serai seule. »',
            'Qui a fait les formations, et aimerait transmettre à son tour ?', 'Réduis le calendrier.', 'Tu t’en sortiras bien.'],
        ['« Il y en a, mais ils n’osent pas. »',
            'Il existe une formation de formateurs : on les y envoie, puis ils animent avec toi en binôme.', 'Donne-leur les diapos.', 'S’ils n’osent pas, ils ne sont pas faits pour ça.'],
        ['« Et leur temps ? »',
            'On voit avec leurs syndicats qui les remplace, et on pose les congés tôt.', 'Ils prendront sur leurs vacances.', 'Le temps, ça se trouve.']
    ], { rapport: 2 },
    ['Trois futurs formateurs sont inscrits. Farida n’est plus seule.', 'Un volontaire, qui hésite.', 'Les volontaires se retirent.', 'En septembre, la moitié des sessions tombe.'],
    'Former des animateur·rices de formation au plus près des syndicats multiplie les capacités et permet de transmettre.'),
    sujet('b-ud-ce-2', 4, 'Malika', 'ce', 'Le document du congrès', 'Elle distribue un brouillon de trente pages.', [
        ['« Trente pages. Les syndicats ne les liront pas. »',
            'Sur quoi veux-tu qu’ils décident vraiment ?', 'Envoie-le, on verra.', 'Qu’ils fassent l’effort.'],
        ['« Les salaires, le service public, l’organisation. Le reste, c’est du remplissage. »',
            'Un texte court sur ces trois points, envoyé tôt, que chaque syndicat peut amender.', 'Gardons tout, par sécurité.', 'La CE décidera seule, ce sera plus simple.'],
        ['« Et les syndicats qui n’ont pas le temps ? »',
            'On va en débattre chez eux, et on note leurs amendements.', 'Ils voteront le jour venu.', 'Tant pis pour eux.']
    ], { rapport: 2, adherents: 6 },
    ['Vingt syndicats envoient des amendements.', 'Quelques amendements arrivent.', 'Le congrès adopte un texte que personne n’a discuté.', 'Le document part trop tard.'],
    'Un congrès prépare collectivement le bilan, les orientations et la direction future. Les syndicats et leurs syndiqué·es sont au cœur des débats.')
];
