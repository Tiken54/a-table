// Hors connexion : réseau d'abord pour rester à jour, copie locale sinon.
const C='a-table-2',F=['./','index.html','style.css','recettes.js','moteur.js','dessins.js','app.js','manifest.webmanifest','icone-192.png','icone-512.png']
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('a-table-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{const u=new URL(e.request.url)
if(e.request.method!=='GET'||!(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return
e.respondWith((async()=>{const c=await caches.open(C),k=u.origin===location.origin?u.origin+u.pathname:e.request
if(u.hostname==='fonts.gstatic.com'){const h=await c.match(k);if(h)return h}
try{const r=await Promise.race([fetch(e.request),new Promise((_,n)=>setTimeout(n,4000))]);if(r&&(r.ok||r.type==='opaque'))c.put(k,r.clone());return r}
catch{return (await c.match(k))||fetch(e.request)}})())})
