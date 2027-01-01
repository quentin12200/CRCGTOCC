// Les personnages de la vue 2D : variés, toujours les mêmes d'une image à l'autre, et animés.
const { allure, pose } = await import('../../jeu-rapport-de-force/js/bonhomme.js');
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };

const agent = (i, plus = {}) => ({ i, type: 'gris', alea: (i * 0.37) % 1, alea2: (i * 0.61) % 1, taille: 0.93 + (i % 7) * 0.02, casque: i % 4 === 0,
    pantalon: '#262a35', peau: ['#f1c7a3', '#8a5a3b', '#d9a47c'][i % 3], cheveux: ['#1c1410', '#a98445', '#8c8c90'][i % 3], teinte: '#7d8088',
    yaw: 0, marche: 0, phase: 0, poing: 0, travail: 0, ...plus });
const foule = [...Array(60)].map((_, i) => allure(agent(i), { zone: 'montage' }));
const sortes = (liste, cle) => new Set(liste.map((x) => x[cle])).size;

verifier(sortes(foule, 'coiffure') >= 5 && sortes(foule, 'haut') >= 3 && sortes(foule, 'carrure') >= 3, `des coiffures, des tenues et des carrures variées (${sortes(foule, 'coiffure')}, ${sortes(foule, 'haut')}, ${sortes(foule, 'carrure')})`);
const femmes = foule.filter((x) => x.femme).length;
verifier(femmes > 18 && femmes < 42 && foule.some((x) => x.barbe) && foule.some((x) => x.lunettes) && !foule.some((x) => x.femme && x.barbe), `des femmes et des hommes, des barbes et des lunettes (${femmes} femmes sur 60)`);
verifier(JSON.stringify(allure(agent(5), { zone: 'montage' })) === JSON.stringify(allure(agent(5, { yaw: 2, marche: 1, phase: 9 }), { zone: 'montage' })), 'la même personne garde la même allure en marchant');
const dans = (zone) => [...Array(40)].map((_, i) => allure(agent(i), { zone }));
verifier(dans('logistique').some((x) => x.haut === 'gilet') && dans('maintenance').some((x) => x.haut === 'salopette') && dans('nettoyage').some((x) => x.haut === 'blouse'), 'chaque service a ses tenues : gilets aux quais, salopettes à la maintenance, blouses au nettoyage');
verifier(!dans('bureaux').some((x) => x.coiffe === 'casque') && dans('montage').some((x) => x.coiffe === 'casque'), 'des casques à l’atelier, pas dans les bureaux');
const autre = [...Array(40)].map((_, i) => allure(agent(i), { zone: 'montage', perso: { entreprise: 'Santéval' } }));
verifier(!autre.some((x) => x.coiffe === 'casque' || x.haut === 'gilet' || x.haut === 'salopette'), 'dans un autre scénario, pas de tenue d’usine');
verifier(allure(agent(1, { modele: 'F_Casual', type: 'nomme' }), { zone: 'montage' }).femme && !allure(agent(2, { modele: 'M_Worker', type: 'nomme' }), { zone: 'montage' }).femme, 'les personnes nommées sont comme en 3D');
const chef = allure(agent(3, { type: 'chef', modele: 'M_Suit' }), { zone: 'bureaux' });
verifier(chef.haut === 'costume' && chef.coiffe === null, 'le chef est en costume');
const moi = allure(agent(0, { type: 'joueur', modele: 'M_Worker', chasuble: true }), { perso: { entreprise: 'Santéval', femme: true, veste: '#123456', peau: 1, cheveux: 2 }, peaux: ['#a', '#b', '#c'], poils: ['#d', '#e', '#f'] });
verifier(!moi.barbe && !moi.lunettes && moi.femme && moi.chasuble && moi.couleurChasuble === '#123456' && moi.peau === '#b' && moi.cheveux === '#f', 'son personnage reprend les choix faits avec le compte');

const p = (plus, t = 1) => pose(agent(1, plus), t);
verifier(p({ yaw: 0 }).face === 'avant' && p({ yaw: Math.PI }).face === 'dos' && p({ yaw: Math.PI / 2 }).face === 'droite' && p({ yaw: -Math.PI / 2 }).face === 'gauche', 'on le voit de face, de dos ou de profil selon où il va');
const pas = [...Array(8)].map((_, k) => p({ marche: 1, phase: k * Math.PI / 4 + 0.1 }));
verifier(pas.every((x) => x.geste === 'marche') && new Set(pas.map((x) => x.image)).size === 8, 'la marche a huit temps, plus souple');
verifier(p({ poing: 1 }).geste === 'poing' && p({ travail: 1 }).geste === 'travail' && p({}).geste === 'debout', 'poing levé, travail au poste, ou debout');
const debout = new Set([...Array(200)].map((_, k) => p({}, k * 0.05).image));
verifier(debout.size === 3, 'au repos, il respire et cligne des yeux');

// Les métiers se reconnaissent à ce qu'on tient, et les visages disent l'humeur
const outils = (zone, perso) => new Set([...Array(40)].map((_, i) => allure(agent(i), { zone, perso }).outil));
verifier(outils('logistique').has('carton') && outils('maintenance').has('cle') && outils('nettoyage').has('balai') && outils('bureaux').has('dossier') && outils('gardiennage').has('lampe'), 'chaque métier a son outil : carton, clé, balai, dossier, lampe');
verifier([...outils('logistique', { entreprise: 'Santéval' })].join() === '', 'pas d’outil d’usine dans un autre scénario');
verifier(allure(agent(2, { chasuble: true }), { zone: 'montage' }).outil === null, 'en chasuble, on a les mains libres');
const humeurs = [allure(agent(1, { chasuble: true }), {}).humeur, allure(agent(1, { type: 'chef', modele: 'M_Suit' }), {}).humeur];
verifier(humeurs.join() === 'joie,severe' && new Set(foule.map((x) => x.humeur)).size >= 2, `les visages disent l’humeur (${humeurs.join(', ')}, et les autres ne se ressemblent pas)`);

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
