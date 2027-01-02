// Les règles d’une union locale ou départementale, selon le scénario. Aucun accès à l’écran : ce module se teste seul.
// La partie tient dans un journal des décisions : la rejouer redonne le même état.

import { SCENARIO_UL } from './ul-donnees.js';
import { situation, collegue, dialogueSituation, bilanSituation } from './situations.js';
import { faceAFace } from './face.js';
import { LOCAUX } from './locaux-donnees.js';

const DEBOUT = 2;
const NOTES = { bon: 1, tiede: 0, froid: -1 };
const HUMEURS = [['fermé', 'fermée'], ['sur la réserve', 'sur la réserve'], ['attentif', 'attentive'], ['ouvert', 'ouverte']];
const ORDRES = [[0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1], [2, 1, 0], [1, 0, 2]];
const AIDES_MAX = 3;

export class Union {
    constructor(scenario = SCENARIO_UL) {
        this.scenario = scenario;
        this.syndicats = scenario.syndicats.map((s) => ({ ...s, depart: s.autonomie }));
        this.entreprises = scenario.entreprises.map((e) => ({ ...e, niveau: 0 }));
        this.semaine = 1;
        this.fini = false;
        this.choix = {}; // demande → option retenue
        this.journal = [];
        this.points = 0; // ce que les actions ont changé au rapport de force
        this.aide = 0; // camarades venus s’ajouter
        this.depenses = 0;
        this.isoles = 0; // cartes prises hors d’un syndicat
        this.disponibles = scenario.camarades; // fixé pour la semaine : un renfort arrive la suivante
        this.rapportDebut = scenario.rapportDepart;
        this.annonces = new Set();
        this.depuis = 1; // à partir de quand les bureaux ont leurs sujets (les anciennes parties en ont moins)
    }

    syndicat(id) { return this.syndicats.find((s) => s.id === id); }

    get adherents() { return this.syndicats.reduce((n, s) => n + s.adherents, this.isoles); }
    get debout() { return this.syndicats.filter((s) => s.autonomie >= DEBOUT).length; }
    get implantations() { return this.entreprises.filter((e) => e.niveau >= 2).length; }
    // Les syndicats qu’on a aidés à tenir debout viennent à leur tour aider les autres
    get renforts() { return this.syndicats.filter((s) => s.depart < DEBOUT && s.autonomie >= DEBOUT).length; }
    get libres() { return this.disponibles - this.depenses; }

    get rapport() {
        const departAdherents = this.scenario.syndicats.reduce((n, s) => n + s.adherents, 0);
        const departDebout = this.scenario.syndicats.filter((s) => s.autonomie >= DEBOUT).length;
        const r = this.scenario.rapportDepart + (this.adherents - departAdherents) / this.scenario.cartesParPoint + 3 * (this.debout - departDebout) + 6 * this.implantations + this.points;
        return Math.max(0, Math.min(100, Math.round(r)));
    }

    // Les demandes de la semaine en cours
    demandes() {
        if (this.fini) return [];
        return this.scenario.demandes.filter((d) => d.semaine === this.semaine && (!d.bureau || d.semaine >= this.depuis) && (!d.si || d.si(this.choix)))
            .map((d) => ({ id: d.id, qui: d.qui, de: d.de, titre: d.titre, permanence: !!d.permanence, faite: this.choix[d.id] || null }));
    }

    enAttente() { return this.demandes().filter((d) => !d.faite); }

    decider(id, option) {
        const d = this.scenario.demandes.find((x) => x.id === id);
        if (this.fini || !d || this.choix[id] || !this.demandes().some((x) => x.id === id)) return false;
        const c = d.choix.find((x) => x.id === option);
        if (!c || c.cout > this.libres) return false;
        this.depenses += c.cout;
        this.choix[id] = option;
        this.appliquer(d, c);
        this.journal.push([id, option]);
        return true;
    }

    appliquer(d, e) {
        const s = d.syndicat && this.syndicat(d.syndicat);
        if (s) {
            s.adherents = Math.max(0, s.adherents + (e.adherents || 0));
            s.autonomie = Math.min(3, s.autonomie + (e.autonomie || 0));
        } else this.isoles += e.adherents || 0;
        for (const [id, niveau] of Object.entries(e.implanter || {})) this.entreprises.find((x) => x.id === id).niveau = niveau;
        this.points += e.rapport || 0;
        this.aide += e.aide || 0;
    }

    // La fiche d’une demande, avec ce qu’on peut encore y mettre
    fiche(id) {
        const d = this.scenario.demandes.find((x) => x.id === id);
        if (d.situation) return this.ficheSituation(d);
        if (d.bureau) return this.ficheBureau(d);
        const libres = this.libres;
        // Les tirets rouges vont à la réponse qui construit le plus
        const apport = (c) => 2 * (c.rapport || 0) + (c.adherents || 0) + (c.aide || 0) + (c.autonomie || 0) + Object.values(c.implanter || {}).reduce((n, v) => n + v, 0);
        const plus = Math.max(...d.choix.map(apport));
        const attendue = plus > 0 ? d.choix.find((c) => apport(c) === plus).id : null;
        return {
            genre: 'demande',
            titre: d.titre,
            texte: d.texte,
            sousTexte: `${d.qui} · ${d.de}\nCamarades encore libres ${this.scenario.periode.cette} : ${libres} sur ${this.disponibles}.`,
            choix: d.choix.map((c) => ({
                id: c.id,
                bon: c.id === attendue,
                label: `${c.label} (${c.cout} camarade${c.cout > 1 ? 's' : ''})`,
                detail: c.detail,
                bloque: c.cout > libres ? `Plus assez de camarades libres ${this.scenario.periode.cette}.` : undefined
            })).concat({ id: 'attendre', label: 'Voir d’abord les autres demandes' }),
            suite: ([choisi]) => { if (choisi !== 'attendre') this.decider(id, choisi); return null; }
        };
    }

    // Une situation à la permanence : trois temps, et le résultat s’écrit comme une autre décision
    ficheSituation(d) {
        const s = situation(d.id);
        // Sans hasard, pour rejouer à l’identique : les réponses tournent d’un temps à l’autre
        let tour = d.semaine + s.qui.length;
        return faceAFace(dialogueSituation(s, {
            ordre: (liste) => { const k = tour++ % liste.length; return [...liste.slice(k), ...liste.slice(0, k)]; },
            conclure: (bons, manques) => {
                const resultat = bons === 3 ? 'bien' : bons === 2 ? 'moyen' : 'mal';
                if (!this.decider(d.id, resultat)) return { genre: 'dialogue', titre: 'Déjà fait', texte: '', choix: [{ id: 'ok', label: 'Continuer' }] };
                const titre = bons === 3 ? `${s.qui} n’est plus seul·e` : bons === 2 ? 'Un premier pas' : 'Une occasion manquée';
                return bilanSituation(s, titre, d.choix.find((c) => c.id === resultat).suite, manques);
            }
        }), collegue(s));
    }

    // Dans un bureau, face à face : la personne s’ouvre ou se ferme au fil des trois temps
    ficheBureau(d) {
        const qui = LOCAUX[this.scenario.vue].places[d.qui];
        let temps = 0, humeur = 1, chaleur = 0, dit = '';
        const fil = [];
        // Sans hasard, pour que la partie se rejoue à l’identique : la place des réponses change d’un temps à l’autre
        const graine = [...d.id].reduce((n, c) => n + c.charCodeAt(0), 0);
        const jouer = () => {
            const rang = temps, { ligne, reponses } = d.temps[rang];
            const choix = ORDRES[(graine + rang * 2) % ORDRES.length].map((i) => ({ id: ['bon', 'tiede', 'froid'][i], dis: reponses[i] }));
            return {
                genre: 'dialogue',
                titre: `${d.qui} — ${qui.role}`,
                texte: ligne,
                sousTexte: dit ? `Rémi : « ${dit} »` : d.titre,
                scene: {
                    qui: qui.portrait, nom: d.qui, lieu: d.titre, caractere: d.caractere,
                    humeur, elle: qui.elle, dispose: HUMEURS[humeur][qui.elle ? 1 : 0],
                    pause: null, pauseMax: 0, ligne, fil: fil.slice(-1), mots: {}, notes: NOTES
                },
                choix: choix.map((c) => ({ id: c.id, label: `« ${c.dis} »` })),
                suite: ([c]) => {
                    const o = choix.find((x) => x.id === c);
                    if (!o || rang !== temps || this.choix[d.id]) return null;
                    temps++;
                    chaleur += NOTES[c];
                    humeur = Math.max(0, Math.min(3, humeur + NOTES[c]));
                    fil.push({ moi: false, t: ligne }, { moi: true, t: o.dis });
                    dit = o.dis;
                    if (temps < d.temps.length) return jouer();
                    if (chaleur >= 2) return this.proposerBureau(d);
                    return this.conclureBureau(d, chaleur >= 0 ? 'moyen' : 'mal');
                }
            };
        };
        return jouer();
    }

    // La conversation a pris : reste à savoir si quelqu’un la porte
    proposerBureau(d) {
        const { cette } = this.scenario.periode, cout = d.choix[0].cout;
        return {
            genre: 'dialogue',
            titre: `${d.qui} est partant·e`,
            texte: 'La discussion a débouché sur une idée. Elle n’avancera que si quelqu’un la porte.',
            sousTexte: `Camarades encore libres ${cette} : ${this.libres} sur ${this.disponibles}.`,
            choix: [
                { id: 'bien', label: `Un·e camarade s’en charge (${cout} camarade)`, bloque: cout > this.libres ? `Plus assez de camarades libres ${cette}.` : undefined },
                { id: 'moyen', label: 'Pas maintenant : on garde les camarades' }
            ],
            suite: ([c]) => this.conclureBureau(d, c)
        };
    }

    conclureBureau(d, resultat) {
        if (!this.decider(d.id, resultat)) return null;
        const c = d.choix.find((x) => x.id === resultat);
        return {
            genre: 'dialogue',
            titre: resultat === 'bien' ? 'C’est lancé' : resultat === 'moyen' ? 'Pour plus tard' : 'La porte se ferme',
            texte: c.suite,
            sousTexte: `À retenir : ${d.apprend}`,
            choix: [{ id: 'ok', label: 'Continuer' }]
        };
    }

    // Fin de semaine : ce qui est resté sans réponse, et ce que les choix ont donné
    clore() {
        if (this.fini) return null;
        const avant = this.rapportDebut;
        const lignes = [];
        for (const d of this.demandes()) {
            const demande = this.scenario.demandes.find((x) => x.id === d.id);
            if (d.faite) lignes.push({ nom: d.qui, texte: demande.choix.find((c) => c.id === d.faite).suite });
            else {
                this.appliquer(demande, demande.report);
                lignes.push({ nom: d.qui, texte: demande.report.suite });
            }
        }
        const nouveaux = this.syndicats.filter((s) => s.depart < DEBOUT && s.autonomie >= DEBOUT && !this.annonces.has(s.id));
        for (const s of nouveaux) {
            this.annonces.add(s.id);
            lignes.push({ nom: s.nom, texte: this.scenario.nouveauDebout });
        }
        const semaine = this.semaine;
        this.journal.push(['clore']);
        this.depenses = 0;
        this.rapportDebut = this.rapport;
        if (semaine >= this.scenario.semaines) this.fini = true;
        else {
            this.semaine++;
            this.disponibles = this.scenario.camarades + Math.min(AIDES_MAX, this.renforts + this.aide);
        }
        return {
            genre: 'bilan',
            etiquette: this.scenario.periode.le.replace(/^l/, 'L'),
            titre: `${this.scenario.periode.nom} ${semaine} : ce qui s’est passé`,
            texte: '',
            lignes,
            sousTexte: `Rapport de force ${this.scenario.ou} : ${avant} % → ${this.rapport} %.`
        };
    }

    // L’état du territoire, pour le plan au mur
    territoire() {
        const etat = (s) => (s.autonomie >= DEBOUT ? 'tient debout' : s.autonomie === 1 ? 'a encore besoin d’aide' : 'fragile');
        return {
            genre: 'plan',
            ...this.scenario.territoire(this),
            lignes: this.syndicats.map((s) => ({ nom: s.nom, texte: `${s.adherents} syndiqué·es · ${etat(s)}` }))
                .concat(this.entreprises.map((e) => ({ nom: e.nom, texte: this.scenario.niveaux[e.niveau] }))),
            choix: [{ id: 'ok', label: 'Revenir au local' }]
        };
    }

    congres() {
        // Ce qui compte au congrès : celles et ceux qui tiennent seuls désormais, et les bases nouvelles
        const c = this.scenario.congres;
        const gagne = this.renforts + this.implantations;
        const k = gagne >= c.seuils[0] ? 0 : gagne >= c.seuils[1] ? 1 : 2;
        const depart = this.scenario.syndicats;
        return {
            genre: 'congres',
            etiquette: c.etiquette,
            titre: `Le congrès : ${c.titres[k].toLowerCase()}`,
            texte: c.textes[k],
            lignes: [
                { nom: 'Syndiqué·es', texte: `${depart.reduce((n, s) => n + s.adherents, 0)} → ${this.adherents}` },
                { nom: c.debout, texte: `${depart.filter((s) => s.autonomie >= DEBOUT).length} → ${this.debout} sur ${this.syndicats.length}` },
                { nom: c.bases, texte: `${this.implantations} sur ${this.entreprises.length} ${c.basesSur}` },
                { nom: 'Rapport de force', texte: `${this.scenario.rapportDepart} % → ${this.rapport} %` }
            ]
        };
    }

    exporter() { return { journal: this.journal.map((e) => [...e]), depuis: this.depuis }; }

    static restaurer(donnees, scenario) {
        const u = new Union(scenario);
        // Une partie d’avant les bureaux : leurs sujets commencent à la période en cours
        u.depuis = donnees.depuis ?? donnees.journal.filter(([id]) => id === 'clore').length + 1;
        for (const [id, option] of donnees.journal) {
            const ok = id === 'clore' ? !!u.clore() : u.decider(id, option);
            if (!ok) throw new Error('sauvegarde illisible');
        }
        return u;
    }
}
