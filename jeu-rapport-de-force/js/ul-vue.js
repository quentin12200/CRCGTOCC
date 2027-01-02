// Le point de vue de l’union locale ou départementale : relie les règles, la carte (2D), le local en 3D
// et l’interface.

import * as THREE from 'three';
import { Union } from './ul.js';
import { construireLocal, PLACES } from './ul-lieu.js';
import { fabriquerCollisions } from './monde.js';
import { Foule } from './foule.js';
import { Interface } from './interface.js';
import { sauvegardeDe } from './sauvegarde.js';
import { noterPartie } from './activite.js';
import { Son } from './son.js';
import { reglages, memoriser, choisirVue, nommerBoutonsVue, modeste } from './reglages.js';
import { creerCarte, reperes, AUTONOMIE } from './carte.js';
import { creerLocal } from './local-vue.js';
import { creerManche } from './manche.js';

const $ = (id) => document.getElementById(id);
const PARC = { x: 0, z: 600 }; // là où attendent celles et ceux qu’on ne voit pas

export function demarrerUL(scenario) {
    const RESIDENTS = scenario.residents.map((r) => r.nom);
    const { periode } = scenario;
    const clos = periode.le[0].toUpperCase() + periode.le.slice(1); // le nom du bouton
    const sauvegarde = sauvegardeDe(scenario.vue);
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: true, powerPreference: 'high-performance' });
    } catch (e) {
        const c = $('chargement');
        c.dataset.erreur = '1';
        c.textContent = 'Ton navigateur ne permet pas d’afficher la 3D (WebGL). Essaie avec un autre navigateur ou un autre appareil.';
        throw e;
    }
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x14141c);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 120);
    camera.layers.enable(1);
    scene.add(new THREE.HemisphereLight(0xfff1de, 0x3a3440, 1.5));
    const jour = new THREE.DirectionalLight(0xffe6c4, 1.4);
    jour.position.set(6, 13, 8);
    jour.castShadow = true;
    jour.shadow.mapSize.set(1024, 1024);
    Object.assign(jour.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
    jour.shadow.bias = -0.0006;
    scene.add(jour);
    for (const [x, z] of [[0, -2.5], [-6.4, 1.2]]) {
        const lampe = new THREE.PointLight(0xffc98a, 14, 9, 1.6);
        lampe.position.set(x, 2.8, z);
        scene.add(lampe);
    }

    const local = construireLocal(scene, scenario.lieu);
    const repousser = fabriquerCollisions(local.colliders);
    const temps = { value: 0 };
    const foule = new Foule(scene, { capacite: 60, detail: modeste ? 'bas' : 'haut', temps, repousser, bureau: true });
    const joueur = foule.joueur;
    Object.assign(joueur, { x: PLACES.entree[0], z: PLACES.entree[1] - 0.4, yaw: Math.PI });

    // ---------- Les personnes du local ----------
    function installer(x, z, yaw) {
        const ag = foule.creer('nomme', x, z);
        ag.aller = [x, z];
        ag.yawPoste = ag.yaw = yaw;
        return ag;
    }
    const gens = new Map();
    for (const { nom, place } of scenario.residents) {
        const p = PLACES[place];
        const ag = installer(p.x, p.z, p.yaw);
        foule.habiller(ag, 'suiveur');
        foule.incarner(ag, nom);
        gens.set(nom, ag);
    }
    foule.poster(6.9, -4.9, Math.PI);
    foule.poster(6.2, 3.2, Math.PI / 2);
    foule.poster(7.2, 4.4, Math.PI);

    const ui = new Interface();
    const son = new Son(reglages.son);
    let union = new Union(scenario);
    const etat = { lance: false, pause: false, semaineVue: 0 };

    // Les personnes qui viennent avec une demande entrent par la porte et vont à leur place
    function accueillir() {
        const attendues = new Map();
        const places = { salle: 0, permanence: 0 };
        for (const d of union.demandes()) {
            if (RESIDENTS.includes(d.qui) || attendues.has(d.qui)) continue;
            const type = d.permanence ? 'permanence' : 'salle';
            const place = PLACES[type][places[type]++ % PLACES[type].length];
            // Qui pousse la porte de la permanence sans syndicat n’a pas (encore) de chasuble
            if (!d.faite) attendues.set(d.qui, [...place, !d.permanence || !!d.syndicat]);
        }
        for (const [nom, ag] of gens) {
            if (RESIDENTS.includes(nom) || attendues.has(nom) || ag.parti) continue;
            partir(ag);
        }
        let file = 0;
        for (const [nom, [x, z, syndique]] of attendues) {
            let ag = gens.get(nom);
            if (!ag) { ag = installer(PARC.x, PARC.z, 0); foule.incarner(ag, nom); gens.set(nom, ag); }
            if (ag.parti !== false) Object.assign(ag, { x: PLACES.entree[0] + (file % 3 - 1) * 0.6, z: PLACES.entree[1] - 0.2 - file * 0.25 });
            file++;
            foule.vetir(ag, syndique);
            Object.assign(ag, { parti: false, aller: [x, z], sortie: 0, route: 0 });
        }
    }
    // Qui attend se tient tourné vers la salle, et lève la tête quand Rémi approche
    function seTourner(dt) {
        for (const [nom, ag] of gens) {
            if (RESIDENTS.includes(nom) || ag.sortie || ag.enRoute || distance(ag) < 6) continue;
            ag.yaw += Math.atan2(Math.sin(-ag.yaw), Math.cos(-ag.yaw)) * Math.min(1, dt * 4);
        }
    }
    function partir(ag) {
        Object.assign(ag, { aller: [PLACES.entree[0], PLACES.entree[1] + 0.4], sortie: 0.001, route: 0 });
    }
    function sortir(dt) {
        for (const ag of gens.values()) {
            if (!ag.sortie) continue;
            ag.sortie += dt;
            if (ag.sortie > 3.5 || Math.hypot(ag.x - ag.aller[0], ag.z - ag.aller[1]) < 0.7) {
                Object.assign(ag, { x: PARC.x, z: PARC.z, aller: [PARC.x, PARC.z], sortie: 0, parti: true });
            }
        }
    }

    // ---------- Sauvegarde ----------
    const sauvegarder = () => sauvegarde.enregistrer(union.exporter());

    // ---------- Les semaines ----------
    function ouvrirSemaine() {
        const n = union.demandes().length;
        ui.ouvrir({
            genre: 'niveau',
            titre: `${periode.nom} ${union.semaine} sur ${scenario.semaines}`,
            texte: `${n} demandes attendent. ${union.disponibles} camarades sont libres.\n\n${reglages.plan ? 'Sur la carte, touche un « ! » pour écouter. Touche ⌂ pour entrer au local et passer dans les bureaux.' : 'Va voir chacun·e : les demandes sont marquées d’un « ! ».'}`,
            sousTexte: `${scenario.conseil}\nQuand tu as fini, clos ${periode.le} avec le bouton « ${clos} ».`,
            choix: [{ id: 'ok', label: 'Au travail' }]
        });
    }

    function clore() {
        const bilan = union.clore();
        if (!bilan) return null;
        sauvegarder();
        local.majPlan(union);
        bilan.choix = [{ id: 'ok', label: union.fini ? 'Aller au congrès' : periode.suivante }];
        bilan.suite = () => {
            if (union.fini) return ficheCongres();
            accueillir();
            setTimeout(ouvrirSemaine, 0);
            return null;
        };
        return bilan;
    }

    function ficheCongres() {
        accueillir();
        const f = union.congres();
        f.choix = [
            { id: 'rejouer', label: scenario.refaire },
            { id: 'ok', label: 'Rester un moment au local' },
            { id: 'accueil', label: 'Retour à l’accueil' }
        ];
        f.suite = ([c]) => {
            if (c === 'rejouer') setTimeout(recommencer, 0);
            if (c === 'accueil') setTimeout(versAccueil, 0);
            return null;
        };
        return f;
    }

    function menuSemaine() {
        if (!etat.lance || etat.pause || ui.bloque) return;
        const reste = union.enAttente().length;
        ui.ouvrir({
            genre: 'action',
            titre: union.fini ? scenario.apres : `${periode.nom} ${union.semaine} sur ${scenario.semaines}`,
            texte: union.fini ? 'Le congrès est passé.' : `${union.libres} camarade${union.libres > 1 ? 's' : ''} libre${union.libres > 1 ? 's' : ''} sur ${union.disponibles}. ${reste} demande${reste > 1 ? 's' : ''} sans réponse.`,
            choix: [
                { id: 'plan', label: 'Regarder le territoire' },
                ...(union.fini
                    ? [{ id: 'congres', label: 'Revoir le bilan du congrès' }]
                    : [{ id: 'clore', label: `Clore ${periode.le}`, detail: reste ? 'Les demandes restantes attendront, avec les conséquences.' : 'Tout le monde a eu sa réponse.' }]),
                { id: 'non', label: retour() }
            ],
            suite: ([c]) => {
                if (c === 'plan') return territoire();
                if (c === 'clore') return clore();
                if (c === 'congres') return ficheCongres();
                return null;
            }
        });
    }

    function parler(demande) {
        // Une réponse peut tenir en plusieurs fenêtres : on attend que la décision soit prise
        let notee = false;
        const suivre = (fiche) => {
            if (!fiche?.suite) return fiche;
            const suite = fiche.suite;
            return { ...fiche, suite: (ids) => {
                const apres = suite(ids);
                if (!notee && union.choix[demande.id]) {
                    notee = true;
                    sauvegarder();
                    local.majPlan(union);
                    const ag = gens.get(demande.qui);
                    if (ag && !RESIDENTS.includes(demande.qui) && !union.enAttente().some((d) => d.qui === demande.qui)) partir(ag);
                    if (!union.enAttente().length) ui.message(`Tout le monde a eu sa réponse : tu peux clore ${periode.le}.`, 'bien');
                }
                return suivre(apres);
            } };
        };
        ui.ouvrir(suivre(union.fiche(demande.id)));
    }

    // ---------- La carte : on touche un lieu au lieu d’y marcher ----------
    const retour = () => (reglages.plan && !interieur.actif ? 'Revenir à la carte' : 'Revenir au local');
    function territoire() {
        const f = union.territoire();
        f.choix = [{ id: 'ok', label: retour() }];
        return f;
    }
    function ficheLieu(id, ici) {
        const s = union.syndicat(id), e = union.entreprises.find((x) => x.id === id);
        const etatLieu = s ? `${s.adherents} syndiqué·es · ${AUTONOMIE[Math.min(2, s.autonomie)]}` : scenario.niveaux[e.niveau];
        return {
            genre: 'action',
            titre: (s || e).nom,
            texte: [etatLieu[0].toUpperCase() + etatLieu.slice(1), ici.lutte && '✊ En lutte cette semaine.', ici.parrainer && '🤝 À parrainer : la CGT n’y est pas encore installée.'].filter(Boolean).join('\n'),
            choix: [{ id: 'ok', label: retour() }]
        };
    }
    function toucherLieu(id) {
        if (!etat.lance || etat.pause || ui.bloque) return;
        if (id === 'maison') return entrerAuLocal();
        const ici = reperes(union)[id];
        if (ici.demandes.length === 1) parler(ici.demandes[0]);
        else if (ici.demandes.length) choisirSujet('Plusieurs personnes attendent ici.', ici.demandes);
        else ui.ouvrir(ficheLieu(id, ici));
    }
    function choisirSujet(texte, demandes) {
        ui.ouvrir({
            genre: 'action',
            titre: 'Qui écouter ?',
            texte,
            choix: [...demandes.map((d) => ({ id: d.id, label: `${d.qui} : ${d.titre}` })), { id: 'non', label: retour() }],
            suite: ([c]) => {
                const d = demandes.find((x) => x.id === c);
                if (d) setTimeout(() => parler(d), 0);
                return null;
            }
        });
    }
    const carte = creerCarte({ racine: $('carte-territoire'), scenario, toucher: toucherLieu });

    // ---------- Le local vu de dessus : les bureaux ----------
    const interieur = creerLocal({
        canvas: $('vue-plan'), vue: scenario.vue, scenario,
        bloque: () => !etat.lance || etat.pause || ui.bloque,
        parler: (nom) => voir(nom)
    });
    // Avec la personne : son sujet, le point de la semaine, ou un simple bonjour
    function voir(nom) {
        if (!etat.lance || etat.pause || ui.bloque) return;
        const liste = interieur.sujets(nom);
        if (liste.length === 1) parler(liste[0]);
        else if (liste.length) choisirSujet(`${nom} a plusieurs choses à te dire.`, liste);
        else if (nom === RESIDENTS[0]) menuSemaine();
        else ui.message(`${nom} : « Rien de neuf pour l’instant. Repasse. »`);
    }
    function entrerAuLocal() {
        if (!etat.lance || ui.bloque) return;
        interieur.entrer(union);
        majVue();
    }
    function sortirDuLocal() {
        interieur.sortir();
        majVue();
    }

    // ---------- Ce qu’on peut faire là où l’on est ----------
    const distance = (p) => Math.hypot(joueur.x - p.x, joueur.z - p.z);
    function contexte() {
        if (!etat.lance) return null;
        const demandes = union.enAttente();
        let proche = null, d = 2.6;
        for (const x of demandes) {
            const ag = gens.get(x.qui);
            if (ag && distance(ag) < d) { d = distance(ag); proche = x; }
        }
        if (proche) return { texte: `💬 Écouter ${proche.qui}`, faire: () => parler(proche) };
        if (distance(PLACES.plan) < 2.6) return { texte: '🗺 Regarder le plan', faire: () => ui.ouvrir(territoire()) };
        if (aClore()) return aClore();
        if (distance(gens.get(RESIDENTS[0])) < 3) return { texte: `📋 Faire le point avec ${RESIDENTS[0]}`, faire: menuSemaine };
        return null;
    }
    const aClore = () => (!union.fini && (!union.enAttente().length || !union.libres) ? { texte: `✔ Clore ${periode.le}`, faire: () => ui.ouvrir(clore()) } : null);
    function contexteLocal() {
        const nom = interieur.proche();
        if (nom && interieur.sujets(nom).length) return { texte: `💬 Écouter ${nom}`, faire: () => voir(nom) };
        if (aClore()) return aClore();
        if (nom === RESIDENTS[0]) return { texte: `📋 Faire le point avec ${nom}`, faire: menuSemaine };
        return null;
    }
    // Sur la carte, personne n’est « à côté » : il ne reste que la semaine à clore
    const action = () => (!etat.lance ? null : interieur.actif ? contexteLocal() : reglages.plan ? aClore() : contexte());
    function agir() { if (etat.lance && !etat.pause && !ui.bloque) action()?.faire(); }

    // ---------- Affichage ----------
    let cleHud = '';
    function majHud() {
        const demandes = union.demandes();
        const cle = JSON.stringify([union.semaine, union.fini, union.libres, union.disponibles, union.adherents, union.debout, union.implantations, union.rapport, demandes]);
        if (cle === cleHud) return;
        cleHud = cle;
        $('u-libres').textContent = union.fini ? '–' : `${union.libres} / ${union.disponibles}`;
        $('u-adh').textContent = union.adherents;
        $('u-debout').textContent = `${union.debout} / ${union.syndicats.length}`;
        $('u-bases').textContent = `${union.implantations} / ${union.entreprises.length}`;
        $('u-rap').textContent = `${union.rapport} %`;
        $('t-u-rap').style.width = `${union.rapport}%`;
        $('niveau-titre').textContent = union.fini ? 'Après le congrès' : `${periode.nom} ${union.semaine} sur ${scenario.semaines}`;
        $('niveau-heure').textContent = scenario.sigle;
        $('liste-objectifs').replaceChildren(...demandes.map((d) => {
            const li = document.createElement('li');
            if (d.faite) li.className = 'fait';
            const sujet = document.createElement('span');
            sujet.className = 'sujet';
            sujet.textContent = ` : ${d.titre}`;
            li.append(d.qui, sujet);
            return li;
        }));
        $('effectif').textContent = '';
        ui.majRepli(1);
    }

    const projection = new THREE.Vector3();
    const etiquettes = new Map();
    let largeur = 1, hauteur = 1;
    function majBulles() {
        $('bulles').hidden = !etat.lance || ui.bloque || etat.pause || reglages.plan;
        const attente = new Set(union.enAttente().map((d) => d.qui));
        for (const [nom, ag] of gens) {
            let e = etiquettes.get(nom);
            const present = ag.z < 100 && (attente.has(nom) || RESIDENTS.includes(nom)) && !ag.sortie;
            if (!present) { e?.remove(); etiquettes.delete(nom); continue; }
            if (!e) { e = document.createElement('div'); $('bulles').append(e); etiquettes.set(nom, e); }
            const marque = attente.has(nom) && distance(ag) >= 4;
            const texte = marque ? '!' : nom;
            const classe = `bulle ${marque ? 'marque' : 'nom'}`;
            if (e.className !== classe) e.className = classe;
            if (e.textContent !== texte) e.textContent = texte;
            projection.set(ag.x, 2.3, ag.z).project(camera);
            const visible = Math.abs(projection.x) < 1.05 && Math.abs(projection.y) < 1.05;
            e.style.display = visible ? '' : 'none';
            e.style.left = `${(projection.x * 0.5 + 0.5) * largeur}px`;
            e.style.top = `${(-projection.y * 0.5 + 0.5) * hauteur}px`;
        }
    }

    // La flèche se touche : on y va tout seul
    let cap = null;
    let butFleche = null;
    ui.surFleche = () => { if (etat.lance && !etat.pause && !ui.bloque) cap = butFleche; };

    // La flèche montre la demande la plus proche quand elle est loin
    function majFleche() {
        let but = null, d = 4.5;
        const liste = union.enAttente().map((x) => [x.qui, gens.get(x.qui)]).filter(([, ag]) => ag && ag.z < 100);
        liste.sort((a, b) => distance(a[1]) - distance(b[1]));
        if (liste.length && distance(liste[0][1]) > d) { but = liste[0]; d = distance(but[1]); }
        butFleche = but && but[1];
        ui.fleche(but && !ui.bloque ? { angle: Math.atan2(but[1].z - joueur.z, but[1].x - joueur.x), nom: but[0], distance: d } : null);
    }

    // ---------- Entrées ----------
    const touches = new Set();
    const directions = { KeyW: 'haut', ArrowUp: 'haut', KeyS: 'bas', ArrowDown: 'bas', KeyA: 'gauche', ArrowLeft: 'gauche', KeyD: 'droite', ArrowRight: 'droite' };
    const manche = creerManche($('manche'));
    function majBoutonSon() {
        const b = $('b-son');
        b.textContent = reglages.son ? '🔊' : '🔇';
        b.setAttribute('aria-label', reglages.son ? 'Couper le son (M)' : 'Remettre le son (M)');
        for (const t of document.querySelectorAll('.b-son-texte')) t.textContent = reglages.son ? '🔊 Couper le son' : '🔇 Remettre le son';
        $('b-son-accueil').textContent = b.textContent;
        $('b-son-accueil').setAttribute('aria-label', b.getAttribute('aria-label'));
    }
    function basculerSon() {
        reglages.son = !reglages.son;
        for (const c of document.querySelectorAll('[data-effet="son"]')) c.checked = reglages.son;
        son.activer(reglages.son);
        if (etat.lance) son.reveiller();
        memoriser();
        majBoutonSon();
    }
    majBoutonSon();
    for (const b of document.querySelectorAll('#b-son, #b-son-accueil, .b-son-texte')) b.addEventListener('click', () => { b.blur(); basculerSon(); });

    function basculerPause(forcer) {
        if (!etat.lance) return;
        etat.pause = forcer ?? !etat.pause;
        $('pause').hidden = !etat.pause;
        son.suspendre(etat.pause);
        touches.clear();
        manche.lacher();
        if (etat.pause) $('b-reprendre').focus();
    }
    window.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const surBouton = e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement || e.target instanceof HTMLAnchorElement;
        if (ui.panneau) { if (e.code === 'Escape') ui.fermerPanneau(); return; }
        if (ui.fiche) { if (ui.touche(e)) e.preventDefault(); return; }
        if (!etat.lance) return;
        if (e.key === 'm' || e.key === 'M') { basculerSon(); return; }
        if (e.code === 'KeyV') { changerVue(); return; }
        if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); basculerPause(); return; }
        if (etat.pause) return;
        if (directions[e.code]) { e.preventDefault(); touches.add(directions[e.code]); return; }
        // Sur un lieu de la carte, Entrée et Espace l’ouvrent : rien d’autre
        if ((e.code === 'Space' || e.code === 'Enter') && !(surBouton && (e.code === 'Enter' || surCarte(e)))) { e.preventDefault(); agir(); }
        if (e.code === 'KeyR') menuSemaine();
    });
    window.addEventListener('keyup', (e) => {
        if (directions[e.code]) touches.delete(directions[e.code]);
        if (e.code === 'Space' && !ui.fiche && !ui.panneau && etat.lance && !surCarte(e)) e.preventDefault();
    });
    window.addEventListener('blur', () => { touches.clear(); manche.lacher(); });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) basculerPause(true);
        son.suspendre(document.hidden || etat.pause);
    });
    for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { if (etat.lance) son.reveiller(); });

    for (const b of document.querySelectorAll('.b-vue')) b.addEventListener('click', () => { b.blur(); changerVue(); });
    $('b-plan').setAttribute('aria-label', 'Revenir à la carte');
    $('b-zoom-moins').setAttribute('aria-label', 'Voir tout le local');
    $('b-plan').addEventListener('click', (e) => { e.currentTarget.blur(); sortirDuLocal(); });
    $('b-zoom-plus').addEventListener('click', () => interieur.zoomer(1.4));
    $('b-zoom-moins').addEventListener('click', () => interieur.zoomer(1 / 1.4));
    $('b-pause').addEventListener('click', (e) => { e.currentTarget.blur(); basculerPause(true); });
    $('b-reprendre').addEventListener('click', () => basculerPause(false));
    $('b-actions').addEventListener('click', (e) => { e.currentTarget.blur(); menuSemaine(); });
    $('b-agir').addEventListener('click', (e) => { e.currentTarget.blur(); agir(); });

    function recommencer() {
        sauvegarde.effacer();
        const url = new URL(location.href);
        url.searchParams.set('rejouer', '1');
        location.replace(url);
    }
    function versAccueil() {
        const url = new URL(location.href);
        url.searchParams.delete('rejouer');
        location.replace(url);
    }
    $('b-recommencer').addEventListener('click', recommencer);
    $('b-accueil').addEventListener('click', versAccueil);

    // ---------- Fenêtre et réglages ----------
    function redimensionner() {
        largeur = window.innerWidth;
        hauteur = window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, reglages.fine ? 1.8 : 1.2));
        renderer.setSize(largeur, hauteur, false);
        camera.aspect = largeur / hauteur;
        camera.fov = largeur < hauteur ? 62 : 46;
        camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', redimensionner);
    function appliquerReglages() {
        son.activer(reglages.son);
        majBoutonSon();
        jour.castShadow = reglages.ombres;
        foule.detailler(reglages.persos);
        redimensionner();
    }
    for (const c of document.querySelectorAll('[data-effet]')) {
        // Seuls ces réglages ont un effet à l’intérieur du local
        if (!['ombres', 'persos', 'fine', 'son'].includes(c.dataset.effet)) { c.parentElement.hidden = true; continue; }
        c.checked = reglages[c.dataset.effet];
        c.addEventListener('change', () => { reglages[c.dataset.effet] = c.checked; memoriser(); appliquerReglages(); });
    }
    appliquerReglages();

    // ---------- La 2D (la carte) ou la 3D (le local) ----------
    const surCarte = (e) => !!e.target.closest?.('#carte-territoire');
    function majVue() {
        const plat = reglages.plan;
        if (!plat) interieur.sortir();
        document.body.classList.toggle('vue-plan', plat);
        carte.montrer(plat && !interieur.actif);
        $('plan-zoom').hidden = $('b-plan').hidden = !interieur.actif;
        nommerBoutonsVue();
        if (plat) {
            ui.fleche(null);
            manche.lacher();
            touches.clear();
            joueur.vx = joueur.vz = 0;
        }
    }
    function changerVue() {
        choisirVue(!reglages.plan);
        majVue();
    }
    majVue();

    // ---------- Début, reprise et retour en arrière ----------
    function entrer() {
        $('accueil').hidden = true;
        $('hud').hidden = false;
        etat.lance = true;
        son.reveiller();
    }
    // Rien n’est effacé tant qu’on n’est pas entré au local
    function commencer() {
        noterPartie(scenario.vue, reglages.plan);
        sauvegarde.effacer();
        union = new Union(scenario);
        sortirDuLocal();
        local.majPlan(union);
        sauvegarder();
        accueillir();
        setTimeout(ouvrirSemaine, 0);
    }
    function revenirAccueil() {
        etat.lance = false;
        sortirDuLocal();
        $('accueil').hidden = false;
        $('hud').hidden = true;
        remettreBoutons();
    }
    function raconter() {
        const fiche = (k) => {
            const page = scenario.intro[k];
            return {
                genre: 'histoire', titre: page.titre, texte: page.texte, lignes: page.lignes,
                choix: [{ id: 'suite', label: page.suivant }, { id: 'retour', label: k ? '← Page précédente' : '← Retour à l’accueil' }],
                suite: ([c]) => {
                    if (c === 'retour') {
                        if (k) return fiche(k - 1);
                        revenirAccueil();
                        return null;
                    }
                    if (k + 1 < scenario.intro.length) return fiche(k + 1);
                    commencer();
                    return null;
                }
            };
        };
        ui.ouvrir(fiche(0));
    }

    const rejouer = new URLSearchParams(location.search).has('rejouer');
    if (rejouer) {
        const url = new URL(location.href);
        url.searchParams.delete('rejouer');
        history.replaceState(null, '', url);
    }
    let sauve = null, reprise = null;
    const lue = rejouer ? null : sauvegarde.lire();
    if (lue) {
        try { reprise = Union.restaurer(lue, scenario); sauve = lue; } catch { sauvegarde.effacer(); }
    }
    function remettreBoutons() {
        const b = $('b-commencer');
        delete b.dataset.sur;
        b.textContent = sauve ? 'Nouvelle année' : 'Commencer';
        b.classList.toggle('principal', !sauve);
        $('b-continuer').hidden = !sauve;
        if (sauve) $('b-continuer').textContent = reprise.fini ? 'Reprendre (après le congrès)' : `Reprendre (${periode.nom.toLowerCase()} ${reprise.semaine})`;
    }
    remettreBoutons();

    $('b-commencer').addEventListener('click', () => {
        const b = $('b-commencer');
        if (sauve && !b.dataset.sur) {
            b.dataset.sur = '1';
            b.textContent = 'Effacer l’année enregistrée et recommencer ?';
            return;
        }
        b.blur();
        entrer();
        raconter();
    });
    $('b-continuer').addEventListener('click', () => {
        $('b-continuer').blur();
        union = Union.restaurer(sauve, scenario);
        sortirDuLocal();
        entrer();
        local.majPlan(union);
        accueillir();
        if (union.fini) ui.ouvrir(ficheCongres());
        else ui.message('Partie reprise.', 'bien');
    });

    local.majPlan(union);

    // ---------- Boucle principale ----------
    const visee = new THREE.Vector3(), cible = new THREE.Vector3();
    let dernier = performance.now();
    let premiere = true;

    function deplacer(dt) {
        let dx = (touches.has('droite') ? 1 : 0) - (touches.has('gauche') ? 1 : 0);
        let dz = (touches.has('bas') ? 1 : 0) - (touches.has('haut') ? 1 : 0);
        let allure = 1;
        const pousse = Math.hypot(manche.x, manche.y);
        if (!dx && !dz && pousse > 0.15) { dx = manche.x; dz = manche.y; allure = Math.min(1, pousse / 0.85); }
        // Les touches et le manche reprennent la main sur la flèche
        if (ui.bloque || dx || dz) cap = null;
        else if (cap) {
            if (distance(cap) < 2.5) cap = null;
            else { dx = cap.x - joueur.x; dz = cap.z - joueur.z; }
        }
        // Dans le local en 2D, ces commandes font marcher sur le plan
        if (interieur.actif) { interieur.image(dt, { x: dx, z: dz }); dx = dz = 0; }
        if (ui.bloque || !etat.lance || reglages.plan) dx = dz = 0;
        const l = Math.hypot(dx, dz) || 1;
        joueur.vx += (dx / l * 4.6 * allure - joueur.vx) * Math.min(1, dt * 10);
        joueur.vz += (dz / l * 4.6 * allure - joueur.vz) * Math.min(1, dt * 10);
        const x0 = joueur.x, z0 = joueur.z;
        joueur.x += joueur.vx * dt;
        joueur.z += joueur.vz * dt;
        repousser(joueur, 0.4);
        const v = Math.hypot(joueur.x - x0, joueur.z - z0) / dt;
        if (v > 0.4) {
            const yaw = Math.atan2(joueur.vx, joueur.vz);
            joueur.yaw += Math.atan2(Math.sin(yaw - joueur.yaw), Math.cos(yaw - joueur.yaw)) * Math.min(1, dt * 12);
        }
        joueur.marche += (Math.min(1, v / 3) - joueur.marche) * Math.min(1, dt * 10);
        if (v > 0.1) joueur.phase += dt * (2.5 + v * 1.5);
    }

    // Vue plongeante : en hauteur (téléphone debout) on suit Rémi, en large on voit la salle
    function majCamera(dt) {
        const debout = largeur < hauteur;
        const x = etat.lance ? joueur.x * (debout ? 0.9 : 0.35) : 0;
        const z = etat.lance ? joueur.z * 0.45 - 1.2 : -1.2;
        cible.set(x, 0.8, z);
        visee.lerp(cible, premiere ? 1 : Math.min(1, dt * 4));
        const k = debout ? 1.12 : Math.max(1, 1.45 / (largeur / hauteur));
        camera.position.set(visee.x, visee.y + 11.2 * k, visee.z + 11.4 * k);
        camera.lookAt(visee);
        camera.updateMatrixWorld();
    }

    renderer.setAnimationLoop((maintenant) => {
        const brut = (maintenant - dernier) / 1000;
        dernier = maintenant;
        if (etat.pause) return;
        const dt = Math.min(0.05, Math.max(0.001, brut));
        temps.value += dt;
        deplacer(dt);
        sortir(dt);
        foule.avancer(dt, 0);
        seTourner(dt);
        majCamera(dt);
        son.maj({ presence: 0, pluie: etat.lance ? 0.12 : 0, soudure: 0, discret: ui.bloque });
        // La première image passe par la 3D même en 2D : le local se prépare au chargement
        if (!reglages.plan || premiere) renderer.render(scene, camera);
        if (etat.lance) {
            majHud();
            ui.agir(ui.bloque ? null : action()?.texte);
            if (!reglages.plan) majFleche();
        }
        majBulles();
        carte.maj(union);
        if (premiere) {
            premiere = false;
            window.jeuPret = true;
            $('chargement').textContent = 'Le local est ouvert.';
            $('b-commencer').disabled = false;
            $('b-continuer').disabled = false;
            if (rejouer) $('b-commencer').click();
        }
    });

    // Accès pour les essais automatiques
    window.__jeu = { get union() { return union; }, local: interieur, foule, ui, etat, renderer, scene, camera, gens, PLACES };
}
