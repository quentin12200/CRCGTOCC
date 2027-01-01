// Qui l'on joue. Dans les règles, le personnage reste « Rémi » (bureau, fenêtres, figurine) :
// seul l'affichage change le prénom, et choisit entre les deux accords écrits [masculin|féminin].
// Les accolades {mot|…} des dialogues sont autre chose : les mots qu'on peut relever.

import { PROLOGUE, PROBLEMES, ENTREPRISE, VILLE, EFFECTIF } from './donnees.js';
import { PERSO, traduire } from './perso.js';
import { SCENES } from './scenes-textes.js';

export const ROLES = {
    remi: { nom: 'Rémi', femme: false, confiance: 40 },
    sarah: { nom: 'Sarah', femme: true, confiance: 32 },
    corinne: { nom: 'Corinne', femme: true, confiance: 50 }
};
// Partie sur mesure : le point de départ garde ses règles, le prénom et les accords changent
if (PERSO) {
    const base = ROLES[PERSO.depart];
    ROLES[PERSO.depart] = { ...base, nom: PERSO.prenom || base.nom, femme: PERSO.femme ?? base.femme };
}

// Un prénom ou un message tapé par quelqu'un n'est jamais traduit : une marque invisible (U+2060)
// coupe « Rémi » pour accorder(), sans rien changer à la lecture
export const proteger = (texte) => texte.replace(/Rémi/g, 'Rém\u2060i');

export const roleDe = (id) => ROLES[id] || ROLES.remi;

const ACCORDS = /\[([^[\]|]*)\|([^[\]|]*)\]/g;
export function accorder(texte, id = 'remi') {
    const { nom, femme } = roleDe(id);
    let t = traduire(texte).replace(ACCORDS, (_, masculin, feminin) => (femme ? feminin : masculin));
    // Un prénom choisi peut commencer par une voyelle : « d’Amel », « qu’Amel »
    if (/^[aeiouyàâéèêëîïôöûù]/i.test(nom)) t = t.replace(/\b([Dd]|[Qq]u)e Rémi\b/g, (_, debut) => `${debut}’Rémi`);
    return t.replaceAll('Rémi', () => nom);
}

// Une fenêtre telle qu'on la lit : les textes sont traduits, les identifiants des choix restent
export function habiller(valeur, dire) {
    if (typeof valeur === 'string') return dire(valeur);
    if (Array.isArray(valeur)) return valeur.map((v) => habiller(v, dire));
    if (!valeur || Object.getPrototypeOf(valeur) !== Object.prototype) return valeur;
    return Object.fromEntries(Object.entries(valeur).map(([cle, v]) => [cle, cle === 'id' ? v : habiller(v, dire)]));
}

// L'histoire d'avant la partie. Celle de Rémi est dans donnees.js
const [USINE, VU] = PROLOGUE;
const FORMATIONS = PROLOGUE.at(-1).lignes;

export const PROLOGUES = {
    remi: PROLOGUE,
    sarah: [
        {
            titre: USINE.titre,
            texte: 'Sarah est opératrice à l’atelier de montage depuis huit mois. Elle apprend encore le métier, et ne connaît guère que son équipe.\n\nKorvane emploie 500 personnes. Il y a un an, un groupe financier a racheté l’entreprise. Depuis, un mot revient à toutes les réunions : « compétitivité ».',
            suivant: 'Et puis ?'
        },
        { titre: 'Ce que Sarah a vu', texte: VU.texte, lignes: VU.lignes, sousTexte: VU.sousTexte, suivant: 'Ça ne peut pas durer' },
        {
            titre: 'Un samedi matin',
            texte: 'Au marché, quelqu’un lui tend un tract de l’union locale CGT. Sarah s’arrête, et raconte. Josiane, une camarade, l’écoute une heure avant de parler.\n\n« Tu n’as pas à tout savoir tout de suite. La formation est là pour ça, et nous aussi. »\n\nSarah prend sa carte.',
            sousTexte: 'Syndiqué·es à la CGT chez Korvane : 1. Sarah n’a encore suivi aucune formation.',
            suivant: 'Et le lundi ?'
        },
        {
            titre: 'La question de Lucas',
            texte: 'À la pause, Lucas lui demande : « Et la CGT, ça sert à quoi ? » Sarah ne sait pas trop quoi répondre.\n\nLes précaires lui parlent volontiers : elle est des leurs. Pour les convaincre, il lui reste à apprendre.',
            lignes: FORMATIONS,
            sousTexte: '« Une carte, c’est le début. On ne laisse personne se débrouiller seul avec. »',
            suivant: 'Et dans l’atelier, on fait comment ?'
        }
    ],
    corinne: [
        {
            titre: USINE.titre,
            texte: 'Corinne travaille à l’atelier de montage depuis quinze ans. Tout le monde la connaît.\n\nKorvane emploie 500 personnes. Il y a un an, un groupe financier a racheté l’entreprise. Depuis, un mot revient à toutes les réunions : « compétitivité ».',
            suivant: 'Et puis ?'
        },
        {
            titre: 'Élue sans étiquette',
            texte: 'Aux dernières élections du CSE, des collègues l’ont poussée : « Toi, tu sais parler. » Corinne a été élue au second tour, sans étiquette syndicale.\n\nDepuis, elle a des heures de délégation, et la direction lui donne des informations.',
            suivant: 'Et en réunion ?'
        },
        { titre: 'Ce que Corinne a vu', texte: VU.texte, lignes: VU.lignes, sousTexte: VU.sousTexte, suivant: 'Elle le dit à la direction' },
        {
            titre: 'Seule à la table',
            texte: 'En réunion, Corinne pose ses questions. La direction prend note, et rien ne bouge.\n\nÀ l’atelier, on lui dit : « Toi qui es élue, tu vas t’en occuper, hein ? »',
            suivant: 'Où aller ?'
        },
        {
            titre: 'La porte de l’union locale',
            texte: 'Corinne pousse la porte de l’union locale CGT. Josiane, une camarade, l’écoute une heure avant de parler.\n\n« Un mandat sans personne derrière, ça ne pèse pas lourd. Ici, tu ne seras plus seule. »\n\nCorinne prend sa carte.',
            lignes: FORMATIONS,
            sousTexte: 'Syndiqué·es à la CGT chez Korvane : 1. Tout reste à construire.',
            suivant: 'Et dans l’atelier, on fait comment ?'
        }
    ]
};

// L'histoire d'une partie sur mesure : celle qu'on a écrite, puis le point de départ choisi,
// en « Rémi » et avec les deux accords, que accorder() traduit comme partout ailleurs
const ARRIVEE = {
    remi: { titre: 'La porte de l’union locale',
        texte: 'Rémi va voir son responsable, sa fiche de paie à la main. « Si ça ne te plaît pas, il y en a qui attendent ta place. »\n\nRémi pousse la porte de l’union locale CGT. Josiane, une camarade, l’écoute une heure avant de parler. Rémi prend sa carte.' },
    sarah: { titre: 'Un samedi matin',
        texte: 'Au marché, quelqu’un lui tend un tract de l’union locale CGT. Rémi s’arrête, et raconte. « Tu n’as pas à tout savoir tout de suite. La formation est là pour ça, et nous aussi. »\n\nRémi prend sa carte, sans avoir encore suivi de formation.' },
    corinne: { titre: 'Élu·e sans étiquette',
        texte: 'Aux dernières élections du CSE, des collègues l’ont [poussé|poussée] : « Toi, tu sais parler. » Rémi a été [élu|élue] sans étiquette syndicale. En réunion, la direction prend note, et rien ne bouge.\n\nRémi pousse la porte de l’union locale CGT et prend sa carte. « Un mandat sans personne derrière, ça ne pèse pas lourd. »' }
};

if (PERSO) {
    const METHODE = PROLOGUE.at(-1);
    const histoire = PERSO.histoire || `Rémi travaille chez ${ENTREPRISE}. Ici, on fait ${PERSO.produit || 'des pompes'}.\n\n${ENTREPRISE} emploie ${EFFECTIF} personnes. Il y a un an, un groupe financier a racheté l’entreprise. Depuis, un mot revient à toutes les réunions : « compétitivité ».`;
    PROLOGUES[PERSO.depart] = [
        { titre: `${ENTREPRISE}, ${VILLE}`, texte: histoire, suivant: 'Et puis ?' },
        { titre: 'Ce que Rémi a vu', texte: VU.texte,
            lignes: [...(PERSO.sujet ? [{ nom: 'Ce qui fâche', texte: `${PROBLEMES[PERSO.sujet].nom.toLowerCase()}, d’abord.` }] : []), ...(PERSO.constats.length ? PERSO.constats : VU.lignes)],
            sousTexte: VU.sousTexte, suivant: 'Ça ne peut pas durer' },
        { ...ARRIVEE[PERSO.depart], sousTexte: `Syndiqué·es à la CGT chez ${ENTREPRISE} : 1. Tout reste à construire.`, suivant: 'Et maintenant ?' },
        { ...PROLOGUE.at(-2) },
        { ...METHODE, texte: 'Avant qu’[il|elle] reparte, Josiane lui donne trois repères.' }
    ];
}

// Les atouts et les pièges de chaque départ, ajoutés à la partie
const NOVICE = 0.15;      // sans formation, on hésite à prendre sa carte avec Sarah
const COMPTE_SUR = 0.3;   // qui a laissé faire l'élue s'en remet à elle
export const DEMANDE_ELUE = 60;
const ENTRE_DEMANDES = 90;

export const ROLE_REGLES = {
    novice() { return this.role === 'sarah' && !this.suivies.includes('impliquer'); },
    // Les précaires se reconnaissent en Sarah
    proche(p) { return this.role === 'sarah' && p.probleme === 'precarite'; },
    // Ce que le départ ajoute aux hésitations devant la carte
    reticence(p) { return (this.novice() ? NOVICE : 0) + (p.suffit ? COMPTE_SUR : 0); },

    // À qui l'élue n'a pas encore rendu ce service
    quiDemande() {
        return this.accessibles().filter((p) => !p.adherent && !p.suffit && !(p.attente > 0) && p.niveau < 4);
    },
    demandeEluePrete() { return this.role === 'corinne' && this.prochaineElue <= 0 && this.quiDemande().length > 0; },

    // Une conversation comme les autres : le visage, la bulle, et rien qui désigne la bonne réponse
    ficheALaPlace() {
        const p = this.tirer(this.quiDemande());
        this.prochaineElue = ENTRE_DEMANDES;
        const ligne = '« Toi qui es élue, tu ne peux pas t’en occuper pour moi ? »';
        const fil = [{ moi: false, t: p.accroche }];
        // Fermé ou ouvert : comme dans toute conversation, et la réponse le fait bouger
        const ouverture = p.vu === 'mal' ? 0 : p.ecoute ? 2 : 1;
        return {
            genre: 'dialogue',
            titre: `${p.nom} — ${p.role}`,
            texte: ligne,
            scene: this.decorElue(p, ligne, fil, ouverture),
            choix: this.melanger([
                { id: 'laisse', label: '« Laisse, je m’en occupe. »' },
                { id: 'ensemble', label: '« On y va ensemble, avec les autres que ça touche. »' }
            ]),
            suite: ([c]) => (c === 'laisse' ? this.faireALaPlace(p, fil, ligne, ouverture - 1) : this.yAllerEnsemble(p, fil, ligne, ouverture + 1))
        };
    },

    decorElue(p, ligne, fil, ouverture) {
        return { ...this.decorScene({ p, s: SCENES[p.id], ligne, fil, pause: null, ouverture, carte: true }), mots: {}, notes: {} };
    },

    // Ce qui a été dit reste à l'écran, avec la réponse de la personne
    apresDemande(fiche, p, fil, demande, dit, reponse, ouverture) {
        const suite = [...fil, { moi: false, t: demande }, { moi: true, t: dit }, { moi: false, t: reponse }];
        return { ...fiche, genre: 'dialogue', scene: this.decorElue(p, null, suite, ouverture) };
    },

    faireALaPlace(p, fil, demande, ouverture) {
        p.suffit = true;
        this.changer({ confiance: 4 });
        this.echos[p.zone] = Math.min(5, (this.echos[p.zone] || 0) + 1);
        this.noterErreur('Un mandat ne remplace pas les collègues : on agit avec eux.', 'decider');
        this.annoncer('🗣 Ça se raconte : « Pas besoin de la carte, l’élue s’en charge. »', 'patron');
        return this.apresDemande(this.info('Réglé pour cette fois', 'La personne compte sur l’élue. La convaincre de s’engager sera plus long.'),
            p, fil, demande, '« Laisse, je m’en occupe. »', '« Merci. Avec toi, pas besoin de s’en mêler. »', ouverture);
    },

    yAllerEnsemble(p, fil, demande, ouverture) {
        this.jour += 1;
        p.ecoute = true;
        this.changer({ confiance: 2 });
        return this.apresDemande(this.info('À plusieurs', 'Deux collègues que ça touche iront avec vous. Ce qui se fait à plusieurs reste acquis.'),
            p, fil, demande, '« On y va ensemble, avec les autres que ça touche. »', '« Bon. J’en parle à deux qui sont dans le même cas. »', ouverture);
    }
};
