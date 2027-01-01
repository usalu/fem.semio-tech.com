/** 📴️ Keeps an offline copy and revalidates mutable URLs before using the browser’s HTTP cache. */
const CACHE = "fem-5b11f16fd603";
const ARTIFACT = "031978a16dac";
const ASSETS = "fem-assets-" + ARTIFACT;
const MODULE_PREFIXES = ["/m-2bade92f78d6/","/m-c90634067edd/"];
const CORES = {"/m-2bade92f78d6/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core.wasm.gz.bin?h=01e2361031d6708a3417286edca1a7b6":{"slot":0,"digest":"ee1c8537ea018b8fc42306e1118ebb0f7387901793cae8e65a8723a920e96c80","dimension":"2d","cacheKey":"/.semio-core/2d/slot/0"},"/m-2bade92f78d6/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core2.wasm.gz.bin?h=01e2361031d6708a3417286edca1a7b6":{"slot":1,"digest":"9c660658bd66f22d70c9652fedf803bfcf2258b0953137918575455c03443656","dimension":"2d","cacheKey":"/.semio-core/2d/slot/1"},"/m-2bade92f78d6/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core3.wasm.gz.bin?h=01e2361031d6708a3417286edca1a7b6":{"slot":2,"digest":"03c077980747bf07eace5975406f8c3680f811ee54942443324baf4c2803f87a","dimension":"2d","cacheKey":"/.semio-core/2d/slot/2"},"/m-c90634067edd/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core.wasm.gz.bin?h=1972415aad7338ffaf1d56f5ba73e2eb":{"slot":0,"digest":"a08929b8d9a5209d5b733e6c046901a5922febaed2a437904ce8e4abfac10545","dimension":"3d","cacheKey":"/.semio-core/slot/0"},"/m-c90634067edd/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core2.wasm.gz.bin?h=1972415aad7338ffaf1d56f5ba73e2eb":{"slot":1,"digest":"9c660658bd66f22d70c9652fedf803bfcf2258b0953137918575455c03443656","dimension":"3d","cacheKey":"/.semio-core/slot/1"},"/m-c90634067edd/%F0%9F%8F%97%EF%B8%8Ffem/semio_hub_fem_component.core3.wasm.gz.bin?h=1972415aad7338ffaf1d56f5ba73e2eb":{"slot":2,"digest":"03c077980747bf07eace5975406f8c3680f811ee54942443324baf4c2803f87a","dimension":"3d","cacheKey":"/.semio-core/slot/2"}};
const WORKER_ID = "e5871eac348f6eb78d6ba3c3ed821334e936a9b0b9e89f4ee35da63c32d80739";
const CORE_CACHE = "fem-core-v1";
const CORE_PATHS = new Map(Object.entries(CORES).map(([url, core]) => [url.split("?")[0], core]));
const coreTransfers = new Map();
const coreNetworkReads = new Map();
const PAGES = ["/bundles/CiO6UdRy97IjC_uG.css", "/", "/2d/", "/3d/", "/previews/2d.webp", "/previews/2d-dark.webp", "/previews/3d.webp", "/previews/3d-dark.webp", "/favicon.svg", "/favicon.ico", "/🖼️assets/🔤️fonts/🚀️anta/🏛️latin/📖️regular/🗜️compressed.woff2", "/🖼️assets/🔣️icons/🔷️shapes/⬜️square.svg", "/🖼️assets/🔣️icons/🔷️shapes/🧊️cube.svg", "/🖼️assets/🔣️icons/🧭️navigation/↗️square-arrow-up-right.svg", "/🖼️assets/🔣️icons/🔎️viewing/🔲️maximize-2.svg", "/🖼️assets/👆️cursor/🖱️default/☀️light.svg", "/🖼️assets/👆️cursor/🖱️default/🌙️dark.svg", "/🖼️assets/👆️cursor/👆️pointer/☀️light.svg", "/🖼️assets/👆️cursor/👆️pointer/🌙️dark.svg", "/🖼️assets/👆️cursor/🖱️default/✏️light-source.svg", "/🖼️assets/👆️cursor/🖱️default/🖋️dark-source.svg", "/🖼️assets/👆️cursor/👆️pointer/✏️light-source.svg", "/🖼️assets/👆️cursor/👆️pointer/🖋️dark-source.svg"].filter(Boolean).map(encodeURI);
const PRECACHED_ASSETS = new Set(PAGES.filter(path => !path.endsWith("/")));
const HASHED = /^\/(bundles|m-[0-9a-f]{12})\//;
/** 🗃️ Adds what the copy does not hold yet. */
const cacheName = path => HASHED.test(path) ? ASSETS : CACHE;
const keep = paths => Promise.all([...new Set(paths)].filter(path => !CORE_PATHS.has(path)).map(async path => {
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
        if (origin !== self.location.origin || (!pathname.startsWith("/bundles/") && !MODULE_PREFIXES.some(prefix => pathname.startsWith(prefix)))) continue;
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
  const core = !probe && (url.search ? CORES[url.pathname + url.search] : CORE_PATHS.get(url.pathname));
  if (core && Number.isInteger(core.slot) && core.slot >= 0 && core.slot < 3 && /^[0-9a-f]{64}$/.test(core.digest)) {
    const writes = [];
    const reload = request.cache === "reload";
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
      const key = new URL(core.cacheKey ?? `/.semio-core/slot/${core.slot}`, self.location.origin).href;
      try {
        cache = await caches.open(CORE_CACHE);
        if (!reload) hit = await cache.match(key);
      } catch {}
      if (hit?.headers.get("x-semio-core-sha256") === core.digest) return hit;
      const networkKey = url.pathname;
      const reads = coreNetworkReads.get(networkKey) ?? new Set();
      const cacheMode = reads.size ? "no-store" : reload ? "reload" : "default";
      const read = {};
      reads.add(read);
      coreNetworkReads.set(networkKey, reads);
      const release = () => {
        reads.delete(read);
        if (!reads.size && coreNetworkReads.get(networkKey) === reads) coreNetworkReads.delete(networkKey);
      };
      let response, original;
      try {
        original = await fetch(request, { signal: controller?.signal, cache: cacheMode });
        response = original;
        if (original.body) {
          const stream = new TransformStream();
          writes.push(original.body.pipeTo(stream.writable, { signal: controller?.signal }).catch(() => {}).finally(release));
          response = new Response(stream.readable, { status: original.status, statusText: original.statusText, headers: original.headers });
        } else release();
      } catch (error) {
        release();
        throw error;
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
  event.respondWith(immutable || PRECACHED_ASSETS.has(url.pathname) ? kept().then((found) => found || fetched()) : fetched().catch(async (error) => (await kept()) || Promise.reject(error)));
});
