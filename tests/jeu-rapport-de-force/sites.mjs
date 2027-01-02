// Les trois établissements du mode « Plusieurs établissements » : de la voiture, on peut aller partout.
import { SITES, libreDans } from '../../jeu-rapport-de-force/js/sites-donnees.js';
import { chercherChemin } from '../../jeu-rapport-de-force/js/chemin.js';
import { SORTES } from '../../jeu-rapport-de-force/js/decor.js';

let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };

verifier(Object.keys(SITES).join() === 'clinique,residence,domicile', 'trois établissements : la clinique d’abord');
const services = (id) => SITES[id].zones.map((z) => z.nom).join(', ');
verifier(services('clinique') === 'Soins, Nuit, Accueil', `la clinique : ${services('clinique')}`);
verifier(services('residence') === 'Soins, Cuisine et lingerie, Salon', `la résidence : ${services('residence')}`);
verifier(services('domicile') === 'Planning, Intervenantes, Entrée', `l’aide à domicile : ${services('domicile')}`);

for (const [id, site] of Object.entries(SITES)) {
    const libre = libreDans(site);
    const inconnus = [...site.objets, site.voiture].filter((o) => !SORTES.includes(o.quoi)).map((o) => o.quoi);
    verifier(!inconnus.length, `${site.court} : tout ce qui est posé sait se dessiner ${inconnus.join()}`);
    verifier(libre(site.arrivee.x, site.arrivee.z) && Math.hypot(site.arrivee.x - (site.voiture.x0 + site.voiture.x1) / 2, site.arrivee.z - (site.voiture.z0 + site.voiture.z1) / 2) < 4,
        `${site.court} : on descend à côté de sa voiture`);
    verifier(!libre((site.voiture.x0 + site.voiture.x1) / 2, (site.voiture.z0 + site.voiture.z1) / 2), `${site.court} : on ne traverse pas sa voiture`);
    const buts = [...site.zones.map((z) => [z.nom, z.point]), ...site.gens.map((p, i) => [`collègue ${i + 1}`, p])];
    const perdus = buts.filter(([, but]) => {
        const fin = chercherChemin(site.arrivee, but, libre).at(-1);
        return !libre(but.x, but.z) || !fin || Math.hypot(fin.x - but.x, fin.z - but.z) > 1.2;
    }).map(([nom]) => nom);
    verifier(!perdus.length, `${site.court} : de la voiture, on rejoint chaque service et chaque collègue ${perdus.join(', ')}`);
    verifier(!libre(site.bornes.x0 - 1, 0) && !libre(0, site.bornes.z1 + 1), `${site.court} : on ne sort pas du lieu`);
    // Le parking, où l'on parlera à l'étape suivante
    const p = site.parking;
    const r = site.rencontre;
    const fin = chercherChemin(site.arrivee, r, libre).at(-1);
    verifier(libre(r.x, r.z) && r.x > p.x0 && r.x < p.x1 && r.z > p.z0 && r.z < p.z1 && Math.hypot(r.x - site.arrivee.x, r.z - site.arrivee.z) > 5 && Math.hypot(fin.x - r.x, fin.z - r.z) < 1.2,
        `${site.court} : une place sur le parking pour qui s’en va`);
    verifier(site.voiture.x0 >= p.x0 && site.voiture.x1 <= p.x1 && site.voiture.z0 >= p.z0 && site.voiture.z1 <= p.z1, `${site.court} : un parking, avec la voiture dessus`);
}

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
