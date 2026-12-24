'use strict'
// Recherche en langage courant, passeport, liens à partager, préparation d'avance, agenda, installation.

/* ---------- Cuisines du monde ---------- */
// [pays, mots de recherche, plats, encre du tampon]
const PAYS=[['Japon',/japon/,/katsu|matcha|edamame|teriyaki|japonais|okonomiyaki|soupe miso|soba/,'#c8372d'],['Corée',/cor(ee|een)/,/coreen|bibimbap|bulgogi|gochujang/,'#2f55a4'],['Chine',/chin(e|ois)/,/chinois|mapo|aigre-doux|riz saute/,'#b3261e'],['Thaïlande',/thai/,/pad thai|thai/,'#5b3a92'],['Viêt Nam',/viet/,/vietnam|banh mi|rouleaux de printemps/,'#c47a10'],['Indonésie',/indones/,/nasi goreng|satay/,'#a33a2a'],['Philippines',/philippin/,/adobo/,'#2f6ab0'],['Inde',/inde\b|indien/,/tikka|masala|butter chicken|korma|aloo gobi|biryani|dosa|dahl|goa|paneer|keema|lassi|naans|garam masala|samoussas|chutney/,'#d06412'],['Iran',/iran|persan/,/iranien/,'#2c7a4b'],['Liban',/liban/,/fattouche|taboule menthe|falafel|chawarma|mujaddara|kofta|keftas|houmous|baba ganoush|labneh/,'#3a7d3a'],['Égypte',/egypt/,/koshari/,'#a67c1a'],['Maroc',/maroc/,/tajine|couscous|marocaine|chermoula/,'#b0452c'],['Tunisie',/tunis/,/lablabi|bricks|shakshuka/,'#c22f2f'],['Algérie',/alger/,/chorba/,'#2d7d55'],['Grèce',/gre(ce|c)/,/moussaka|a la grecque|tzatziki|feta et a la menthe/,'#2a62b8'],['Italie',/ital/,/risotto|carbonara|arrabbiata|margherita|parmigiana|sorrentina|osso buco|saltimbocca|minestrone|panzanella|bruschetta|calzone|norma|pesto maison|lasagnes|gnocchis|polenta|tiramisu|panna cotta|focaccia|crostini|pizza|pesto|bellini|spritz|negroni/,'#3c7a35'],['Espagne',/espag/,/tortilla espagnole|gaspacho|a l'espagnole|sangria|ajo blanco|chorizo/,'#c9791a'],['Mexique',/mexi/,/tacos|quesadilla|enchilada|tostada|pozole|chili|guacamole|margarita/,'#2b7f4a'],['États-Unis',/etats|americain|cajun|louisiane/,/hamburger|burgers|cookies|brownie|pancakes|cheesecake|milkshake|coleslaw|muffins|sloppy joe|cajun|jambalaya|cheddar et brocoli/,'#2d4f9e'],['Jamaïque',/jamai/,/jerk/,'#5d7a1c'],['Cuba',/cuba/,/cubain|mojito|daiquiri/,'#b63a5b'],['Brésil',/bresil/,/moqueca|bresilien/,'#2f8a3c'],['Pérou',/perou|peruv/,/lomo saltado/,'#b22a2a'],['Venezuela',/venezuel|colomb/,/arepas/,'#c9960f'],['Argentine',/argentin/,/empanada|chimichurri/,'#4a8fc4'],['Savoie et Alpes',/savo|alpes|montagne/,/tartiflette|savoyarde|raclette|crozet|mont d'or|ravioles/,'#46618c'],['Bretagne',/breton|bretagne/,/bretonne|galettes de sarrasin/,'#3b3f58'],['Provence',/proven/,/provencal|nicoise|ratatouille|tapenade|anchoiade|fougasse|mediterraneenne|setoise/,'#8a5aa8']]
const _pays=new Map()
function paysDe(r){if(!_pays.has(r.id)){const t=norm(r.name).replace(/\u00a0/g,' ')+' ';_pays.set(r.id,PAYS.filter(p=>p[2].test(t)).map(p=>p[0]))}return _pays.get(r.id)}
const duMonde=r=>paysDe(r).some(p=>!/^(Savoie|Bretagne|Provence)/.test(p))
VUE.passeport=()=>{const faits=new Map();for(const[id,v]of all('r:'))if(v.n){const r=R.get(nid(id));if(r)for(const p of paysDe(r)){const o=faits.get(p);faits.set(p,{n:(o?.n||0)+v.n,d:!o||v.last>o.d?v.last:o.d})}}
const n=faits.size;return titreP('Passeport',IB('g','va','jour','Retour à l’accueil'))+`<p class="chapo">${n?`${n} cuisine${s1(n)} tamponnée${s1(n)} sur ${PAYS.length}. `:''}Cuisinez un plat d’ailleurs jusqu’au bout, son tampon s’imprime ici.</p>
<div class="passe">${PAYS.map(([p,,,c],i)=>{const f=faits.get(p),k=tous().filter(r=>paysDe(r).includes(p)&&!interdit(r)).length;return B(`<span class="tampon ${f?'':'vide'}" style="--e:${c};--r:${(i*37%17)-8}deg"><b>${esc(p)}</b><small>${f?(f.d?fdate(f.d):'')+(f.n>1?`, ${f.n} fois`:''):`${k} plat${s1(k)}`}</small></span>`,'collection',JSON.stringify({pays:p}),'',`aria-label="${esc(p)}, ${f?'déjà cuisiné':k+' plats à essayer'}"`)}).join('')}</div>`}

/* ---------- Recherche en langage courant ---------- */
const MOTN={un:1,une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8}
const CREUX=/^(un|une|des|du|de|d|la|le|les|l|au|aux|a|avec|et|ou|pour|plat|plats|recette|recettes|truc|trucs|quelque|chose|repas|diner|dejeuner|ce|soir|midi|facile|simple|bon|bonne|idee|idees|envie|je|j|ai|veux|voudrais|on|mange|manger|moi|nous|qui|que|qu|personnes?|convives?|tres|bien|style|facon|cuisine|dans|mon|ma|mes|c|est|soit|en|y|svp|stp)$/
let _voc=null,_vocN=0
const vocab=()=>{if(!_voc||_vocN!==R.size){_vocN=R.size;_voc=new Set();for(const r of R.values())for(const w of r.search.split(/[^a-z]+/))if(w.length>3)_voc.add(w)}return _voc}
function ecartMots(a,b,mx){if(Math.abs(a.length-b.length)>mx)return 9;let p=[...Array(b.length+1).keys()],pp=null;for(let i=1;i<=a.length;i++){const c=[i];let m=i;for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(pp&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,pp[j-2]+1);c[j]=v;m=Math.min(m,v)}if(m>mx)return 9;pp=p;p=c}return p[b.length]}
let _cq=null
function comprendre(q){q=String(q||'');if(_cq&&_cq.q===q&&_cq.n===R.size)return _cq
let t=' '+q.replace(/\s+/g,' ').trim()+' ',n=()=>norm(t);const tests=[],puces=[];let p=0
const prend=(re,puce,test)=>{const m=n().match(re);if(!m)return false;t=t.slice(0,m.index)+' '+t.slice(m.index+m[0].length);const z=typeof puce==='function'?puce(m):puce;if(z)puces.push(z);if(test)tests.push(test(m));return true}
if(t.normalize('NFC').length!==norm(t).length)t=norm(t) // œ change la longueur
prend(/ (?:en |moins de |max |maxi )*(\d{1,3}) ?(?:min|mn|minutes?)(?: max| maxi)?(?= )/,m=>m[1]+' min au plus',m=>r=>r.time<=+m[1])||prend(/ (rapide|rapidement|vite fait|vite|en vitesse|presse|pressee)(?= )/,'25 min au plus',()=>r=>r.time<=25)
prend(/ (?:pour|a) (\d{1,2}|un|une|deux|trois|quatre|cinq|six|sept|huit)(?: personnes?| convives?| pers)?(?= )/,m=>{p=+m[1]||MOTN[m[1]];return 'pour '+p})
prend(/ (pas cher|pas chere|petit prix|economique|fauche|fin de mois|bon marche)(?= )/,'1,50 € au plus par personne',()=>r=>prix(r,1)<=1.5)
prend(/ (vegan|vegane|vegetalien|vegetalienne)(?= )/,'végétalien',()=>r=>!REGIMES['Végétalien'].some(x=>contient(r,x)))||prend(/ (vege|vegetarien|vegetarienne)(?= )/,'végétarien',()=>r=>r.cat==='vege')
for(const[re,p,g]of[[/ (desserts?|sucre|patisseries?)(?= )/,'dessert',['dessert','gouter']],[/ (entrees?)(?= )/,'entrée',['entree']],[/ (aperos?|aperitifs?|amuse-bouches?|tapas)(?= )/,'apéro',['apero']],[/ (gouters?|quatre-heures|biscuits?)(?= )/,'goûter',['gouter']],[/ (petit[- ]dej(?:euner)?|brunch)(?= )/,'petit-déjeuner',['matin']],[/ (boissons?|a boire)(?= )/,'boisson',['boisson']],[/ (accompagnements?|garnitures?)(?= )/,'accompagnement',['accomp']]])prend(re,p,()=>r=>g.includes(r.genre))
prend(/ (cocktails?|mocktails?)(?= )/,'cocktail',()=>r=>r.base==='b68'||r.base==='b69')
prend(/ sans (four|cuisson au four)(?= )/,'sans four',()=>r=>!r.four);prend(/ de saison(?= )/,'de saison',()=>{const m=new Date().getMonth()+1;return r=>saisonOK(r,m)===1})
prend(/ (reconfortant|reconfortante|doudou|qui rechauffe|d'hiver)(?= )/,'réconfortant',()=>r=>r.four||r.type==='soupe'||/gratin|mijot|parmentier|ragout|curry/.test(norm(r.name)))
prend(/ (leger|legere|frais|fraiche)(?= )/,'léger',()=>r=>r.type==='salade'||r.type==='soupe'||r.cat==='poisson'||/papillote|vapeur/.test(norm(r.name)))
prend(/ (exotique|du monde|d'ailleurs|depaysant)(?= )/,'cuisine du monde',()=>duMonde)
prend(/ (asiatique|asie)(?= )/,'Asie',()=>r=>paysDe(r).some(p=>/Japon|Corée|Chine|Thaï|Viêt|Indon|Philip|Inde/.test(p))||/nouilles|vermicelles|citronnelle|miso/.test(norm(r.name)))
prend(/ (oriental|orientale|orient)(?= )/,'Orient',()=>r=>paysDe(r).some(p=>/Liban|Maroc|Tunisie|Algérie|Égypte|Iran/.test(p)))
for(const w of n().trim().split(' ')){const P=PAYS.find(x=>x[1].test(w)&&w.length>3);if(P){prend(new RegExp(' '+w.replace(/[^a-z']/g,'.')+'(?= )'),P[0],()=>r=>paysDe(r).includes(P[0]))}}
prend(/ (?:avec )?(?:mon |le |ce que j'ai (?:dans le |au )?)(placard|frigo)(?= )| ce que j'ai(?= )/,'avec votre placard',()=>{const N=nomsStock(),b=cfg().basiques;return r=>correspond(r,N,b).part>=.5})
// mots restants avant « sans » : on retire les mots creux et on corrige les fautes
const i=n().search(/ sans /),av=i<0?t:t.slice(0,i),ap=i<0?'':t.slice(i);let corrige=''
const mots=av.trim().split(/[\s,]+/).filter(w=>w&&!CREUX.test(norm(w).replace(/^[dl]'/,''))).map(w=>w.replace(/^[dlDL]['’]/,'')).map(w=>{const k=norm(w).replace(/[^a-z]/g,'');if(k.length<4)return w;const s=k.replace(/[sx]$/,'');for(const r of R.values())if(r.search.includes(s))return w
let b=null,d=k.length>6?3:2;for(const v of vocab()){const e=ecartMots(k,v,d-1);if(e<d){d=e;b=v}}if(b){corrige=b;return b}return w})
return _cq={q,n:R.size,reste:(mots.join(' ')+ap).trim(),puces,corrige,p,test:r=>tests.every(f=>f(r))}}
A.dicter=()=>{const C=window.SpeechRecognition||window.webkitSpeechRecognition;if(!C)return;const m=new C();m.lang='fr-FR';m.onresult=e=>{const q=$('q');if(!q)return;q.value=e.results[0][0].transcript.replace(/[.!?]$/,'');A._q(q.value)};m.onerror=()=>toast('Le micro n’est pas disponible ici');try{m.start();toast('Dites par exemple « un plat rapide sans tomate »')}catch{}}

/* ---------- Partager par lien ---------- */
// Tout tient dans l'adresse, après le # : rien n'est envoyé à un serveur.
const code=o=>b64(JSON.stringify(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const decode=s=>JSON.parse(unb64(s.replace(/-/g,'+').replace(/_/g,'/')))
const lien=(k,o)=>location.origin+location.pathname+'#'+k+'='+code(o)
const recLien=id=>{if(typeof id==='number')return id;const d=get('my:'+id);return d?{n:d.name,t:d.time,i:d.items.map(i=>[i.q,i.u,i.n]),s:d.steps}:0}
function lireRec(x,k){if(typeof x==='number')return R.has(x)&&x>=0?x:null;if(!x||!Array.isArray(x.i)||!Array.isArray(x.s))return null
const id='lien'+k;recettePerso(id,{name:String(x.n||'Recette'),time:Math.min(600,+x.t||30),items:x.i.slice(0,40).map(([q,u,n])=>({q:Math.min(1e5,Math.max(0,+q||1)),u,n:String(n).replace(/[~<>"|]/g,'').slice(0,80)})).filter(i=>i.n),steps:x.s.slice(0,40).map(s=>String(s).slice(0,1500))});return id}
async function envoyer(url,texte,msg){if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'À table !',text:texte,url});return}catch(e){if(e.name==='AbortError')return}}copie(texte+'\n'+url,msg||'Lien copié')}
A.lienMenu=()=>{const L=semaine(lun).filter(x=>estPlat(x.m)).map(x=>[x.d,x.s,recLien(x.m.id)]);if(!L.length){toast('Ce menu est vide');return}ferme();envoyer(lien('menu',{L}),'Voici notre menu de la semaine','Lien du menu copié')}
A.lienPlat=id=>envoyer(lien('plat',recLien(nid(id))),V(nid(id)).name,'Lien de la recette copié')
let invite=null
function lireLien(){const m=location.hash.match(/^#(menu|plat|vote|voix)=([\w-]+)$/);if(!m)return false
history.replaceState(history.state,'',location.pathname+location.search)
try{const o=decode(m[2]);if(m[1]==='menu'){const L=(o.L||[]).slice(0,28).map(([d,s,r],k)=>({d:/^\d{4}-\d\d-\d\d$/.test(d)?d:today(),s:s?1:0,id:lireRec(r,k)})).filter(x=>x.id!==null);if(!L.length)throw 0;invite={t:'menu',L}}
else if(m[1]==='plat'){const id=lireRec(o,0);if(id===null)throw 0;invite={t:'plat',id}}
else if(m[1]==='vote'){const L=(o.L||[]).filter(id=>typeof id==='number'&&R.has(id)).slice(0,6);if(L.length<2)throw 0;invite={t:'vote',k:String(o.k).slice(0,24),q:String(o.t||'').slice(0,60),L}}
else{const v=get('vote:'+o.k),n=String(o.n||'Quelqu’un').slice(0,24);if(!v||!v.L.includes(o.c)){toast('Ce vote est terminé ou vient d’un autre appareil');return false}
act(()=>put('vote:'+o.k,{...v,v:{...v.v,[n]:o.c}}));toast(`${n} a voté`);A.voteVoir(o.k);return false}
return true}catch{toast('Ce lien est abîmé ou incomplet');return false}}
VUE.invite=()=>{const v=invite,pied=get('cfg')?'':`<section class="bloc"><h2>À table !, c’est quoi ?</h2><p>Vos menus de la semaine, le prix, les courses et ${R.size.toLocaleString('fr-FR')} recettes qui s’adaptent à ce que chacun mange. Gratuit, sans compte.</p>${B('Créer ma semaine','quitterLien','','go wide','style="margin-top:12px"')}</section>`
const haut=t=>`<div class="top"><h1>${t}</h1>${IB('x','quitterLien','','Fermer','ghost')}</div>`
if(v.t==='menu')return haut('Un menu pour vous')+`<div class="week">${[...new Set(v.L.map(x=>x.d))].sort().map(d=>`<section class="day"><h3><span>${JOURS[(jour(d).getDay()+6)%7]}</span><small>${fdate(d)}</small></h3>${v.L.filter(x=>x.d===d).sort((a,b)=>a.s-b.s).map(x=>{const r=V(x.id);return B(dessin(r)+`<span class="t"><small style="margin:0 0 2px">${x.s?'Soir':'Midi'}</small>${esc(r.name)}<small>${r.time} min${r.rempl?', adapté pour vous':interdit(r)?', sur votre liste noire':''}</small></span>`,'recette',x.id,'meal')}).join('')}</section>`).join('')}</div>${B('Reprendre ces plats dans mes menus','prendreMenu','','go wide','style="margin-top:18px"')}`+pied
if(v.t==='plat'){const r=V(v.id);return haut('Une recette pour vous')+`<div class="rhead nappe" style="margin-inline:0;border-radius:14px"><span class="assiette">${FOURCHETTE}${dessin(r)}${COUTEAU}</span></div><h2 style="margin:16px 0 6px;font-size:30px">${esc(r.name)}</h2><p class="sub">${r.time} min, ${eur(prix(r,1))} par personne</p><div class="row wrap" style="margin-top:14px">${B('Voir la recette','recette',v.id,'go grow')}${typeof v.id==='string'?B('Garder dans mes recettes','garderLien',v.id,'grow'):''}</div>`+pied}
return haut('On mange quoi ?')+`<p class="chapo">${esc(v.q)}. ${v.fait?'Votre choix est prêt : renvoyez-le à la personne qui vous a écrit.':'Touchez votre plat préféré.'}</p><div class="stack">${v.L.map(id=>optV(id,'choixLien',id,v.c===id?'✓':undefined)).join('')}</div>${v.c!==undefined?`<form id="fV" class="row" style="margin-top:16px"><input id="vN" name="n" required maxlength="24" placeholder="Votre prénom" aria-label="Votre prénom" value="${esc(v.n||'')}"><button class="go">Envoyer mon vote</button></form>`:''}`+pied}
A.choixLien=id=>{invite.n=$('vN')?.value||invite.n;invite.c=+id;const y=scrollY;rendre();scrollTo(0,y)}
document.addEventListener('submit',e=>{if(e.target.id!=='fV')return;const n=$('vN').value.trim();invite.n=n;invite.fait=true;envoyer(lien('voix',{k:invite.k,c:invite.c,n}),`${n} vote pour : ${V(invite.c).name}`,'Votre vote est copié, collez-le dans la conversation')})
const finLien=()=>{invite=null;for(const id of [...R.keys()])if(String(id).startsWith('lien'))R.delete(id)}
A.quitterLien=()=>{finLien();ferme();rendre();scrollTo(0,0)}
const adopter=id=>{if(typeof id==='number'||!String(id).startsWith('lien'))return id;const r=R.get(id),n='u'+uid();put('my:'+n,{name:r.name,time:r.time,items:r.items.map(({n,u,q})=>({n,u,q})),steps:r.steps});return n}
A.garderLien=id=>{const n=adopter;invite=null;ui.tab='recettes';act(()=>{if(!get('cfg'))setCfg({});n(id);finLien();chargePerso()});filtre={...filtre,perso:1};rendre();toast('Recette gardée')}
A.prendreMenu=()=>{const L=invite.L;let n=0;invite=null;ui.tab='semaine';ui.vueS='sem';const u=act(()=>{if(!get('cfg'))setCfg({});for(const x of L){let d=x.d;while(d<today())d=plus(d,7);const m=repas(d,x.s);if(m?.lock||m?.done)continue;const z=garderTable(m);put(mk(d,x.s),{id:adopter(x.id),p:partsDe(d,x.s,z),...z,lock:true});n++;lun=lundi(d)}finLien();chargePerso();remplacer(conflits())});rendre();scrollTo(0,0);toast(`${n} repas repris`,()=>{u();chargePerso();rendre()})}
addEventListener('hashchange',()=>{if(lireLien()){ferme();rendre();scrollTo(0,0)}})

/* ---------- Préparer d'avance ---------- */
const TAILLER=/^(oignon|echalote|carotte|poivron|poireau|courgette|chou|celeri|navet|panais|fenouil|brocoli|champignon|potimarron|courge|haricots verts|patate douce)/,CUIRE=/^(riz(?! a risotto)|quinoa|boulgour|lentilles vertes|orge|sarrasin deco)/
let prep={}
A.avance=()=>feuille(()=>{const t=today(),X=repasEntre(t,plus(t,2)).filter(x=>estPlat(x.m)&&!x.m.done),coupe=new Map(),cuit=new Map()
for(const x of X){const j=ecart(t,x.d);for(const i of VM(x).items){const k=norm(i.n),m=TAILLER.test(k)?coupe:CUIRE.test(k)&&j<=1?cuit:null;if(!m)continue;const e=m.get(i.key)||{...i,q:0,L:[]};e.q+=i.q*x.m.p/4;e.L.push(quand(x).toLowerCase());m.set(i.key,e)}}
const li=(e,z)=>B(vignette(e.n)+`<span class="grow">${esc(e.u==='pièce'?nb(e.q):qte(e.q,e.u))} ${esc(nomIng(e,e.q))}<small>${esc(liste2([...new Set(e.L)]))}</small></span>${prep[z+e.key]?ic('ok'):''}`,'prepOK',z+e.key,'ing'+(prep[z+e.key]?' fait':'')),S=[...coupe.values()].sort((a,b)=>b.L.length-a.L.length)
return ['Préparer d’avance',`<p>Une demi-heure maintenant pour les trois prochains jours. Touchez ce qui est fait.</p>${S.length?`<section><h2>À laver et couper</h2><p class="sub">Au frigo en boîte fermée, trois jours au plus.</p><div class="ings">${S.map(e=>li(e,'c')).join('')}</div></section>`:''}${cuit.size?`<section><h2>À cuire</h2><p class="sub">Refroidir vite, au frigo moins de deux heures après, deux jours au plus.</p><div class="ings">${[...cuit.values()].map(e=>li(e,'f')).join('')}</div></section>`:''}${S.length||cuit.size?'':'<p>Rien à avancer pour les trois prochains jours.</p>'}`]})
A.prepOK=k=>{prep[k]=!prep[k];majFeuille()}

/* ---------- Agenda du téléphone ---------- */
const icsT=s=>String(s).replace(/[\\;,]/g,'\\$&').replace(/\n/g,'\\n'),icsL=s=>{let o='';while(s.length>70){o+=s.slice(0,70)+'\r\n ';s=s.slice(70)}return o+s}
A.agenda=()=>{const c=cfg(),L=semaine(lun).filter(x=>estPlat(x.m)&&x.d>=today());if(!L.length){toast('Aucun repas à venir cette semaine');return}
const h=(d,hm,mn=0)=>{const[a,b]=hm.split(':').map(Number),z=new Date(d+'T00:00');z.setMinutes(a*60+b+mn);return z.getFullYear()+pad(z.getMonth()+1)+pad(z.getDate())+'T'+pad(z.getHours())+pad(z.getMinutes())+'00'},E=L.map(x=>{const r=VM(x),hm=x.s?c.dinner:c.lunch;return ['BEGIN:VEVENT','UID:'+x.d+'-'+x.s+'@a-table','DTSTAMP:'+h(today(),'12:00'),'DTSTART:'+h(x.d,hm,-r.time),'DTEND:'+h(x.d,hm,30),icsL('SUMMARY:'+icsT(r.name)),icsL('DESCRIPTION:'+icsT(`Commencer à cuisiner. À table à ${hhmm(hm)}.\n`+r.items.map(i=>(i.u==='pièce'?nb(i.q*x.m.p/4):qte(i.q*x.m.p/4,i.u))+' '+nomIng(i,i.q*x.m.p/4)).join('\n'))),'END:VEVENT'].join('\r\n')})
const f=new Blob(['BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//A table//FR\r\n'+E.join('\r\n')+'\r\nEND:VCALENDAR\r\n'],{type:'text/calendar'}),a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='menus-'+lun+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);ferme();toast('Fichier agenda prêt : ouvrez-le pour l’ajouter')}

/* ---------- Installer ---------- */
let install=null
const installee=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,iOS=/iphone|ipad/i.test(navigator.userAgent)
addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;if(ui.tab==='jour'&&!pile.length&&!glisse&&!invite)rafraichir()})
A.installer=async()=>{if(install){const e=install;install=null;e.prompt();await e.userChoice.catch(()=>{});rendre();return}
feuille(()=>['Installer l’appli',iOS?'<ol class="steps"><li>Touchez le bouton Partager de Safari.</li><li>Choisissez « Sur l’écran d’accueil ».</li><li>Validez : À table ! s’ouvre comme une appli, même hors connexion.</li></ol>':'<ol class="steps"><li>Ouvrez le menu du navigateur.</li><li>Choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».</li></ol>'])}
