# Jeu « Rapport de force »

Le jeu est dans `jeu-rapport-de-force/`, ses contrôles dans `tests/jeu-rapport-de-force/`, ses notes de conception dans `docs/superpowers/`. Il vient du dépôt `inscriptionbusaveyron` (l’historique des changements y reste). Les notes de conception datent de ce dépôt : la branche en ligne y était `netfly`, elle est ici `principal`.

## Règles de travail

- Travailler sur la branche `jeu-rapport-de-force`. Ne fusionner dans `principal` que sur demande claire, et après les contrôles.
- Le jeu sert à sensibiliser aux bonnes pratiques syndicales : la difficulté est voulue. La pédagogie reste discrète.
- Se mettre d’accord sur la conception avant de créer un nouveau mode ou un nouveau rôle.
- Rien de payant. LC, LPC et FOLA sont des noms inventés. Aucun document interne CGT ni coordonnées dans le dépôt.
- Pas de CoGéTise pour le moment.

## Compte facultatif

On joue sans compte ; le jeu ne contacte alors pas Google. Avec un compte (bouton « Mon compte »), après accord :

- la meilleure étape et le meilleur résultat chez Korvane sont vus par le formateur sur `formateur.html` ;
- la partie en cours et la partie sur mesure sont gardées dans `sauvegardes/{uid}`, lues par la personne seule, et reprises sur un autre appareil (`js/nuage.js` : la version la plus récente l’emporte ; à la première connexion d’un appareil, la partie la plus avancée) ;
- « Choisir un scénario » s’ouvre : le sien s’il est enregistré, Korvane avec Rémi, les exemples tout prêts, ou « Composer le mien » (partie sur mesure) ; tant qu’aucune partie n’est terminée, le jeu conseille d’abord le scénario de base, sans rien bloquer.

La personne reçoit un mail de bienvenue avec le lien du jeu (`outils/alerte-inscrits.gs`, essayé par `node alerte.mjs`). Les avantages sont écrits à l’accueil et dans la fenêtre du compte. Réglages Firebase et alerte par e-mail : `docs/reglages-firebase.md`.

## Partie sur mesure

Personnage, histoire, sujet, nombre de salarié·es et services au choix (`?partie=perso`, `js/perso.js`, `js/surmesure.js`). La partie chez Korvane ne change pas. Les objectifs suivent la taille, la difficulté reste la même : `node perso.mjs` vérifie qu’une partie patiente gagne et qu’une partie frontale perd. Conception : `docs/superpowers/specs/2027-01-01-partie-sur-mesure-design.md`.

## Choisir son rôle (chez Korvane)

Rémi, Sarah (nouvelle syndiquée) ou Corinne (élue au CSE, sans étiquette). Le rôle change le point de départ, pas le but. Conception : `docs/superpowers/specs/2027-01-01-choisir-son-role-design.md`.

- Dans le code, le personnage joué reste l’identifiant `'Rémi'`. L’écran traduit le prénom et les accords (`js/roles.js`).
- Un texte qui change au féminin s’écrit `[seul|seule]`. Les accolades `{mot|…}` restent les mots à relever des dialogues.
- Un texte nouveau qui parle du personnage au masculin doit porter cette marque.
- À plusieurs, l’hôte joue Rémi, Sarah ou Corinne, et les invité·es voient son prénom. Les prénoms et les messages tapés ne sont jamais traduits (`proteger`) ; les phrases des invité·es restent au masculin, leur genre n’est pas demandé. La demande à l’élue va à l’hôte.
- L’union locale, l’union départementale et le mode automatique se jouent avec Rémi.

## Face à face, et le local syndical

- Toute fenêtre où quelqu'un parle montre son visage et son humeur : `js/face.js` le pose sur les fiches écrites sans scène (situations, demandes, rencontre d'un service, chef, direction, retour d'une personne). Restent en simple fenêtre : les missions « Renforcer la CGT » et « Animer le syndicat ».
- Le local syndical s'ouvre par sa porte, dans la cour (`js/local-vue.js`, pièce `section` de `js/locaux-donnees.js`, matériel dessiné par `js/decor-local.js`). On y regarde seulement : rien ne s'y décide, et le temps du jeu continue.

## La musique

- Fond musical : « Verano Sensual », Kevin MacLeod (incompetech.com), CC BY 4.0 (`sons/`, crédit affiché dans les réglages : à garder). Volume bas. Il se coupe dans les réglages (« Musique de fond ») ou avec le son.
