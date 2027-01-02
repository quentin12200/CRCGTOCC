// Les tirets rouges sont sur toutes les conversations : dans ce qu'on nous dit, un passage souligné
// éclaire la bonne réponse, sans rien retirer ni compter autrement.
import { Partie, hasard } from '../../jeu-rapport-de-force/js/jeu.js';
import { SITUATIONS, dialogueSituation, collegue } from '../../jeu-rapport-de-force/js/situations.js';
import { faceAFace } from '../../jeu-rapport-de-force/js/face.js';
import { bonne } from '../../jeu-rapport-de-force/js/bravo.js';
import { aiderFiche } from '../../jeu-rapport-de-force/js/aide.js';
import { Union } from '../../jeu-rapport-de-force/js/ul.js';
import { SCENARIO_UD } from '../../jeu-rapport-de-force/js/ud-donnees.js';

let fautes = 0;
const verifier = (vrai, texte) => { console.log(`${vrai ? '✔' : '✘'} ${texte}`); if (!vrai) fautes++; };

// La fenêtre telle qu'elle s'affiche : un passage souligné, qui mène à une bonne réponse de la liste
const soulignee = (f) => {
    const g = aiderFiche(f, bonne), id = g.eclaire || g.scene?.aide, texte = g.scene?.ligne || g.texte;
    return /\{[^{}|]*\|[^{}]+\}/.test(texte) && (!id || g.choix.some((c) => c.id === id && bonne(c)));
};
const avecBonne = (f) => f.choix.find(bonne).id;

// Les situations, à leurs trois temps
const sans = [];
for (const s of SITUATIONS) {
    let f = faceAFace(dialogueSituation(s, { ordre: (l) => l, conclure: () => null }), collegue(s));
    for (let temps = 1; f; temps++) {
        if (!soulignee(f)) sans.push(`${s.id}/${temps}`);
        f = f.suite([avecBonne(f)]);
    }
}
verifier(!sans.length, `les ${SITUATIONS.length} situations ont leurs tirets aux trois temps ${sans.slice(0, 5).join(', ')}`);

const partie = () => { const p = new Partie(hasard(7)); p.adherents = 20; p.faits.section = true; return p; };

// Le chef réunit tout le monde, puis revient à la charge
{
    const p = partie(), f = p.reunionChef();
    verifier(soulignee(f), 'le chef qui réunit tout le monde : tirets');
    verifier(soulignee(f.suite(['faits'])), 'le chef qui revient à la charge : tirets');
}

// Face au chef qui s'en prend à quelqu'un : sa réplique se joue face à face
{
    const p = partie();
    p.incident = { id: 'karim' };
    const f = p.faceAuChef().suite(['calme']);
    verifier(!!f.scene && f.scene.qui === 'chef', 'le chef qui ne cède pas a son visage');
    verifier(soulignee(f), 'le chef qui ne cède pas : tirets');
    verifier(!f.choix.some((c) => c.id === 'partir'), 'reculer ne se distingue pas des autres réponses');
}

// Les sympathisant·es, à leurs trois temps
{
    const p = partie();
    Object.assign(p, { niveau: 2, interne: p.adherents + 6 });
    p.reperer('nouvelles');
    let f = p.ficheSympathisant(p.reperes[0].id);
    const vus = [];
    for (let i = 0; i < 3; i++) { vus.push(soulignee(f)); f = f.suite(['chaud']); }
    verifier(vus.every(Boolean), `les sympathisant·es : tirets aux trois temps (${vus.join(' ')})`);
}

// Les événements, en simple fenêtre : le passage à toucher est dans le texte
{
    const p = partie();
    Object.assign(p.faits, { elus: 3 });
    const evenements = p.evenements();
    const sans = Object.keys(evenements).filter((nom) => {
        const f = evenements[nom].fiche();
        return f && f.choix.length > 1 && !soulignee(f);
    });
    verifier(!sans.length, `les événements ont leurs tirets ${sans.join(', ')}`);
    const f = { genre: 'action', titre: 't', texte: 'Que fait-on ?', choix: [{ id: 'a', label: 'a' }, { id: 'b', label: 'b' }] };
    verifier(aiderFiche(f, bonne) === f, 'pas de tiret quand aucune réponse n’est la bonne : on n’en invente pas');
}

// L’union locale et l’union départementale : demandes, bureaux et permanences
for (const [nom, scenario] of [['l’union locale', undefined], ['l’union départementale', SCENARIO_UD]]) {
    const u = new Union(scenario);
    const sans = u.scenario.demandes.filter((d) => !soulignee(u.fiche(d.id))).map((d) => d.id);
    verifier(!sans.length, `${nom} : les ${u.scenario.demandes.length} demandes ont leurs tirets ${sans.join(', ')}`);
}

// Une conversation qui a déjà ses mots soulignés n'en reçoit pas un de plus
{
    const f = { scene: { ligne: '« J’ai {peur|peur} du chef. »', mots: { peur: 'x' } }, choix: [{ id: 'bon', label: 'a' }] };
    verifier(aiderFiche(f, bonne) === f, 'rien de plus quand un mot est déjà souligné');
}

process.exit(fautes ? 1 : 0);
