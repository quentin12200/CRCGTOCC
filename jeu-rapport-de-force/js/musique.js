// Le fond musical : « Verano Sensual », Kevin MacLeod (incompetech.com), licence CC BY 4.0.
// Le crédit est affiché dans les réglages : la licence le demande.

export const FICHIER = new URL('../sons/verano-sensual.mp3', import.meta.url).href;
const VOLUME = 0.2; // bas : la musique reste derrière le jeu

export class Musique {
    constructor(ctx, vers) {
        this.audio = new Audio();
        this.audio.loop = true;
        const volume = ctx.createGain();
        volume.gain.value = VOLUME;
        // Par le moteur audio : sur iPhone, le volume d’un lecteur ne se règle pas
        ctx.createMediaElementSource(this.audio).connect(volume).connect(vers);
        this.demande = false;
    }

    // À appeler souvent, et à chaque toucher : le fichier n’est chargé que si la musique doit jouer
    suivre(voulue) {
        if (!voulue) {
            if (!this.audio.paused) this.audio.pause();
            return;
        }
        if (!this.demande) this.charger();
        else if (this.audio.src && this.audio.paused) this.audio.play().catch(() => {});
    }

    // Chargé en entier : le cache du site ne sait pas servir un son par morceaux
    charger() {
        this.demande = true;
        fetch(FICHIER)
            .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
            .then((b) => { this.audio.src = URL.createObjectURL(b); })
            .catch(() => setTimeout(() => { this.demande = false; }, 30000));
    }
}
