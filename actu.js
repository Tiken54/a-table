'use strict'
// Le fil : rappels de produits en direct, saison, fêtes, astuces. Et le scanner de produits.

/* ---------- Rappels officiels (RappelConso, données publiques) ---------- */
const RAPPEL='https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/rappelconso-v2-gtin-trie/records'
const CHAMPS='gtin,numero_fiche,libelle,marque_produit,sous_categorie_produit,motif_rappel,distributeurs,date_publication,lien_vers_la_fiche_rappel,conduites_a_tenir_par_le_consommateur'
const Actu={L:[],t:0,err:false,occupe:false,
lire(){try{const j=JSON.parse(localStorage.getItem('atable.actu'));if(j){this.L=j.L;this.t=j.t}}catch{}},
async charge(force){if(this.occupe||!navigator.onLine||!force&&Date.now()-this.t<2*36e5)return;this.occupe=true
try{const q=new URLSearchParams({limit:'60',order_by:'date_publication desc',where:'categorie_produit="alimentation"',select:CHAMPS}),r=await fetch(RAPPEL+'?'+q);if(!r.ok)throw 0
const vus=new Set();this.L=(await r.json()).results.map(ligneRappel).filter(x=>x&&!/animaux/.test(x.cat)&&!vus.has(x.id)&&vus.add(x.id)).slice(0,40);this.t=Date.now();this.err=false
try{localStorage.setItem('atable.actu',JSON.stringify({L:this.L,t:this.t}))}catch{}}catch{this.err=true}
this.occupe=false;if((ui.tab==='jour'||ui.tab==='fil')&&!pile.length&&!ui.cook?.ouvert&&!glisse&&!invite)rafraichir()}}
const phrase=s=>{s=String(s||'').replace(/\s+/g,' ').trim().toLowerCase();return s?s[0].toUpperCase()+s.slice(1):''}
const lienSur=u=>/^https:\/\/rappel\.conso\.gouv\.fr\//.test(u||'')?u:'https://rappel.conso.gouv.fr/'
const ligneRappel=x=>x&&x.libelle?{id:x.numero_fiche,n:phrase(x.libelle).slice(0,90),m:phrase(x.marque_produit).slice(0,40),cat:norm(x.sous_categorie_produit||''),pq:phrase(x.motif_rappel).slice(0,160),ou:phrase(x.distributeurs).slice(0,60),d:String(x.date_publication||'').slice(0,10),l:lienSur(x.lien_vers_la_fiche_rappel),f:phrase(String(x.conduites_a_tenir_par_le_consommateur||'').split('|').join(', ')).slice(0,140)}:null
// Produits du placard ou des courses qui ressemblent à un produit rappelé.
function rappelsChezMoi(){const S=[...new Set(stock().map(s=>s.n))].map(n=>[n,motsDe(n)[0]]).filter(x=>x[1]&&x[1].length>3)
return Actu.L.map(r=>{const t=' '+racine(r.n)+' ',s=S.find(x=>t.includes(' '+x[1]+' '));return s?{...r,chez:s[0]}:null}).filter(Boolean)}

/* ---------- Saison ---------- */
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
function saisonDuMois(m=new Date().getMonth()+1){const p=m===1?12:m-1,s=m===12?1:m+1,L=Object.keys(SAISON).filter(n=>n!=='Chou vert (feuille)'&&n!=='Tomate cerise'&&nbAvec(n)&&!cfg().ex.some(t=>touche({n},t))),a=n=>SAISON[n].includes(m)
return {plein:L.filter(a),arrive:L.filter(n=>a(n)&&!SAISON[n].includes(p)),finit:L.filter(n=>a(n)&&!SAISON[n].includes(s)),bientot:L.filter(n=>!a(n)&&SAISON[n].includes(s)),mois:MOIS[m-1],suivant:MOIS[s-1]}}

/* ---------- Fêtes et grandes occasions ---------- */
function paques(y){const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return y+'-'+pad(n/31|0)+'-'+pad(n%31+1)}
const NOUVEL_AN_LUNAIRE={2027:'2027-02-06',2028:'2028-01-26',2029:'2029-02-13',2030:'2030-02-03'}
const FETES=[['Réveillon de Noël',y=>y+'-12-24',21,'Une table de fête sans y passer la journée.',/magret|canard|saumon fume|saint-jacques|crevettes poelees|filet mignon en croute|saumon en croute|saltimbocca|sole meuniere|cassis|safran|gigot|veau saute|truffes|pavlova|aux marrons|vin chaud|gougeres/],
['Réveillon du Nouvel An',y=>y+'-12-31',7,'De quoi finir l’année en beauté, en moins d’une heure.',/magret|canard|saumon fume|crevettes poelees|filet mignon|saltimbocca|sole meuniere|cassis|safran|moules a la creme|bavette au beurre/],
['Nouvel an lunaire',y=>NOUVEL_AN_LUNAIRE[y],14,'Nouilles longues, poisson et plats à partager.',/nouilles|vermicelles|vapeur|rouleaux|bibimbap|bulgogi|mapo|aigre-doux|riz saute|congee/],
['Chandeleur',y=>y+'-02-02',10,'Le jour des crêpes, version dîner.',/crepe|galettes (de sarrasin|bretonnes)/],
['Saint-Valentin',y=>y+'-02-14',8,'Un dîner à deux qui a de l’allure.',/magret|canard saisi|risotto|safran|saltimbocca|filet mignon|sole meuniere|saumon roti|crevettes poelees/],
['Pâques',paques,12,'L’agneau est de sortie, les légumes de printemps aussi.',/agneau|asperges|printemps/],
['14 juillet',y=>y+'-07-14',12,'À poser au milieu de la table, dehors.',/brochettes|grille|salade|wraps|taboule|hamburgers|tacos|keftas/],
['Rentrée',y=>y+'-09-01',12,'Des soirs simples, prêts en vingt-cinq minutes.',null],
['Halloween',y=>y+'-10-31',12,'Potimarron et courges à toutes les sauces.',/potimarron|courge|butternut/]]
function fete(){const t=today(),y=+t.slice(0,4);return FETES.flatMap(f=>[y,y+1].map(a=>({n:f[0],d:f[1](a),av:f[2],p:f[3],re:f[4]}))).filter(f=>f.d&&f.d>=t&&ecart(t,f.d)<=f.av).sort((a,b)=>a.d<b.d?-1:1)[0]||null}
const platsFete=f=>{const L=tous().filter(r=>!interdit(r)&&!info(r.id).hidden&&(f.re?f.re.test(norm(r.name)):r.time<=25)),v=new Set();return L.sort((a,b)=>envie(b)-envie(a)||(a.id*7919%997)-(b.id*7919%997)).filter(r=>!v.has(famille(r))&&v.add(famille(r)))}

/* ---------- Astuces : une par jour ---------- */
const ASTUCES=['Salez l’eau des pâtes quand elle bout, puis gardez-en un verre : son amidon lie la sauce mieux que la crème.','Un citron roulé fort sous la paume avant d’être coupé rend bien plus de jus.','Les herbes tiennent une semaine de plus debout dans un verre d’eau, au frigo, sous un sachet.','Une viande sortie du frigo vingt minutes avant la poêle cuit plus uniformément.','Pour des oignons bien dorés, ne remuez pas trop : la couleur vient du contact avec la poêle.','Le riz de la veille fait le meilleur riz sauté : il est sec et ne colle pas.','Les tomates perdent leur goût au frigo. Laissez-les sur le plan de travail.','Un plat trop salé ? Allongez-le avec un élément neutre : eau, crème, pommes de terre.','Séchez le poisson et les crevettes au papier absorbant avant de les poêler : ils dorent au lieu de bouillir.','Congelez le gingembre entier : il se râpe encore gelé, peau comprise.','Une croûte de parmesan glissée dans une soupe lui donne du fond. Retirez-la avant de servir.','Rincez les pois chiches en boîte et gardez leur jus : il monte en neige comme des blancs.','Les fanes de radis et de carottes font un bon pesto. Lavez-les bien.','Ajoutez l’ail après l’oignon : il brûle en moins d’une minute et devient amer.','Une pointe de vinaigre en fin de cuisson réveille une sauce mieux que du sel.','Coupez les légumes d’un plat au four à la même taille : ils seront prêts en même temps.','Ne lavez pas le poulet cru : l’eau projette les bactéries dans l’évier et autour.','Pour râper un fromage mou, passez-le quinze minutes au congélateur.','Du pain rassis passé sous l’eau puis cinq minutes au four chaud redevient croustillant.','Laissez reposer une viande cinq minutes avant de la trancher : le jus reste dedans.','Pommes de terre et oignons se gâtent plus vite côte à côte. Séparez-les.','Un bouquet d’herbes en trop ? Mixez-le avec de l’huile et congelez-le en glaçons.','Une omelette se retire du feu encore brillante : elle finit de cuire dans l’assiette.','Pesez les pâtes crues : 100 g par personne pour un plat, 60 g dans une soupe.','La banane fait mûrir ses voisins. Gardez-la à l’écart, sauf pour un avocat trop dur.','Goûtez avant de saler si le plat contient câpres, feta, olives ou sauce soja.','Une cuillère en bois posée sur la casserole retarde le débordement, baisser le feu l’évite.','Pour éplucher l’ail, écrasez la gousse du plat du couteau : la peau tombe toute seule.']
const jourNum=()=>Math.floor(jour(today())/864e5)
const astuce=()=>ASTUCES[jourNum()%ASTUCES.length]
// Un aliment de saison qu'on n'a pas encore cuisiné ici.
function decouverte(){const faits=new Set(all('r:').filter(x=>x[1].n).flatMap(([id])=>R.get(isNaN(id)?id:+id)?.items.map(i=>i.n)||[])),L=saisonDuMois().plein.filter(n=>!faits.has(n)&&nbAvec(n)>4);return L.length?L[jourNum()%L.length]:null}

/* ---------- Scanner ---------- */
const OFF='https://world.openfoodfacts.org/api/v2/product/',OFF_CH='product_name_fr,product_name,brands,quantity,allergens_tags,traces_tags,ingredients_text_fr,ingredients_text,nutriscore_grade'
const ALLERG={'en:gluten':'Gluten (blé, orge, seigle)','en:milk':'Lait et fromages','en:eggs':'Œufs','en:nuts':'Fruits à coque','en:peanuts':'Arachide','en:soybeans':'Soja','en:sesame-seeds':'Sésame','en:mustard':'Moutarde','en:celery':'Céleri','en:fish':'Poisson','en:crustaceans':'Fruits de mer','en:molluscs':'Fruits de mer'}
let sc=null
A.scan=()=>{sc={etat:'attente'};feuille(ficheScan);if('BarcodeDetector'in window&&ui.camOK)A.camera()}
function ficheScan(){const cam='BarcodeDetector'in window&&navigator.mediaDevices?.getUserMedia
return ['Scanner un produit',`<div class="stack">${sc.cam?'<video id="cam" playsinline muted></video><p class="sub">Cadrez le code-barres.</p>':''}
${sc.etat==='cherche'?'<p>Recherche du produit…</p>':sc.p?produitVu(sc.p):sc.msg?`<p class="warn">${esc(sc.msg)}</p>`:'<p>Vérifiez en rayon si un produit contient un aliment de votre liste noire, et s’il fait l’objet d’un rappel.</p>'}
${cam&&!sc.cam?B(sc.p?'Scanner un autre produit':'Ouvrir l’appareil photo','camera','',sc.p?'wide':'go wide'):''}
<form id="fScan" class="row"><input id="scN" name="c" inputmode="numeric" pattern="[0-9 ]{8,16}" required placeholder="Ou tapez les chiffres du code-barres" aria-label="Code-barres"><button class="on">Vérifier</button></form>
<p class="sub">Fiches produits d’Open Food Facts, base ouverte et participative : elles peuvent être incomplètes. L’étiquette fait foi, surtout en cas d’allergie.</p></div>`]}
A.camera=async()=>{let flux;try{flux=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}})}catch{sc.msg='L’appareil photo n’est pas disponible. Tapez les chiffres sous le code-barres.';majFeuille();return}
ui.camOK=true;saveUI();Object.assign(sc,{cam:true,p:null,msg:''});majFeuille(true);const stop=()=>{flux.getTracks().forEach(t=>t.stop())},v=$('cam');if(!v)return stop();v.srcObject=flux;await v.play().catch(()=>{})
const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a']});const tour=async()=>{if(!v.isConnected||!$('sheet').open)return stop()
let c=null;try{c=(await det.detect(v))[0]?.rawValue}catch{}
if(c){stop();sc.cam=false;navigator.vibrate?.(60);produit(c)}else setTimeout(tour,180)};tour()}
async function produit(code){code=String(code).replace(/\D/g,'');const moi=sc;Object.assign(sc,{etat:'cherche',p:null,msg:'',cam:false});majFeuille(true)
const[a,b]=await Promise.allSettled([fetch(OFF+code+'.json?fields='+OFF_CH).then(r=>r.json()),fetch(RAPPEL+'?'+new URLSearchParams({where:'gtin='+(+code),limit:'1',select:CHAMPS})).then(r=>r.json())])
if(sc!==moi||!pile.length)return
sc.etat='vu';const p=a.value?.product,rap=ligneRappel(b.value?.results?.[0])
if(!p&&!rap)sc.msg=a.status==='rejected'?'Pas de connexion : impossible de vérifier ce produit.':'Ce produit n’est pas encore dans la base. Lisez l’étiquette.'
else sc.p={code,nom:(p?.product_name_fr||p?.product_name||rap?.n||'Produit sans nom').slice(0,90),marque:(p?.brands||rap?.m||'').split(',')[0].slice(0,40),qte:(p?.quantity||'').slice(0,30),all:p?.allergens_tags||[],traces:p?.traces_tags||[],txt:p?.ingredients_text_fr||p?.ingredients_text||'',rap,verif:b.status==='fulfilled'}
majFeuille(true)}
function verdictProduit(p){const ex=cfg().ex,t=' '+racine(p.txt+' '+p.nom)+' ',a=p.all.map(x=>ALLERG[x]).filter(Boolean),tr=p.traces.map(x=>ALLERG[x]).filter(Boolean)
const dans=ex.filter(e=>a.includes(e)||(FAMILLES[e]||GROUPES[e]?membres(e):[e.replace(/^mot:/,'')]).some(n=>{const w=e.startsWith('mot:')?racine(n):motsDe(n)[0];return w&&t.includes(' '+w+' ')}))
return {dans,traces:ex.filter(e=>tr.includes(e)&&!dans.includes(e)),lu:p.txt.length>8||p.all.length>0}}
function produitVu(p){const v=verdictProduit(p),n=cfg().ex.length
return `<div class="panel stack"><div><h2>${esc(p.nom)}</h2><p class="sub">${esc([p.marque,p.qte].filter(Boolean).join(', '))}</p></div>
${p.rap?`<p class="alerte"><b>Produit rappelé.</b> ${esc(p.rap.pq)} <a href="${esc(p.rap.l)}" target="_blank" rel="noopener">Voir les lots concernés</a></p>`:p.verif?'<p>Aucun rappel publié pour ce code-barres.</p>':'<p>La vérification des rappels n’a pas répondu.</p>'}
${v.dans.length?`<p class="alerte"><b>Sur votre liste noire :</b> ${esc(v.dans.map(nomGout).join(', '))}</p>`:!v.lu?'<p class="warn">La liste d’ingrédients manque dans la base. Lisez l’étiquette.</p>':n?'<p class="bon">Rien de votre liste noire dans les ingrédients déclarés.</p>':''}
${v.traces.length?`<p class="warn">Traces possibles : ${esc(v.traces.map(nomGout).join(', '))}</p>`:''}
${B(ic('plus')+'Ranger dans mon placard','scanStock','','wide')}</div>`}
A.scanStock=()=>{const p=sc.p,m=p.qte.toLowerCase().replace(',','.').match(/([\d.]+)\s*(kg|g|cl|ml|l)\b/),k=' '+racine(p.nom)+' ',n=nomsIng().filter(n=>{const w=motsDe(n);return w.length&&w.every(x=>k.includes(' '+x+' '))}).sort((a,b)=>b.length-a.length)[0]||p.nom.replace(/[~<>"|]/g,''),f=m?UNITES[m[2]]:null,g=garde(n)
const u=act(()=>put('stk:'+uid(),{n,u:f?f[0]:'pièce',q:f?+m[1]*f[1]:1,loc:g?'frigo':'placard',d:g?plus(today(),g):'',est:!!g}));toast('Rangé : '+n,u)}
