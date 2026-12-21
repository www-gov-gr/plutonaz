/* =====================================================================
   SERVICE WORKER — κάνει την εφαρμογή να ανοίγει και χωρίς internet
   ===================================================================== */

// Όταν αλλάξεις οποιοδήποτε αρχείο (φωτογραφία, κείμενο), άλλαξε και τον
// αριθμό εδώ (v2, v3...) ώστε να κατέβουν οι νέες εκδόσεις.
const CACHE_NAME = "my-app-v1";

// ΛΙΣΤΑ ΑΡΧΕΙΩΝ που θα αποθηκευτούν στο κινητό.
// Βάλε εδώ όλα τα αρχεία σου: σελίδες, φωτογραφίες, εικονίδια.
const ASSETS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "images/background.jpg",
  "images/strip.jpg",
  "images/card1.jpg",
  "images/card2.jpg",
  "images/card3.jpg",
  "images/icon-180.png",
  "images/icon-192.png",
  "images/icon-512.png",
  "page1.html",
  "page2.html",
  "page3.html"
];

/* ---------- Από εδώ και κάτω δεν χρειάζεται να αλλάξεις τίποτα ---------- */

// Εγκατάσταση: αποθηκεύει κάθε αρχείο της λίστας.
// Αν ένα αρχείο λείπει, τα υπόλοιπα αποθηκεύονται κανονικά.
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(
        ASSETS.map(function (url) {
          return cache.add(url).catch(function () {});
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

// Ενεργοποίηση: σβήνει τις παλιές εκδόσεις της cache.
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

// Κάθε αίτημα: πρώτα από την cache (γρήγορο, δουλεύει offline),
// και στο παρασκήνιο κατεβάζει την πιο πρόσφατη έκδοση για την επόμενη φορά.
self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // εξωτερικά links: κανονικά από το δίκτυο

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      const network = fetch(req).then(function (response) {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, copy);
          });
        }
        return response;
      }).catch(function () {
        return cached || caches.match("index.html");
      });

      return cached || network;
    })
  );
});
