// Önce ağ, bağlantı yoksa önbellek: site güncellenince eski sürüm takılı kalmaz
const AD='site-v1',TEMEL=['/','/assets/portfolio/site.css','/assets/portfolio/site.js','/assets/portfolio/en.js','/manifest.webmanifest'];

self.addEventListener('install',e=>e.waitUntil(caches.open(AD).then(c=>c.addAll(TEMEL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==AD).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),sayfa=r.mode==='navigate';
 // Dış adresler, müzik stüdyosu, video, ses, gif ve PDF'e karışılmaz
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/studyo/')||r.headers.has('range')||!(sayfa||/\.(css|js|webp|webmanifest)$/.test(u.pathname))||u.pathname.endsWith('.pdf'))return;
 const yer=u.origin+u.pathname; // ?lang=en gibi ekler aynı sayfayı ikinci kez saklamasın
 e.respondWith(fetch(r).then(y=>{
  if(y.status===200&&!y.redirected){const k=y.clone();e.waitUntil(caches.open(AD).then(c=>c.put(yer,k)).catch(()=>{}))}
  return y;
 }).catch(async()=>await caches.match(yer)||sayfa&&await caches.match('/')||Response.error()));
});
