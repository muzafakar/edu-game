// Keeps a copy of the game on the device, so it opens without internet.
// The saved copy is always used first; each online visit then refreshes it for the next visit.
// Add any new file the game needs to this list.
const FILES = [
  './', 'style.css', 'words.js', 'friends.js', 'feed.js', 'train.js', 'game.js', 'voice-id.js', 'voice-en.js',
  'fonts/fredoka.woff2', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
const CACHE = 'pintu-rahasia';

// Asks the server which files changed (by their ETag), and downloads only those.
// Nothing is saved until every download has finished, so a dropped connection can't leave half an update.
async function refresh() {
  const cache = await caches.open(CACHE);
  const changed = await Promise.all(FILES.map(async f => {
    const tag = (await cache.match(f))?.headers.get('etag');
    const r = await fetch(f, { cache: 'no-store', headers: tag ? { 'If-None-Match': tag } : {} });
    if (r.status === 304) return null;
    if (!r.ok) throw new Error(`${f}: ${r.status}`);
    return [f, new Response(await r.blob(), { headers: r.headers })];
  }));
  await Promise.all(changed.filter(Boolean).map(([f, r]) => cache.put(f, r)));
}

addEventListener('install', e => e.waitUntil(refresh().then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('message', e => { if (e.data === 'refresh') e.waitUntil(refresh().catch(() => {})); }); // offline: keep what we have
addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.href.split(/[?#]/)[0].replace(/\/index\.html$/, '/');
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fetch(e.request)));
});
