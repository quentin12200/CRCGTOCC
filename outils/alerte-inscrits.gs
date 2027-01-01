// À chaque nouvel inscrit au jeu « Rapport de force » : une alerte au formateur, un mail de bienvenue au joueur.
// À copier dans un projet Google Apps Script (script.google.com) du compte Google propriétaire du projet Firebase,
// avec le fichier de réglage appsscript.json (docs/reglages-firebase.md), puis lancer une fois « installer ».
const PROJET = 'crocc-b499f';
const CLE = 'AIzaSyCFPpNMQ5iJldJmRZgPgA5RQ90vr8j4GbA'; // la clé publique du site
const JEU = 'https://formation-cr-cgt-occ.net/jeu-rapport-de-force';
const SUIVI = `${JEU}/formateur.html`;
const DOCUMENTS = `https://firestore.googleapis.com/v1/projects/${PROJET}/databases/(default)/documents`;
const PAR_JOUR = 30; // mails de bienvenue au plus, pour que personne ne s'en serve pour inonder des boîtes

function installer() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  const dates = inscriptionsDepuis('1970-01-01T00:00:00Z');
  const dernier = dates.length ? dates[dates.length - 1].le : new Date().toISOString();
  const memoire = PropertiesService.getScriptProperties();
  memoire.setProperty('dernier', dernier);
  memoire.setProperty('accueil', dernier); // les personnes déjà inscrites ne reçoivent rien
  ScriptApp.newTrigger('verifier').timeBased().everyMinutes(10).create();
  ecrire('Alertes « Rapport de force » : c’est en place', 'Tu recevras un e-mail comme celui-ci à chaque nouvel inscrit.');
}

function verifier() {
  prevenir();
  accueillir();
}

// L'alerte au formateur : elle ne lit que les dates d'inscription
function prevenir() {
  const memoire = PropertiesService.getScriptProperties();
  const dates = inscriptionsDepuis(memoire.getProperty('dernier') || '1970-01-01T00:00:00Z');
  if (!dates.length) return;
  const n = dates.length;
  ecrire(`Rapport de force : ${n > 1 ? n + ' nouveaux inscrits' : '1 nouvel inscrit'}`, `${n > 1 ? n + ' personnes ont' : 'Une personne a'} créé un compte dans le jeu.`);
  memoire.setProperty('dernier', dates[n - 1].le);
}

// Le mail de bienvenue : un par adresse. Ce qui ne part pas est repris au passage suivant
function accueillir() {
  const memoire = PropertiesService.getScriptProperties();
  const depuis = memoire.getProperty('accueil') || memoire.getProperty('dernier') || new Date().toISOString();
  const jour = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd');
  const compte = (memoire.getProperty('jour') || '').split(':');
  let envoyes = compte[0] === jour ? Number(compte[1]) : 0;
  for (const { le, uid } of inscriptionsDepuis(depuis)) {
    // On garde de la marge pour les alertes (Google limite le nombre de mails par jour)
    if (envoyes >= PAR_JOUR || MailApp.getRemainingDailyQuota() < 20) return;
    const fiche = lireFiche(uid);
    if (fiche && /^[^@\s,;<>"]+@[^@\s,;<>"]+\.[^@\s,;<>"]+$/.test(fiche.email)) {
      const cle = 'salue_' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, fiche.email.toLowerCase()));
      if (!memoire.getProperty(cle)) {
        bienvenue(fiche.email, fiche.prenom);
        memoire.setProperty(cle, jour);
        memoire.setProperty('jour', `${jour}:${++envoyes}`);
      }
    }
    memoire.setProperty('accueil', le);
  }
}

// À lancer à la main : vérifie l'accès aux fiches et envoie le mail de bienvenue à ta propre adresse
function essaiBienvenue() {
  const essai = demander(`${DOCUMENTS}/joueurs?pageSize=1`);
  if (essai.getResponseCode() !== 200) throw new Error(`Lecture des fiches refusée (${essai.getResponseCode()}) : ${essai.getContentText().slice(0, 400)}`);
  bienvenue(Session.getEffectiveUser().getEmail(), 'Camarade');
}

function bienvenue(adresse, prenom) {
  // Le prénom est tapé par la personne : seuls un vrai prénom passe, jamais un lien ni du code
  const propre = /^[A-Za-zÀ-ÖØ-öø-ÿŒœ][A-Za-zÀ-ÖØ-öø-ÿŒœ’' -]{0,29}$/.test(prenom || '') ? prenom.trim() : '';
  const nom = propre && propre.toLowerCase() !== 'camarade' && propre.split(/[ -]/).length <= 3 ? ` ${propre}` : '';
  MailApp.sendEmail({
    to: adresse,
    name: 'Rapport de force',
    subject: `Bienvenue, camarade${nom} ✊`,
    body: texteBienvenue(nom),
    htmlBody: pageBienvenue(nom)
  });
}

function texteBienvenue(nom) {
  return `Bienvenue, camarade${nom} !

Ça fait plaisir de te compter parmi nous.

Dans « Rapport de force », tu apprends à construire un syndicat là où tu travailles : écouter les collègues, gagner leur confiance, et avancer ensemble. Personne n’y arrive seul·e.

Pour bien commencer : fais une première partie avec le scénario de base, chez Korvane. Tu découvriras le jeu, et ensuite la partie sur mesure sera à toi.

Retrouver le jeu : ${JEU}

Garde ce message : le lien te ramènera au jeu quand tu veux. Connecte-toi avec la même adresse, ta partie t’attend.

À bientôt, camarade !

—
Tu reçois ce message parce qu’un compte a été créé avec cette adresse dans le jeu « Rapport de force ». Si ce n’est pas toi, tu peux l’ignorer.`;
}

function pageBienvenue(nom) {
  return `<div style="margin:0;padding:24px 12px;background:#f4efe9;font-family:Helvetica,Arial,sans-serif;color:#1d1a22;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;">
    <div style="background:#e3121f;color:#ffffff;padding:32px 28px;text-align:center;">
      <div style="font-size:13px;letter-spacing:3px;text-transform:uppercase;opacity:0.9;">Rapport de force</div>
      <div style="font-size:44px;line-height:1;margin:14px 0 8px;">✊</div>
      <h1 style="margin:0;font-size:26px;line-height:1.25;">Bienvenue, camarade${nom} !</h1>
    </div>
    <div style="padding:28px;font-size:16px;line-height:1.6;">
      <p style="margin:0 0 14px;">Ça fait plaisir de te compter parmi nous.</p>
      <p style="margin:0 0 14px;">Dans <strong>« Rapport de force »</strong>, tu apprends à construire un syndicat là où tu travailles : écouter les collègues, gagner leur confiance, et avancer ensemble. Personne n’y arrive seul·e.</p>
      <div style="margin:20px 0;padding:16px 18px;background:#fdf0ef;border-left:4px solid #e3121f;border-radius:8px;">
        <strong>Pour bien commencer :</strong> fais une première partie avec le scénario de base, chez Korvane. Tu découvriras le jeu, et ensuite la partie sur mesure sera à toi.
      </div>
      <p style="margin:26px 0;text-align:center;">
        <a href="${JEU}" style="display:inline-block;background:#e3121f;color:#ffffff;text-decoration:none;font-weight:bold;padding:15px 30px;border-radius:12px;">Retrouver le jeu</a>
      </p>
      <p style="margin:0 0 14px;">Garde ce message : le bouton te ramènera au jeu quand tu veux. Connecte-toi avec la même adresse, ta partie t’attend.</p>
      <p style="margin:0;">À bientôt, camarade !</p>
    </div>
    <div style="padding:16px 28px 24px;border-top:1px solid #eee6df;font-size:12px;line-height:1.5;color:#7a7380;">
      Tu reçois ce message parce qu’un compte a été créé avec cette adresse dans le jeu « Rapport de force ». Si ce n’est pas toi, tu peux l’ignorer.
    </div>
  </div>
</div>`;
}

// Les inscriptions plus récentes que « depuis », de la plus ancienne à la plus récente
function inscriptionsDepuis(depuis) {
  const reponse = UrlFetchApp.fetch(`${DOCUMENTS}:runQuery?key=${CLE}`, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: 'signaux' }],
      where: { fieldFilter: { field: { fieldPath: 'le' }, op: 'GREATER_THAN', value: { timestampValue: depuis } } },
      orderBy: [{ field: { fieldPath: 'le' } }],
      limit: 500
    } })
  });
  if (reponse.getResponseCode() !== 200) throw new Error(`Lecture refusée (${reponse.getResponseCode()}) : les règles Firestore sont-elles publiées ?`);
  return JSON.parse(reponse.getContentText()).filter((r) => r.document)
    .map((r) => ({ uid: r.document.name.split('/').pop(), le: r.document.fields.le.timestampValue }));
}

// La fiche d'un joueur : prénom et adresse. Lisible parce que ce script tourne avec le compte propriétaire du projet
function demander(url) {
  return UrlFetchApp.fetch(url, { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJET } });
}

function lireFiche(uid) {
  const reponse = demander(`${DOCUMENTS}/joueurs/${encodeURIComponent(uid)}`);
  if (reponse.getResponseCode() === 404) return null;
  if (reponse.getResponseCode() !== 200) throw new Error(`Lecture des fiches refusée (${reponse.getResponseCode()})`);
  const champs = JSON.parse(reponse.getContentText()).fields || {};
  return { prenom: champs.prenom?.stringValue || '', email: champs.email?.stringValue || '' };
}

function ecrire(sujet, texte) {
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), sujet, `${texte}\n\nLe suivi des joueurs (compte formateur) : ${SUIVI}`);
}
