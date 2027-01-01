# Compte facultatif des joueurs

Demande : « ajoute compte facultatif », pour voir qui joue et son niveau, de façon sécurisée, et être averti par e-mail à chaque nouvel inscrit.

## Façons envisagées

1. **Compte facultatif** (choisi) : on joue sans compte comme avant ; se connecter enregistre la progression.
2. Compte obligatoire : suivi complet, mais abandons et fin de l’accès libre.
3. Prénom et code de formation, sans compte : peu de données, mais n’importe qui peut se faire passer pour un autre.

## Ce qui est construit

- Bouton « Mon compte (facultatif) » à l’accueil, chez Korvane seulement. Google, ou e-mail et mot de passe.
- Accord à cocher avant tout enregistrement ; « Effacer ma fiche et mon compte » à tout moment.
- Sans compte, le jeu ne contacte pas Firebase.
- La partie en cours (chez Korvane), les réglages et la partie sur mesure sont aussi gardés dans `sauvegardes/{uid}`, lus par la personne seule. La version la plus récente l’emporte, sauf à la première connexion d’un appareil, où la partie la plus avancée est gardée ; les prénoms des invité·es ne partent pas.
- Les avantages sont expliqués à l’accueil et dans la fenêtre du compte.
- Fiche `joueurs/{uid}` : prénom, e-mail, rôle, meilleure étape, meilleur résultat, rapport de force, jour, date. Lue par la personne et par le compte formateur seulement.
- `signaux/{uid}` : la date d’inscription, sans nom ni adresse, lisible par tous. C’est ce que lit l’alerte.
- `jeu-rapport-de-force/formateur.html` : le tableau des joueurs, réservé au compte formateur.
- Les joueurs utilisent une connexion à part (application Firebase « jeu ») : elle ne remplace pas celle du formateur sur le site.
- Alerte : un script Google Apps dans le compte de la personne, toutes les 10 minutes. Pas l’extension Firebase d’envoi d’e-mails : le service des extensions s’arrête le 31 mars 2027.

## Limites assumées

- Seul le jeu chez Korvane est suivi (pas l’union locale ni départementale).
- La progression est envoyée par le navigateur : une personne qui s’y connaît peut la falsifier.
- Un invité en jeu à plusieurs n’enregistre rien : la partie est celle de l’hôte.

## Mail de bienvenue (demandé ensuite)

Le script Google envoie à chaque nouvel inscrit un mail chaleureux avec le lien du jeu. Il lit la fiche avec le compte propriétaire du projet. Un seul mail par adresse, 30 par jour au plus, et le prénom n’est repris que s’il ressemble à un prénom : une adresse d’inscription n’est pas vérifiée.
