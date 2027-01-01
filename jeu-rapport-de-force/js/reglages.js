// Réglages de l'écran, mémorisés sur l'appareil et partagés par les deux points de vue.

export const tactile = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
export const modeste = tactile || Math.min(window.innerWidth, window.innerHeight) < 600 || (navigator.hardwareConcurrency || 8) <= 4;

export const reglages = { reflets: true, flou: true, halo: true, ombres: !modeste, pluie: true, particules: true, fine: !modeste, son: true, persos: true, plan: true, role: 'remi' };
try {
    const gardes = JSON.parse(localStorage.getItem('rapport-de-force') || '{}');
    // Quand le jeu s’ouvrait en 3D, ce réglage était gardé sans avoir été choisi : seul un vrai choix compte
    if (!gardes.vueChoisie) delete gardes.plan;
    Object.assign(reglages, gardes);
} catch { /* stockage indisponible */ }
export const memoriser = () => { try { localStorage.setItem('rapport-de-force', JSON.stringify(reglages)); } catch { /* idem */ } };

// La 2D ou la 3D : un choix de la personne, gardé, et le même pour tous les points de vue
export function choisirVue(plat) {
    reglages.plan = plat;
    reglages.vueChoisie = true;
    memoriser();
}
export function nommerBoutonsVue() {
    const plat = reglages.plan;
    for (const b of document.querySelectorAll('.b-vue')) {
        b.textContent = b.id === 'b-vue' ? (plat ? '3D' : '2D') : (plat ? '🏙️ Jouer en vue 3D' : '🗺 Jouer en vue plan');
    }
}
