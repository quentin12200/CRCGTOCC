// Le fond de la vue 2D est peint par carreaux, une fois, puis recopié : le décor reste fluide.
import { creerFond, creerVivants } from '../../jeu-rapport-de-force/js/fond.js';

let echecs = 0;
const verifier = (ok, quoi) => { console.log(`${ok ? '✔' : '✘'} ${quoi}`); if (!ok) echecs++; };

let peints = [], copies = [];
const feuille = () => ({ width: 0, height: 0, getContext() { return {}; } });
const g = { setTransform() {}, drawImage: (...a) => copies.push(a), save() {}, restore() {}, fillRect() {} };
const fond = creerFond({ peindre: (ctx, x0, z0) => peints.push([x0, z0]), feuille });
let maintenant = 0;
const vue = (chg = {}) => {
    peints = []; copies = []; maintenant += 16;
    fond.dessiner(g, { cx: 0, cz: 70, zoom: 9, l: 393, h: 851, dpr: 2, version: 1, ...chg }, maintenant);
    return { peints: peints.length, copies: copies.length };
};

const premiere = vue();
verifier(premiere.peints >= 8 && premiere.copies >= 8, `à la première image, tout ce qu’on voit est peint (${premiere.peints} carreaux)`);
for (let i = 0; i < 40; i++) vue();
const repos = vue();
verifier(repos.peints === 0 && repos.copies >= 8, 'ensuite, on ne fait plus que recopier');

let pas = 0;
for (let i = 1; i <= 120; i++) pas = Math.max(pas, vue({ cx: i * 0.1 }).peints);
verifier(pas <= 2, `en marchant, au plus deux carreaux neufs par image (${pas})`);

for (let i = 0; i < 40; i++) vue({ cx: 12 });
const pince = vue({ cx: 12, zoom: 9.6 });
verifier(pince.peints === 0 && pince.copies >= 8, 'pendant qu’on pince pour zoomer, les carreaux sont étirés sans repeindre');
let refait = 0;
for (let i = 0; i < 60; i++) refait += vue({ cx: 12, zoom: 9.6 }).peints;
verifier(refait >= 8, 'le doigt levé, ils sont repeints nets');

const change = vue({ cx: 12, zoom: 9.6, version: 2 });
verifier(change.peints >= 8, 'si le décor change, on repeint');

for (let i = 0; i < 2000; i++) vue({ cx: 12 + i * 0.5, zoom: 9.6, version: 2 });
verifier(fond.points() <= 16e6, `la mémoire reste bornée (${Math.round(fond.points() * 4 / 1e6)} Mo)`);

// Les objets qui bougent : redessinés quelques fois par seconde seulement, recopiés le reste du temps
const dessins = [];
const vivants = creerVivants({ dessiner: (ctx, c) => dessins.push(c.quoi), feuille: () => ({ width: 0, height: 0, getContext() { return { setTransform() {}, clearRect() {} }; } }) });
const objets = ['presse', 'cabine', 'chaine', 'cafe', 'soudure', 'machine'].map((quoi, i) => ({ quoi, x0: i * 5, x1: i * 5 + 3, z0: 70, z1: 73 }));
const parImage = [];
copies = [];
for (let k = 0; k < 60; k++) {
    const avant = dessins.length;
    for (const o of objets) vivants.dessiner(g, o, { x: o.x0 * 9, y: 20, l: 27, h: 27 }, 9, k / 60, 2);
    parImage.push(dessins.length - avant);
}
const parObjet = dessins.filter((q) => q === 'presse').length;
verifier(copies.length === 360 && parObjet >= 6 && parObjet <= 10, `les objets animés sont redessinés environ 8 fois par seconde (${parObjet}) et recopiés à chaque image`);
verifier(Math.max(...parImage.slice(1)) <= 2, `pas tous à la même image (${Math.max(...parImage.slice(1))} au plus)`);

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
