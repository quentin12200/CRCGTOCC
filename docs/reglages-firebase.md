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
2. Avant de changer quoi que ce soit, compare les règles affichées avec le texte ci-dessous. Le nouveau texte ajoute « joueurs », « sauvegardes » et « signaux », et réserve l’écriture de « calendrier » au formateur. Si les règles affichées contiennent AUTRE CHOSE que « calendrier », « veille », « inscriptions », « joueurs », « sauvegardes » et « signaux » (et la fonction « formateur »), arrête-toi et montre-le-moi : il ne faut rien perdre.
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

    // Calendrier des formations (calendrier-formations.html) : tout le monde le lit,
    // seul le compte formateur le modifie
    match /calendrier/{docId} {
      allow read: if true;
      allow write: if formateur();
    }

    // Jeu « Rapport de force », compte facultatif : chacun écrit sa seule fiche ;
    // elle n'est lue que par la personne elle-même et par le compte formateur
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
      allow read, delete: if request.auth != null && (request.auth.uid == uid || formateur());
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

## Étape 4 — L’alerte par e-mail (gratuite, dans mon compte Google)
1. Ouvre https://script.google.com et crée un « Nouveau projet ». Nomme-le « Alerte inscrits CROCC ».
2. Dans le fichier `Code.gs`, efface le contenu et colle exactement ce code, puis enregistre :

```javascript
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
```

3. En haut, choisis la fonction « installer » puis clique sur « Exécuter ».
4. Google va demander une autorisation : arrête-toi et laisse-moi cliquer. (Il affichera « Google n’a pas validé cette application » : c’est normal pour un script à moi ; je passerai par « Paramètres avancés ».) Le script demande à envoyer des e-mails en mon nom, à voir mon adresse, à se lancer tout seul et à lire une page sur internet.
5. Après mon accord, vérifie que le journal d’exécution ne montre pas d’erreur, puis que j’ai reçu dans Gmail « Alertes « Rapport de force » : c’est en place » (regarde aussi les indésirables).
6. Si l’erreur dit « Lecture refusée », l’étape 3 n’est pas publiée : reviens-y.

## Étape 5 — Une alerte de budget (demande-moi d’abord)
Ne le fais que si la console indique l’offre payante (Blaze) ; en offre gratuite (Spark), il n’y a rien à payer. Demande-moi si je veux un e-mail en cas de dépense. Si oui : ouvre https://console.cloud.google.com/billing , choisis le compte de facturation du projet, « Budgets et alertes », crée un budget mensuel de 5 € pour le projet crocc-b499f, avec des alertes par e-mail à 50 %, 90 % et 100 %. Un budget prévient, il ne coupe rien.

## À la fin
Fais-moi la liste : ce qui est fait, ce qui ne l’est pas, et ce que je dois encore faire moi-même.
