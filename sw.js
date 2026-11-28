const prefix = 'gym-log-shell-';
const cacheName = prefix+'v2';
const files = ['./','./index.html','./style.css','./exercises.js','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png',
  './Barbell_Bench_Press_-_Medium_Grip.jpg',
  './Barbell_Squat.jpg',
  './Bent_Over_Barbell_Row.jpg',
  './Crunches.jpg',
  './Dumbbell_Bicep_Curl.jpg',
  './Dumbbell_Lunges.jpg',
  './Dumbbell_Shoulder_Press.jpg',
  './Plank.jpg',
  './Pushups.jpg',
  './Side_Lateral_Raise.jpg',
  './Triceps_Pushdown.jpg',
  './Wide-Grip_Lat_Pulldown.jpg',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix) && key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method!=='GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    const existing = await cache.match(request);
    if (existing) return existing;
    if (request.mode==='navigate') {
      const home = await cache.match('./');
      if (home) return home;
    }
    return fetch(request);
  }));
});
