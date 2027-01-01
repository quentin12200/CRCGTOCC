// La retenue sur salaire après la première assemblée : ce qu'on peut faire dépend du nombre.
import { Partie } from '../../jeu-rapport-de-force/js/jeu.js';

let echecs = 0;
const verifier = (ok, quoi) => { console.log(`${ok ? '✔' : '✘'} ${quoi}`); if (!ok) echecs++; };

function partie(adherents) {
    const p = new Partie(6);
    Object.assign(p, { niveau: 2, interne: 40, adherents, confiance: 60 });
    p.faits.section = true;
    // Les autres événements attendent : on ne regarde que celui-ci
    const calmer = () => Object.assign(p, { prochaineReunion: 999, prochainIncident: 999, prochainEvenement: 999, prochaineSection: 999, prochaineSituation: 999, prochaineDemande: 999 });
    calmer();
    const attendre = (s) => { for (let i = 0; i < s * 2; i++) { calmer(); p.avancer(0.5); } calmer(); };
    return { p, attendre };
}
const ag = (p, point = 'bilan') => p.a_ag().suite([point]);

{
    const { p, attendre } = partie(8);
    attendre(60);
    verifier(!p.retenuePrete(), 'sans assemblée, aucune retenue');
    ag(p, 'non');
    attendre(60);
    verifier(!p.retenuePrete(), 'une assemblée levée aussitôt ne compte pas');
    ag(p);
    verifier(!p.retenuePrete(), 'la retenue n’arrive pas tout de suite');
    attendre(40);
    verifier(p.retenuePrete() && p.evenementPret(), 'un peu après la première assemblée, la direction retient l’heure');
    const avant = p.confiance;
    const f = p.evenement();
    const [bureau, cahier] = ['bureau', 'cahier'].map((id) => f.choix.find((c) => c.id === id));
    verifier(f.genre === 'patron' && f.titre.includes('retient') && p.confiance < avant, 'c’est un coup du patron, et la confiance en souffre');
    verifier(bureau.bloque?.includes('8/20') && !cahier.bloque, 'petit syndicat : pas encore le bureau du patron, mais le cahier');
    f.suite(['bureau']);
    verifier(!p.retenue.regle, 'un choix fermé ne fait rien');
    p.evenement('aucun');
    const r = p.ficheRetenue().suite(['cahier']);
    verifier(p.retenue.regle === 'cahier' && r.texte.includes('cahier'), 'le remboursement est noté pour le cahier revendicatif');
    p.faits.cahier = ['salaires', 'conditions', 'embauches'];
    verifier(p.noteALaDirection().includes('heures d’assemblée'), 'il est remis à la direction avec le reste du cahier');
    const q = Partie.restaurer(p.exporter());
    verifier(q.retenue?.regle === 'cahier', 'la sauvegarde s’en souvient');
    p.finir('compromis', ['Salaires'], 40);
    verifier(p.fin.lignes.some((l) => l.includes('heures d’assemblée')), 'à l’accord, les heures sont remboursées');
    ag(p);
    attendre(60);
    verifier(!p.retenuePrete(), 'cela n’arrive qu’une fois');
}
{
    const { p, attendre } = partie(24);
    ag(p, 'comptes');
    attendre(40);
    const f = p.evenement();
    verifier(!f.choix.find((c) => c.id === 'bureau').bloque, 'gros syndicat : on peut aller tous au bureau du patron');
    const avant = p.confiance;
    p.effets.length = 0;
    const r = f.suite(['bureau']);
    verifier(p.retenue.regle === 'payee' && p.confiance > avant && r.texte.includes('payées') && p.effets.some((e) => e.type === 'delegation'), 'et les heures sont payées');
    verifier(!p.noteALaDirection().includes('heures'), 'rien de plus à mettre au cahier');
}
{
    const { p } = partie(24);
    p.faits.syndicat = true;
    p.a_assemblee().suite(['debat']);
    verifier(!!p.retenue, 'l’assemblée des syndiqué·es compte aussi');
}

console.log(echecs ? `${echecs} en échec` : 'Tout passe.');
process.exit(echecs ? 1 : 0);
