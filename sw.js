// Hors connexion : réseau d'abord pour rester à jour, copie locale sinon.
const C='a-table-8',F=['./','index.html','style.css','recettes.js','moteur.js','carnet1.js','carnet2.js','carnet3.js','carnet4.js','noire.js','dessins.js','app.js','actu.js','table.js','plus.js','ecrans.js','manifest.webmanifest','icone-192.png','icone-512.png','polices/caprasimo.woff2','polices/figtree.woff2']
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('a-table-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{const u=new URL(e.request.url)
if(e.request.method!=='GET'||u.origin!==location.origin)return
e.respondWith((async()=>{const c=await caches.open(C),k=u.origin+u.pathname
if(/woff2$/.test(k)){const h=await c.match(k);if(h)return h}
try{const r=await Promise.race([fetch(e.request),new Promise((_,n)=>setTimeout(n,4000))]);if(r&&(r.ok||r.type==='opaque'))c.put(k,r.clone());return r}
catch{return (await c.match(k))||fetch(e.request)}})())})
