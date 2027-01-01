// « Installer sur le téléphone » : Android ouvre la fenêtre du navigateur ; sur iPhone, on explique le geste.
const bouton = document.getElementById('b-installer');
const aide = document.getElementById('installer-aide');
const installe = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pomme = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let proposition = null;

if (!installe) {
    bouton.hidden = !pomme;
    addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        proposition = e;
        bouton.hidden = false;
    });
    addEventListener('appinstalled', () => { bouton.hidden = aide.hidden = true; });
    bouton.addEventListener('click', () => {
        if (proposition) {
            proposition.prompt();
            proposition = null; // le navigateur ne la laisse servir qu'une fois
            bouton.hidden = true;
        } else {
            aide.hidden = !aide.hidden;
            if (!aide.hidden) aide.scrollIntoView({ block: 'nearest' });
        }
    });
}
