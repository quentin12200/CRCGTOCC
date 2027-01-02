// Les tirets rouges de l’adhésion, pour aider qui débute : dans ce que dit la personne, le passage
// auquel il faut répondre. Le toucher éclaire la réponse ; qui n’y touche pas ne voit rien de plus.

// Le passage à souligner : la phrase la plus longue, raccourcie à sa fin si elle dépasse une ligne
function passage(noyau) {
    const morceaux = (texte, coupe) => texte.split(coupe).map((x) => x.trim()).filter((x) => /\p{L}{2}/u.test(x));
    const phrases = morceaux(noyau, /[«»“”.!?…;{}|]+/);
    const longue = phrases.reduce((a, b) => (b.length >= a.length ? b : a), '');
    if (longue.length <= 60) return longue;
    return morceaux(longue, /[,:—]+/).filter((x) => x.includes(' ')).at(-1) || longue;
}

export function souligner(ligne, noyau = ligne) {
    const mots = passage(noyau), i = mots ? ligne.lastIndexOf(mots) : -1;
    return i < 0 ? ligne : `${ligne.slice(0, i)}{aide|${mots}}${ligne.slice(i + mots.length)}`;
}
