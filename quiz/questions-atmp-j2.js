/**
 * Banque de questions — Formation AT/MP, bilan du jour 2
 * (indemnisation, séquelles, faute inexcusable, recours, rôle du CSE).
 * Utilisée par le quiz live formateur : /quiz-live-host.html?set=atmp-j2
 * correct = index de la bonne réponse dans choices.
 */
window.QUESTIONS_ATMP_J2 = [
  {
    q: "Un salarié en arrêt AT gagne 2 433,60 € brut par mois. Combien touche-t-il d'IJ par jour pendant les 28 premiers jours ?",
    choices: ["40,00 €", "48,00 €", "64,00 €", "80,00 €"],
    correct: 1,
    explication: "Salaire journalier de base = 2 433,60 ÷ 30,42 = <strong>80 €</strong>. Du 1er au 28e jour : 60 % → <strong>48 €/jour</strong>. À partir du 29e jour, 80 % donnerait 64 €, mais l'IJ ne peut pas dépasser le gain journalier net (80 € − 21 % = 63,20 €) : ce sera <strong>63,20 €/jour</strong>. Pas de jour de carence en AT/MP."
  },
  {
    q: "Qui paie la journée de travail au cours de laquelle l'accident s'est produit ?",
    choices: ["Personne : c'est un jour de carence", "La CPAM, à 60 %", "L'employeur, intégralement", "La mutuelle"],
    correct: 2,
    explication: "Le jour de l'accident est <strong>payé intégralement par l'employeur</strong> (L.433-1 CSS). Les IJ de la CPAM commencent le lendemain."
  },
  {
    q: "Que signifie la « consolidation » ?",
    choices: ["Le salarié est guéri sans aucune séquelle", "L'état de santé est stabilisé : les séquelles sont devenues permanentes", "Le salarié doit reprendre le travail le lendemain", "La CPAM a reconnu l'accident"],
    correct: 1,
    explication: "À la consolidation, les lésions se sont stabilisées et les séquelles sont <strong>permanentes</strong>. Les IJ s'arrêtent et le médecin-conseil fixe un taux d'IPP. Ce n'est pas une guérison, et une rechute reste possible."
  },
  {
    q: "Le médecin-conseil fixe un taux d'IPP de 8 %. Que perçoit la victime ?",
    choices: ["Une rente à vie", "Un capital versé une seule fois, d'un montant forfaitaire", "Rien en dessous de 10 %", "Une pension d'invalidité"],
    correct: 1,
    explication: "En dessous de 10 % de taux professionnel : <strong>capital</strong> versé une fois ; sa part professionnelle est forfaitaire et ne dépend pas du salaire (4 108,25 € à 8 %, barème avril 2026). À partir de 10 % : rente viagère. Passer de 8 % à 10 % en contestant change donc tout."
  },
  {
    q: "Taux d'incapacité permanente professionnelle de 30 %, salaire annuel de 30 000 €. Quelle est la part professionnelle de la rente, par an (sans faute inexcusable) ?",
    choices: ["9 000 €", "4 500 €", "3 000 €", "13 500 €"],
    correct: 1,
    explication: "Jusqu'à 50 %, le taux est divisé par 2 : taux utile = <strong>15 %</strong>. Part professionnelle = 30 000 × 15 % = <strong>4 500 €/an</strong>. Depuis le 1er novembre 2026, une part fonctionnelle s'y ajoute."
  },
  {
    q: "Quelle instance saisir en premier pour contester un taux d'IPP jugé trop bas ?",
    choices: ["La commission médicale de recours amiable (CMRA)", "Le conseil de prud'hommes", "L'inspection du travail", "Le médecin du travail"],
    correct: 0,
    explication: "Un taux d'IPP est une décision d'ordre <strong>médical</strong> : recours devant la <strong>CMRA</strong> dans les 2 mois, puis le pôle social du tribunal judiciaire. Un refus de reconnaissance (décision administrative) se conteste, lui, devant la commission de recours amiable (CRA)."
  },
  {
    q: "Quel juge saisir pour contester un avis d'inaptitude du médecin du travail ?",
    choices: ["Le pôle social du tribunal judiciaire", "Le conseil de prud'hommes, dans les 15 jours", "La CMRA de la CPAM", "Le tribunal administratif"],
    correct: 1,
    explication: "L'avis du médecin du travail se conteste devant le <strong>conseil de prud'hommes</strong> (procédure accélérée au fond), dans les <strong>15 jours</strong> suivant sa notification (R.4624-45 CT)."
  },
  {
    q: "Un élu CSE avait signalé par écrit à l'employeur le risque qui s'est ensuite réalisé. Pour la faute inexcusable, cela signifie…",
    choices: ["Rien de particulier", "Que le salarié devra prouver la faute en plus", "Que la faute inexcusable est reconnue de droit", "Que seul le CSE peut agir"],
    correct: 2,
    explication: "Quand la victime ou un membre du CSE avait signalé le risque à l'employeur, le bénéfice de la faute inexcusable est <strong>de droit</strong> (L.4131-4 CT). D'où l'importance de tout signaler par écrit."
  },
  {
    q: "Un intérimaire est affecté à un poste à risque sans formation renforcée à la sécurité, et se blesse. Que dit la loi ?",
    choices: ["C'est la faute de l'agence d'intérim seule", "La faute inexcusable est présumée", "L'accident n'est pas un AT", "Il doit passer par le CRRMP"],
    correct: 1,
    explication: "Pour les CDD et intérimaires affectés à des postes à risques particuliers sans formation renforcée, la faute inexcusable est <strong>présumée</strong> (L.4154-3 CT)."
  },
  {
    q: "Dans quel délai faut-il engager l'action en faute inexcusable ?",
    choices: ["6 mois après l'accident", "2 ans, à compter de l'accident ou de la fin du versement des IJ", "5 ans après la consolidation", "Il n'y a pas de délai"],
    correct: 1,
    explication: "Prescription de <strong>2 ans</strong> (L.431-2 CSS), qui court à compter de l'accident ou de la <strong>cessation du paiement des IJ</strong>. Il est interrompu par une action pénale pour les mêmes faits ou par l'action en reconnaissance du caractère professionnel de l'accident."
  },
  {
    q: "Après un accident grave, le CSE veut mener une enquête. Le temps passé…",
    choices: ["est pris sur les heures de délégation", "est payé comme du temps de travail et n'est pas déduit des heures de délégation", "n'est pas payé", "doit être autorisé par l'employeur"],
    correct: 1,
    explication: "Le temps passé aux enquêtes après un AT grave ou des incidents répétés révélant un risque grave est <strong>payé comme du temps de travail</strong> et <strong>non déduit</strong> des heures de délégation (L.2315-11 CT)."
  },
  {
    q: "Un risque grave est constaté dans l'établissement (accidents répétés sur une même ligne). Le CSE peut…",
    choices: ["Seulement en parler en réunion", "Recourir à un expert habilité, payé à 100 % par l'employeur", "Recourir à un expert, payé à 100 % par le CSE", "Fermer la ligne lui-même"],
    correct: 1,
    explication: "Expertise pour <strong>risque grave, identifié et actuel</strong>, révélé ou non par un AT/MP (L.2315-94 CT) : prise en charge <strong>intégrale par l'employeur</strong> (L.2315-80)."
  }
];
