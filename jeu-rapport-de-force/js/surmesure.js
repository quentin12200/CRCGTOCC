// « Choisir un scénario » : les scénarios tout prêts d’abord, puis le formulaire pour composer le sien.
// Les réglages restent sur l’appareil, puis le jeu s’ouvre avec.
import { CLE_PERSO, CLE_PARTIE_PERSO, SERVICES, VESTES, PEAUX, CHEVEUX, SUJETS, TAILLES, nettoyerPerso } from './perso.js';
import { EXEMPLES, SERVICES_NOMS } from './perso-exemples.js';
import { dater } from './nuage.js';

const $ = (id) => document.getElementById(id);
const VESTES_NOMS = ['Bleue', 'Verte', 'Violette', 'Orange', 'Noire'];
const PEAUX_NOMS = ['Claire', 'Dorée', 'Brune', 'Rosée'];
const CHEVEUX_NOMS = ['Bruns foncés', 'Châtains', 'Blonds', 'Noirs', 'Gris'];
const SUJETS_NOMS = { salaire: 'Le salaire', horaires: 'Les horaires', fatigue: 'La santé au travail', precarite: 'La précarité', harcelement: 'Le harcèlement', represailles: 'La peur des représailles' };
const TEXTES = ['prenom', 'entreprise', 'ville', 'produit', 'histoire'];

function option(liste, valeur, texte) {
    const o = document.createElement('option');
    o.value = valeur;
    o.textContent = texte;
    liste.append(o);
}

// Un scénario encore à l'état de brouillon n'est pas proposé
const PRETS = Object.entries(EXEMPLES).filter(([, e]) => !e.brouillon);

function construire() {
    for (const [id, e] of PRETS) option($('s-exemple'), id, e.titre);
    VESTES.forEach((v, i) => option($('s-veste'), v, VESTES_NOMS[i]));
    PEAUX.forEach((_, i) => option($('s-peau'), i, PEAUX_NOMS[i]));
    CHEVEUX.forEach((_, i) => option($('s-cheveux'), i, CHEVEUX_NOMS[i]));
    SUJETS.forEach((id) => option($('s-sujet'), id, SUJETS_NOMS[id]));
    TAILLES.forEach((n) => option($('s-effectif'), n, `${n.toLocaleString('fr-FR')} salarié·es`));

    // L'atelier d'abord : c'est là qu'on commence
    for (const id of Object.keys(SERVICES_NOMS)) {
        const bloc = document.createElement('fieldset');
        const titre = document.createElement('legend');
        const coche = Object.assign(document.createElement('input'), { type: 'checkbox', id: `s-ouvert-${id}`, checked: true, disabled: id === 'montage' });
        const etiquette = document.createElement('label');
        etiquette.append(coche, ` ${SERVICES_NOMS[id]}${id === 'montage' ? ' (le premier service)' : ''}`);
        titre.append(etiquette);
        const nom = Object.assign(document.createElement('input'), { type: 'text', id: `s-nom-${id}`, maxLength: 30, placeholder: SERVICES_NOMS[id] });
        const sujet = Object.assign(document.createElement('textarea'), { id: `s-sujet-${id}`, maxLength: 200, rows: 2, placeholder: 'Ce que les gens y reprochent' });
        nom.setAttribute('aria-label', `Nom du service ${SERVICES_NOMS[id]}`);
        sujet.setAttribute('aria-label', `Ce qu’on reproche dans le service ${SERVICES_NOMS[id]}`);
        bloc.append(titre, nom, sujet);
        $('s-services').append(bloc);
    }
}

// Ce qui vient d'un exemple et ne se tape pas à la main : métiers, constats, noms courts
let caches = { metiers: {}, constats: [], courts: {}, secteur: null, decor: null };

function remplir(r) {
    for (const c of TEXTES) $(`s-${c}`).value = r?.[c] || '';
    $('s-depart').value = r?.depart || 'remi';
    $('s-accords').value = r?.femme === true ? 'f' : r?.femme === false ? 'm' : '';
    $('s-veste').value = r?.veste || '';
    $('s-peau').value = r?.peau ?? '';
    $('s-cheveux').value = r?.cheveux ?? '';
    $('s-sujet').value = r?.sujet || '';
    $('s-effectif').value = String(r?.effectif || 500);
    caches = { metiers: r?.metiers || {}, constats: r?.constats || [], courts: {}, secteur: r?.secteur || null, decor: r?.decor || null };
    for (const id of SERVICES) {
        const s = r?.services?.[id] || {};
        $(`s-ouvert-${id}`).checked = s.ouvert !== false;
        $(`s-nom-${id}`).value = s.nom || '';
        $(`s-sujet-${id}`).value = s.sujet || '';
        if (s.nom && s.court) caches.courts[id] = [s.nom, s.court];
    }
}

function reglages() {
    const valeur = (id) => $(id).value;
    const nombre = (id) => (valeur(id) === '' ? null : Number(valeur(id)));
    return nettoyerPerso({
        ...Object.fromEntries(TEXTES.map((c) => [c, valeur(`s-${c}`)])),
        depart: valeur('s-depart'),
        femme: { f: true, m: false }[valeur('s-accords')],
        veste: valeur('s-veste'),
        peau: nombre('s-peau'),
        cheveux: nombre('s-cheveux'),
        sujet: valeur('s-sujet'),
        effectif: Number(valeur('s-effectif')),
        metiers: caches.metiers,
        constats: caches.constats,
        secteur: caches.secteur,
        decor: caches.decor,
        services: Object.fromEntries(SERVICES.map((id) => {
            const nom = valeur(`s-nom-${id}`);
            const court = caches.courts[id]?.[0] === nom ? caches.courts[id][1] : '';
            return [id, { ouvert: $(`s-ouvert-${id}`).checked, nom, court, sujet: valeur(`s-sujet-${id}`) }];
        }))
    });
}

const lire = (cle) => { try { return JSON.parse(localStorage.getItem(cle)); } catch { return null; } };

// Les réglages gardés, relus comme aujourd'hui : un champ ajouté depuis ne doit pas effacer la partie
const dejaGarde = () => JSON.stringify(nettoyerPerso(lire(CLE_PERSO)));

const PRENOMS = { remi: 'Rémi', sarah: 'Sarah', corinne: 'Corinne' };

// L’adresse du jeu, chez Korvane ou avec la partie sur mesure
function aller(partie) {
    const adresse = new URL(location.href);
    adresse.search = '';
    if (partie) adresse.searchParams.set('partie', partie);
    location.assign(adresse);
}

// Garder les réglages, puis ouvrir le jeu avec
function lancer(r) {
    const texte = JSON.stringify(r);
    try {
        // Une partie commencée avec d'autres réglages ne se reprend pas
        if (dejaGarde() !== texte) {
            localStorage.removeItem(CLE_PARTIE_PERSO);
            dater(CLE_PARTIE_PERSO);
            localStorage.setItem(CLE_PERSO, texte);
            dater(CLE_PERSO);
        }
    } catch { $('s-etat').textContent = 'Cet appareil ne permet pas de garder les réglages (navigation privée ?).'; return; }
    aller('perso');
}

const ICONES = { sante: '🏥', commerce: '🛒', transports: '🚌', mairie: '🏛️' };

// Une image, puis le titre et sa précision
function carte(icone, titre, detail) {
    const image = Object.assign(document.createElement('span'), { className: 's-icone', textContent: icone });
    image.setAttribute('aria-hidden', 'true');
    const texte = document.createElement('span');
    texte.append(titre, Object.assign(document.createElement('small'), { textContent: detail }));
    return [image, texte];
}

// Un scénario tout prêt remplace le sien : on le dit avant
function choisirPret(id, b) {
    const r = nettoyerPerso(EXEMPLES[id]);
    let ancien = null;
    try { ancien = localStorage.getItem(CLE_PERSO); } catch { /* lancer() le dira */ }
    if (ancien && dejaGarde() !== JSON.stringify(r) && !b.dataset.sur) {
        for (const autre of $('s-prets').children) delete autre.dataset.sur;
        b.dataset.sur = '1';
        $('s-etat').textContent = 'Toucher encore pour remplacer ton scénario enregistré.';
        return;
    }
    lancer(r);
}

function montrer(formulaire) {
    $('s-choix').hidden = formulaire;
    $('s-form').hidden = !formulaire;
    $('s-jouer').hidden = !formulaire;
    $('s-retour').hidden = !formulaire;
    $('s-etat').textContent = '';
    $('surmesure').querySelector('.carte').scrollTop = 0;
}

function proposer() {
    for (const b of $('s-prets').children) delete b.dataset.sur;
    const r = nettoyerPerso(lire(CLE_PERSO));
    $('s-reprendre').hidden = !r;
    if (r) {
        $('s-reprendre').replaceChildren(...carte('▶️', `Ton scénario enregistré : ${r.entreprise || 'Korvane'}`,
            `avec ${r.prenom || PRENOMS[r.depart]} · ${r.effectif.toLocaleString('fr-FR')} salarié·es`));
    }
    montrer(false);
}

export function brancherSurMesure({ ui }) {
    construire();
    for (const [id, e] of PRETS) {
        const b = Object.assign(document.createElement('button'), { type: 'button' });
        b.append(...carte(ICONES[id], e.titre, `${e.entreprise}, à ${e.ville} · avec Rémi`));
        b.dataset.scenario = id;
        b.addEventListener('click', () => choisirPret(id, b));
        $('s-prets').append(b);
    }
    const ouvrir = (e) => {
        e.currentTarget.blur();
        proposer();
        ui.ouvrirPanneau('surmesure');
    };
    $('b-surmesure').addEventListener('click', ouvrir);
    $('c-surmesure').addEventListener('click', ouvrir);
    $('s-reprendre').addEventListener('click', () => aller('perso'));
    $('s-korvane').addEventListener('click', () => {
        document.querySelector('.roles [data-perso="remi"]').click();
        if (new URLSearchParams(location.search).get('partie') === 'perso') return aller(null);
        ui.fermerPanneau();
        // Une partie en cours ne s’efface pas : on reste sur l’accueil, avec « Reprendre »
        if ($('b-continuer').hidden) $('b-commencer').click();
    });
    $('s-composer').addEventListener('click', () => {
        remplir(nettoyerPerso(lire(CLE_PERSO)));
        montrer(true);
    });
    $('s-retour').addEventListener('click', proposer);
    $('s-exemple').addEventListener('change', () => {
        const id = $('s-exemple').value;
        const e = EXEMPLES[id];
        // Le personnage choisi reste : l'exemple ne touche qu'au lieu
        const garde = reglages();
        remplir(e ? { ...garde, ...e, decor: e.decor || null, services: Object.fromEntries(SERVICES.map((s) => [s, { ...e.services[s], ouvert: garde.services[s].ouvert }])) }
            : { ...garde, decor: null, entreprise: '', ville: '', produit: '', histoire: '', sujet: null, metiers: {}, constats: [], services: {} });
    });
    $('s-jouer').addEventListener('click', () => lancer(reglages()));
}
