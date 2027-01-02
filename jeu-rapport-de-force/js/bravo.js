// Le petit effet quand on choisit la bonne réponse : une coche verte et quelques éclats,
// là où le doigt a touché. Rien n’est retardé ni bloqué, la partie continue aussitôt.

// Bonne réponse : marquée « bon » par la fiche, ou nommée ainsi
export const bonne = (c) => !!c.bon || c.id === 'bon' || /^juste/.test(c.id);

export function bravo(bouton) {
    const r = bouton.getBoundingClientRect();
    const e = document.createElement('div');
    e.className = 'bravo';
    e.setAttribute('aria-hidden', 'true');
    e.style.left = `${r.left + r.width / 2}px`;
    e.style.top = `${r.top + r.height / 2}px`;
    const coche = document.createElement('b');
    coche.textContent = '✓';
    e.append(coche);
    for (let i = 0; i < 10; i++) {
        const eclat = document.createElement('i');
        eclat.style.setProperty('--angle', `${i * 36}deg`);
        e.append(eclat);
    }
    document.body.append(e);
    setTimeout(() => e.remove(), 900);
}
