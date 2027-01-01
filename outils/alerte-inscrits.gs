// Alerte par e-mail à chaque nouvel inscrit au jeu « Rapport de force ».
// À copier dans un projet Google Apps Script (script.google.com) de la personne à prévenir,
// puis lancer une fois « installer ». Il ne lit que les dates d'inscription : ni nom, ni adresse.
const PROJET = 'crocc-b499f';
const CLE = 'AIzaSyCFPpNMQ5iJldJmRZgPgA5RQ90vr8j4GbA'; // la clé publique du site
const SUIVI = 'https://formation-cr-cgt-occ.net/jeu-rapport-de-force/formateur.html';

function installer() {
  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  const dates = inscriptionsDepuis('1970-01-01T00:00:00Z');
  PropertiesService.getScriptProperties().setProperty('dernier', dates.length ? dates[dates.length - 1] : new Date().toISOString());
  ScriptApp.newTrigger('verifier').timeBased().everyMinutes(10).create();
  ecrire('Alertes « Rapport de force » : c’est en place', 'Tu recevras un e-mail comme celui-ci à chaque nouvel inscrit.');
}

function verifier() {
  const memoire = PropertiesService.getScriptProperties();
  const dates = inscriptionsDepuis(memoire.getProperty('dernier') || '1970-01-01T00:00:00Z');
  if (!dates.length) return;
  const n = dates.length;
  ecrire(`Rapport de force : ${n > 1 ? n + ' nouveaux inscrits' : '1 nouvel inscrit'}`, `${n > 1 ? n + ' personnes ont' : 'Une personne a'} créé un compte dans le jeu.`);
  memoire.setProperty('dernier', dates[n - 1]);
}

// Les dates d'inscription plus récentes que « depuis », de la plus ancienne à la plus récente
function inscriptionsDepuis(depuis) {
  const reponse = UrlFetchApp.fetch(`https://firestore.googleapis.com/v1/projects/${PROJET}/databases/(default)/documents:runQuery?key=${CLE}`, {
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
  return JSON.parse(reponse.getContentText()).filter((r) => r.document).map((r) => r.document.fields.le.timestampValue);
}

function ecrire(sujet, texte) {
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), sujet, `${texte}\n\nLe suivi des joueurs (compte formateur) : ${SUIVI}`);
}
