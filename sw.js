const CACHE = 'cgt-atmp-v31';
const PRECACHE = [
  '/', '/index.html', '/stagiaires.html', '/carnet-atmp.html',
  '/fiche-delegue.html', '/argumentaire.html', '/lexique.html',
  '/faq-atmp.html', '/recherche.html', '/404.html',
  '/procedure-at.html', '/comparatif-statuts.html',
  '/quiz/index.html', '/quiz/quiz-atmp.html', '/quiz/quiz-sst.html',
  '/quiz/quiz-prevoyance.html', '/quiz/quiz-handicap.html', '/quiz/quiz-fp.html',
  '/fiches-memo/index.html', '/fiches-memo/fiche-atmp.html', '/fiches-memo/fiche-sst.html',
  '/fiches-memo/fiche-prevoyance.html', '/fiches-memo/fiche-handicap.html', '/fiches-memo/fiche-atmp-fp.html',
  '/assets/style.css', '/assets/cgt-ui.js', '/assets/motion.js', '/assets/a11y.js', '/assets/favicon.svg', '/assets/icons.svg', '/assets/logo-cgt-occitanie-web.jpg', '/assets/hero-stagiaire.webp', '/assets/hero-formateur.webp',
  'https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700&display=swap'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE).catch(() => {})));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // Les pages de connexion (relayées vers Firebase) ne passent pas par le cache
  if (url.pathname.startsWith('/__/')) return;

  // Fichiers du site (pages, scripts, documents) : réseau d'abord, pour que chaque
  // mise à jour soit visible tout de suite ; le cache ne sert que hors connexion.
  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(resp => {
        // Le navigateur refuse une page obtenue après renvoi (ERR_FAILED) : on lui laisse suivre le renvoi lui-même
        if (resp.redirected && e.request.mode === 'navigate') return Response.redirect(resp.url, 302);
        if (resp.ok) {
          const clone = resp.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return resp;
      }).catch(() => caches.match(e.request).then(cached => cached || caches.match('/404.html')))
    );
    return;
  }

  // Ressources externes (polices, bibliothèques) : cache d'abord
  e.respondWith(
    caches.match(e.request).then(cached => cached ||
      fetch(e.request).then(resp => {
        const clone = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return resp;
      })
    )
  );
});
