// public/sw.js
self.addEventListener('install', (evt) => {
  self.skipWaiting();
});

self.addEventListener('activate', (evt) => {
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Only intercept API calls (adjust path as needed)
  if (!req.url.includes('/api')) {
    return; // let other requests pass through
  }

  event.respondWith((async () => {
    try {
      const origResp = await fetch(req);
      // Clone the response so we can read body and reuse
      const cloned = origResp.clone();

      // Create a new headers object and copy all headers except WWW-Authenticate
      const newHeaders = new Headers();
      for (const pair of cloned.headers.entries()) {
        const key = pair[0];
        if (key.toLowerCase() === 'www-authenticate') continue;
        newHeaders.append(pair[0], pair[1]);
      }

      // Read body as ArrayBuffer (works for json / blob / text)
      const body = await cloned.arrayBuffer();

      return new Response(body, {
        status: cloned.status,
        statusText: cloned.statusText,
        headers: newHeaders
      });
    } catch (err) {
      // If fetch fails, fallback to a network error response
      return new Response(JSON.stringify({ error: 'Network error' }), {
        status: 502,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  })());
});
