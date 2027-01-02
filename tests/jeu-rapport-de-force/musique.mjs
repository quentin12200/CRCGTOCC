// Le fond musical : ce qui se joue, mesure par mesure
import { mesure, ACCORDS, GRILLE } from '../../jeu-rapport-de-force/js/musique.js';

let echec = false;
const verifier = (ok, quoi) => { console.log(ok ? '✔' : '✘', quoi); if (!ok) echec = true; };
const tour = (debut) => Array.from({ length: GRILLE.length }, (_, i) => mesure(debut + i));
const deux = [...tour(0), ...tour(GRILLE.length)];
const de = (m, son) => m.filter((e) => e.son === son);

verifier(de(mesure(0), 'clave').length === 3 && de(mesure(1), 'clave').length === 2, 'la clave est en 3-2');
verifier(deux.every((m) => m.every((e) => e.t >= 0 && e.t < 8)), 'tout tient dans sa mesure');
verifier(tour(0).every((m, i) => de(m, 'tres').every((e) => ACCORDS[GRILLE[i]].notes.some((n) => (e.note - n) % 12 === 0))), 'le tres suit les accords');
verifier(de(mesure(3), 'basse')[1].note === ACCORDS[GRILLE[4]].basse, 'la basse annonce l’accord suivant');
verifier(tour(0).every((m) => !de(m, 'trompette').length) && tour(GRILLE.length).some((m) => de(m, 'trompette').length), 'la trompette vient un tour sur deux');

process.exit(echec ? 1 : 0);
