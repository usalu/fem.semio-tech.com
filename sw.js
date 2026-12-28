/** 📴️ Keeps an offline copy and revalidates mutable URLs before using the browser’s HTTP cache. */
const CACHE = "fem-f25668add04d";
const ARTIFACT = "988e7eb37b8e";
const ASSETS = "fem-assets-" + ARTIFACT;
const CORES = {"/m-988e7eb37b8e/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core.wasm.gz.bin?h=edbb220b7a648e2cda3a8446a660399b":{"slot":0,"digest":"4c44f43ec213fcc5607cb24a065ca6b0601e62449e3bbb0be39d625d88e6ffca"},"/m-988e7eb37b8e/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core2.wasm.gz.bin?h=edbb220b7a648e2cda3a8446a660399b":{"slot":1,"digest":"3d49e5d130dbf300e8e97ccafc6418d69a91bd7cdc37a12a41d156e7a25896bf"},"/m-988e7eb37b8e/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core3.wasm.gz.bin?h=edbb220b7a648e2cda3a8446a660399b":{"slot":2,"digest":"b9db94f44aa79df2b53220e7ad8cc647e4b0bf77fb68cb0db3ff75bb42947ded"}};
const WORKER_ID = "dbadcc0495d2ef0b7fd0d0cd10b3bd3efd146fb2566987a9c5d0fb372091250c";
const CORE_CACHE = "fem-core-v1";
const coreTransfers = new Map();
const PAGES = ["/", "/2d/", "/3d/", "/previews/2d.webp", "/previews/3d.webp", "/favicon.svg", "/favicon.ico", "/🖼️assets/🔤️fonts/🚀️anta/🏛️latin/📖️regular/🗜️compressed.woff2", "/🖼️assets/🔣️icons/🔷️shapes/⬜️square.svg", "/🖼️assets/🔣️icons/🔷️shapes/🧊️cube.svg", "/🖼️assets/🔣️icons/🧭️navigation/↗️square-arrow-up-right.svg"].map(encodeURI);
const HASHED = /^\/(bundles|m-[0-9a-f]{12})\//;
/** 🗃️ Adds what the copy does not hold yet. */
const cacheName = path => HASHED.test(path) ? ASSETS : CACHE;
const keep = paths => Promise.all(paths.map(async path => {
  const cache = await caches.open(cacheName(path));
  return (await cache.match(path, { ignoreVary: true })) || cache.add(new Request(path, { cache: HASHED.test(path) ? "default" : "no-cache" }));
})).catch(() => {});

/** 🧰️ Carries immutable requests for the active build into the cache shared by its site releases. */
async function retireCaches() {
  const expired = (await caches.keys()).filter(name => /^fem-(?:assets-)?[0-9a-f]{12}$/.test(name) && name !== CACHE && name !== ASSETS);
  const assets = await caches.open(ASSETS);
  for (const name of expired) {
    if (!name.startsWith("fem-assets-")) {
      const previous = await caches.open(name);
      for (const request of await previous.keys()) {
        const { origin, pathname } = new URL(request.url);
        if (origin !== self.location.origin || (!pathname.startsWith("/bundles/") && !pathname.startsWith("/m-" + ARTIFACT + "/"))) continue;
        if (await assets.match(pathname, { ignoreVary: true })) continue;
        const response = await previous.match(request, { ignoreVary: true });
        if (response?.ok) await assets.put(pathname, response);
      }
    }
    await caches.delete(name);
  }
}
self.addEventListener("install", () => self.skipWaiting());
/* The page is claimed before the start pages are copied: the first visit does not wait for them. */
self.addEventListener("activate", event => event.waitUntil(retireCaches().catch(() => {}).then(() => self.clients.claim()).then(() => keep(PAGES))));
/* A page names what it loaded before this worker controlled it. */
self.addEventListener("message", (event) => {
  if (event.data?.kind === "cancel-core-startup") {
    for (const transfer of coreTransfers.get(event.source?.id) ?? []) transfer.abort();
    return;
  }
  if (!Array.isArray(event.data)) return;
  if (!event.data.length && event.ports[0]) { event.ports[0].postMessage(WORKER_ID); return; }
  event.waitUntil(keep(event.data.map((url) => new URL(url)).filter((url) => url.origin === self.location.origin).map((url) => url.pathname)));
});
self.addEventListener("fetch", (event) => {
  const request = event.request, url = new URL(request.url);
  const probe = request.method === "HEAD";
  if ((request.method !== "GET" && !probe) || url.origin !== self.location.origin || request.headers.has("range")) return;
  const core = !probe && Object.hasOwn(CORES, url.pathname + url.search) && CORES[url.pathname + url.search];
  if (core && Number.isInteger(core.slot) && core.slot >= 0 && core.slot < 3 && /^[0-9a-f]{64}$/.test(core.digest)) {
    const writes = [];
    const client = event.clientId;
    const controller = client ? new AbortController() : null;
    const active = client ? coreTransfers.get(client) ?? new Set() : null;
    const abort = () => controller?.abort();
    if (active) {
      active.add(controller);
      coreTransfers.set(client, active);
      if (request.signal.aborted) abort();
      else request.signal.addEventListener("abort", abort, { once: true });
    }
    const task = (async () => {
      let cache, hit;
      const key = new URL(`/.semio-core/slot/${core.slot}`, self.location.origin).href;
      try {
        cache = await caches.open(CORE_CACHE);
        hit = await cache.match(key);
      } catch {}
      if (hit?.headers.get("x-semio-core-sha256") === core.digest) return hit;
      const original = controller ? await fetch(request, { signal: controller.signal }) : await fetch(request);
      let response = original;
      if (controller && original.body) {
        const stream = new TransformStream();
        writes.push(original.body.pipeTo(stream.writable, { signal: controller.signal }).catch(() => {}));
        response = new Response(stream.readable, { status: original.status, statusText: original.statusText, headers: original.headers });
      }
      if (cache && original.status === 200 && !original.redirected) {
        try {
          const copy = response.clone(), headers = new Headers(copy.headers);
          headers.set("x-semio-core-sha256", core.digest);
          writes.push(cache.put(key, new Response(copy.body, { status: copy.status, statusText: copy.statusText, headers })).catch(() => {}));
        } catch {}
      }
      return response;
    })();
    event.respondWith(task);
    event.waitUntil(task.then(() => Promise.all(writes), () => {}).finally(() => {
      if (!active) return;
      request.signal.removeEventListener("abort", abort);
      active.delete(controller);
      if (!active.size) coreTransfers.delete(client);
    }));
    return;
  }
  const name = cacheName(url.pathname);
  const kept = () => caches.match(url.pathname, { cacheName: name, ignoreVary: true }).then((found) => found && (probe ? new Response(null, { headers: found.headers }) : found));
  const immutable = HASHED.test(url.pathname);
  const fetched = () => (immutable ? fetch(request) : request.mode === "navigate" && !probe ? fetch(url.href, { cache: "no-store", credentials: "same-origin", redirect: "manual" }) : fetch(request, { cache: "no-cache" })).then((response) => {
    if (!probe && response.status === 200 && !response.redirected) {
      const copy = response.clone();
      event.waitUntil(caches.open(name).then((cache) => cache.put(url.pathname, copy)).catch(() => {}));
    }
    return response;
  });
  event.respondWith(immutable ? kept().then((found) => found || fetched()) : fetched().catch(async (error) => (await kept()) || Promise.reject(error)));
});
