# La carte du territoire en 2D — plan de construction

**But :** en 2D, l'union locale et départementale se jouent sur une carte ; la 3D reste sur son bouton.

**Architecture :** `js/carte.js` contient des calculs purs (où va une demande, qui est en lutte, qui est à parrainer, disposition sans chevauchement) et la vue en HTML (un fond SVG, un bouton par lieu). `js/ul-vue.js` la branche et garde la 3D.

**Spec :** `docs/superpowers/specs/2026-12-31-carte-territoire-2d-design.md`

## Contraintes
- Les règles (`ul.js`) et les sauvegardes ne changent pas.
- Choix 2D/3D commun avec l'entreprise (`reglages.plan`, `reglages.vueChoisie`).
- Tout ce qui se touche : 44 × 44 au moins ; aucun nom n'en cache un autre ; rien sous les jauges ni les boutons.

## À surveiller
- Très petit écran couché (568 × 320) : tous les lieux restent visibles et touchables.
- Plusieurs demandes au même lieu : on choisit, aucune n'est cachée.
- Fenêtre ouverte ou pause : un toucher sur la carte ne fait rien.
- Clavier : Entrée et Espace sur un lieu l'ouvrent, sans déclencher autre chose.
- Changer de vue en cours de semaine : mêmes demandes, rien de perdu.

## Tâche 1 — Les calculs
Fichiers : `js/carte.js` (nouveau), `js/ul-donnees.js`, `tests/jeu-rapport-de-force/union.mjs`.

Produit :
- `lieuDe(demande, plan) → string` : `demande.syndicat`, sinon `demande.entreprise`, sinon `'maison'`.
- `reperes(union) → { [lieu]: { demandes: [], lutte: bool, parrainer: bool } }`.
- `disposer(boites, zone, obstacles) → [{x, y}]` : `boites = [{x, y, l, h}]` (centre souhaité et taille), rectangles `{x0, y0, x1, y1}`.
- `lutte: true` sur `ribelle-piquet`, `ribelle-retour`, `hopital-manif`, `ehpad-effectifs`, `ehpad-retour`, `poste-bureau`.
- `plan.parrainer: true` dans le scénario de l'UL seulement.

- [ ] Tests d'abord (`union.mjs`) : semaine 1, seul `ribelle` est en lutte ; au départ `quaivert`, `maurel`, `phonea` à parrainer ; après implantation au niveau 2, plus `quaivert` ; chaque demande des deux scénarios a un lieu connu ; `disposer` ne laisse aucun chevauchement pour les lieux de l'UL dans 320 × 380.
- [ ] Les voir échouer, écrire `carte.js`, les voir passer, enregistrer.

## Tâche 2 — La vue et son branchement
Fichiers : `js/carte.js`, `js/ul-vue.js`, `js/main.js` (ne plus cacher `#b-vue`), `index.html`, `style.css`, `tests/jeu-rapport-de-force/navigateur.mjs`.

Produit : `creerCarte({ racine, scenario, toucher(lieu) }) → { montrer(oui), maj(union) }` ; un bouton `[data-lieu]` par syndicat, entreprise et `maison`.

- [ ] Tests d'abord (`navigateur.mjs`) : le bouton 2D de l'UL montre la carte ; sur 4 tailles d'écran, aucun chevauchement, 44 points, rien sous le bandeau ; « en lutte » et « à parrainer » visibles ; toucher ouvre la demande ou la fiche ; une année entière au toucher ; l'UD se joue sur sa carte.
- [ ] Les voir échouer, construire, les voir passer, enregistrer, envoyer, attendre le contrôle GitHub.
