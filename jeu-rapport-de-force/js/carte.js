// La carte du territoire : l’union locale ou départementale en 2D. Les calculs sont purs (les tests
// les lisent sans écran) ; rien n’est touché à l’écran à l’import.

// Où se place une demande : sur son syndicat, sinon sur l’entreprise qu’elle concerne,
// sinon sur le bâtiment de l’union
export const lieuDe = (demande, plan) => [demande.syndicat, demande.entreprise].find((id) => plan.bases[id]) || 'maison';

// Ce que la carte montre à chaque endroit
export function reperes(union) {
    const { plan } = union.scenario.lieu;
    const r = Object.fromEntries([...Object.keys(plan.bases), 'maison'].map((id) => [id, { demandes: [], lutte: false, parrainer: false }]));
    for (const d of union.demandes()) {
        const complete = union.scenario.demandes.find((x) => x.id === d.id);
        const lieu = r[lieuDe(complete, plan)];
        if (!d.faite) lieu.demandes.push(d);
        if (complete.lutte) lieu.lutte = true;
    }
    if (plan.parrainer) for (const e of union.entreprises) if (e.niveau < 2) r[e.id].parrainer = true;
    return r;
}

const croise = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

// Chaque boîte (centre souhaité, largeur, hauteur) va à la place libre la plus proche : aucune n’en
// cache une autre ni ne passe sous un obstacle. Elles sont posées de haut en bas, ce qui les range
// sans laisser de trous. Sans place libre, une boîte reste où on la voulait
export function disposer(boites, zone, obstacles = []) {
    const prises = [...obstacles], places = [];
    const ordre = [...boites.keys()].sort((a, b) => boites[a].y - boites[b].y || boites[a].x - boites[b].x);
    for (const i of ordre) {
        const { x, y, l, h } = boites[i];
        const borne = (v, min, max) => Math.max(min, Math.min(max, v));
        let mieux = null;
        for (let cy = zone.y0 + h / 2; cy <= zone.y1 - h / 2; cy += 4) {
            for (let cx = zone.x0 + l / 2; cx <= zone.x1 - l / 2; cx += 4) {
                const ecart = (cx - x) ** 2 + (cy - y) ** 2;
                if (mieux && ecart >= mieux.ecart) continue;
                const boite = { x0: cx - l / 2, x1: cx + l / 2, y0: cy - h / 2, y1: cy + h / 2 };
                if (!prises.some((p) => croise(boite, p))) mieux = { cx, cy, ecart, boite };
            }
        }
        if (mieux) prises.push(mieux.boite);
        places[i] = mieux ? { x: mieux.cx, y: mieux.cy }
            : { x: borne(x, zone.x0 + l / 2, zone.x1 - l / 2), y: borne(y, zone.y0 + h / 2, zone.y1 - h / 2) };
    }
    return places;
}

// ---------- L’écran ----------
const el = (balise, classe, texte) => Object.assign(document.createElement(balise), classe ? { className: classe } : {}, texte === undefined ? {} : { textContent: texte });
// La rivière et les grandes rues, aux mêmes endroits que sur le plan au mur du local
const FOND = '<svg viewBox="0 0 1024 600" preserveAspectRatio="none" aria-hidden="true">'
    + '<path class="riviere" d="M0 340 C260 250 520 420 1024 330"/>'
    + '<path class="rues" d="M0 190L1024 180M330 0L440 600M760 0L720 600M0 450L1024 440"/></svg>';
export const AUTONOMIE = ['fragile', 'a besoin d’aide', 'tient debout'];
// Ce qui passe devant la carte : aucun lieu ne doit se trouver dessous
const DEVANT = '#hud .barre, #objectifs, .outils button, .commandes > button, #carte-legende';

export function creerCarte({ racine, scenario, toucher }) {
    const { plan } = scenario.lieu;
    const maison = scenario.vue === 'ud' ? 'Union départementale' : 'Union locale';
    const legende = el('p', '', `${plan.legende}${plan.parrainer ? '   ✊ en lutte   🤝 à parrainer' : ''}`);
    legende.id = 'carte-legende';
    racine.innerHTML = FOND;
    racine.append(legende);
    const lieux = new Map([...Object.entries(plan.bases), ['maison', [512, 545, maison]]].map(([id, [x, y, nom]]) => {
        const b = el('button', 'lieu');
        b.type = 'button';
        b.dataset.lieu = id;
        const rond = el('i'), titre = el('span', 'nom', nom), appel = el('span', 'appel');
        b.append(rond, titre, appel);
        b.addEventListener('click', () => { b.blur(); toucher(id); });
        racine.append(b);
        return [id, { b, x, y, nom, rond, titre, appel }];
    }));

    let cle = '';
    function maj(union) {
        if (racine.hidden) return;
        const r = reperes(union);
        const etat = [...lieux.keys()].map((id) => {
            const s = union.syndicats.find((x) => x.id === id), e = union.entreprises.find((x) => x.id === id);
            const forme = s ? `syndicat a${Math.min(2, s.autonomie)}` : e ? `entreprise n${e.niveau}` : 'maison';
            const texte = s ? AUTONOMIE[Math.min(2, s.autonomie)] : e ? scenario.niveaux[e.niveau] : '';
            return [id, forme, texte, r[id].demandes.map((d) => d.qui), r[id].lutte, r[id].parrainer];
        });
        const devant = [...document.querySelectorAll(DEVANT)].map((x) => x.getBoundingClientRect()).filter((x) => x.width)
            .map((x) => ({ x0: x.left - 2, x1: x.right + 2, y0: x.top - 2, y1: x.bottom + 2 }));
        const nouvelle = JSON.stringify([etat, devant, window.innerWidth, window.innerHeight]);
        if (nouvelle === cle) return;
        cle = nouvelle;
        for (const [id, forme, texte, qui, lutte, parrainer] of etat) {
            const l = lieux.get(id);
            l.b.className = `lieu ${forme}${qui.length ? ' appelle' : ''}`;
            l.titre.textContent = `${lutte ? '✊ ' : ''}${parrainer ? '🤝 ' : ''}${l.nom}`;
            l.appel.textContent = qui.length ? `! ${qui.length > 1 ? qui.length : qui[0]}` : '';
            l.b.setAttribute('aria-label', [l.nom, texte, lutte && 'en lutte', parrainer && 'à parrainer',
                qui.length && `appel de ${qui.join(', ')}`].filter(Boolean).join(', '));
        }
        const haut = document.querySelector('#hud .barre:not([hidden])')?.getBoundingClientRect().bottom || 0;
        const zone = { x0: 4, x1: window.innerWidth - 4, y0: haut + 2, y1: window.innerHeight - 4 };
        const boites = [...lieux.values()].map((l) => ({
            x: zone.x0 + l.x / 1024 * (zone.x1 - zone.x0), y: zone.y0 + l.y / 600 * (zone.y1 - zone.y0),
            l: l.b.offsetWidth + 2, h: l.b.offsetHeight + 2
        }));
        const posees = disposer(boites, zone, devant);
        [...lieux.values()].forEach((l, i) => Object.assign(l.b.style, { left: `${posees[i].x}px`, top: `${posees[i].y}px` }));
    }

    return {
        montrer(oui) { racine.hidden = !oui; cle = ''; },
        maj
    };
}
