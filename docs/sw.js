// Maths Mountain offline support.
// The app files are saved on the device the first time the game is opened.
// After that the game opens from the saved copy straight away (even with no
// internet) and quietly fetches any newer version in the background, which
// is used the next time the game is opened.
const CACHE = 'maths-mountain-v15';
// Voice clips never change (a new recording gets a new file name), so they live in their own
// cache that survives app updates.
const VOICE = 'mmvoice-1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './voice/index.json', './jua.woff2', './english.js', './english.css', './voice-en/index.json', './quests.js', './quests.css', './path.js', './path.css', './voice-path/index.json'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('maths-mountain-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Google Font files: keep the first copy for good.
  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.open(CACHE).then(c => c.match(req).then(hit => hit || Promise.race([fetch(req), new Promise((_, no) => setTimeout(no, 4000))]).then(res => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      }).catch(() => new Response('', { status: 504 }))))
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // Recorded voice clips: use the saved copy, fetch and save it the first time.
  if (/\/voice(-en|-path)?\/[0-9a-f]{8}\.m4a$/.test(url.pathname)) {
    e.respondWith(caches.open(VOICE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))));
    return;
  }

  // The game itself: answer from the saved copy, refresh it in the background.
  const key = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(
    caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true }).then(hit => {
      const update = fetch(req).then(res => {
        if (res.ok) c.put(key, res.clone());
        return res;
      }).catch(() => hit || new Response('Offline', { status: 503 }));
      if (hit) { e.waitUntil(update.then(() => {}, () => {})); return hit; }
      return update;
    }))
  );
});
