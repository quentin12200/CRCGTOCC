// Les tirets rouges, pour aider qui débute : dans ce que dit la personne, le passage
// auquel il faut répondre. Le toucher éclaire la réponse ; qui n’y touche pas ne voit rien de plus.

// Le passage à souligner : la phrase la plus longue, raccourcie à sa fin si elle dépasse une ligne
function passage(noyau) {
    const morceaux = (texte, coupe) => texte.split(coupe).map((x) => x.trim()).filter((x) => /\p{L}{2}/u.test(x));
    const phrases = morceaux(noyau, /[«»“”.!?…;{}|]+/);
    const longue = phrases.reduce((a, b) => (b.length >= a.length ? b : a), '');
    if (longue.length <= 60) return longue;
    return morceaux(longue, /[,:—]+/).filter((x) => x.includes(' ')).at(-1) || longue;
}

export function souligner(ligne, noyau = ligne.match(/«[^»]*»/g)?.join(' ') || ligne) {
    const mots = passage(noyau), i = mots ? ligne.lastIndexOf(mots) : -1;
    return i < 0 ? ligne : `${ligne.slice(0, i)}{aide|${mots}}${ligne.slice(i + mots.length)}`;
}

// Toute fenêtre où il faut choisir reçoit un passage souligné, pour la bonne réponse de la liste :
// dans les paroles quand on parle face à face, dans le texte sinon. « bonne » dit laquelle l’est ;
// la fenêtre d’origine n’est pas modifiée
export function aiderFiche(fiche, bonne) {
    const s = fiche?.scene;
    // Quand la scène n’a pas de paroles à elle, elles sont dans le texte de la fenêtre
    const ligne = s?.ligne, texte = ligne || fiche?.texte;
    // Un menu, une liste à cocher ou un simple « Continuer » n’appellent pas de tiret
    if (!texte || fiche.menu || fiche.multiple || (!s && fiche.choix.length < 2)) return fiche;
    if (fiche.eclaire || s?.aide || /\{[^{}|]*\|/.test(texte)) return fiche;
    const libre = (f) => fiche.choix.find((x) => f(x) && !x.bloque);
    // Dans une conversation sans réponse « bonne », il reste à proposer
    const c = libre(bonne) || (s && libre((x) => x.id === 'proposer' || x.id === 'carte'));
    if (!c) return fiche;
    const souligne = souligner(texte);
    if (souligne === texte) return fiche;
    return ligne ? { ...fiche, scene: { ...s, ligne: souligne, aide: c.id } } : { ...fiche, texte: souligne, eclaire: c.id };
}
