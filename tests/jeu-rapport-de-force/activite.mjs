// Ce que le suivi dit des parties lancées : combien, dans quels modes, et si la personne rejoue.
const { MODES, resumer } = await import('../../jeu-rapport-de-force/js/activite.js');
let echecs = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) echecs++; };

const vide = resumer(undefined);
verifier(vide.total === 0 && vide.parties === '—' && vide.modes === '—' && vide.dernier === '—', 'rien de compté encore : des tirets');
verifier(resumer({ entreprise: 1, dernier: 'entreprise', vue: '2d' }).parties === '1', 'une seule partie : le nombre seul');
const r = resumer({ entreprise: 2, ul: 1, dernier: 'ul', vue: '3d' });
verifier(r.total === 3 && r.parties === '3 (rejoue)', `plusieurs parties : on voit qu’elle rejoue (${r.parties})`);
verifier(r.modes === 'Entreprise 2 · Union locale 1' && r.dernier === 'Union locale, en 3D', `les modes et le dernier (${r.modes} / ${r.dernier})`);
const h = resumer({ entreprise: 1, hote: 2, dernier: 'entreprise', vue: '2d' });
verifier(h.total === 1 && h.modes === 'Entreprise 1 · A invité des camarades 2', 'inviter des camarades n’ajoute pas de partie');
verifier(resumer({ plusieurs: 1, dernier: 'plusieurs', vue: '2d' }).total === 1, 'rejoindre un·e camarade est une partie');
const sale = resumer({ entreprise: '<b>', ul: -3, dernier: '<img>', vue: 'x' });
verifier(sale.total === 0 && sale.dernier === '—', 'une valeur étrange ne s’affiche pas');
verifier(Object.keys(MODES).join() === 'entreprise,scenario,ul,ud,sites,plusieurs,hote', 'les modes connus');

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
