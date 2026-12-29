/**
 * Part of the service worker (workbox.importScripts in vite.config.ts). WebAssembly may only use several
 * threads on a page with these two headers. GitHub Pages can't send them, so they're added here to the
 * app's own pages and workers as they're served from the cache.
 *
 * "credentialless" lets files from other sites (product photos) load as before, only without cookies.
 */
const HEADERS = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'credentialless' };

async function isolated(response) {
  const r = await response;
  if (!r || r.type === 'opaque' || r.type === 'opaqueredirect' || r.type === 'error') return r;
  const headers = new Headers(r.headers);
  for (const [k, v] of Object.entries(HEADERS)) headers.set(k, v);
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers });
}

// Workbox still decides what to answer with. This only changes the answer on its way out.
const respondWith = FetchEvent.prototype.respondWith;
FetchEvent.prototype.respondWith = function (response) {
  const { mode, destination } = this.request;
  const ours = mode === 'navigate' || destination === 'worker' || destination === 'sharedworker';
  respondWith.call(this, ours ? isolated(response) : response);
};
