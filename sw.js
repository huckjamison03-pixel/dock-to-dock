// Gets the newest app when there's a good connection, otherwise opens the phone's own copy.
// Live dock counts and searches always go to the network.
const CACHE = 'dock-to-dock';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const ours = u.origin === location.origin && !u.pathname.endsWith('my-stops.json');
  if (e.request.method !== 'GET' || !(ours || /^(unpkg\.com|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname))) return;
  const fresh = caches.open(CACHE).then(async c => { const r = await fetch(e.request, ours ? { cache: 'no-cache' } : {}); if (r.ok) await c.put(e.request, r.clone()); return r; });
  e.waitUntil(fresh.catch(() => {}));
  const wait = ours && !u.pathname.endsWith('network.json') ? 2500 : 0;
  e.respondWith(caches.match(e.request).then(hit => !hit ? fresh : !wait ? hit : Promise.race([fresh.catch(() => hit), new Promise(r => setTimeout(r, wait, hit))])));
});
