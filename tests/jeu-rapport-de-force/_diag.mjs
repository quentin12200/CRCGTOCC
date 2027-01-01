// Temporaire : rejoue en boucle les deux passages qui échouent parfois sur GitHub, avec des relevés.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const quoi = process.argv[2];
const minutes = Number(process.env.MINUTES || 20);
const poser = (texte, repere, par) => {
    if (!texte.includes(repere)) throw new Error(`repère introuvable : ${repere}`);
    return texte.replace(repere, () => par);
};
let s;
if (quoi === 'figures') {
    s = fs.readFileSync('navigateur.mjs', 'utf8');
    // Relevés : chaque fichier de personnage demandé, reçu, décodé
    s = poser(s, "let echec = null;\n", `const releve = [];
const note = (t) => releve.push(((performance.now()) / 1000).toFixed(1) + ' ' + t);
page.on('request', (q) => { if (/\\.glb$|meshopt|GLTFLoader/.test(q.url())) note('demandé ' + q.url().split('/').pop()); });
page.on('requestfinished', (q) => { if (/\\.glb$|meshopt|GLTFLoader/.test(q.url())) note('reçu ' + q.url().split('/').pop()); });
page.on('requestfailed', (q) => note('raté ' + q.url().split('/').pop() + ' ' + q.failure()?.errorText));
page.on('console', (m) => { if (m.text().startsWith('DIAG')) note(m.text()); });
await page.route('**/js/figures.js', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(racine, 'jeu-rapport-de-force/js/figures.js'), 'utf8')
    .replace("const g = await chargeur.loadAsync(", "console.debug('DIAG lecture ' + nom); const g = await chargeur.loadAsync(")
    .replace("const mixeur = new THREE.AnimationMixer(g.scene);", "console.debug('DIAG décodé ' + nom); const mixeur = new THREE.AnimationMixer(g.scene);") }));
let echec = null;
`);
    s = poser(s, "    // Sur une machine lente comme celle-ci, le jeu peut déjà les avoir coupés", `    if (!await page.waitForFunction(() => window.__jeu.foule.figures, null, { timeout: 30000 }).then(() => true, () => false)) {
        console.log(releve.join('\\n'));
        console.log('BLOQUE', await page.evaluate(() => JSON.stringify({ demande: !!window.__jeu.foule.chargement, voulu: window.__jeu.foule.voulu, meshopt: performance.getEntriesByType('resource').filter((e) => /glb|meshopt/.test(e.name)).length })));
        await page.waitForTimeout(30000);
        console.log('30 s plus tard', await page.evaluate(() => !!window.__jeu.foule.figures), releve.slice(-5).join(' | '));
        process.exit(3);
    }
    process.exit(0);
    // Sur une machine lente comme celle-ci, le jeu peut déjà les avoir coupés`);
} else {
    s = fs.readFileSync('duo.mjs', 'utf8');
    const fin = "    console.log('✔ l’invité voit Rémi et les deux autres camarades');\n";
    s = poser(s, fin, fin + "    if (erreurs.length) { console.log(erreurs.join('\\n')); console.log(traces.slice(-80).join('\\n')); process.exit(3); }\n    process.exit(0);\n");
}
fs.writeFileSync(`_repro-${quoi}.mjs`, s);

const limite = Date.now() + minutes * 60000;
let passages = 0, echecs = 0;
while (Date.now() < limite && echecs < 2) {
    const r = spawnSync('node', [`_repro-${quoi}.mjs`], { encoding: 'utf8', timeout: 420000, maxBuffer: 1 << 26 });
    passages++;
    if (r.status !== 0) {
        echecs++;
        console.log(`===== passage ${passages} : code ${r.status} =====\n${r.stdout.slice(-12000)}\n${r.stderr.slice(-3000)}`);
    } else console.log(`passage ${passages} : rien`);
}
console.log(`BILAN ${quoi} : ${passages} passages, ${echecs} échecs`);
