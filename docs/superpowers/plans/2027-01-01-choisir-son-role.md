# Choisir son rôle — plan

**Spec :** `docs/superpowers/specs/2027-01-01-choisir-son-role-design.md`
**Exécution :** dans la session, tests d'abord, sur la branche `jeu-rapport-de-force`. Pas de mise en ligne sans accord.

## Idée directrice
Dans le code, le personnage joué reste l'identifiant `'Rémi'` (bureau, fiches, figurine). Seul **l'affichage** change : `accorder()` remplace le prénom et résout `[masculin|féminin]`. Les accolades `{mot|…}` sont déjà prises par les mots à relever des dialogues.

## Fichiers
| Fichier | Changement |
|---|---|
| `js/roles.js` (nouveau) | `ROLES`, `roleDe(id)`, `accorder(texte, id)`, `habiller(fiche, dire)`, `PROLOGUES`, `ROLE_REGLES` |
| `js/jeu.js` | `new Partie(graine, role)`, confiance de départ, `suffit`, sauvegarde, demande à l'élue dans les événements, freins à l'adhésion |
| `js/scenes.js` | Sarah : un précaire s'ouvre un cran de plus |
| `js/auto.js` | `laisse` parmi les choix pressés |
| textes (`donnees`, `jeu`, `vie`, `animer`, `parcours`, `scenes-*`) | marques `[…|…]` |
| `js/interface.js` | affiche `habiller(fiche)` ; messages, notifications, objectifs |
| `js/main.js`, `index.html`, `style.css` | choix sur l'accueil, histoire par rôle, figurine |
| `js/figures.js`, `js/hote.js` | Sarah et Corinne en femmes ; invitation refusée hors Rémi |
| `tests/…/regles.mjs`, `navigateur.mjs` | voir tâches |

## Réglages (à ajuster avec le contrôle d'équilibre)
- Rémi : confiance 40 (inchangé).
- Sarah : confiance 32 ; adhésion −0,15 tant que « S'impliquer » n'est pas suivie ; précaires : lien +0,25, confiance +2, scène un cran plus ouverte.
- Corinne : confiance 50 ; demande « à ta place » toutes les 90 s (la première à 60 s). `laisse` : confiance +4, la personne compte sur l'élue (adhésion −0,3), la rumeur monte dans son service. `ensemble` : un jour passé, confiance +2, la personne est écoutée.

## Points à surveiller
1. Une partie enregistrée avant ce changement doit rester celle de Rémi.
2. Aucune marque `[…|…]` ni « Rémi » visible quand on joue Sarah ou Corinne.
3. L'union locale, l'union départementale et le mode automatique gardent Rémi.
4. Les trois cartes tiennent sur un écran de 320 × 568.
5. « Recommencer » garde le rôle choisi.

## Tâches
- [x] 1. `roles.js`, rôle dans `Partie`, sauvegarde (tests : accords, départ, reprise, ancienne sauvegarde).
- [x] 2. Atouts et pièges (tests : hésitation de Sarah, précaire, demande à Corinne, effets des deux réponses).
- [x] 3. Équilibre : 300 parties par rôle, en fonçant, en décidant seul, avec patience. Sarah et Corinne ne gagnent pas plus que Rémi (marge 6 points) ni beaucoup moins (marge 15).
- [x] 4. Textes : marques d'accord et histoires de Sarah et Corinne (test : toutes les marques bien formées).
- [x] 5. Écran : accueil, affichage, figurine (test navigateur avec Sarah).
- [x] 5 bis. Jeu à plusieurs avec Sarah et Corinne (tests : `duo.mjs` chez Corinne, prénoms tapés jamais traduits).
- [ ] 6. Relecture à part, envoi sur la branche, contrôle GitHub, adresse d'essai.
