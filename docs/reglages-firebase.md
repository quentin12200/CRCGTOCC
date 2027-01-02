# Réglages Firebase et alerte par e-mail

Copiez tout ce qui suit le trait dans l’extension Claude (Claude dans Chrome), en étant connecté·e à votre compte Google.

---

Tu vas régler mon projet Firebase « crocc-b499f » et mettre en place une alerte par e-mail. Réponds-moi en français, avec des mots simples.

Règles à respecter :
- Ne saisis jamais un mot de passe. Si une page en demande un, ou demande une autorisation (« autoriser l’accès »), arrête-toi et laisse-moi faire.
- N’efface aucune donnée, ne supprime aucun compte, ne change pas l’offre de facturation, ne clique sur aucune offre d’essai.
- Si un écran ne ressemble pas à ce que je décris, ou si tu hésites, arrête-toi et demande-moi.
- Après chaque étape, dis-moi en une phrase ce que tu as vu et fait.

## Étape 1 — Les façons de se connecter
1. Ouvre https://console.firebase.google.com/project/crocc-b499f/authentication/providers
2. Vérifie que « Adresse e-mail/Mot de passe » est activé. Sinon, active-le (sans le « lien envoyé par e-mail »).
3. Ajoute le fournisseur « Google » s’il n’y est pas : active-le, choisis mon adresse comme e-mail d’assistance, enregistre.

## Étape 2 — Les adresses autorisées
1. Ouvre https://console.firebase.google.com/project/crocc-b499f/authentication/settings puis « Domaines autorisés ».
2. Vérifie que `formation-cr-cgt-occ.net` est dans la liste. Sinon, ajoute-le. N’enlève aucun domaine.

## Étape 3 — Les règles de sécurité
1. Ouvre https://console.firebase.google.com/project/crocc-b499f/firestore/rules
2. Avant de changer quoi que ce soit, compare les règles affichées avec le texte ci-dessous. Le nouveau texte ajoute « compteurs » (les parties jouées sans compte, sans nom). Si les règles affichées contiennent AUTRE CHOSE que « calendrier », « veille », « inscriptions », « joueurs », « activites », « sauvegardes », « signaux » et « compteurs » (et les fonctions « formateur » et « suivi »), arrête-toi et montre-le-moi : il ne faut rien perdre.
3. Sinon, remplace tout par ce texte, puis clique sur « Publier ». Dis-moi si la console signale une erreur.

```
rules_version = '2';
// Règles Firestore du projet CROCC (crocc-b499f)
// À coller dans la console Firebase : Firestore > Règles, puis « Publier ».
// UID du compte formateur : Authentication > Users.
service cloud.firestore {
  match /databases/{database}/documents {

    function formateur() {
      return request.auth != null && request.auth.uid == 'qmtsJuK0gUPVYUPLWAClDWNSF3H2';
    }

    // Compte Google qui consulte le suivi des joueurs du jeu : il lit leurs fiches, rien d'autre
    function suivi() {
      return request.auth != null && request.auth.uid == 'Fw7Bo1MjvqWaOEOpp4sQIRPAfRF3';
    }

    // Calendrier des formations (calendrier-formations.html) : tout le monde le lit,
    // seul le compte formateur le modifie
    match /calendrier/{docId} {
      allow read: if true;
      allow write: if formateur();
    }

    // Jeu « Rapport de force », compte facultatif : chacun écrit sa seule fiche ;
    // elle n'est lue que par la personne elle-même, le compte formateur et le compte de suivi
    match /joueurs/{uid} {
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.keys().hasOnly(['prenom', 'email', 'role', 'etape', 'resultat', 'rapport', 'jour', 'maj'])
        && request.resource.data.prenom is string && request.resource.data.prenom.size() > 0 && request.resource.data.prenom.size() <= 40
        && request.resource.data.email == request.auth.token.email
        && request.resource.data.role in ['remi', 'sarah', 'corinne']
        && request.resource.data.etape is int && request.resource.data.etape >= 1 && request.resource.data.etape <= 9
        && request.resource.data.resultat in ['', 'victoire', 'compromis', 'essoufflement']
        && request.resource.data.rapport is int && request.resource.data.rapport >= 0 && request.resource.data.rapport <= 100
        && request.resource.data.jour is int && request.resource.data.jour >= 0
        && request.resource.data.maj == request.time;
      allow read: if request.auth != null && (request.auth.uid == uid || formateur() || suivi());
      allow delete: if request.auth != null && (request.auth.uid == uid || formateur());
    }

    // Jeu « Rapport de force » : combien de parties chaque compte lance, et dans quel mode.
    // Mêmes lecteurs que la fiche
    match /activites/{uid} {
      function compteur(nom) {
        return !(nom in request.resource.data) || (request.resource.data[nom] is int && request.resource.data[nom] >= 0);
      }
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.keys().hasOnly(['entreprise', 'scenario', 'ul', 'ud', 'plusieurs', 'hote', 'dernier', 'vue', 'maj'])
        && compteur('entreprise') && compteur('scenario') && compteur('ul') && compteur('ud') && compteur('plusieurs') && compteur('hote')
        && request.resource.data.dernier in ['entreprise', 'scenario', 'ul', 'ud', 'plusieurs', 'hote']
        && request.resource.data.vue in ['2d', '3d']
        && request.resource.data.maj == request.time;
      allow read: if request.auth != null && (request.auth.uid == uid || formateur() || suivi());
      allow delete: if request.auth != null && (request.auth.uid == uid || formateur());
    }

    // Jeu « Rapport de force » : les parties jouées sans compte, en totaux par mois, sans nom ni adresse.
    // Tout le monde peut seulement ajouter une partie au mois en cours ; le formateur et le suivi les lisent
    match /compteurs/{mois} {
      function ceMois() {
        return mois == string(request.time.year()) + (request.time.month() < 10 ? '-0' : '-') + string(request.time.month());
      }
      function ajout(nom) {
        return request.resource.data.get(nom, 0) - (resource == null ? 0 : resource.data.get(nom, 0));
      }
      function unePartieDePlus() {
        return request.resource.data.keys().hasOnly(['entreprise', 'scenario', 'ul', 'ud', 'plusieurs', 'appareils', 'maj'])
          && ajout('entreprise') in [0, 1] && ajout('scenario') in [0, 1] && ajout('ul') in [0, 1]
          && ajout('ud') in [0, 1] && ajout('plusieurs') in [0, 1] && ajout('appareils') in [0, 1]
          && ajout('entreprise') + ajout('scenario') + ajout('ul') + ajout('ud') + ajout('plusieurs') == 1
          && request.resource.data.maj == request.time;
      }
      allow create, update: if ceMois() && unePartieDePlus();
      allow read: if formateur() || suivi();
      allow delete: if formateur();
    }

    // La sauvegarde de la partie, dans le compte : seule la personne la lit et l'écrit
    match /sauvegardes/{uid} {
      function bloc(nom) {
        return !(nom in request.resource.data) || (request.resource.data[nom].keys().hasOnly(['le', 'v'])
          && request.resource.data[nom].le is int && request.resource.data[nom].v is string
          && request.resource.data[nom].v.size() <= 300000);
      }
      allow create, update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.keys().hasOnly(['korvane', 'reglages', 'surmesure', 'maj'])
        && bloc('korvane') && bloc('reglages') && bloc('surmesure');
      allow read: if request.auth != null && request.auth.uid == uid;
      allow delete: if request.auth != null && (request.auth.uid == uid || formateur());
    }

    // Un nouvel inscrit : la date seule, sans nom ni adresse. Lisible par tous, c'est ce que
    // surveille l'alerte par e-mail (outils/alerte-inscrits.gs)
    match /signaux/{uid} {
      allow create: if request.auth != null && request.auth.uid == uid
        && request.resource.data.keys().hasOnly(['le']) && request.resource.data.le == request.time;
      allow read: if true;
      allow delete: if request.auth != null && (request.auth.uid == uid || formateur());
    }

    // Veille juridique : lecture publique ; l'écriture passe par /api/veille-sync
    // (compte de service, non concerné par ces règles)
    match /veille/{docId} {
      allow read: if true;
      allow write: if formateur();
    }

    // Inscriptions des stagiaires (inscription.html) :
    // tout le monde peut s'inscrire, seul le compte formateur lit et supprime
    match /inscriptions/{docId} {
      allow create: if request.resource.data.keys().hasOnly(['session', 'nom', 'prenom', 'email', 'date'])
        && request.resource.data.session is string && request.resource.data.session.size() <= 60
        && request.resource.data.nom is string && request.resource.data.nom.size() > 0 && request.resource.data.nom.size() <= 80
        && request.resource.data.prenom is string && request.resource.data.prenom.size() > 0 && request.resource.data.prenom.size() <= 80
        && request.resource.data.email is string && request.resource.data.email.size() <= 120
        && request.resource.data.email.matches('^[^@ ]+@[^@ ]+[.][^@ ]+$')
        && request.resource.data.date is string && request.resource.data.date.size() <= 40;
      allow read, delete: if formateur();
    }
  }
}
```

## Étape 4 — L’alerte au formateur et le mail de bienvenue (gratuits, dans mon compte Google)
1. Ouvre https://script.google.com et le projet « Alerte inscrits CROCC » (crée-le s’il n’existe pas). Le compte Google doit être le propriétaire du projet Firebase.
2. Dans le fichier `Code.gs`, efface le contenu et colle exactement ce code, puis enregistre :

```javascript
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
```

3. Dans « Paramètres du projet » (la roue dentée), coche « Afficher le fichier manifeste appsscript.json ». Reviens à l’éditeur, ouvre `appsscript.json`, remplace tout par ceci et enregistre :

```json
{
  "timeZone": "Europe/Paris",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.send_mail",
    "https://www.googleapis.com/auth/script.scriptapp",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/datastore"
  ]
}
```

4. Choisis la fonction « essaiBienvenue » puis « Exécuter ». Google demande une autorisation : arrête-toi et laisse-moi cliquer (« Google n’a pas validé cette application » est normal pour un script à moi : « Paramètres avancés »). Le script demande à envoyer des e-mails en mon nom, à voir mon adresse, à se lancer tout seul, à lire une page sur internet et à accéder à la base Firestore (pour lire le prénom et l’adresse des nouveaux inscrits).
5. Vérifie que j’ai reçu le mail « Bienvenue, camarade ✊ » (regarde aussi les indésirables). Si le journal montre une erreur, copie-la-moi en entier et arrête-toi.
6. Choisis ensuite « installer » puis « Exécuter ». Vérifie que j’ai reçu « Alertes « Rapport de force » : c’est en place ».

## Étape 5 — Une alerte de budget (demande-moi d’abord)
Ne le fais que si la console indique l’offre payante (Blaze) ; en offre gratuite (Spark), il n’y a rien à payer. Demande-moi si je veux un e-mail en cas de dépense. Si oui : ouvre https://console.cloud.google.com/billing , choisis le compte de facturation du projet, « Budgets et alertes », crée un budget mensuel de 5 € pour le projet crocc-b499f, avec des alertes par e-mail à 50 %, 90 % et 100 %. Un budget prévient, il ne coupe rien.

## À la fin
Fais-moi la liste : ce qui est fait, ce qui ne l’est pas, et ce que je dois encore faire moi-même.
