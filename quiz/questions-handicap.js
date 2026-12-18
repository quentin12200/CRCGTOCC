/**
 * Banque de questions — Formation Handicap & emploi (AGEFIPH · OETH · RQTH),
 * construite à partir du diaporama « Handicap & emploi » et des documents CGT
 * (guide Handicap 2026, argumentaire de négociation, modèle d'accord handicap).
 * Utilisée par le quiz live formateur : /quiz-live-host.html?set=handicap
 * correct = index de la bonne réponse dans choices.
 */
window.QUESTIONS_HANDICAP = [
  // ── Les notions ─────────────────────────────────────────────
  {
    q: "Qu'est-ce qui crée une « situation de handicap » ?",
    choices: [
      "Une maladie ou une déficience, toute seule",
      "La rencontre entre un trouble de santé et un environnement (matériel, humain, organisation) qui n'est pas adapté",
      "Uniquement la reconnaissance administrative (RQTH)",
      "Le refus de la personne de s'adapter"
    ],
    correct: 1,
    explication: "On parle de <strong>situation de handicap</strong> : le handicap n'est pas dans la personne seule, mais dans la combinaison d'un trouble de santé face à une situation donnée. Exemple du diaporama : un comptable déficient visuel avec un nouveau logiciel sans synthèse vocale. Changer l'environnement ou l'organisation fait disparaître la situation de handicap."
  },
  {
    q: "Quelle part des situations de handicap n'est pas visible ?",
    choices: ["20 %", "50 %", "80 %", "95 %"],
    correct: 2,
    explication: "<strong>80 %</strong> des situations de handicap ne sont pas visibles (maladies chroniques, troubles psychiques, handicaps sensoriels…). À l'inverse, seules <strong>3 %</strong> des personnes en situation de handicap sont en fauteuil roulant. D'où l'importance de ne jamais présumer, et de ne pas exiger de preuve visible."
  },
  {
    q: "Quelle part des personnes en situation de handicap se déplace en fauteuil roulant ?",
    choices: ["3 %", "25 %", "50 %", "80 %"],
    correct: 0,
    explication: "Seulement <strong>3 %</strong>. Le pictogramme du fauteuil donne une image faussée du handicap : la grande majorité des handicaps sont invisibles, et <strong>85 %</strong> des déficiences sont acquises après 15 ans (maladie, accident, vieillissement, travail)."
  },
  {
    q: "Quelle loi de 1987 a fixé l'obligation d'emploi de 6 % et créé l'Agefiph ?",
    choices: [
      "La loi du 30 juin 1975",
      "La loi du 10 juillet 1987",
      "La loi du 11 février 2005",
      "La loi du 5 septembre 2018"
    ],
    correct: 1,
    explication: "La <strong>loi du 10 juillet 1987</strong> en faveur de l'emploi des travailleurs handicapés. Les autres jalons du diaporama : 1975 (loi d'orientation), <strong>2005</strong> (égalité des droits et des chances, définition légale du handicap, FIPHFP), <strong>2018</strong> (loi pour la liberté de choisir son avenir professionnel : RQTH simplifiée, référent handicap)."
  },

  // ── La RQTH ─────────────────────────────────────────────────
  {
    q: "La RQTH est-elle automatiquement communiquée à l'employeur ?",
    choices: [
      "Oui, la MDPH l'informe dès la décision",
      "Oui, le médecin du travail la lui transmet",
      "Non : la démarche est volontaire et confidentielle, le ou la salarié·e décide de la communiquer",
      "Oui, la CPAM la lui transmet avec l'arrêt de travail"
    ],
    correct: 2,
    explication: "La RQTH est attribuée par la <strong>MDPH</strong> (CDAPH). Elle est le fruit d'une démarche volontaire, individuelle et confidentielle. Seuls le ou la salarié·e et la MDPH la connaissent tant qu'elle n'est pas communiquée. Sans communication, pas d'aides spécifiques ni de décompte dans l'obligation d'emploi : c'est la personne qui choisit, sans pression (modèle d'accord CGT, art. 3)."
  },
  {
    q: "Pour quelle durée la RQTH peut-elle être attribuée depuis la réforme de 2018 ?",
    choices: [
      "Toujours 1 an",
      "À vie si le handicap est jugé irréversible, sinon de 1 à 10 ans renouvelable",
      "5 ans, non renouvelable",
      "À vie dans tous les cas"
    ],
    correct: 1,
    explication: "Loi du 5 septembre 2018 : RQTH <strong>à vie</strong> si le handicap est irréversible, sinon de <strong>1 à 10 ans</strong>, renouvelable. Au renouvellement, les effets de l'ancienne RQTH sont prorogés de <strong>4 mois</strong> si la demande a été faite avant l'échéance, pour éviter les ruptures de droits."
  },
  {
    q: "Qu'est-ce qui ouvre droit à la RQTH sans démarche supplémentaire ?",
    choices: [
      "La carte Vitale",
      "La carte mobilité inclusion (CMI) mention « invalidité » ou l'allocation adulte handicapé (AAH)",
      "Un arrêt maladie de plus de trois mois",
      "Un avis d'inaptitude du médecin du travail"
    ],
    correct: 1,
    explication: "La <strong>CMI mention invalidité</strong> et l'<strong>AAH</strong> ouvrent droit au statut de travailleur handicapé sans la moindre démarche supplémentaire. Depuis 2024, les jeunes de 15 à 20 ans ayant déjà un dossier MDPH (AEEH, plan personnalisé de scolarisation…) obtiennent la RQTH automatiquement."
  },
  {
    q: "Un taux d'incapacité d'au moins 80 % correspond à…",
    choices: [
      "Des troubles légers",
      "Des troubles importants entraînant une gêne notable",
      "Des troubles graves entravant de façon majeure l'autonomie de la personne",
      "Une inaptitude automatique au travail"
    ],
    correct: 2,
    explication: "Trois niveaux : <strong>moins de 50 %</strong> (troubles légers), <strong>50 à 79 %</strong> (troubles importants), <strong>80 % et plus</strong> (troubles graves, entrave majeure à la vie quotidienne). Ce taux sert à attribuer certaines aides (carte d'invalidité, AAH). Il ne conditionne pas la RQTH et ne dit rien de l'aptitude au travail."
  },

  // ── Dans l'entreprise : référent, politique, maintien ───────
  {
    q: "Quelle est la mission du référent handicap fixée par la loi ?",
    choices: [
      "Prononcer les inaptitudes",
      "Orienter, informer et accompagner les personnes en situation de handicap",
      "Remplacer le médecin du travail",
      "Fixer le taux d'emploi de l'entreprise"
    ],
    correct: 1,
    explication: "Article L. 5213-6-1 : un référent « chargé d'<strong>orienter, d'informer et d'accompagner</strong> les personnes en situation de handicap ». Il est <strong>obligatoire à partir de 250 salarié·es</strong> ; en dessous, l'entreprise est seulement invitée à en désigner un. À la demande du salarié, il participe au rendez-vous de liaison et reste tenu à la discrétion. Le modèle d'accord CGT demande un référent même sous le seuil de 250."
  },
  {
    q: "Lequel de ces éléments n'est PAS l'un des 5 piliers d'une politique handicap efficace ?",
    choices: [
      "L'engagement de la direction",
      "La sensibilisation",
      "La réduction des effectifs",
      "Le suivi des résultats"
    ],
    correct: 2,
    explication: "Les 5 piliers du diaporama : <strong>engagement de la direction</strong>, <strong>sensibilisation</strong>, <strong>recrutement</strong> (analyser les compétences plutôt que les limitations), <strong>maintien dans l'emploi</strong> (anticiper l'inaptitude) et <strong>suivi des résultats</strong> (objectifs, indicateurs, comité de pilotage)."
  },
  {
    q: "Dans l'ordre, quelles sont les 5 étapes du maintien dans l'emploi ?",
    choices: [
      "Détection, signalement, analyse et recherche de solutions, mise en œuvre, suivi",
      "Signalement, licenciement, reclassement, formation, suivi",
      "Analyse, détection, suivi, mise en œuvre, signalement",
      "Reclassement, détection, aide financière, mise en œuvre, bilan"
    ],
    correct: 0,
    explication: "<strong>1. Détection</strong> (arrêts fréquents ou prolongés, absences ou retards répétés, baisse de la qualité du travail…) · <strong>2. Signalement</strong> · <strong>3. Analyse de la situation et recherche de solutions</strong> · <strong>4. Mise en œuvre</strong> · <strong>5. Suivi</strong>. Les solutions : maintien au même poste (avec ou sans aménagement), reclassement sur un autre poste, dans une autre entreprise, aide à la création d'activité."
  },
  {
    q: "Quand faut-il agir sur une situation de risque de désinsertion professionnelle ?",
    choices: [
      "Uniquement après l'avis d'inaptitude",
      "Le plus en amont possible, par exemple avec une visite de pré-reprise pendant l'arrêt",
      "Après six mois d'arrêt de travail",
      "Seulement à la demande de l'employeur"
    ],
    correct: 1,
    explication: "À l'étape du signalement, il faut <strong>intervenir le plus en amont possible</strong> : toute personne en mesure de relayer (manager, RH, assistante sociale, collègue, représentant du personnel) peut alerter le médecin du travail. La <strong>visite de pré-reprise</strong> se fait pendant l'arrêt et permet d'anticiper l'aménagement du poste ou le reclassement."
  },
  {
    q: "Si l'employeur refuse de suivre les propositions du médecin du travail, il doit…",
    choices: [
      "Ne rien faire, ce ne sont que des conseils",
      "Faire connaître par écrit au salarié et au médecin du travail les motifs de son refus",
      "Obtenir l'accord de la CPAM",
      "Licencier le salarié pour inaptitude"
    ],
    correct: 1,
    explication: "Article L. 4624-6 : l'employeur doit <strong>prendre en considération</strong> l'avis et les propositions du médecin du travail et, en cas de refus, <strong>motiver par écrit</strong> sa décision, au salarié et au médecin. Le CSE peut demander que ces refus motivés lui soient présentés (consultation sur l'aménagement des postes)."
  },
  {
    q: "Un employeur refuse, sans raison valable, les mesures appropriées demandées pour qu'un salarié handicapé puisse exercer son emploi. Que dit le Code du travail ?",
    choices: [
      "L'aménagement est facultatif, l'employeur est libre",
      "Ce refus peut constituer une discrimination",
      "Le salarié doit financer lui-même son aménagement",
      "Seul l'inspecteur du travail peut décider d'un aménagement"
    ],
    correct: 1,
    explication: "Article L. 5213-6 : l'employeur prend les <strong>mesures appropriées</strong> (aménagements raisonnables, logiciels et poste de télétravail accessibles) sauf charges disproportionnées, compte tenu des aides (Agefiph). « Le refus de prendre des mesures peut être constitutif d'une <strong>discrimination</strong> » (L. 1133-3). L'argument du coût ne tient pas sans regarder les aides existantes."
  },
  {
    q: "Selon le diaporama, quel est le montant forfaitaire de l'aide Agefiph pour financer la recherche de solutions de maintien dans l'emploi ?",
    choices: ["500 €", "1 000 €", "2 100 €", "5 000 €"],
    correct: 2,
    explication: "Une aide <strong>forfaitaire de 2 100 €</strong>, cumulable avec les autres aides de l'Agefiph, finance les frais de recherche de solutions de maintien (temps de concertation, réunions). Cap Emploi mobilise cette aide si besoin. Les aides peuvent être humaines, techniques, organisationnelles ou financières : l'enjeu est de les mobiliser au bon moment. Vérifier les montants en vigueur sur agefiph.fr."
  },

  // ── L'obligation d'emploi (OETH) ────────────────────────────
  {
    q: "Une entreprise a 100 salarié·es en effectif moyen annuel. Combien de bénéficiaires de l'obligation d'emploi doit-elle employer ?",
    choices: ["2", "4", "6", "10"],
    correct: 2,
    explication: "L'obligation est de <strong>6 %</strong> de l'effectif d'assujettissement, <strong>arrondie à l'unité inférieure</strong> (L. 5212-2). Le tableau du diaporama : 20 à 33 salarié·es → 1 ; 34 à 49 → 2 ; 50 à 66 → 3 ; 67 à 83 → 4 ; 84 à 99 → 5 ; 100 à 116 → 6. Elle concerne les employeurs d'au moins 20 salarié·es."
  },
  {
    q: "Un salarié bénéficiaire (BOETH) de 53 ans, à 80 % en CDI, arrivé le 1er juillet, compte pour combien dans le calcul ?",
    choices: ["0,4", "0,6", "0,8", "1,5"],
    correct: 1,
    explication: "Temps de travail <strong>0,8</strong> × présence <strong>6/12</strong> × coefficient <strong>1,5</strong> (BOETH de 50 ans et plus) = <strong>0,6</strong>. Le calcul de l'effectif se fait en moyenne annuelle, automatiquement à partir de la DSN : la déclaration est faite par l'entreprise (et non plus par établissement) depuis 2020."
  },
  {
    q: "Depuis 2020, que deviennent les achats auprès des entreprises adaptées (EA), ESAT et travailleurs indépendants handicapés (TIH) ?",
    choices: [
      "Ils comptent comme des bénéficiaires dans le taux d'emploi",
      "Ils ne comptent plus dans le taux d'emploi : ils sont déduits de la contribution due",
      "Ils sont interdits",
      "Ils dispensent de toute obligation d'emploi"
    ],
    correct: 1,
    explication: "La sous-traitance n'est <strong>plus comptabilisée dans le taux d'emploi</strong> : elle vient en <strong>déduction de la contribution</strong> due par l'entreprise. Question de fond pour la CGT : un achat au secteur adapté n'est pas un emploi, il ne remplace pas les embauches en CDI (modèle d'accord, art. 5). L'entreprise qui n'atteint pas 6 % verse sa contribution à l'URSSAF (ou à la MSA)."
  },

  // ── Le CSE et la négociation d'un accord ────────────────────
  {
    q: "Sur quoi le CSE est-il informé et consulté en matière de handicap ?",
    choices: [
      "Sur rien : le handicap relève de l'employeur et de la MDPH",
      "Sur les mesures prises pour faciliter la mise, la remise ou le maintien au travail des travailleurs handicapés, notamment l'aménagement des postes",
      "Uniquement sur la désignation du référent handicap",
      "Sur le montant des aides versées par l'Agefiph"
    ],
    correct: 1,
    explication: "Article L. 2312-8, II, 5° : le CSE est informé et consulté sur les <strong>mesures prises en vue de faciliter la mise, la remise ou le maintien au travail</strong> des accidentés du travail, invalides, personnes atteintes de maladies chroniques évolutives et <strong>travailleurs handicapés</strong>, notamment sur l'aménagement des postes. La BDESE contient aussi les actions en faveur de l'emploi des travailleurs handicapés (L. 2312-26). D'où la fiche « 1re réunion du CSE »."
  },
  {
    q: "Quelle cible d'emploi direct la CGT propose-t-elle de négocier dans son modèle d'accord handicap ?",
    choices: ["3 %", "6 % (taux légal)", "10 %", "15 %"],
    correct: 2,
    explication: "Les <strong>6 %</strong> sont le taux légal. Les <strong>10 %</strong> sont une <strong>revendication CGT</strong>, une cible conventionnelle à négocier : ce n'est pas un droit légal. Même logique pour les jours rémunérés, la réduction du temps de travail ou le référent sous le seuil de 250 : le modèle distingue le droit existant des droits à gagner (argumentaire CGT)."
  },
  {
    q: "Dans le modèle d'accord CGT, après un accusé de réception sous 5 jours ouvrés, sous quel délai l'employeur donne-t-il une réponse écrite à une demande d'aménagement ?",
    choices: [
      "48 heures",
      "15 jours ouvrés",
      "3 mois",
      "Aucun délai n'est nécessaire"
    ],
    correct: 1,
    explication: "Proposition CGT (art. 6, valeurs à négocier) : accusé de réception sous <strong>5 jours ouvrés</strong>, réponse écrite sous <strong>15 jours ouvrés</strong>, réalisation au plus tard sous <strong>30 jours calendaires</strong>, sauf délai technique justifié, avec des <strong>mesures provisoires</strong> en attendant. Un refus est motivé par écrit. Sans délai, une personne peut travailler des semaines dans des conditions inadaptées."
  },
  {
    q: "Que doit recevoir le ou la responsable hiérarchique pour organiser un aménagement ?",
    choices: [
      "Le diagnostic médical complet",
      "Les seules informations nécessaires à l'organisation du travail (tâches possibles, contraintes, aménagements), sans diagnostic",
      "Le dossier MDPH",
      "La liste des salarié·es reconnu·es handicapé·es"
    ],
    correct: 1,
    explication: "Modèle d'accord CGT, art. 3 : la hiérarchie reçoit les informations nécessaires à l'organisation, <strong>sans diagnostic</strong>. Les justificatifs vont uniquement à un service habilité, les tableaux collectifs sont anonymisés, aucun objectif individuel de déclaration, aucune liste nominative médicale. Ce qu'il faut au manager : les tâches possibles, les contraintes, les aménagements."
  }
];
