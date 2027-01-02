// Les règles de la tournée des établissements : les passages, les conversations, les adhésions,
// le temps, la caisse, le moral des sites, et comment on gagne ou on perd.
// Sans hasard : la sauvegarde est la liste de ce qu’on a fait, et elle se rejoue à l’identique.

import { souligner } from './aide.js';
import { PERSONNES, PARKINGS, DIRECTIONS } from './tournee-donnees.js';
import { SITES } from './sites-donnees.js';

const NOTES = { bon: 1, tiede: 0, froid: -1 };
const HUMEURS = [['fermé', 'fermée'], ['sur la réserve', 'sur la réserve'], ['attentif', 'attentive'], ['ouvert', 'ouverte']];
const ORDRES = [[0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1], [2, 1, 0], [1, 0, 2]];
const RDV = 'Tu veux qu’on se revoie pour parler de l’adhésion ? Je te laisse de l’info sur qui on est.';
const borne = (v) => Math.max(0, Math.min(3, v));

export const SEMAINES = 18; // le temps qu’on a ; chaque trajet prend une semaine
export const FRAIS = 12; // ce que coûte un trajet
export const COTISATION = 3; // ce que rapporte chaque syndiqué·e, chaque semaine
export const MORAL_MAX = 10;
const OUBLI = 4; // passé cette semaine, un site qu’on n’a jamais écouté tombe deux fois plus vite
const ENTENDUS = ['entendu', 'rdv', 'syndique', 'direction'];
const graineDe = (texte) => [...texte].reduce((n, c) => n + c.charCodeAt(0), 0);

export const personne = (id) => PERSONNES.find((p) => p.id === id);

export class Tournee {
    constructor() {
        this.secretaire = 'Rémi';
        this.journal = [];
        this.visites = { clinique: 1, residence: 0, domicile: 0 };
        this.ici = 'clinique';
        this.semaine = 1;
        this.caisse = 60;
        this.moral = { clinique: 7, residence: 6, domicile: 6 };
        this.fini = null; // 'gagne', ou pourquoi on a perdu : 'site', 'caisse', 'delai'
        this.perdu = null; // le site qui a lâché
        this.etats = {}; // id → { quoi, visite }
        this.parkings = {}; // site → { fait, visite }
        this.attendus = new Set();
    }

    visite(site) { return this.visites[site]; }
    etat(id) { return this.etats[id] || { quoi: 'inconnu', visite: 0 }; }
    attendu(id) { return this.attendus.has(id); }

    // Qui est là à ce passage : à l’aide à domicile, les intervenantes sont souvent en tournée
    presents(site) {
        const tour = this.visites[site] % 2 ? 1 : 2;
        return PERSONNES.filter((p) => p.site === site && (!p.tours || p.tours.includes(tour)));
    }

    // A sa carte ; depuis quel passage on se connaît ; un site a-t-il quelqu’un à la direction
    membre(p) { return !!p.syndiquee || ['syndique', 'direction'].includes(this.etat(p.id).quoi); }
    revenu(p) {
        const { quoi, visite } = this.etat(p.id);
        return this.visites[p.site] > (quoi === 'inconnu' ? 1 : visite);
    }
    direction(site) { return PERSONNES.some((p) => p.site === site && this.etat(p.id).quoi === 'direction'); }
    // Syndiqué·e, revu·e, et le site n’a encore personne à la direction
    aSolliciter(p) { return this.membre(p) && this.etat(p.id).quoi !== 'direction' && this.revenu(p) && !this.direction(p.site); }

    // Ce qu’on peut faire avec quelqu’un, à ce passage
    peut(id) {
        const p = personne(id);
        if (this.fini || !p || !this.presents(p.site).includes(p)) return null;
        const { quoi } = this.etat(id);
        if (p.temps && quoi === 'inconnu' && !p.syndiquee) return 'parler';
        // Personne ne porte un site sans les autres : il faut être au moins deux
        if (this.membre(p)) return this.aSolliciter(p) && this.syndiques(p.site) >= 2 ? 'direction' : null;
        // Après un « pas maintenant », un refus ou un rendez-vous pris : il faut repasser
        if (!p.temps || !this.revenu(p)) return null;
        if (quoi === 'revoir' || quoi === 'ferme') return 'parler';
        if (quoi === 'rdv') return 'adhesion';
        return quoi === 'entendu' ? 'proposer' : null;
    }

    // ---------- Ce qu’on a fait, noté dans l’ordre ----------
    aller(site) {
        if (this.fini || !(site in this.visites) || site === this.ici) return false;
        this.semaine++;
        this.caisse += COTISATION * this.syndiquesEnTout() - FRAIS;
        for (const s of Object.keys(this.moral)) {
            if (s === site) { this.remonter(s, 2); continue; }
            // Quelqu’un à la direction retient le site : il ne baisse qu’une semaine sur deux
            if (this.direction(s)) this.remonter(s, this.semaine % 2 ? 0 : -1);
            else this.remonter(s, this.semaine > OUBLI && !this.demandes(s).length ? -2 : -1);
        }
        this.visites[site]++;
        this.ici = site;
        this.journal.push(['aller', site]);
        this.juger();
        return true;
    }

    remonter(site, n) { this.moral[site] = Math.max(0, Math.min(MORAL_MAX, this.moral[site] + n)); }

    juger() {
        const lache = Object.keys(this.moral).find((s) => this.moral[s] <= 0);
        if (lache) { this.fini = 'site'; this.perdu = lache; }
        else if (this.caisse < 0) this.fini = 'caisse';
        else if (this.semaine > SEMAINES) this.fini = 'delai';
        else if (Object.keys(this.moral).every((s) => this.demandes(s).length && this.direction(s))) this.fini = 'gagne';
    }

    noter(quoi, cible, resultat) {
        if (this.fini) return false;
        if (quoi === 'parking') {
            if (!this.parkingOuvert(cible)) return false;
            this.parkings[cible] = { fait: resultat === 'bien', visite: this.visites[cible] };
            if (resultat === 'bien') this.attendus.add(PARKINGS[cible].vers);
        } else {
            const p = personne(cible), peut = p && this.peut(cible);
            const suite = {
                dire: peut === 'parler' && { bien: 'entendu', moyen: 'revoir', mal: 'ferme' }[resultat],
                // Le rendez-vous se propose dans la foulée d’une conversation réussie, ou à un autre passage
                rdv: p && this.etat(cible).quoi === 'entendu' && 'rdv',
                carte: peut === 'adhesion' && { bien: 'syndique', moyen: 'entendu', mal: 'ferme' }[resultat],
                direction: peut === 'direction' && { bien: 'direction', moyen: 'syndique', mal: 'syndique' }[resultat]
            }[quoi];
            if (!suite) return false;
            this.etats[cible] = { quoi: suite, visite: this.visites[p.site] };
            if (quoi !== 'rdv') this.remonter(p.site, { bien: 1, moyen: 0, mal: -1 }[resultat]);
        }
        this.journal.push(resultat ? [quoi, cible, resultat] : [quoi, cible]);
        this.juger();
        return true;
    }

    // ---------- Les conversations en scène ----------
    // Tout échange avec quelqu’un montre son visage et son humeur
    face({ qui, nom, role, elle, caractere, lieu = role, humeur, ligne, fil = [], sousTexte, choix, suite, aide }) {
        return {
            genre: 'dialogue',
            titre: `${nom} — ${role}`,
            texte: ligne,
            sousTexte,
            scene: { qui, nom, lieu, caractere, humeur, elle, dispose: HUMEURS[humeur][elle ? 1 : 0], pause: null, pauseMax: 0, ligne: aide ? souligner(ligne) : ligne, aide, fil, mots: {}, notes: NOTES },
            choix,
            suite
        };
    }

    dire(p, ligne, humeur) {
        return this.face({ qui: p.portrait, nom: p.nom, role: p.role, elle: p.elle, caractere: p.caractere, humeur, ligne, choix: [{ id: 'ok', label: 'Continuer' }], suite: () => null });
    }

    scene({ id, nom, role, portrait, elle, caractere, lieu, temps, humeur, chaleur, conclure, aide }) {
        let rang = 0, dit = '';
        const fil = [];
        const jouer = () => {
            const t = rang, [ligne, ...reponses] = temps[t];
            const choix = ORDRES[(graineDe(id) + t * 2) % ORDRES.length].map((i) => ({ id: ['bon', 'tiede', 'froid'][i], dis: reponses[i] }));
            return this.face({
                qui: portrait, nom, role, elle, caractere, lieu, humeur, ligne, aide, fil: fil.slice(-1),
                sousTexte: dit ? `${this.secretaire} : « ${dit} »` : lieu,
                choix: choix.map((c) => ({ id: c.id, label: `« ${c.dis} »` })),
                suite: ([c]) => {
                    const o = choix.find((x) => x.id === c);
                    if (!o || t !== rang) return null;
                    rang++;
                    chaleur += NOTES[c];
                    humeur = borne(humeur + NOTES[c]);
                    fil.push({ moi: false, t: ligne }, { moi: true, t: o.dis });
                    dit = o.dis;
                    return rang < temps.length ? jouer() : conclure(chaleur, c, humeur);
                }
            });
        };
        return jouer();
    }

    fiche(id) {
        const p = personne(id), peut = this.peut(id);
        if (!p) return null;
        if (peut === 'direction') return this.ficheDirection(p);
        if (!this.fini && this.aSolliciter(p)) return this.dire(p, `« Entrer à la direction ? ${p.elle ? 'Toute seule' : 'Tout seul'}, non. Si on est deux ici, on en reparle. »`, 2);
        if (this.etat(id).quoi === 'direction') return this.dire(p, '« On se voit à la réunion de direction. »', 3);
        if (!p.temps) return this.dire(p, p.mot, p.syndiquee ? 3 : 2);
        if (peut === 'proposer') return this.proposer(p, '« Tu as noté ce que je t’ai dit, la dernière fois ? »', 2);
        const commun = { id: p.id, nom: p.nom, role: p.role, portrait: p.portrait, elle: p.elle, caractere: p.caractere, lieu: p.role };
        if (peut === 'adhesion') {
            return this.scene({
                ...commun, temps: [p.adhesion], humeur: 2, chaleur: 0, aide: 'bon',
                conclure: (_, reponse) => {
                    const resultat = { bon: 'bien', tiede: 'moyen', froid: 'mal' }[reponse];
                    this.noter('carte', p.id, resultat);
                    if (resultat === 'bien') return this.mot('Une adhésion', `${p.nom} prend sa carte. La première réunion sera la sienne aussi.`);
                    if (resultat === 'moyen') return this.mot('Pas encore', `${p.nom} garde le papier. Repropose un rendez-vous à un prochain passage.`);
                    return this.mot('La porte se ferme', `${p.nom} repart au travail. Il faudra du temps, et revenir.`);
                }
            });
        }
        if (peut !== 'parler') return this.dire(p, ...this.attente(id));
        const attendu = this.attendu(id), ferme = this.etat(id).quoi === 'ferme';
        return this.scene({
            ...commun, temps: p.temps, humeur: ferme ? 0 : attendu ? 2 : 1, chaleur: attendu && !ferme ? 1 : 0,
            conclure: (chaleur, _, humeurFinale) => {
                const resultat = chaleur >= 2 ? 'bien' : chaleur >= 0 ? 'moyen' : 'mal';
                this.noter('dire', p.id, resultat);
                if (resultat === 'bien') return this.proposer(p, '« Vous allez vraiment le porter ? »', humeurFinale);
                if (resultat === 'moyen') return this.mot('Pas maintenant', `${p.nom} a du travail. À revoir à un prochain passage.`);
                return this.mot('La porte se ferme', `${p.nom} ne veut plus en parler aujourd’hui.`);
            }
        });
    }

    ficheDirection(p) {
        return this.scene({
            id: p.id, nom: p.nom, role: p.role, portrait: p.portrait, elle: p.elle, lieu: p.role,
            caractere: p.caractere || 'Sa carte est dans sa poche.',
            temps: [DIRECTIONS[p.site]], humeur: 2, chaleur: 0,
            conclure: (_, reponse) => {
                const resultat = { bon: 'bien', tiede: 'moyen', froid: 'mal' }[reponse];
                this.noter('direction', p.id, resultat);
                if (resultat === 'bien') return this.mot('À la direction', `${p.nom} représentera ${SITES[p.site].court} à la direction du syndicat.`);
                if (resultat === 'moyen') return this.mot('Pas encore', `${p.nom} veut réfléchir. Reparle-lui à un prochain passage.`);
                return this.mot('Non', `${p.nom} garde sa carte, mais pas un mandat de plus. Il faudra revenir.`);
            }
        });
    }

    proposer(p, ligne, humeur) {
        if (this.fini) return this.mot('Noté', `${p.nom} : ${p.demande.toLowerCase()}. C’est au cahier.`);
        return this.face({
            qui: p.portrait, nom: p.nom, role: p.role, elle: p.elle, caractere: p.caractere, humeur, ligne,
            lieu: `Noté dans le carnet : ${p.demande.toLowerCase()}.`,
            choix: [{ id: 'rdv', label: `« ${RDV} »` }, { id: 'non', label: 'Ne pas insister pour l’instant' }],
            suite: ([c]) => {
                if (c !== 'rdv' || !this.noter('rdv', p.id)) return null;
                return this.mot('Rendez-vous pris', `${p.nom} prend le papier. Vous en parlerez à ton prochain passage.`);
            }
        });
    }

    // Quand il n’y a rien à faire avec quelqu’un : ce que la personne répond, et son humeur
    attente(id) {
        const { quoi } = this.etat(id);
        if (quoi === 'rdv') return ['« On a dit la prochaine fois. Là, je ne peux pas. »', 2];
        if (quoi === 'syndique') return ['« J’ai la carte ! Dis-moi quand est la réunion. »', 3];
        if (quoi === 'entendu') return ['« Tu as noté ce que je t’ai dit ? Bon. »', 2];
        return ['« Pas maintenant. Repasse une autre fois. »', quoi === 'ferme' ? 0 : 1];
    }

    mot(titre, texte) { return { genre: 'dialogue', titre, texte, choix: [{ id: 'ok', label: 'Continuer' }] }; }

    // ---------- Le parking ----------
    parkingFait(site) { return !!this.parkings[site]?.fait; }
    parkingOuvert(site) {
        const k = this.parkings[site];
        return !this.fini && (!k || (!k.fait && this.visites[site] > k.visite));
    }

    ficheParking(site) {
        if (!this.parkingOuvert(site)) return null;
        const k = PARKINGS[site], vers = personne(k.vers);
        return this.scene({
            id: `parking-${site}`, nom: k.nom, role: 'sur le parking', portrait: k.portrait, elle: k.elle, caractere: k.caractere, lieu: 'Sur le parking',
            temps: k.temps, humeur: 1, chaleur: 0,
            conclure: (chaleur) => {
                const resultat = chaleur >= 1 ? 'bien' : 'rate';
                this.noter('parking', site, resultat);
                return resultat === 'bien'
                    ? this.mot('Une piste', `${vers.nom} saura que tu viens de bonne part.`)
                    : this.mot('La portière claque', `${k.nom} démarre. Ce sera pour un autre passage.`);
            }
        });
    }

    // ---------- Le carnet ----------
    demandes(site) {
        return PERSONNES.filter((p) => p.site === site && p.demande && ENTENDUS.includes(this.etat(p.id).quoi)).map((p) => p.demande);
    }

    syndiques(site) { return PERSONNES.filter((p) => p.site === site && this.membre(p)).length; }
    syndiquesEnTout() { return PERSONNES.filter((p) => this.membre(p)).length; }

    // Où l’on en est, sur le site où l’on se trouve
    tableau() {
        const sites = Object.keys(this.moral), n = this.syndiques(this.ici);
        return [
            `Semaine ${Math.min(this.semaine, SEMAINES)} sur ${SEMAINES} · Caisse : ${this.caisse} €`,
            `Ici : moral ${this.moral[this.ici]}/${MORAL_MAX} · ${n} syndiqué·e${n > 1 ? 's' : ''}`,
            `Cahier : ${sites.filter((s) => this.demandes(s).length).length} sur 3 · Direction : ${sites.filter((s) => this.direction(s)).length} sur 3`
        ].join('\n');
    }

    resumeDe(site) {
        const n = this.syndiques(site);
        return `moral ${this.moral[site]}/${MORAL_MAX} · ${n} syndiqué·e${n > 1 ? 's' : ''} · cahier ${this.demandes(site).length ? '✔' : '—'} · direction ${this.direction(site) ? '✔' : '—'}`;
    }

    // ---------- La fin ----------
    bilan() {
        if (!this.fini) return null;
        const [titre, texte] = {
            gagne: ['Le syndicat tient sur les trois sites', 'Un cahier revendicatif commun, et quelqu’un de chaque établissement à la direction. Tu n’es plus seul·e à faire la route.'],
            site: [`Plus personne ne vous attend : ${SITES[this.perdu]?.court}`, 'Trop longtemps sans passer. Un syndicat qu’on ne voit pas n’existe plus.'],
            caisse: ['La caisse est vide', 'Plus de quoi prendre la route. Ce sont les cotisations qui paient les trajets.'],
            delai: ['Le temps est passé', `${SEMAINES} semaines, et le syndicat ne tient pas encore partout.`]
        }[this.fini];
        return {
            genre: 'fin', titre, texte,
            lignes: Object.keys(this.moral).map((s) => ({ nom: `${SITES[s].court} — ${this.syndiques(s)} syndiqué·es${this.direction(s) ? ', à la direction' : ''}`, texte: this.demandes(s).join(' · ') || 'Rien au cahier pour ce site.' })),
            choix: [{ id: 'recommencer', label: 'Recommencer' }, { id: 'ok', label: 'Voir le lieu' }],
            suite: () => null
        };
    }

    exporter() { return { journal: this.journal.map((e) => [...e]) }; }

    static restaurer(donnees) {
        const t = new Tournee();
        for (const [quoi, cible, resultat] of donnees.journal) {
            const ok = quoi === 'aller' ? t.aller(cible) : t.noter(quoi, cible, resultat);
            if (!ok) throw new Error('sauvegarde illisible');
        }
        return t;
    }
}
