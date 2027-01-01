// Le décor de la vue 2D : chaque objet a un nom, et un dessin.
import { SORTES, quoiEst, dessinerObjet } from '../../jeu-rapport-de-force/js/decor.js';
import { readFileSync } from 'node:fs';

let echecs = 0;
const verifier = (ok, quoi) => { console.log(`${ok ? '✔' : '✘'} ${quoi}`); if (!ok) echecs++; };

// Une fausse feuille de dessin, qui compte ce qu'on lui demande
function feuille() {
    let traits = 0, faux = 0;
    const note = (...v) => { traits++; if (v.some((x) => typeof x === 'number' && !Number.isFinite(x))) faux++; };
    const g = new Proxy({}, { get: (o, k) => (k in o ? o[k] : k === 'bilan' ? () => ({ traits, faux }) : note), set: (o, k, v) => { o[k] = v; return true; } });
    return g;
}

verifier(['presse', 'soudure', 'cabine', 'chaine', 'rayonnage', 'palette', 'convoyeur', 'chariot', 'camion', 'voiture', 'mur', 'grille', 'poteau', 'immeuble', 'etabli', 'casiers', 'benne'].every((s) => SORTES.includes(s)), 'les objets de l’usine et de la ville ont chacun leur sorte');

const rates = SORTES.filter((quoi) => {
    return [[2, 2], [12, 2], [1, 9], [0.4, 0.4]].some(([l, p]) => [3, 9, 34].some((u) => {
        const g = feuille();
        dessinerObjet(g, { quoi, x0: 0, x1: l, z0: 0, z1: p, h: 2.2 }, { x: 10, y: 10, l: l * u, h: p * u }, u, 1.5);
        const b = g.bilan();
        return b.traits < 3 || b.faux > 0;
    }));
});
verifier(!rates.length, `chaque sorte se dessine, petite ou grande, de loin comme de près${rates.length ? ` (en défaut : ${rates.join(', ')})` : ''}`);

verifier(quoiEst({ quoi: 'presse' }) === 'presse', 'un objet nommé garde son nom');
verifier(quoiEst({ x0: 0, x1: 40, z0: 0, z1: 0.5, h: 0 }) === 'mur' && quoiEst({ x0: 0, x1: 12, z0: 0, z1: 10, h: 14 }) === 'immeuble' && quoiEst({ x0: 0, x1: 2, z0: 0, z1: 2, h: 2.2 }) === 'machine', 'un objet sans nom est deviné : mur, immeuble ou machine');

// Les noms donnés dans l'usine sont tous connus
const donnes = ['monde', 'atelier', 'cour', 'entrepot'].flatMap((f) => [...readFileSync(new URL(`../../jeu-rapport-de-force/js/${f}.js`, import.meta.url), 'utf8').matchAll(/solide\([^;]*?'([a-z]+)'/g)].map((m) => m[1]));
verifier(donnes.length > 35 && donnes.every((s) => SORTES.includes(s)), `${donnes.length} objets nommés, tous connus${donnes.filter((s) => !SORTES.includes(s)).join(' ')}`);

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
