'use strict'
// Dessine l'assiette d'une recette à partir de ses ingrédients. Aucune image à télécharger.
const VUES=[ // [ingrédient, forme, couleur, seconde couleur]
[/^riz/,'grain','#f6f0dc'],[/semoule|polenta|farine de mais/,'grain','#eec974'],[/boulgour|sarrasin deco|orge/,'grain','#c9995a'],[/quinoa/,'grain','#e2cc98'],
[/lentilles corail/,'bille','#ec9650'],[/lentille/,'bille','#77773f'],[/petits pois|feve/,'bille','#86bd4c'],[/^mais/,'bille','#f5cc3f'],[/haricots rouges/,'bille','#93352f'],[/haricots noirs/,'bille','#43333a'],[/haricots blancs|flageolet/,'bille','#eee4ca'],[/pois chiche/,'bille','#e0b66d'],
[/^pates|nouilles|vermicelles|spaghetti|lasagne|macaroni/,'fil','#f2d288'],[/crozet|gnocchi|ravioles/,'cube','#eed391','#d9b565'],
[/oeuf/,'oeuf','#fffaf0','#f6b52e'],[/crevette/,'crevette','#f28a62'],[/calamar/,'anneau','#f4e6d2'],[/^moule/,'moule','#2f3445','#f0a24d'],
[/sauciss|boudin|andouill/,'saucisse','#a9502f'],[/lardon|bacon|jambon/,'cube','#dd8179','#f3bdb0'],
[/saumon|truite/,'filet','#f3906f','#f9b79c'],[/cabillaud|lieu|dorade|sole|maquereau|sardine|hareng|thon|crabe/,'filet','#f1e6d2','#d8c3a0'],
[/boeuf hache|agneau hache|porc hache|poulet hache|chair a/,'boule','#8f4a30','#b5694a'],
[/boeuf|agneau|canard/,'steak','#7c3c2a','#a85c43'],[/poulet|dinde|lapin/,'steak','#dca35a','#f0c98c'],[/porc|\bveau/,'steak','#c78a63','#e3b390'],
[/courgette|concombre/,'rond','#6fa544','#dcecae'],[/^tomate(?!s conc)/,'rond','#dc4631','#f28a67'],[/carotte/,'rond','#ef8632','#f8ad62'],[/citron vert/,'rond','#7db343','#d6eaa0'],[/citron|ananas/,'rond','#f4cf3c','#fbecaa'],[/orange/,'rond','#f0902c','#f9bf6f'],[/radis/,'rond','#d8416a','#fff2f2'],[/betterave/,'rond','#8e2650','#b8436f'],[/pomme de terre|navet|panais|banane/,'rond','#e9c873','#f7e3a8'],[/patate douce/,'rond','#e27d3b','#f3a363'],
[/^oignon|echalote/,'anneau','#d9a9c4'],[/poireau|oignon nouveau|celeri br/,'anneau','#a9cf72'],[/^olives/,'anneau','#59553a'],
[/brocoli/,'fleur','#4c9140','#7a9f52'],[/chou-fleur/,'fleur','#f4ecd6','#dcd6ae'],[/champignon/,'fleur','#cba887','#eddcc6'],
[/poivron/,'cube','#e0422f','#f3743f'],[/aubergine/,'cube','#5d3866','#d9c39b'],[/courge|potimarron/,'cube','#ee9430','#f8b75c'],[/tofu|feta|paneer|halloumi|chevre|mozzarella/,'cube','#fbf7ea','#e4dcc3'],[/avocat/,'cube','#a8c65a','#d7e08e'],[/^pomme$|poire/,'cube','#f1e2a8','#cf4b3b'],
[/salade|roquette|chou|endive/,'feuille','#97c654'],[/epinards|blette|oseille/,'feuille','#43853f'],[/haricots verts|asperge|fenouil/,'tige','#77ad48'],
[/noisette|noix|amande|pignon|cacahuete|raisin sec|abricot|figue|pruneau/,'bille','#a5683a']]
const SAUCES=[[/tomates conc|concentre|harissa|gochujang/,'#c9432b'],[/lait de coco|curry|garam/,'#eab54f'],[/creme|yaourt|fromage|ricotta|mont d/,'#f6ecd2'],[/sauce soja|miso|vin rouge|biere|balsamique/,'#7a4526']]
const HERBE=/persil|menthe|basilic|coriandre|aneth|estragon|ciboulette|thym|romarin|sauge/
const FORMES={
bille:(c,_,x,y)=>`<circle cx="${x}" cy="${y}" r="3.3" fill="${c}"/><circle cx="${x-1}" cy="${y-1.1}" r="1" fill="#fff6"/>`,
rond:(c,d,x,y)=>`<circle cx="${x}" cy="${+y+1}" r="7.6" fill="#0002"/><circle cx="${x}" cy="${y}" r="7.4" fill="${c}"/><circle cx="${x}" cy="${y}" r="5.7" fill="${d}"/><circle cx="${x}" cy="${y}" r="2.2" fill="${c}66"/>`,
anneau:(c,_,x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${c}" stroke-width="2.6"/>`,
cube:(c,d,x,y,t)=>`<g transform="rotate(${t%50} ${x} ${y})"><rect x="${x-4.8}" y="${y-3.6}" width="10" height="9" rx="2" fill="#0002"/><rect x="${x-5}" y="${y-4.6}" width="10" height="9" rx="2" fill="${c}"/><rect x="${x-5}" y="${y-4.6}" width="10" height="3" rx="1.5" fill="${d||'#fff5'}"/></g>`,
fleur:(c,d,x,y,t)=>`<g transform="rotate(${t%60-30} ${x} ${y})"><path d="M${x-2} ${y}h4l1 8h-6z" fill="${d}"/><circle cx="${x-4}" cy="${y}" r="4.2" fill="${c}"/><circle cx="${+x+4}" cy="${y}" r="4.2" fill="${c}"/><circle cx="${x}" cy="${y-3.4}" r="4.8" fill="${c}"/><circle cx="${x-1}" cy="${y-4.4}" r="1.6" fill="#fff4"/></g>`,
feuille:(c,_,x,y,t)=>`<g transform="rotate(${t*2} ${x} ${y})"><path d="M${x-11} ${y}q5-9 13-7t9 7q-4 8-12 7t-10-7z" fill="${c}"/><path d="M${x-9} ${y}h17" stroke="#fff5" stroke-width="1.1"/></g>`,
tige:(c,_,x,y,t)=>`<rect x="${x-13}" y="${y-1.8}" width="26" height="3.6" rx="1.8" fill="${c}" transform="rotate(${t/2-45} ${x} ${y})"/>`,
boule:(c,d,x,y)=>`<circle cx="${x}" cy="${+y+1.5}" r="8.4" fill="#0003"/><circle cx="${x}" cy="${y}" r="8.2" fill="${c}"/><circle cx="${x-2}" cy="${y-2.4}" r="3.6" fill="${d}"/>`,
steak:(c,d,x,y,t)=>`<g transform="rotate(${t%70-35} ${x} ${y})"><path d="M${x-17} ${+y+3}c-2-12 10-17 20-14s17 6 14 14-14 11-22 9-11-3-12-9z" fill="#0003"/><path d="M${x-17} ${y}c-2-12 10-17 20-14s17 6 14 14-14 11-22 9-11-3-12-9z" fill="${c}"/><path d="M${x-8} ${y-7}l6 13M${x} ${y-9}l6 14M${+x+7} ${y-7}l4 10" stroke="${d}" stroke-width="2.4" stroke-linecap="round"/></g>`,
filet:(c,d,x,y,t)=>`<g transform="rotate(${t%50-25} ${x} ${y})"><path d="M${x-22} ${+y+3}q8-13 24-11t20 9q-6 12-22 12t-22-10z" fill="#0003"/><path d="M${x-22} ${y}q8-13 24-11t20 9q-6 12-22 12t-22-10z" fill="${c}"/><path d="M${x-10} ${y-6}q5 6 0 12M${x} ${y-8}q5 8 0 15M${+x+10} ${y-6}q4 6 0 11" stroke="${d}" stroke-width="2" fill="none"/></g>`,
saucisse:(c,_,x,y,t)=>`<g transform="rotate(${t%60-30} ${x} ${y})"><rect x="${x-17}" y="${y-4}" width="34" height="11" rx="5.5" fill="#0003"/><rect x="${x-17}" y="${y-6}" width="34" height="11" rx="5.5" fill="${c}"/><path d="M${x-8} ${y-4}l3 7M${x} ${y-4}l3 7M${+x+8} ${y-4}l3 7" stroke="#0004" stroke-width="1.8"/></g>`,
oeuf:(c,d,x,y)=>`<path d="M${x-12} ${y}c-1-9 8-13 14-11s12 6 10 13-9 9-15 8-8-3-9-10z" fill="${c}"/><circle cx="${x}" cy="${y}" r="5" fill="${d}"/><circle cx="${x-1.6}" cy="${y-1.6}" r="1.4" fill="#fff9"/>`,
crevette:(c,_,x,y,t)=>`<g transform="rotate(${t*2} ${x} ${y})" fill="none" stroke-linecap="round"><path d="M${x-6} ${+y+4}a7 7 0 1 1 12 1" stroke="${c}" stroke-width="5.4"/><path d="M${x-5} ${y-1}l3 1M${x} ${y-5}v3M${+x+5} ${y-1}l-3 1" stroke="#fff8" stroke-width="1.2"/></g>`,
moule:(c,d,x,y,t)=>`<g transform="rotate(${t*2} ${x} ${y})"><path d="M${x-10} ${y}q9-10 20 0-9 10-20 0z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="5" ry="2.8" fill="${d}"/></g>`}
const enImage=(svg,c)=>`<img class="${c}" src="${URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))}" alt="" decoding="async" draggable="false">`
const _art=new Map()
function dessin(r){if(!r)return ''
if(_art.has(r.id))return _art.get(r.id)
let h=2166136261;for(const c of r.name)h=Math.imul(h^c.charCodeAt(0),16777619)
const rnd=()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;return (h>>>0)/4294967296},f=v=>v.toFixed(1)
const nm=norm(r.name),items=r.items.map(i=>norm(i.n))
const forme=/pizza|tarte|quiche|tatin|frittata|omelette|clafoutis|galettes? de sarrasin/.test(nm)?'tarte':/gratin|lasagne|hachis|cassolette|crozet|au four|roti|parmentier|moussaka|enchilada/.test(nm)?'plat':/soupe|veloute|bouillon|bol|salade|curry|dahl|chili|ragout|taboule|korma|riz creme|risotto|mijote/.test(nm)?'bol':'assiette'
const vus=[];for(const n of items){const v=VUES.find(v=>v[0].test(n));if(v&&!vus.some(x=>x[1]===v[1]&&x[2]===v[2]))vus.push(v)}
let sauce=null;for(const n of items){const s=SAUCES.find(s=>s[0].test(n));if(s){sauce=s[1];break}}
let o='';const ass=['#d8caa2','#9cc3b6','#e2a587','#c3cf95','#8db3c4','#dcb65f'][Math.abs(h)%6]
const fond={assiette:`<circle cx="60" cy="60" r="55" fill="${ass}"/><circle cx="60" cy="60" r="42" fill="#0000000f"/><circle cx="60" cy="60" r="40.5" fill="${ass}"/>`,
bol:`<circle cx="60" cy="60" r="55" fill="#2f6c74"/><circle cx="60" cy="60" r="50" fill="#235158"/><circle cx="60" cy="62" r="45" fill="${sauce||'#e6d9b8'}"/>`,
plat:`<rect x="5" y="54" width="110" height="14" rx="7" fill="#a63d27"/><rect x="11" y="16" width="98" height="88" rx="20" fill="#cf5436"/><rect x="17" y="22" width="86" height="76" rx="15" fill="#8e3320"/><rect x="18" y="25" width="84" height="73" rx="14" fill="${sauce||'#edbf62'}"/>`,
tarte:`<circle cx="60" cy="60" r="55" fill="#b97a37"/><circle cx="60" cy="59" r="54" fill="#dca457"/><circle cx="60" cy="60" r="45" fill="${sauce||'#f4d683'}"/>`}[forme]
o+=fond
if(sauce&&forme==='assiette')o+=`<path d="M28 58c2-20 24-28 42-22s26 24 18 38-28 18-42 12-20-14-18-28z" fill="${sauce}"/>`
const place=(n,cx,cy,rr,fn)=>{const a0=rnd()*6.3;for(let i=0;i<n;i++){const a=a0+i*2.4,d=rr*Math.sqrt((i+.5)/n);fn(cx+Math.cos(a)*d+(rnd()-.5)*3,cy+Math.sin(a)*d+(rnd()-.5)*3,Math.round(rnd()*180))}}
const F={
grain:(c,x,y,r)=>{let s=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r*.86)}" fill="${c}"/>`;place(26,x,y,r,(a,b,t)=>s+=`<ellipse cx="${f(a)}" cy="${f(b)}" rx="2.9" ry="1.5" fill="${c}" stroke="#0002" stroke-width=".6" transform="rotate(${t} ${f(a)} ${f(b)})"/>`);return s},
fil:(c,x,y,r)=>{let s=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r*.9)}" fill="${c}"/>`;for(let i=0;i<9;i++){const q=r*(.25+i*.085),a=rnd()*360|0;s+=`<ellipse cx="${f(x+rnd()*4-2)}" cy="${f(y+rnd()*4-2)}" rx="${f(q)}" ry="${f(q*.72)}" fill="none" stroke="${i%2?'#d3a854':'#fbe4a9'}" stroke-width="1.8" transform="rotate(${a} ${f(x)} ${f(y)})"/>`}return s}}
const GROS=/steak|filet|saucisse|oeuf|boule/
const base=vus.filter(v=>v[1] in F)[0],gros=vus.filter(v=>GROS.test(v[1])).slice(0,2),petits=vus.filter(v=>!(v[1] in F)&&!GROS.test(v[1])).slice(0,5)
const p1=x=>+x.toFixed(1)
if(forme==='assiette'){
if(base)o+=F[base[1]](base[2],44,50,23)
const n=petits.length;petits.forEach((v,i)=>{const a=(base?.2:-.6)+i*(n>1?(base?2.6:5.4)/n:0),k=v[1]==='bille'?12:v[1]==='feuille'?4:5,cx=62+Math.cos(a)*(base?19:21),cy=64+Math.sin(a)*(base?20:20);place(k,cx,cy,12,(x,y,t)=>o+=FORMES[v[1]](v[2],v[3],p1(x),p1(y),t))})
gros.forEach((v,i)=>{const k={boule:4,oeuf:2,saucisse:2,steak:1,filet:1}[v[1]];place(k,i?46:base?72:62,i?74:base?50:54,k>1?12:0,(x,y,t)=>o+=FORMES[v[1]](v[2],v[3],p1(x),p1(y),t))})
}else{const rr=forme==='plat'?32:36
if(base)o+=F[base[1]](base[2],60,60,forme==='bol'&&sauce?24:34)
const L=[];for(const v of petits)for(let i=0;i<(v[1]==='bille'?11:v[1]==='feuille'?4:5);i++)L.push(v)
for(const v of gros)for(let i=0;i<({boule:4,oeuf:3,saucisse:2,steak:2,filet:2}[v[1]]);i++)L.push(v)
for(let i=L.length-1;i>0;i--){const j=rnd()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}
L.sort((a,b)=>GROS.test(a[1])-GROS.test(b[1])*1)
let i=0;place(L.length,60,60,rr,(x,y,t)=>{const v=L[i++];o+=FORMES[v[1]](v[2],v[3],p1(x),p1(y),t)})
if(forme==='plat')place(16,60,60,38,(x,y)=>o+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.5+rnd()*2)}" fill="#a8581f88"/>`)}
if(items.some(n=>HERBE.test(n)))place(13,60,60,34,(x,y,t)=>o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.9" ry="1.3" fill="#3f8a3a" transform="rotate(${t} ${f(x)} ${f(y)})"/>`)
const ombre=forme==='plat'?'<rect x="8" y="22" width="104" height="88" rx="20" fill="#000" opacity=".28"/>':'<circle cx="60" cy="65" r="55" fill="#000" opacity=".28"/>'
const s=enImage(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="-2 -2 124 124">${ombre}${o}</svg>`,'art')
_art.set(r.id,s);return s}

/* ---------- Un aliment seul, pour la liste noire et le fil ---------- */
const VIG=[[/^(huile|vinaigre|sauce soja|tamari|nuoc|vin |biere|cidre|xeres|sirop|lait|boisson|jus|creme(?!.*coco))/,'bouteille'],[/^(crepe|galette|tortilla|pain naan|pain pita|feuille de (riz|brick)|pate )/,'galette'],[/^(pain|baguette)/,'pain'],[/emmental|comte|parmesan|cheddar|beaufort|reblochon|tome |mont d|raclette|gorgonzola|bleu|rape vegetal/,'fromage'],[/^(beurre$|margarine)/,'beurre'],[/persil|menthe|basilic|coriandre|aneth|estragon|ciboulette|thym|romarin|sauge|origan|laurier|citronnelle/,'herbe'],[/^ail|gingembre/,'ail'],[/piment/,'piment']]
const TEINTE=n=>/vinaigre bal|sauce soja|tamari|vin rouge/.test(n)?'#6b3140':/lait|creme|boisson/.test(n)?'#f3ecd8':/biere|cidre|sirop|nuoc|jus/.test(n)?'#d99a3a':/huile|vin b/.test(n)?'#d8c04a':'#c9b27a'
const BOCAL=n=>/paprika|cajun|harissa|gochujang|ketchup|concentre|tomate/.test(n)?'#cf4a33':/curry|curcuma|moutarde|safran|garam/.test(n)?'#e8ae35':/farine|fecule|sucre|yaourt|mayonnaise|levure/.test(n)?'#f1e6cc':/capre|cornichon|pesto|herbes/.test(n)?'#7d9a4a':/confit|miel/.test(n)?'#eab13c':'#9c6b45'
const SEUL={
bouteille:c=>`<path d="M20 6h8v8c0 3 6 5 6 11v14a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V25c0-6 6-8 6-11z" fill="${c}"/><rect x="19" y="4" width="10" height="5" rx="1.5" fill="#0005"/><rect x="14" y="27" width="20" height="9" fill="#fff5"/>`,
bocal:c=>`<rect x="11" y="13" width="26" height="29" rx="6" fill="${c}"/><rect x="13" y="6" width="22" height="8" rx="2.5" fill="#dfe5f4"/><rect x="11" y="22" width="26" height="11" fill="#fff6"/>`,
galette:()=>`<circle cx="24" cy="25" r="18" fill="#dba85c"/><circle cx="24" cy="24" r="17" fill="#f0cd8b"/><path d="M15 19h3m8-5h3m3 10h3M18 30h3m7 2h3" stroke="#c48c42" stroke-width="2.6" stroke-linecap="round"/>`,
pain:()=>`<path d="M7 27c0-10 8-15 17-15s17 5 17 15c0 6-4 9-8 9H15c-4 0-8-3-8-9z" fill="#c9883f"/><path d="M16 17l4 7m3-9l4 7m3-6l4 7" stroke="#f3d59a" stroke-width="3" stroke-linecap="round"/>`,
fromage:()=>`<path d="M5 28L31 11c7 1 12 7 12 13v4z" fill="#f7d66b"/><path d="M5 28h38v11H5z" fill="#efc246"/><circle cx="17" cy="34" r="3" fill="#d9a62f"/><circle cx="31" cy="33" r="2.4" fill="#d9a62f"/><circle cx="29" cy="20" r="2.6" fill="#e2b13a"/>`,
beurre:()=>`<path d="M8 22l8-7h26l-7 7z" fill="#fbeaa2"/><path d="M8 22h27v14H8z" fill="#f4d768"/><path d="M35 22l7-7v13l-7 8z" fill="#ddb944"/>`,
herbe:()=>`<path d="M24 44V14" stroke="#4e8a3e" stroke-width="2.6"/><g fill="#6fb355"><ellipse cx="24" cy="10" rx="5" ry="7"/><ellipse cx="15" cy="18" rx="7" ry="4.6" transform="rotate(28 15 18)"/><ellipse cx="33" cy="18" rx="7" ry="4.6" transform="rotate(-28 33 18)"/><ellipse cx="14" cy="29" rx="7" ry="4.6" transform="rotate(28 14 29)"/><ellipse cx="34" cy="29" rx="7" ry="4.6" transform="rotate(-28 34 29)"/></g>`,
ail:()=>`<path d="M24 5c1 7 14 11 14 23 0 9-6 14-14 14s-14-5-14-14C10 16 23 12 24 5z" fill="#f2ead8"/><path d="M24 14c-4 6-6 18-3 27m3-27c4 6 6 18 3 27" stroke="#cdbfae" stroke-width="1.8" fill="none"/>`,
piment:()=>`<path d="M31 10c9 9 3 27-17 31-3 1-4-2-1-3 9-4 12-12 11-23z" fill="#d93d2f"/><path d="M27 14c-1-5 2-8 6-9" stroke="#5d9a45" stroke-width="3.4" fill="none" stroke-linecap="round"/>`}
const ECH={bille:3,rond:2.35,anneau:2.7,cube:2.6,fleur:2.1,feuille:1.6,tige:1.5,boule:2,steak:1.15,filet:1,saucisse:1.2,oeuf:1.4,crevette:1.9,moule:1.9}
const _vig=new Map()
function vignette(n){if(_vig.has(n))return _vig.get(n)
const M=FAMILLES[n]||GROUPES[n]?membres(n):null,c0=M&&cles(n)[0],k=norm(M?M.filter(x=>racine(x).startsWith(c0)).sort((a,b)=>a.length-b.length)[0]||M[0]||n:n);let o='',v=VUES.find(v=>v[0].test(k)),s=VIG.find(v=>v[0].test(k))
if(s)o=SEUL[s[1]](TEINTE(k))
else if(v&&FORMES[v[1]]){const z=ECH[v[1]]||1.6,f=FORMES[v[1]];o=v[1]==='bille'||v[1]==='anneau'||v[1]==='tige'?`<g transform="translate(24 24) scale(1.7)">${[[-6,-5],[6,-4],[0,5]].map(([x,y],i)=>f(v[2],v[3],x,y,i*40+20)).join('')}</g>`:`<g transform="translate(24 24) scale(${z})">${f(v[2],v[3],0,v[1]==='fleur'?-1:0,v[1]==='steak'||v[1]==='filet'?25:v[1]==='saucisse'?10:30)}</g>`}
else if(v)o=`<path d="M6 24h36c0 11-8 17-18 17S6 35 6 24z" fill="#7f93c9"/><ellipse cx="24" cy="24" rx="18" ry="7" fill="${v[2]}"/><path d="M12 23q6-4 12 0t12 0M14 26q5-3 10 0t9 0" stroke="#0003" stroke-width="1.6" fill="none"/>`
else o=SEUL.bocal(BOCAL(k))
o=enImage(`<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 48 48">${o}</svg>`,'vig');_vig.set(n,o);return o}
const FOURCHETTE='<svg class="couteau" viewBox="0 0 20 120" aria-hidden="true"><path d="M4 6v26c0 7 3 9 4 10v66a2.5 2.5 0 0 0 4 0V42c1-1 4-3 4-10V6M8 6v24m4-24v24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const COUTEAU='<svg class="couteau" viewBox="0 0 20 120" aria-hidden="true"><path d="M7 6c8 8 9 32 6 56H7z" fill="currentColor"/><path d="M8 64h4v42a2 2 0 0 1-4 0z" fill="currentColor"/></svg>'
