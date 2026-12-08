const ROOT = new URL('./', self.location);
const PREFIX = 'revierwissen:' + ROOT.pathname + ':';
const CACHE = PREFIX + 'v1';
const ASSETS = ['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS.map(path => new Request(new URL(path, ROOT), {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname)) return;
  if (request.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===ROOT.pathname+'index.html')){
    event.respondWith(fetch(request).catch(async ()=> (await caches.match(new URL('index.html',ROOT),{cacheName:CACHE})) || Response.error()));
  }else if(ASSETS.some(path=>new URL(path,ROOT).href===url.href)){
    event.respondWith(caches.match(request,{cacheName:CACHE}).then(cached=>cached||fetch(request)));
  }
});
