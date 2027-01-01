// La partie sur mesure : les réglages choisis avec un compte, gardés sur l'appareil.
// Lus avant les données du jeu (donnees.js) : tout le reste les reprend sans le savoir.
// Ce module n'importe rien, pour pouvoir être chargé en premier.
export const CLE_PERSO = 'rapport-de-force-perso';
export const CLE_PARTIE_PERSO = 'rapport-de-force-perso-partie';
export const TAILLES = [100, 250, 500, 1000];
export const SERVICES = ['gardiennage', 'maintenance', 'nettoyage', 'bureaux', 'nuit', 'montage', 'logistique'];
export const DEPARTS = ['remi', 'sarah', 'corinne'];
const DECORS = ['sante', 'commerce', 'transports'];
// Les parties enregistrées avant que le décor suive le scénario
const DECOR_DE = { 'Santéval': 'sante', 'Distrival': 'commerce', 'Autocars Sorbier': 'transports' };
export const SUJETS = ['salaire', 'horaires', 'fatigue', 'precarite', 'harcelement', 'represailles'];
export const VESTES = ['#1d4f91', '#2f8f4e', '#6a3fa0', '#b35c00', '#20202c'];
export const PEAUX = ['#f2c9a0', '#d9a066', '#a86f46', '#f7d7b5'];
export const CHEVEUX = ['#2a1c14', '#5a3b22', '#c99a4a', '#1a1a1a', '#8a8a8a'];

// Un texte tapé : sans les signes que le jeu lit comme des commandes, et pas trop long
const net = (v, max) => String(v ?? '').replace(/[<>{}[\]|⁠]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, max).trim();
const ligne = (v, max) => net(String(v ?? '').replace(/\s+/g, ' '), max);
const rang = (v, liste) => (Number.isInteger(v) && v >= 0 && v < liste.length ? v : null);
const parmi = (v, liste, sinon) => (liste.includes(v) ? v : sinon);

export function nettoyerPerso(brut) {
    if (!brut || typeof brut !== 'object') return null;
    const services = {};
    for (const id of SERVICES) {
        const s = brut.services?.[id] || {};
        services[id] = {
            ouvert: id === 'montage' || s.ouvert !== false,
            nom: ligne(s.nom, 30),
            court: ligne(s.court, 14) || ligne(s.nom, 14),
            sujet: ligne(s.sujet, 200)
        };
    }
    const metiers = {};
    for (const [id, m] of Object.entries(brut.metiers || {})) if (/^[a-z]+$/.test(id) && ligne(m, 40)) metiers[id] = ligne(m, 40);
    const decor = parmi(brut.decor, DECORS, DECOR_DE[brut.entreprise] || null);
    return {
        ...(decor ? { decor } : {}),
        depart: parmi(brut.depart, DEPARTS, 'remi'),
        // Seulement dans le public : les réglages déjà gardés restent les mêmes
        ...(brut.secteur === 'public' ? { secteur: 'public' } : {}),
        prenom: ligne(brut.prenom, 20),
        femme: typeof brut.femme === 'boolean' ? brut.femme : null,
        peau: rang(brut.peau, PEAUX),
        cheveux: rang(brut.cheveux, CHEVEUX),
        veste: parmi(brut.veste, VESTES, null),
        // Les anciens noms sont retirés : les textes seraient remplacés deux fois
        entreprise: ligne(String(brut.entreprise ?? '').replace(/korvane( industries)?/gi, ''), 30),
        ville: ligne(String(brut.ville ?? '').replace(/valmerande/gi, ''), 30),
        produit: ligne(brut.produit, 40),
        histoire: net(brut.histoire, 600),
        sujet: parmi(brut.sujet, SUJETS, null),
        effectif: parmi(Number(brut.effectif), TAILLES, 500),
        services,
        metiers,
        constats: (Array.isArray(brut.constats) ? brut.constats : []).slice(0, 4)
            .map((c) => ({ nom: ligne(c?.nom, 30), texte: ligne(c?.texte, 120) })).filter((c) => c.nom && c.texte)
    };
}

function lireReglages() {
    // Les essais posent les réglages eux-mêmes
    if (globalThis.__perso !== undefined) return nettoyerPerso(globalThis.__perso);
    try {
        const adresse = new URLSearchParams(location.search);
        if (adresse.get('partie') !== 'perso' || adresse.get('vue')) return null;
        return nettoyerPerso(JSON.parse(localStorage.getItem(CLE_PERSO)));
    } catch { return null; }
}

// null : la partie normale, chez Korvane
export const PERSO = lireReglages();

const VOYELLE = /^[aeiouyhàâéèêëîïôöûù]/i;

// Dans le public, on ne dit pas les mêmes mots. Les accolades {mot|…} des dialogues ne sont pas touchées.
const L = 'A-Za-zÀ-ÿ';
const mot = (expression) => new RegExp(`(?<![${L}{])(?:${expression})(?![${L}|}])`, 'g');
const maj = (texte) => texte[0].toUpperCase() + texte.slice(1);
// Chaque ligne vaut aussi avec la majuscule du début de phrase
const PUBLIC = [
    ['CSE', 'CST'],
    ['le salarié', 'l’agent'], ['la salariée', 'l’agente'], ['du salarié', 'de l’agent'], ['au salarié', 'à l’agent'], ['ce salarié', 'cet agent'],
    ['de salarié·es', 'd’agent·es'], ['de salariés', 'd’agents'],
    ['salarié·es', 'agent·es'], ['salarié·e', 'agent·e'], ['salariées', 'agentes'], ['salariés', 'agents'], ['salariée', 'agente'], ['salarié', 'agent'],
    // Les dirigeant·es du syndicat restent « la direction » ; les patrons et entreprises des voisins restent les leurs
    ['la [Dd]irection(?! syndicale| élue| du syndicat)', 'la mairie'],
    ['de l[’\']usine et remonter', 'des ateliers et remonter'], ['l[’\']usine', 'la mairie'], ['une usine', 'une mairie'], ['usine', 'mairie'],
    ['l[’\']entreprise', 'la collectivité'], ['d[’\']entreprise', 'de collectivité'], ['mon entreprise', 'ma collectivité'], ['ton entreprise', 'ta collectivité'], ['son entreprise', 'sa collectivité'],
    ['métallurgie', 'services publics'], ['au montage', 'aux services techniques'], ['(?:opérateur|opératrice) de montage', 'à la voirie'],
    ['le client', 'l’usager'], ['du client', 'de l’usager'], ['au client', 'à l’usager'], ['la cliente', 'l’usagère'], ['de clients', 'd’usagers'],
    ['clients', 'usagers'], ['client', 'usager'], ['clientes', 'usagères'], ['cliente', 'usagère'],
    ['l[’\']intérimaire', 'le contractuel'], ['d[’\']intérimaires', 'de contractuels'], ['intérimaires', 'contractuels'], ['une intérimaire', 'une contractuelle'], ['intérimaire', 'contractuel'],
    ['l[’\']intérim', 'le contrat court'], ['d[’\']intérim', 'de contrat court'], ['intérim', 'contrat court'],
    ['le conseil de prud[’\']hommes', 'le tribunal administratif'],
    ['inspection du travail', 'inspection santé et sécurité'], ['inspecteur du travail', 'inspecteur santé et sécurité'], ['inspectrice du travail', 'inspectrice santé et sécurité'],
    ['l[’\']opérateur', 'l’agent technique'], ['opérateur', 'agent technique'], ['opératrice', 'agente technique']
].flatMap(([avant, apres]) => [[mot(avant), apres], [mot(maj(avant)), maj(apres)]]);

function auPublic(texte, { entreprise }) {
    // « chez Korvane » : à la mairie de …, et non « chez Mairie »
    const ici = `la ${entreprise[0].toLowerCase()}${entreprise.slice(1)}`;
    let t = texte
        .replace(/CGT Korvane(?: Industries)?/g, `CGT ${entreprise}`)
        .replace(/(?:L’e|l’e|E)ntreprise Korvane(?: Industries)?/g, ici)
        .replace(/\b([Dd])e chez Korvane(?: Industries)?/g, (_, d) => `${d}e ${ici}`)
        .replace(/\b([Cc])hez Korvane(?: Industries)?/g, (_, c) => `${c === 'C' ? 'À' : 'à'} ${ici}`)
        .replace(/(?<![A-Za-zÀ-ÿ])([àÀ]|[Dd]e) Korvane(?: Industries)?/g, (_, p) => `${p} ${ici}`)
        .replace(/(^|[.!?…] |« ?)Korvane(?: Industries)?/g, (_, debut) => `${debut}${maj(ici)}`)
        .replace(/Korvane(?: Industries)?/g, ici);
    for (const [expression, apres] of PUBLIC) t = t.replace(expression, apres);
    return t;
}

// Les textes déjà écrits, retouchés à l'affichage : nom, ville, et « l'atelier » s'il est renommé
export function traduire(texte, reglages = PERSO) {
    if (!reglages) return texte;
    let t = texte;
    const atelier = reglages.services.montage.nom;
    if (atelier) {
        t = t.replace(/Atelier de montage/g, () => atelier)
            .replace(/atelier de montage/g, 'atelier')
            .replace(/à l[’']atelier/g, 'au service').replace(/À l[’']atelier/g, 'Au service')
            .replace(/de l[’']atelier/g, 'du service').replace(/De l[’']atelier/g, 'Du service')
            .replace(/dans l[’']atelier/g, 'dans le service').replace(/Dans l[’']atelier/g, 'Dans le service')
            .replace(/l[’']atelier/g, 'le service').replace(/L[’']atelier/g, 'Le service')
            .replace(/d[’']atelier/g, 'de service').replace(/\bcet atelier\b/g, 'ce service').replace(/\bun atelier\b/g, 'un service');
    }
    if (reglages.secteur === 'public') t = auPublic(t, reglages);
    for (const [ancien, neuf] of [['Korvane Industries', reglages.entreprise], ['Korvane', reglages.entreprise], ['Valmerande', reglages.ville]]) {
        if (!neuf) continue;
        t = t.replaceAll(ancien.toUpperCase(), () => neuf.toUpperCase());
        if (VOYELLE.test(neuf)) t = t.replace(new RegExp(`\\b([Dd])e ${ancien}\\b`, 'g'), (_, d) => `${d}’${neuf}`);
        t = t.replaceAll(ancien, () => neuf);
    }
    return t;
}

// Partage l'effectif entre les services ouverts, en gardant leurs proportions, au total exact
export function repartir(poids, effectif) {
    const total = poids.reduce((s, p) => s + p, 0);
    const parts = poids.map((p) => p * effectif / total);
    const entiers = parts.map((x) => Math.max(1, Math.floor(x)));
    const ordre = parts.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
    for (let k = 0; entiers.reduce((s, x) => s + x, 0) < effectif; k++) entiers[ordre[k % ordre.length][1]]++;
    return entiers;
}

// Un service dont le reproche est réécrit : des réponses qui vont avec n'importe quel reproche
const REPONSES = {
    bon: 'Écouter, noter ce qu’elles et ils vivent, et voir ensemble quoi porter',
    faux: ['Laisser un tract et repartir', 'Promettre que ça changera après les élections'],
    relance: ['« Et après, vous disparaissez ? »', 'On revient à date fixe, avec un relais dans le service', 'On essaiera de repasser']
};

export function appliquerServices(zones, reglages = PERSO) {
    if (!reglages) return zones;
    const ouverts = zones.filter((z) => reglages.services[z.id].ouvert);
    const effectifs = repartir(ouverts.map((z) => z.effectif), reglages.effectif);
    return ouverts.map((z, i) => {
        const s = reglages.services[z.id];
        return { ...z, effectif: effectifs[i], nom: s.nom || z.nom, court: s.court || z.court, ...(s.sujet ? { sujet: s.sujet, ...REPONSES } : {}) };
    });
}

// Les textes posés directement dans la page (et ceux qui arrivent ensuite) sont retouchés aussi
export function surveiller(racine, dire) {
    if (!PERSO) return;
    const retoucher = (n) => {
        if (n.nodeType === 3) {
            if (n.parentElement?.closest('#surmesure, [data-fixe], script, style')) return;
            const t = dire(n.data);
            if (t !== n.data) n.data = t;
        } else if (n.nodeType === 1) for (const enfant of n.childNodes) retoucher(enfant);
    };
    const guetteur = new MutationObserver((changements) => {
        for (const c of changements) {
            if (c.type === 'characterData') retoucher(c.target);
            else c.addedNodes.forEach(retoucher);
        }
        guetteur.takeRecords(); // nos propres retouches ne repassent pas
    });
    retoucher(racine);
    guetteur.observe(racine, { childList: true, subtree: true, characterData: true });
}
