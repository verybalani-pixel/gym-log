const prefix = 'gym-log-shell-';
const cacheName = prefix+'v1';
const files = ['./','./index.html','./style.css','./exercises.js','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png',
  './images/Barbell_Bench_Press_-_Medium_Grip.jpg',
  './images/Barbell_Squat.jpg',
  './images/Bent_Over_Barbell_Row.jpg',
  './images/Crunches.jpg',
  './images/Dumbbell_Bicep_Curl.jpg',
  './images/Dumbbell_Lunges.jpg',
  './images/Dumbbell_Shoulder_Press.jpg',
  './images/Plank.jpg',
  './images/Pushups.jpg',
  './images/Side_Lateral_Raise.jpg',
  './images/Triceps_Pushdown.jpg',
  './images/Wide-Grip_Lat_Pulldown.jpg',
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
