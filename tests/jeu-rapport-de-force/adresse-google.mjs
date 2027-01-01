// La connexion Google passe par l'adresse du site : Google affiche celle-ci, pas l'adresse technique de Firebase.
import fs from 'node:fs';
import vm from 'node:vm';

const lire = (f) => fs.readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
let echecs = 0;
const verifier = (ok, quoi) => { console.log(`${ok ? '✔' : '✘'} ${quoi}`); if (!ok) echecs++; };

const adresse = lire('jeu-rapport-de-force/js/firebase.js').match(/authDomain: '([^']+)'/)[1];
verifier(adresse === 'formation-cr-cgt-occ.net', `la connexion se fait à l’adresse du site (${adresse})`);

const renvois = JSON.parse(lire('vercel.json')).rewrites || [];
for (const chemin of ['/__/auth/', '/__/firebase/']) {
    const r = renvois.find((x) => x.source === `${chemin}:suite*`);
    verifier(r?.destination === `https://crocc-b499f.firebaseapp.com${chemin}:suite*`, `le site relaie ${chemin} vers Firebase`);
}

// Le cache du site ne doit pas toucher à ces pages
const ecoutes = {};
vm.runInNewContext(lire('sw.js'), {
    self: { addEventListener: (n, f) => { ecoutes[n] = f; }, location: { origin: 'https://formation-cr-cgt-occ.net' } },
    caches: { match: () => Promise.resolve(), open: () => Promise.resolve({ put() {} }) },
    fetch: () => Promise.resolve({ ok: false, redirected: false }), URL, Response
});
const pris = (url) => {
    let oui = false;
    ecoutes.fetch({ request: { method: 'GET', url, mode: 'navigate' }, respondWith: () => { oui = true; } });
    return oui;
};
verifier(!pris('https://formation-cr-cgt-occ.net/__/auth/handler?apiKey=x'), 'le cache du site laisse passer la page de connexion');
verifier(pris('https://formation-cr-cgt-occ.net/index.html'), 'et il sert toujours le reste du site');

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
