// Les effets de brillance de la vue 2D : sols, vitres et lampadaires. Dessinés sur une toile factice.
import { SOLS_BRILLANTS, dessinerSolBrillant, dessinerEclats, dessinerHalos } from '../../jeu-rapport-de-force/js/brillance.js';

let echecs = 0;
const verifier = (ok, quoi) => { console.log(`${ok ? '✔' : '✘'} ${quoi}`); if (!ok) echecs++; };

// Une toile qui note ce qu'on lui demande, et les nombres qui ne tiennent pas debout
function toile() {
    const faits = [], faux = [];
    const g = new Proxy({}, {
        get: (o, cle) => (cle in o ? o[cle] : (...args) => {
            faits.push(cle);
            if (args.some((a) => typeof a === 'number' && !Number.isFinite(a))) faux.push(cle);
            return { addColorStop() {} };
        }),
        set: (o, cle, v) => { o[cle] = v; return true; }
    });
    return { g, faits, faux };
}
const zoom = 10;
const projeter = (x, y, z) => ({ x: x * zoom, y: z * zoom - y * zoom });
const aLEcran = (x0, z0, x1, z1) => ({ x: x0 * zoom, y: z0 * zoom, l: (x1 - x0) * zoom, h: (z1 - z0) * zoom });
const objet = (quoi, x = 0) => ({ quoi, x0: x, x1: x + 8, z0: 0, z1: 4 });

// ---------- Les sols ----------
{
    const vus = [], { g, faux } = toile();
    const dedans = { x: -30, z: 80 }, quai = { x: 30, z: 90 }, dehors = { x: 0, z: 40 };
    dessinerSolBrillant(g, { projeter, zoom, t: 1, agents: [dedans, quai, dehors], perso: (a) => vus.push(a) });
    verifier(vus.includes(dedans) && vus.includes(quai) && !vus.includes(dehors), 'à l’intérieur, le sol renvoie les personnes ; dehors, non');
    verifier(!faux.length && SOLS_BRILLANTS.length === 2, 'deux sols brillants : l’atelier et l’entrepôt');
}

// ---------- Les éclats sur les vitres ----------
const brille = (c, t) => { const { g, faits, faux } = toile(); dessinerEclats(g, { zoom, t, obstacles: [c], aLEcran }); if (faux.length) verifier(false, `${c.quoi} : nombres corrects`); return faits.includes('fill') || faits.includes('fillRect'); };
const instants = [...Array(140)].map((_, i) => i * 0.1);
for (const quoi of ['immeuble', 'voiture', 'guerite', 'car']) {
    const allume = instants.filter((t) => brille(objet(quoi), t)).length;
    verifier(allume > 0 && allume < instants.length / 3, `${quoi} : un éclat passe de temps en temps`);
}
verifier(instants.every((t) => !brille(objet('mur'), t) && !brille(objet('palette'), t)), 'rien ne brille sur un mur ou une palette');
{
    // Une voiture cachée par un bâtiment : l’éclat ne passe pas par-dessus le toit
    const voiture = objet('voiture'), immeuble = { quoi: 'immeuble', x0: 2, x1: 20, z0: 2, z1: 12 };
    const { g, faits } = toile();
    for (const t of instants) dessinerEclats(g, { zoom, t, obstacles: [voiture, immeuble], aLEcran });
    const seul = toile();
    for (const t of instants) dessinerEclats(seul.g, { zoom, t, obstacles: [immeuble], aLEcran });
    verifier(faits.filter((f) => f === 'fill').length === seul.faits.filter((f) => f === 'fill').length, 'une voiture cachée par un bâtiment ne brille pas au travers');
}

// ---------- Les lampadaires ----------
{
    const halo = (quoi) => { const { g, faits, faux } = toile(); dessinerHalos(g, { zoom, t: 2, obstacles: [objet(quoi)], aLEcran }); return faits.includes('createRadialGradient') && !faux.length; };
    verifier(halo('poteau') && !halo('voiture'), 'seuls les lampadaires ont un halo');
}

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
