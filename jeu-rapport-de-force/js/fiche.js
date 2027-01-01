// Ce qu'on garde d'un·e joueur·euse qui a un compte : où en est sa partie chez Korvane, et son mieux.
// Rien d'autre n'est enregistré (firestore.rules n'accepte que ces champs, plus la date).
const RANG = { '': 0, essoufflement: 1, compromis: 2, victoire: 3 };

export function ficheJoueur(partie, { prenom, email }, ancienne) {
    const resultat = partie?.fin?.type || '';
    return {
        prenom: String(prenom || '').trim().slice(0, 40) || 'Camarade',
        email,
        role: partie?.role || ancienne?.role || 'remi',
        etape: Math.max(partie?.niveau || 1, ancienne?.etape || 1),
        resultat: RANG[resultat] > RANG[ancienne?.resultat || ''] ? resultat : ancienne?.resultat || '',
        rapport: partie ? Math.max(0, Math.min(100, Math.round(partie.rapport))) : ancienne?.rapport || 0,
        jour: partie?.jour || ancienne?.jour || 0
    };
}

// Compte tout neuf : tant qu'aucune partie n'est terminée, on conseille d'abord le scénario de base
export const aDecouvrir = (fiche) => !!fiche && !fiche.resultat;
