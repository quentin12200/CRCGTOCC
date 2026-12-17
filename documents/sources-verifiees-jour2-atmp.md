# Formation AT/MP — jour 2 : sources vérifiées

Vérification faite le 17 décembre 2026, texte des articles lu en vigueur :

- **Code du travail :** sur code.travail.gouv.fr, le Code du travail numérique du ministère du Travail.
- **Code de la sécurité sociale :** dans le jeu de données Légifrance publié par le ministère du Travail (paquet `@socialgouv/legi-data`, mis à jour le 12 décembre 2026).
- **Montants :** dans les fiches service-public reprises par le Code du travail numérique.

## Ce qui a été corrigé après vérification

| Point | Avant | Après (source) |
|---|---|---|
| Plafond des IJ AT/MP | 320,66 €/j | Pour un AT/MP survenu depuis le 1er novembre 2026 : salaire journalier retenu au maximum 108,62 € (0,226 % du plafond annuel), soit IJ max 65,17 €/j puis 86,90 €/j. Avant cette date : 240,49 € puis 320,66 € (R.433-2 CSS ; fiche service-public mise à jour le 01/11/2026) |
| Limite des IJ | absente | L'IJ ne peut pas dépasser le gain journalier net = salaire journalier − 21 % (R.433-4 CSS). Le corrigé de Nadia passe de 2 279,55 € à 2 266,80 € |
| Rente d'incapacité permanente | une seule rente, formule du taux utile | Depuis le 11 mai 2026 : deux taux, professionnel et fonctionnel (L.434-1 A). Depuis le 1er novembre 2026 : rente = part professionnelle (formule du taux utile, R.434-2) + part fonctionnelle (points selon l'âge, L.434-2) |
| Interruption de la prescription de la faute inexcusable | « demande de conciliation à la CPAM » | Action pénale pour les mêmes faits **ou** action en reconnaissance du caractère professionnel de l'accident (L.431-2, dernier alinéa, CSS) |
| Préjudices réparables en cas de faute inexcusable | citait des décisions de 2010 et 2023 non vérifiables ici | Texte de L.452-3 CSS : « l'ensemble des préjudices ne faisant pas l'objet d'une réparation forfaitaire ». La part fonctionnelle de la rente est aussi majorée (L.452-2) |
| « La rente n'est pas imposable » | affirmé | Retiré : aucune source officielle accessible pour le vérifier |
| Attributions du CSE sur le handicap | sans seuil | Seuil précisé : entreprises d'au moins 50 salarié·es (L.2312-1) ; BDESE : R.2312-8 ; seuil de 20 salarié·es : L.5212-1 |
| Expertise pour risque grave | « risque grave » | « risque grave, identifié et actuel » (L.2315-94 1°) |

## Ce qui a été confirmé tel quel

- **Code du travail :**
  - faute inexcusable de droit quand le risque avait été signalé (L.4131-4) ;
  - faute inexcusable présumée pour les CDD et intérimaires sans formation renforcée (L.4154-3) ;
  - enquêtes du CSE (L.2312-13), dont le temps est payé et non déduit des heures de délégation (L.2315-11) ;
  - expertise payée par l'employeur (L.2315-80) ;
  - consultation sur le maintien au travail et les postes (L.2312-8, L.2312-9) ;
  - document unique : mise à jour (R.4121-2) et programme annuel de prévention (L.4121-3-1) ;
  - prise en compte des préconisations du médecin du travail (L.4624-6) ;
  - contestation d'un avis du médecin du travail en 15 jours devant les prud'hommes (R.4624-45) ;
  - avis du CSE sur le reclassement (L.1226-10) ;
  - licenciement pendant l'arrêt (L.1226-9) et nullité (L.1226-13) ; délai de 12 mois pour contester (L.1471-1) ;
  - maintien de salaire dès le 1er jour en AT/MP, accidents de trajet exclus (L.1226-1, D.1226-3) ;
  - rendez-vous de liaison après 30 jours d'arrêt (L.1226-1-3, D.1226-8-1) ;
  - obligation d'emploi de 6 % (L.5212-2), aménagements raisonnables (L.5213-6), référent handicap (L.5213-6-1) ;
  - négociation sur le handicap (L.2242-17 4°) ; cellule de prévention de la désinsertion professionnelle (L.4622-8-1) ;
  - délit d'entrave (L.2317-1).
- **Code de la sécurité sociale :**
  - jour de l'accident payé par l'employeur (L.433-1) ; 60 % puis 80 % (R.433-1, R.433-3) ; diviseur 30,42 (R.433-4) ;
  - délais d'instruction de 30, 90 et 120 jours (R.441-7, R.441-8, R.461-9, R.461-10) ; sans décision dans ces délais, le caractère professionnel est reconnu (R.441-18) ;
  - seuil de 10 % entre capital et rente (R.434-1) ; seuil de 25 % pour le CRRMP (R.461-8) ;
  - commission de recours amiable sous 2 mois, son silence valant rejet après 2 mois (R.142-1, R.142-6) ;
  - commission médicale de recours amiable, son silence valant rejet après 4 mois (R.142-8, R.142-8-5) ; recours au tribunal en 2 mois (R.142-1-A) ;
  - second CRRMP saisi par le tribunal (R.142-17-2) ;
  - prescription de 2 ans à compter de l'accident ou de la fin des IJ (L.431-2) ;
  - majoration de la rente plafonnée à la fraction du salaire correspondant au taux (L.452-2).
- **Fiches service-public :**
  - délais de 24 h et 48 h ; déclaration par le ou la salarié·e possible pendant 2 ans ;
  - IJ maladie : 50 % du salaire journalier, calculé sur 3 mois ÷ 91,25, au maximum 42,97 € ;
  - barème du capital (6 % = 2 839,53 € ; 8 % = 4 108,25 € ; 9 % = 4 833,20 €) ;
  - rente versée chaque trimestre, ou chaque mois à partir de 50 % ;
  - indemnité temporaire d'inaptitude pendant 1 mois au plus.

## Ce qui reste à faire relire

- **Règles transitoires de la réforme de la rente** pour les dossiers consolidés avant le 1er novembre 2026 : la fiche service-public est « en cours de mise à jour ».
- **Dossiers individuels :** se renseigner auprès de l'UD.

## Ateliers du jour 2

Les ateliers ne comportent plus aucun calcul. Chacun commence par une diapo « contexte et rôles » (salarié·e, délégué·e syndical·e, élu·e CSE, direction jouée par le formateur, observateur·rices), suivie de la mise en situation :
- « Nadia, en arrêt et sous pression » ;
- « Martine et la lettre de la CPAM » ;
- débat « Faute inexcusable » ;
- « Permanence : quel recours ? » ;
- « Le dossier de Thomas » ;
- « Trois TMS sur la même ligne ».

## Autres pages du site corrigées

- **Plafond des IJ AT/MP et gain journalier net :** mis à jour dans `faq-atmp.html`, `fiche-delegue.html`, `checklist-at.html`, `carnet-atmp.html`, `recherche.html`, `stagiaires.html`.
- **Barème du capital, salaire minimum de la rente, réforme de 2026 :** mis à jour dans `faq-atmp.html`, `lexique.html`, `checklist-at.html`, `carnet-atmp.html`, `recherche.html`.
- **Recours sur le taux :** « TCI » et « CNITAAT » remplacés par la commission médicale de recours amiable, puis le pôle social, pour un AT comme pour une MP (R.142-8 CSS).
- **`calculateur-ij.html` :**
  - IJ AT/MP : choix de la date de l'accident, plafond 108,62 € ou 400,82 €, limite du gain journalier net ;
  - maladie : maintien employeur au-delà de 7 jours d'absence (D.1226-3 CT) ;
  - rente : salaire minimum de 21 498,18 €, pris en compte en entier jusqu'à 42 996,35 €, pour un tiers jusqu'à 171 985,40 € ; capital selon le barème officiel ; mention de la part fonctionnelle.

## Points non vérifiés laissés en l'état

- « Rente non imposable » et « exonérée de CSG/CRDS » (FAQ, lexique, recherche, calculateur, présentation prévoyance, quiz prévoyance) : aucune source officielle n'était accessible pour le vérifier (le Code général des impôts n'était pas disponible).
