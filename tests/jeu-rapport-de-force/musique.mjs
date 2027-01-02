// Le fond musical : le fichier est là, il reste léger, et son auteur est cité (la licence l’exige)
import fs from 'node:fs';

const jeu = new URL('../../jeu-rapport-de-force/', import.meta.url);
let echec = false;
const verifier = (ok, quoi) => { console.log(ok ? '✔' : '✘', quoi); if (!ok) echec = true; };
const page = fs.readFileSync(new URL('index.html', jeu), 'utf8');

const taille = fs.statSync(new URL('sons/verano-sensual.mp3', jeu)).size;
verifier(taille > 1e6 && taille < 4e6, `la musique pèse moins de 4 Mo (${(taille / 1e6).toFixed(1)} Mo)`);
verifier(page.includes('Verano Sensual') && page.includes('Kevin MacLeod') && page.includes('creativecommons.org/licenses/by/4.0'), 'le titre, l’auteur et la licence sont affichés');
verifier(page.includes('data-effet="musique"'), 'une case permet de la couper');

process.exit(echec ? 1 : 0);
