# Rapport de force : vers un simulateur de pratique syndicale

Plan proposé le 2 janvier 2027, à décider ensemble. Rien de ce plan n’est encore construit, sauf l’étape 0.

Il part d’un dossier d’analyse rédigé avec ChatGPT (textes relus et propositions), comparé à ce que le jeu fait aujourd’hui.

## Le but

Le joueur gagne quand il a construit un collectif capable de continuer sans lui. Le jeu sert à jouer seul, et de support en formation syndicale.

## Ce qui ne change pas

- La difficulté est voulue. La pédagogie reste discrète.
- La partie actuelle reste jouable à chaque étape. Chaque lot se publie seul.
- Pas de nouveau mode ni de nouveau rôle sans accord.
- Rien de payant. Aucun document interne CGT ni coordonnées dans le dépôt.

## Étape 0 : les textes (faite, sur la branche)

Les 813 corrections sont intégrées et vérifiées numéro par numéro par un nouvel export. Les scores, les embranchements, les variables et les 270 mots soulignés n’ont pas changé. Deux phrases ont été ajustées parce qu’elles disaient le contraire de la situation où elles s’affichent.

Reste à faire : ta relecture en jouant, surtout des « mauvaises » réponses devenues crédibles, qui restent comptées fausses.

## Ce que le jeu fait déjà

| Proposition du dossier | Aujourd’hui | Ce qui manque |
|---|---|---|
| Écouter, renseigner, proposer | En place dans les conversations et les 25 situations | Les étapes « faire prendre conscience » et « pérenniser » sont peu visibles |
| Décisions à trois niveaux | Conversations (bien, neutre, mal), unions et établissements (bien, moyen, mal) | Les situations, les demandes et les freins n’ont que juste ou faux |
| Retour expliqué | Notes de fin de conversation, « À revoir » au bilan | Dire ce qui a avancé, ce qui manque et la suite possible |
| Tenir parole | Promesses à tenir, rendez-vous | « Je vérifie et je reviens », compte rendu après une décision |
| Accueil et suivi des adhésions | Accueil, formations, retraité·es, départs suivis par l’UL | Un parcours par personne : cotisation, formation, premier rôle, point de suivi |
| Formation | Inscription, puis retour après un délai | Refus, empêchements, transmission aux autres |
| Finances et cotisations | Trésorerie, caisse de grève, reversements, comptes | Les débats sur l’usage de l’argent |
| Négociation | Cahier, mandat, tours de négociation, vote | Suivre l’application de chaque gain |
| Indicateurs | Confiance, adhésions, opinion, implantation par service, audience, finances | Autonomie du collectif, charge des militant·es |
| Unions locale et départementale | Semaines de demandes, bureaux, autonomie des lieux | Arbitrages entre urgence et construction sur plusieurs semaines |

## Un défaut à corriger en premier

La bonne réponse est presque toujours la plus longue. On peut gagner sans lire.

| Où | La bonne réponse est la plus longue |
|---|---|
| Situations | 70 fois sur 75 |
| Questions après un frein | 45 fois sur 45 |
| Bureaux des unions | 52 fois sur 54 |

## Les lots

Chaque lot se termine par les essais automatiques, une partie jouée sur téléphone, ta relecture, puis la mise en ligne si tu la demandes.

### Lot 1 : des choix qu’on ne devine plus (petit)

- Rééquilibrer la longueur des réponses : raccourcir les bonnes, étoffer les mauvaises.
- Un essai automatique qui refuse que la bonne réponse soit la plus longue plus d’une fois sur deux.
- Fichiers : les fichiers de textes seulement.

### Lot 2 : trois sortes de décisions et un retour expliqué (grand)

- Chaque réponse devient : cohérente, partielle ou inadaptée.
- Une réponse partielle dépanne mais ne construit pas : elle ne compte pas comme réussie.
- Après le choix, trois lignes : ce qui a avancé, ce qui manque, la suite possible.
- On commence par les 25 situations, puis on étend si le résultat te convient.
- Urgence (santé, délai, danger) : aider tout de suite n’est jamais puni.
- Fichiers : `situations.js`, `situations-autres.js`, le bilan.

### Lot 3 : la mémoire des engagements (moyen)

- « Je vérifie et je reviens » crée une tâche datée.
- Après une décision ou une négociation, un compte rendu à faire.
- Ne pas tenir coûte de la confiance. Réparer reste possible.
- On s’appuie sur les promesses et les rendez-vous existants.

### Lot 4 : l’adhésion devient un parcours (moyen)

- Accueillir, parler de la cotisation, proposer la formation, confier une première tâche acceptée, faire le point.
- Sans suivi, la personne s’éloigne. Avec suivi, elle peut porter à son tour.

### Lot 5 : le collectif sans toi (grand)

- Deux repères nouveaux : l’autonomie (qui fait quoi sans Rémi) et la charge (qui s’épuise).
- Confier une tâche demande l’accord de la personne, du temps et un binôme.
- La fin de partie raconte comment le collectif s’est construit, avant les chiffres.

### Lot 6 : de nouvelles situations (moyen, par petits paquets)

Premier paquet proposé :

1. Une victoire partielle : une prime supprimée, avec trois fins possibles.
2. 62 % aux élections et cinq militant·es.
3. Un élu qui ne propose jamais la carte.
4. Une secrétaire qui écrit tout.

Les douze autres idées du dossier viendront ensuite. Elles sont inventées, sans dossier ni nom réel.

### Lot 7 : le support de formation (moyen)

- Un carnet d’apprentissage : ce qu’on a réussi, ce qu’on a à revoir, les références.
- Un bilan à imprimer pour débriefer en groupe.
- La mention « simulation » sur les seuils inventés par le jeu.
- Un mode formateur serait un nouveau mode : à décider ensemble avant.

## À faire vérifier par un juriste CGT avant d’utiliser le jeu en formation

Représentativité et validité des accords, horaires et délai de prévenance, cotisation et crédit d’impôt, grève selon les secteurs, santé et sécurité, discrimination et harcèlement, conseillers du salarié et défenseurs syndicaux, élections du CSE, statuts et comptes, contrats précaires.

Ajouter la protection des données : avec un compte, le jeu enregistre les parties jouées sous le nom de la personne (avec son accord). Jouer à un jeu CGT peut révéler un engagement syndical.

## Ordre proposé

1, puis 2 sur les seules situations, puis 3. Le lot 6 peut avancer en parallèle dès que le lot 2 est validé. Les lots 4, 5 et 7 viennent ensuite.

## À décider

1. Commence-t-on par le lot 1 ?
2. Pour le lot 2, une réponse partielle rapporte-t-elle un peu, ou rien ?
3. Dans les conversations sur la carte, certains mots soulignés ouvrent une mauvaise réponse. On garde ces pièges, ou on les retire pour les débutants ?
