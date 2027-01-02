// Fond musical dans le style du son cubain, composé ici et fabriqué par le navigateur : aucun
// fichier audio, aucun air repris. Clave 3-2, maracas, congas, basse anticipée, tres, et une
// trompette qui vient un tour sur deux.

export const CROCHE = 60 / 104 / 2; // en secondes ; une mesure compte huit croches

// Les accords : les notes pour le tres, et la fondamentale pour la basse (numéros MIDI)
export const ACCORDS = {
    Am: { notes: [69, 72, 76], basse: 45 },
    Dm: { notes: [69, 74, 77], basse: 38 },
    E7: { notes: [68, 71, 74, 76], basse: 40 },
    C: { notes: [67, 72, 76], basse: 48 },
    G7: { notes: [67, 71, 74, 77], basse: 43 }
};
// Seize mesures : deux fois le thème, le pont, le thème
export const GRILLE = ['Am', 'Dm', 'E7', 'Am', 'Am', 'Dm', 'E7', 'Am', 'C', 'G7', 'E7', 'Am', 'Am', 'Dm', 'E7', 'Am'];

const CLAVE = [[0, 3, 6], [2, 4]];
// Le motif du tres sur deux mesures : [croche, rangs dans l'accord]
const TRES = [[[0, [0, 2]], [2, [1]], [3, [2]], [5, [3]], [7, [1]]], [[1, [2]], [3, [1]], [5, [3]], [7, [2]]]];
// La trompette, sur les huit dernières mesures d'un tour sur deux : [croche, note, durée en croches]
const TROMPETTE = [
    [[0, 76, 3], [3, 79, 3], [6, 76, 2]], [[1, 74, 2], [3, 77, 3], [6, 74, 2]],
    [[0, 71, 3], [3, 74, 2], [5, 76, 3]], [[0, 72, 5]],
    [[3, 69, 1], [4, 72, 1], [5, 76, 3]], [[0, 77, 3], [3, 76, 1], [4, 74, 3]],
    [[1, 71, 2], [3, 68, 2], [5, 71, 2]], [[0, 69, 6]]
];

// Tout ce qui se joue dans la mesure n
export function mesure(n) {
    const rang = n % GRILLE.length, accord = ACCORDS[GRILLE[rang]], suivant = ACCORDS[GRILLE[(n + 1) % GRILLE.length]];
    const jeu = [];
    const ajouter = (t, son, autres = {}) => jeu.push({ t, son, force: 1, ...autres });
    for (const t of CLAVE[n % 2]) ajouter(t, 'clave');
    for (let t = 0; t < 8; t++) ajouter(t, 'maracas', { force: t % 2 ? 1 : 0.5 });
    ajouter(2, 'claque');
    ajouter(6, 'conga');
    ajouter(7, 'conga', { force: 0.8 });
    if (rang >= 8 && rang < 12) for (const t of [0, 2, 4, 6]) ajouter(t, 'cloche', { force: t % 4 ? 0.6 : 1 });
    // La basse attaque en avance : la quinte, puis déjà la fondamentale de l'accord suivant
    ajouter(3, 'basse', { note: accord.basse + 7, duree: 3 });
    ajouter(6, 'basse', { note: suivant.basse, duree: 4 });
    for (const [t, rangs] of TRES[n % 2]) {
        for (const r of rangs) ajouter(t, 'tres', { note: accord.notes[r % accord.notes.length] + (r >= accord.notes.length ? 12 : 0) });
    }
    if (Math.floor(n / GRILLE.length) % 2 === 1 && rang >= 8) {
        for (const [t, note, duree] of TROMPETTE[rang - 8]) ajouter(t, 'trompette', { note, duree });
    }
    return jeu;
}

const hertz = (note) => 440 * 2 ** ((note - 69) / 12);

export class Musique {
    constructor(ctx, vers, bruit) {
        this.ctx = ctx;
        this.vers = vers;
        this.bruit = bruit;
        this.n = 0;
        this.prochaine = 0;
        this.cordes = new Map(); // le son de chaque note du tres, calculé une fois
    }

    // Place toutes les mesures qui commencent avant « jusqua »
    programmer(jusqua) {
        if (this.prochaine < this.ctx.currentTime) this.prochaine = this.ctx.currentTime + 0.05;
        while (this.prochaine < jusqua) {
            for (const e of mesure(this.n)) this[e.son](this.prochaine + e.t * CROCHE, e);
            this.n++;
            this.prochaine += 8 * CROCHE;
        }
    }

    enveloppe(quand, volume, duree, attaque = 0.004) {
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, quand);
        g.gain.exponentialRampToValueAtTime(volume, quand + attaque);
        g.gain.exponentialRampToValueAtTime(0.0001, quand + duree);
        g.connect(this.vers);
        return g;
    }

    ton(type, frequence, quand, duree, vers) {
        const o = this.ctx.createOscillator();
        o.type = type;
        o.frequency.setValueAtTime(frequence, quand);
        o.connect(vers);
        o.start(quand);
        o.stop(quand + duree + 0.05);
        return o;
    }

    souffle(quand, duree, type, frequence, vers) {
        const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter();
        s.buffer = this.bruit;
        f.type = type;
        f.frequency.value = frequence;
        s.connect(f).connect(vers);
        s.start(quand, Math.random());
        s.stop(quand + duree);
    }

    clave(quand) { this.ton('sine', 2450, quand, 0.07, this.enveloppe(quand, 0.16, 0.07, 0.001)); }

    maracas(quand, { force }) { this.souffle(quand, 0.06, 'highpass', 6500, this.enveloppe(quand, 0.07 * force, 0.05, 0.012)); }

    conga(quand, { force }) {
        const o = this.ton('sine', 235, quand, 0.24, this.enveloppe(quand, 0.26 * force, 0.22));
        o.frequency.exponentialRampToValueAtTime(190, quand + 0.08);
    }

    claque(quand) {
        this.ton('sine', 390, quand, 0.07, this.enveloppe(quand, 0.12, 0.07));
        this.souffle(quand, 0.05, 'bandpass', 2200, this.enveloppe(quand, 0.14, 0.045));
    }

    cloche(quand, { force }) {
        const g = this.enveloppe(quand, 0.04 * force, 0.16);
        this.ton('square', 562, quand, 0.16, g);
        this.ton('square', 845, quand, 0.16, g);
    }

    basse(quand, { note, duree }) {
        const long = duree * CROCHE;
        this.ton('triangle', hertz(note), quand, long, this.enveloppe(quand, 0.34, long, 0.012));
        this.ton('sine', hertz(note) * 2, quand, long, this.enveloppe(quand, 0.07, long * 0.6, 0.008));
    }

    // Une corde pincée (méthode de Karplus et Strong)
    corde(frequence) {
        let b = this.cordes.get(frequence);
        if (b) return b;
        const taux = this.ctx.sampleRate, boucle = Math.round(taux / frequence);
        b = this.ctx.createBuffer(1, Math.round(taux * 0.9), taux);
        const d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = i < boucle ? Math.random() * 2 - 1 : 0.498 * (d[i - boucle] + d[i - boucle + 1]);
        this.cordes.set(frequence, b);
        return b;
    }

    tres(quand, { note }) {
        const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
        s.buffer = this.corde(hertz(note));
        g.gain.value = 0.13;
        s.connect(g).connect(this.vers);
        s.start(quand);
    }

    trompette(quand, { note, duree }) {
        const long = duree * CROCHE, f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 1900;
        f.connect(this.enveloppe(quand, 0.075, long, 0.05));
        const o = this.ton('sawtooth', hertz(note), quand, long, f);
        const ampleur = this.ctx.createGain();
        ampleur.gain.value = hertz(note) * 0.008;
        ampleur.connect(o.frequency);
        this.ton('sine', 5.5, quand, long, ampleur);
    }
}
