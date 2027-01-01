// La récompense quand des collègues prennent leur carte : un badge, des confettis, puis plus rien.
// Elle passe devant les fenêtres sans jamais arrêter un toucher.
const $ = (id) => document.getElementById(id);
const COULEURS = ['#ffd200', '#e3121f', '#ffffff', '#ff5a64', '#ffb37a'];
const DUREE = 2600;
let cumul = 0, minuteur = 0;

export function feter(nombre, total) {
    const ecran = $('recompense');
    // Deux adhésions coup sur coup s'ajoutent
    cumul = ecran.hidden ? nombre : cumul + nombre;
    $('r-titre').textContent = `+${cumul} syndiqué·e${cumul > 1 ? 's' : ''} !`;
    $('r-detail').textContent = `Vous êtes maintenant ${total.toLocaleString('fr-FR')} à la CGT`;
    ecran.querySelector('.r-confettis').replaceChildren(...Array.from({ length: 32 }, (_, i) => {
        const bout = document.createElement('i');
        const angle = (i / 32) * 2 * Math.PI + Math.random() * 0.4, loin = 90 + Math.random() * 150;
        bout.style.setProperty('--x', `${Math.cos(angle) * loin}px`);
        bout.style.setProperty('--y', `${Math.sin(angle) * loin + 60 + Math.random() * 80}px`);
        bout.style.setProperty('--r', `${Math.random() * 900 - 450}deg`);
        bout.style.background = COULEURS[i % COULEURS.length];
        return bout;
    }));
    // Caché puis montré : les animations repartent du début
    ecran.hidden = true;
    void ecran.offsetWidth;
    ecran.hidden = false;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { ecran.hidden = true; }, DUREE);
}
