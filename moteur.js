'use strict'
// Moteur : recettes, dates, enregistrement, planification, courses. Aucun affichage ici.

const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/’/g,"'")
const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-')
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6)

/* ---------- Ingrédients ---------- */
const FL=/^(ail\b|oignon|echalote|citron(?! confit)|orange|pomme|poire|poivron|carotte|champignon|courgette|tomate(?!s concass| sech)|persil|menthe|basilic|coriandre|aneth|estragon|ciboulette|sauge|romarin|thym|brocoli|epinards|fenouil|poireau|navet|aubergine|concombre|salade|chou(?!croute)|haricots verts|patate|potimarron|courge|gingembre|avocat|panais|blette|celeri|oseille|endive|radis|roquette|asperge|ananas|papaye|banane|raisin frais|pousse|piment$|betterave)/
const VIANDE=/poulet|dinde|canard|porc\b|boeuf|agneau|\bveau|lapin|jambon|lardon|bacon|sauciss|boudin|andouill|chair a/
const POISSON=/saumon|cabillaud|truite|lieu$|maquereau|sardine|hareng|sole$|dorade|crevette|calamar|\bmoule|crabe|anchois/
const FRAIS=/^(creme|lait$|beurre$|oeuf|yaourt|feta|emmental|parmesan|comte|cheddar|mozzarella|ricotta|gorgonzola|halloumi|paneer|reblochon|beaufort|tome|mont d|bleu|fromage|pate (brisee|feuilletee|a pizza)|gnocchi|ravioles|crepe|galette de sarrasin|tofu|choucroute|feuille de brick)/
const PAIN=/^(pain|baguette|tortilla)/
const ALCOOL=/^(vin (blanc|rouge)|biere|cidre brut|xeres)/
const RAYONS=['Fruits et légumes','Viandes et poissons','Frais','Boulangerie','Épicerie','Boissons','Autres']
function rayon(n){n=norm(n)
return FL.test(n)?RAYONS[0]:(VIANDE.test(n)||POISSON.test(n))&&!/bouillon|thon/.test(n)?RAYONS[1]:FRAIS.test(n)?RAYONS[2]:PAIN.test(n)?RAYONS[3]:ALCOOL.test(n)?RAYONS[5]:RAYONS[4]}
const BASIQUES=['Huile d’olive','Huile neutre','Vinaigre','Moutarde','Farine','Sucre','Paprika','Cumin','Curry','Herbes de Provence','Laurier (feuille)','Poivre en grains']
// Conditionnements courants, pour annoncer des paquets plutôt que des grammes.
const PAQUETS={'Pâtes':500,'Riz':1000,'Riz basmati':1000,'Riz à risotto':500,'Semoule':500,'Boulgour':500,'Quinoa':400,'Farine':1000,'Sucre':1000,'Beurre':250,'Crème':200,'Lait':1000,'Lait de coco':400,'Tomates concassées':400,'Pois chiches cuits':265,'Haricots rouges cuits':250,'Haricots blancs cuits':250,'Haricots noirs cuits':250,'Lentilles cuites':265,'Lentilles vertes':500,'Lentilles corail':500,'Lardons':200,'Emmental':200,'Parmesan':200,'Feta':200,'Mozzarella':125,'Ricotta':250,'Yaourt nature':125,'Fromage frais':150,'Champignon':250,'Chapelure':400,'Pesto':190,'Gnocchis à poêler':350,'Polenta instantanée':500,'Raisin sec':250,'Olives':200,'Câpres':100,'Moutarde':370,'Miel':250,'Épinards':300,'Tomate cerise':250,'Nouilles de riz':400,'Vermicelles de riz':250,'Nouilles de blé':250,'Tofu ferme':200,'Petits pois':450,'Haricots verts':450,'Maïs':285,'Thon au naturel':140,'Vin blanc sec':750,'Bière blonde':330,'Cidre brut':750,'Huile d’olive':1000,'Huile neutre':1000,'Sauce soja':150,'Cheddar':200,'Feuilles de lasagne':500}
// Mois où le produit est de saison en France métropolitaine (1 = janvier).
const SAISON={'Aubergine':[6,7,8,9],'Courgette':[5,6,7,8,9],'Tomate':[6,7,8,9],'Tomate cerise':[6,7,8,9],'Poivron':[6,7,8,9],'Concombre':[5,6,7,8,9],'Fenouil':[6,7,8,9,10,11],'Brocoli':[6,7,8,9,10,11],'Chou-fleur':[1,2,3,4,9,10,11,12],'Poireau':[1,2,3,4,9,10,11,12],'Navet':[1,2,3,4,5,6,10,11,12],'Potimarron':[9,10,11,12],'Courge butternut':[1,2,9,10,11,12],'Chou vert':[1,2,3,10,11,12],'Chou vert (feuille)':[1,2,3,10,11,12],'Chou blanc':[1,2,3,10,11,12],'Chou rouge':[1,2,3,10,11,12],'Panais':[1,2,3,10,11,12],'Céleri-rave':[1,2,3,9,10,11,12],'Céleri branche':[6,7,8,9,10,11],'Endive':[1,2,3,4,10,11,12],'Épinards':[3,4,5,6,9,10,11],'Blette':[4,5,6,7,8,9,10,11],'Asperge verte':[4,5,6],'Haricots verts':[6,7,8,9,10],'Patate douce':[1,2,3,10,11,12],'Pomme':[1,2,3,4,8,9,10,11,12],'Poire':[1,2,8,9,10,11,12],'Orange':[1,2,3,4,11,12],'Radis':[3,4,5,6,7,8,9],'Oseille':[3,4,5,6,7,8],'Raisin frais':[8,9,10],'Betterave cuite':[1,2,3,9,10,11,12],'Roquette':[4,5,6,7,8,9,10]}
// Durées indicatives au frais, en jours, pour proposer une date en rangeant les courses.
function garde(n){const k=norm(n)
if(/hache|crevette|\bmoule|calamar|crabe/.test(k))return 2
if(POISSON.test(k)&&!/fume/.test(k))return 2
if(/jambon|lardon|bacon|fume|sauciss/.test(k))return 5
if(VIANDE.test(k))return 3
if(/^(persil|menthe|basilic|coriandre|aneth|estragon|ciboulette|roquette|epinards|salade|pousse|champignon|oseille)/.test(k))return 5
if(/^(oignon|ail|echalote|pomme de terre|courge|potimarron|patate)/.test(k))return 30
if(/^(citron|orange|pomme|carotte|chou|celeri|navet|panais|betterave)/.test(k))return 14
if(FL.test(k))return 7
if(/^(oeuf|parmesan|beurre|comte|emmental|cheddar)/.test(k))return 21
if(FRAIS.test(k))return 8
if(PAIN.test(k))return 3
return null}

/* ---------- Catalogue ---------- */
const R=new Map(),ING=new Map() // recettes par identifiant ; ingrédients par clé
const cle=(n,u)=>n+'~'+u
// Un seul comptage par produit : « 400 g de carottes » et « 3 carottes » tombent sur la même ligne de courses.
const POIDS={'Oignon':120,'Carotte':125,'Chou-fleur':800,'Céleri branche':60,'Escalope de dinde':150,'Escalope de veau':150,'Saucisse fumée de porc':160}
const enPieces=i=>i.u==='g'&&POIDS[i.n]?{...i,u:'pièce',q:Math.max(.5,Math.round(i.q/POIDS[i.n]*2)/2),key:cle(i.n,'pièce')}:i
function parseLigne(line,id){const[name,time,items,steps,ref]=line.split('|')
return {id,name:name.replace(' · ','\u00a0: '),time:+time,ref:ref===undefined||ref===''?null:+ref,steps:steps.split('/'),items:items.split(',').map(s=>{const[,q,u,n]=s.match(/^(\d+)(g|ml)? (.+)$/);return {q:+q,u:u||'pièce',n,key:cle(n,u||'pièce')}})}}
const CAT={volaille:'Volaille',boeuf:'Viande rouge',porc:'Porc',poisson:'Poisson',vege:'Végétarien'}
const GROUPES={'Gluten (blé, orge, seigle)':/^(pates|pate (brisee|feuilletee|a pizza)|pain|baguette|farine$|gochujang|semoule|boulgour|chapelure|tortilla de ble|crepe|feuille de brick|feuilles de lasagne|macaroni|nouilles de ble|nouilles soba|gnocchis|crozet|orge|biere|sauce soja|ravioles)/,
'Lait et fromages':/^(creme|lait$|beurre$|yaourt|feta|emmental|parmesan|comte|cheddar|mozzarella|ricotta|gorgonzola|halloumi|paneer|reblochon|beaufort|tome|mont d|bleu|fromage|ravioles|pesto|crepe|crozet|pain naan)/,
'Œufs':/^(oeuf|mayonnaise|crepe|pates|gnocchis|crozet|ravioles)/,'Fruits à coque':/noisette|amande|noix(?! de (coco|muscade))|\bpignon|pesto/,'Arachide':/cacahuete/,'Soja':/tofu|soja|miso|gochujang/,'Sésame':/sesame|tahini/,'Moutarde':/^moutarde|mayonnaise/,'Céleri':/celeri|bouillon/,
'Poisson':/saumon|thon|cabillaud|truite|lieu$|maquereau|sardine|hareng|sole$|dorade|anchois|nuoc/,'Fruits de mer':/crevette|calamar|\bmoule|crabe/,
'Porc':/porc|bacon|sauciss|andouill|boudin|jambon|lardon|chair a/,'Volaille':/poulet|dinde|canard/,'Bœuf':/boeuf/,'Agneau':/agneau/,'Veau':/\bveau/,'Lapin':/lapin/,
'Alcool':/^(vin blanc|vin rouge|biere|cidre brut|xeres)/,'Légumineuses':/feve|lentille|haricots (blancs|rouges|noirs)|flageolet|pois chiche|petits pois/,'Champignons':/champignon/,'Oignons':/oignon|echalote/,'Piment et harissa':/piment$|harissa|gochujang|cajun/}
// Familles d'aliments pour bloquer large ou précis : [motif, vrai si ce sont des variantes du même aliment].
const FAMILLES={'Tomates':[/^tomate|concentre de tomate|ketchup|sauce tomate/,1],'Ail (et pesto, harissa)':[/^ail\b|pesto|harissa/],'Choux':[/^chou|brocoli/],'Courges':[/^courge\b|potimarron/,1],'Courges et courgettes':[/^courge|potimarron/],'Pommes de terre':[/^pomme de terre|^gnocchi/,1],'Épinards et blettes':[/^(epinards|blette|oseille)/],'Citrons':[/^citron\b/,1],'Agrumes':[/^citron\b|^orange/],
'Fruits (sucré-salé)':[/^(pomme$|poire(?!au)|ananas|orange|raisin|abricot|figue|pruneau|papaye|banane|mangue|gelee de)/],'Fruits secs':[/raisin sec|abricot sec|figue seche|pruneau/,1],'Coco':[/\bcoco\b/,1],'Herbes fraîches':[/^(persil|menthe|basilic|coriandre|aneth|estragon|ciboulette|sauge|romarin|thym)/],'Basilic (et pesto)':[/basilic|pesto/,1],
'Tous les riz':[/^riz/,1],'Pâtes et nouilles':[/^(pates|nouilles|vermicelles|macaroni|crozet|gnocchi|ravioles|feuilles de lasagne)/],'Tous les pains':[/^(pain|baguette)/,1],'Maïs (toutes formes)':[/\bmais\b|polenta/],'Sarrasin':[/sarrasin|soba|crozet/,1],'Lentilles':[/lentille/,1],'Haricots secs':[/haricots (blancs|rouges|noirs)|flageolet/,1],'Tofu':[/tofu/,1],
'Fromages':[/emmental|parmesan|comte|cheddar|mozzarella|ricotta|gorgonzola|halloumi|paneer|reblochon|beaufort|\btome\b|mont d|bleu|fromage|feta|ravioles|pesto/],'Fromages bleus':[/^bleu|gorgonzola|roquefort/,1],
'Toutes les viandes':[/poulet|dinde|canard|porc\b|boeuf|agneau|\bveau|lapin|jambon|lardon|bacon|sauciss|boudin|andouill|chair a/],'Viande hachée':[/hache|chair a/],'Charcuterie':[/jambon|lardon|bacon|sauciss|boudin|andouill|chair a/],'Jambons (blanc et cru)':[/jambon/,1],'Boudin et andouillette':[/boudin|andouill/],'Poulet (tous morceaux)':[/poulet/,1],'Canard':[/canard/,1],'Dinde':[/dinde/,1],
'Saumon (frais et fumé)':[/saumon/,1],'Crevettes':[/crevette/,1],'Curry (et garam masala)':[/^curry|garam/,1],'Vinaigres':[/^vinaigre/,1],'Sucre et miel':[/^(sucre|miel|sirop)/],'Chocolat':[/chocolat|cacao|pate a tartiner/,1],'Fruits rouges':[/fraise|framboise|myrtille|^mure|groseille|fruits rouges|cranberry|cassis/],'Fruits à noyau':[/^(peche|abricot|prune|pruneau|mirabelle|cerise|mangue)/]}
const PROCHES=new Set(['Oignons','Champignons',...Object.keys(FAMILLES).filter(f=>FAMILLES[f][1])])
// Équivalents absents du catalogue : unité, prix, rayon, familles.
const NEUFS={'Crème de soja':['ml',5,2,['Soja']],'Boisson au soja':['ml',1.8,4,['Soja']],'Boisson au riz':['ml',2,4,[]],'Margarine végétale':['g',5,2,[]],'Yaourt de soja':['g',4,2,['Soja']],'Levure nutritionnelle':['g',40,4,[]],'Râpé végétal':['g',14,2,[]],'Pâtes sans gluten':['g',5,4,['Pâtes et nouilles','Maïs (toutes formes)']],'Lasagnes sans gluten':['g',8,4,['Pâtes et nouilles','Maïs (toutes formes)']],'Farine de riz':['g',4,4,[]],'Chapelure sans gluten':['g',9,4,['Maïs (toutes formes)']],'Pain sans gluten':['g',9,3,['Tous les pains','Œufs']],'Pâte brisée sans gluten':['pièce',3.2,2,[]],'Pâte feuilletée sans gluten':['pièce',3.6,2,[]],'Pâte à pizza sans gluten':['pièce',3.6,2,[]],'Tamari sans gluten':['ml',14,4,['Soja']],'Allumettes de dinde':['g',13,1,['Volaille','Dinde','Toutes les viandes','Charcuterie']],'Jambon de dinde':['g',16,1,['Volaille','Dinde','Toutes les viandes','Charcuterie']],'Jus de pomme':['ml',2,5,[]],'Bouillon sans céleri':['pièce',.3,4,[]],'Chocolat noir sans soja':['g',22,4,['Chocolat']]}
const NOUVEAUX={} // ingrédients du grand carnet, avec leurs familles
const _fam=new Map()
function famillesDe(n){if(NOUVEAUX[n])return NOUVEAUX[n];if(NEUFS[n])return NEUFS[n][3];if(!_fam.has(n)){const k=norm(n);_fam.set(n,[...Object.keys(FAMILLES).filter(f=>FAMILLES[f][0].test(k)),...Object.keys(GROUPES).filter(g=>GROUPES[g].test(k))])}return _fam.get(n)}
// Tout ce qui se déduit d'une recette n'est calculé qu'au moment où on le demande : avec des milliers de recettes, l'ouverture reste immédiate.
const _ni=new Map(),nin=n=>{let v=_ni.get(n);if(v===undefined)_ni.set(n,v=norm(n));return v}
const _gr=new Map(),groupesDe=n=>{let v=_gr.get(n);if(!v)_gr.set(n,v=famillesDe(n).filter(f=>GROUPES[f]));return v}
class Rec{
get groups(){return this._g||(this._g=[...new Set(this.items.flatMap(i=>groupesDe(i.n)))])}
get tags(){return this._t||(this._t=new Set(this.items.flatMap(i=>[i.n,...famillesDe(i.n)])))}
get cat(){if(this._c)return this._c;const G=this.groups,g=x=>G.includes(x),nn=this.items.map(i=>nin(i.n))
return this._c=g('Poisson')&&this.items.some(i=>groupesDe(i.n).includes('Poisson')&&!/nuoc|anchois|worcester/.test(nin(i.n)))||g('Fruits de mer')?'poisson':g('Bœuf')||g('Agneau')||g('Veau')?'boeuf':g('Volaille')||g('Lapin')?'volaille':g('Porc')?'porc':nn.some(n=>/nuoc|anchois/.test(n))?'poisson':'vege'}
get search(){return this._r||(this._r=nin(this.name)+' '+this.items.map(i=>nin(i.n)).join(' '))}
get saison(){return this._m||(this._m=this.items.filter(i=>SAISON[i.n]).map(i=>SAISON[i.n]))}
get four(){return this._f??(this._f=/\bfour\b|enfourn|rotir|gratiner|\d{3} ?°c/.test(norm(this.steps.join(' '))))}
set four(v){this._f=v}
get type(){if(this._y)return this._y;const nm=nin(this.name)
return this._y=/soupe|veloute|bouillon|minestrone|potage|gaspacho|chorba|pozole/.test(nm)?'soupe':/salade|taboule|fattouche|panzanella/.test(nm)?'salade':/^(pates|penne|spaghetti|gnocchi|lasagne|fusilli|crozet|tagliatelle|macaroni|linguine|nouilles|vermicelles)/.test(nm)?'pates':'plat'}
set type(v){this._y=v}
// Étapes du grand carnet : on y rappelle les ingrédients que le texte ne cite pas.
get steps(){if(this._sf)return this._sf;const t=norm(this._s.join(' ')),vu=new Set(utilises(this._s.join(' '),this).map(i=>i.n)),L=this.items.filter(i=>!vu.has(i.n)&&!sousEntendu(nin(i.n),t)).map(i=>i.n.replace(/ \((gousse|dose|tranche|feuille)\)/,'')).map(n=>n[0].toLowerCase()+n.slice(1))
return this._sf=L.length?this._s.map((s,i)=>i===1?s+' Dans cette recette : '+L.join(', ').replace(/, ([^,]+)$/,' et $1')+'.':s):this._s}
set steps(v){this._sf=v}
// Même recette avec d'autres ingrédients.
avec(items,o){this.steps;return Object.assign(new Rec(),this,{items,_g:0,_t:0,_c:0,_r:0,_m:0,_masse:0},o)}}
Object.assign(Rec.prototype,{genre:'plat',fait:0,ref:null,perso:false})
// Moments du repas. Les menus se composent avec les plats ; le reste s'ajoute autour.
const GENRES={plat:['Plats','plat'],apero:['Apéro','apéro'],entree:['Entrées','entrée'],accomp:['Accompagnements','accompagnement'],dessert:['Desserts','dessert'],gouter:['Goûters','goûter'],matin:['Petit-déjeuner','petit-déjeuner'],boisson:['Boissons','boisson'],pain:['Pains et brioches','pain'],sauce:['Sauces et bases','sauce']}
const SUCRE=new Set(['dessert','gouter','matin','boisson','pain'])
const sansObjet=(t,r)=>t==='Fruits (sucré-salé)'&&SUCRE.has(r.genre) // « pas de sucré-salé » ne vise pas les desserts
const estRepas=r=>r.genre==='plat'
function enrichir(o){o.items=o.items.map(enPieces);const r=Object.assign(new Rec(),o)
for(const i of r.items)if(!ING.has(i.key))ING.set(i.key,{n:i.n,u:i.u,key:i.key,rayon:rayon(i.n)})
R.set(r.id,r);return r}
for(const n in NEUFS){const[u,p,g]=NEUFS[n],k=cle(n,u);ING.set(k,{n,u,key:k,rayon:RAYONS[g]});window.PRIX[k]=p}
window.CATALOGUE.split('\n').forEach((l,i)=>enrichir(parseLigne(l,i)))
const NB=R.size
const saisonOK=(r,m)=>r.saison.length?r.saison.filter(s=>s.includes(m)).length/r.saison.length:null

/* ---------- Enregistrement : une table clé -> {v,t}, fusionnable entre appareils ---------- */
const DB_KEY='atable.v2',UI_KEY='atable.ui'
let rev=0 // change à chaque écriture
let DB={},stockageOK=true,tx=null,onChange=()=>{}
let ui={mode:'sombre',tab:'jour',timers:[],cook:null,range:'7',zoom:1}
function charge(){try{DB=JSON.parse(localStorage.getItem(DB_KEY))||{};ui={...ui,...JSON.parse(localStorage.getItem(UI_KEY)||'{}')}}catch{stockageOK=false}
rev++
const lim=Date.now()-120*864e5;for(const k in DB)if(DB[k].v===null&&DB[k].t<lim)delete DB[k]}
function ecrire(){try{localStorage.setItem(DB_KEY,JSON.stringify(DB));stockageOK=true}catch{stockageOK=false}}
function saveUI(){try{localStorage.setItem(UI_KEY,JSON.stringify(ui))}catch{}}
const get=(k,d)=>DB[k]&&DB[k].v!==null?DB[k].v:d
function put(k,v){rev++;if(tx&&!(k in tx))tx[k]=DB[k]?DB[k].v:null;DB[k]={v:v===undefined?null:v,t:Math.max(Date.now(),(DB[k]?.t||0)+1)}}
const all=p=>Object.keys(DB).filter(k=>k.startsWith(p)&&DB[k].v!==null).map(k=>[k.slice(p.length),DB[k].v])
// Exécute une modification et renvoie de quoi l'annuler.
function act(fn){tx={};fn();const undo=tx;tx=null;ecrire();onChange();return ()=>{for(const k in undo)put(k,undo[k]);ecrire();onChange()}}
// La modification la plus récente de chaque élément l'emporte. Renvoie [reçu, à envoyer].
function fusionne(autre){let recu=0,envoi=0
for(const k in autre){const a=autre[k];if(!a||typeof a.t!=='number'||!('v' in a)||k==='__proto__')continue
if(!DB[k]||a.t>DB[k].t){DB[k]={v:a.v,t:a.t};recu++}}
for(const k in DB)if(!autre[k]||DB[k].t>autre[k].t)envoi++
if(recu){rev++;ecrire();chargePerso()}
return [recu,envoi]}

/* ---------- Recettes personnelles ---------- */
const UNITES={kg:['g',1000],g:['g',1],l:['ml',1000],cl:['ml',10],dl:['ml',100],ml:['ml',1]}
const NOMS=new Map();for(const i of ING.values())if(!NOMS.has(norm(i.n)))NOMS.set(norm(i.n),i.n)
function lireIngredient(ligne){let s=ligne.replace(/^[\s\-•*·]+/,'').trim();if(!s)return null
s=s.replace('½','0.5').replace('¼','0.25').replace('¾','0.75').replace(/^(une?|1\/2)\s/i,m=>/2/.test(m)?'0.5 ':'1 ')
let m=s.match(/^([\d.,]+)\s*(?:(kg|grammes?|g|ml|cl|dl|litres?|l|c(?:uill?[eè]res?)?\.?\s*(?:à|a)\.?\s*(?:soupe|s|caf[eé]|c)|pi[eè]ces?|gousses?|tranches?|sachets?|bottes?|boîtes?|pinc[eé]es?)(?![a-zà-ÿ])\.?)?\s*(?:de |d['’])?\s*(.+)$/i)
let q=m?parseFloat(m[1].replace(',','.')):1,u=(m&&m[2]||'').toLowerCase(),n=(m?m[3]:s).trim(),f
if(!(q>0))q=1
if(/^g/.test(u)&&!/gousse/.test(u))f=['g',1];else if(/^litre/.test(u))f=UNITES.l;else if(UNITES[u])f=UNITES[u]
else if(/^c/.test(u)&&u!=='cl')f=['ml',/s(oupe)?$/.test(u)?15:5]
else f=['pièce',1]
if(/gousse/.test(u)&&/^ail/i.test(n))n='Ail (gousse)'
const k=norm(n),sing=k.replace(/s\b/g,'').replace(/x\b/g,'')
n=NOMS.get(k)||NOMS.get(sing)||[...NOMS].find(([a])=>a.replace(/s\b/g,'')===sing)?.[1]||n[0].toUpperCase()+n.slice(1)
n=n.replace(/[~<>"]/g,'').slice(0,80)
return {n,u:f[0],q:Math.round(q*f[1]*100)/100}}
function recettePerso(id,d){return enrichir({id,perso:true,name:String(d.name).slice(0,120),time:+d.time||30,ref:null,steps:(d.steps||[]).map(String),items:(d.items||[]).map(i=>({q:+i.q||1,u:['g','ml','pièce'].includes(i.u)?i.u:'pièce',n:String(i.n),key:cle(String(i.n),i.u)}))})}
function chargePerso(){for(const id of [...R.keys()])if(typeof id==='string'&&!id.startsWith('lien'))R.delete(id);for(const[id,d]of all('my:'))recettePerso(id,d);_nb.clear()}

/* ---------- Dates ---------- */
const pad=n=>String(n).padStart(2,'0')
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
const jour=s=>new Date(s+'T12:00')
const plus=(s,n)=>{const d=jour(s);d.setDate(d.getDate()+n);return iso(d)}
const lundi=s=>plus(s,-(jour(s).getDay()+6)%7)
const today=()=>iso(new Date())
const ecart=(a,b)=>Math.round((jour(b)-jour(a))/864e5)
const JOURS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche']
const fdate=(s,o={day:'numeric',month:'short'})=>jour(s).toLocaleDateString('fr-FR',o)

/* ---------- Réglages ---------- */
const CFG0={people:4,time:35,timeWe:60,slots:[1,3,5,7,9,10,11,12,13],taste:{},budget:0,veg:2,fish:2,lunch:'12:30',dinner:'19:30',basiques:BASIQUES,season:true}
const cfgBrut=()=>({...CFG0,...get('cfg',{})})
// Les goûts vivent chacun dans leur case « g:aliment » : deux téléphones peuvent en ajouter sans s'écraser.
// « _abs » = qui n'est pas à table dans le contexte en cours ; chaque repas a le sien.
let _abs='',_rev=-1,_cfgs=new Map(),_gens=null
const PARTS={petit:.5,moyen:.75,normal:1,gros:1.4}
function gens(){if(_rev!==rev){_rev=rev;_cfgs=new Map();_gens=all('p:').map(([id,p])=>({id,...p,part:PARTS[p.f]||1})).sort((a,b)=>a.o-b.o)}return _gens}
// Liste d'une personne, ou de toute la maison si « qui » est vide.
function goutsDe(qui=''){const t=qui?{}:{...cfgBrut().taste};for(const[k,v]of all(qui?'pg:'+qui+':':'g:'))v?t[k]=v:delete t[k];return t}
function cfg(){gens();let c=_cfgs.get(_abs);if(c)return c
c=cfgBrut();c.taste=goutsDe();const abs=_abs.split(','),P=_gens.filter(p=>!abs.includes(p.id))
for(const p of P)for(const[k,v]of Object.entries(goutsDe(p.id))){const w=c.taste[k]||0;c.taste[k]=v<0||w<0?Math.min(v,w):v||w}
if(_gens.length)c.people=Math.round(P.reduce((s,p)=>s+p.part,0)*100)/100
c.la=P;c.ex=Object.keys(c.taste).filter(k=>c.taste[k]<0);_cfgs.set(_abs,c);return c}
function avecTable(abs,fn){const o=_abs;_abs=abs;try{return fn()}finally{_abs=o}}
const cleAbs=L=>[...L].filter(id=>gens().some(p=>p.id===id)).sort().join(',')
// Absents d'un créneau : ce qui a été dit pour ce repas, sinon les habitudes de chacun.
const absents=(d,s,m)=>!gens().length?'':cleAbs(m?.sans||_gens.filter(p=>(p.abs||[]).includes((jour(d).getDay()+6)%7*2+ +s)).map(p=>p.id))
const pour=(x,fn)=>avecTable(absents(x.d,x.s,x.m),fn)
const VM=x=>pour(x,()=>V(x.m.id))
const partsDe=(d,s,m)=>avecTable(absents(d,s,m),()=>Math.max(.5,(gens().length?cfg().people+(m?.inv||0):m?.p||cfg().people)*(gens().length&&m?.dbl?2:1)))
// Nombre de personnes à annoncer pour un repas.
const tetes=(d,s,m)=>gens().length?avecTable(absents(d,s,m),()=>cfg().la.length+(m.inv||0)):Math.round(m.p)
const garderTable=m=>m?Object.fromEntries(['sans','inv','dbl','plus'].filter(k=>m[k]!=null).map(k=>[k,m[k]])):{}
// Remet les portions d'aplomb quand la tablée change.
function recompter(){for(const[k,m]of all('m:')){const d=k.slice(0,10),s=+k.slice(11);if(d<today()||m.done||!estPlat(m))continue;const p=partsDe(d,s,m);if(p!==m.p)put('m:'+k,{...m,p})}}
// Pour qui un aliment est-il banni ? Vide si c'est toute la maison.
const pourQui=t=>goutsDe()[t]<0?[]:gens().filter(p=>goutsDe(p.id)[t]<0).map(p=>p.n)
const nbBannis=()=>new Set([Object.entries(goutsDe()),...gens().map(p=>Object.entries(goutsDe(p.id)))].flat().filter(x=>x[1]<0).map(x=>x[0])).size
const setCfg=o=>put('cfg',{...cfgBrut(),...o})
const setGout=(n,v,qui='')=>put((qui?'pg:'+qui+':':'g:')+n,v)
const exclus=c=>c.ex

/* ---------- Aliments bloqués ---------- */
const racine=s=>norm(s).replace(/[^a-z0-9]+/g,' ').trim().replace(/([a-z]{3,}?)[sx]?(?= |$)/g,'$1')
const _nb=new Map()
function contient(r,t){if(sansObjet(t,r))return false
for(const i of r.items)if(i.n===t||famillesDe(i.n).includes(t))return true
if(t.startsWith('mot:')){const k=racine(t.slice(4));return r.items.some(i=>(' '+racine(i.n)).includes(' '+k))||!!r.perso&&(' '+racine(r.name)).includes(' '+k)}
return !!r.perso&&!FAMILLES[t]&&!GROUPES[t]&&r.items.some(i=>(' '+racine(i.n)+' ').includes(' '+racine(t)+' '))}
const nbAvec=t=>{if(!_nb.has(t))_nb.set(t,[...R.values()].filter(r=>contient(r,t)).length);return _nb.get(t)}
const nomsIng=()=>[...new Set([...ING.values()].map(i=>i.n))].filter(n=>!NEUFS[n])
const membres=t=>nomsIng().filter(n=>famillesDe(n).includes(t))
const nomGout=t=>t.startsWith('mot:')?'« '+t.slice(4)+' »':t
// Pour un ingrédient : lui seul, puis des familles de plus en plus larges.
function portees(n){const L=new Set([n]);for(const f of famillesDe(n))if(membres(f).length>1)L.add(f)
return [...L].sort((a,b)=>(a===n?-1:b===n?1:nbAvec(a)-nbAvec(b)))}
const porteeParDefaut=n=>portees(n).find(p=>p!==n&&PROCHES.has(p))||n
// Traduit un mot tapé (« tomate », « fromage », « gluten ») en aliments à écarter.
const cles=f=>norm(f).replace(/^(tous|toutes) les /,'').replace(/\(.*?\)/g,'').split(/ et |, /).map(racine)
function resoudre(mot){const k=racine(mot);if(!k)return []
const f=[...Object.keys(FAMILLES),...Object.keys(GROUPES)].find(f=>cles(f).includes(k));if(f)return [f]
return nomsIng().filter(n=>(' '+racine(n)+' ').includes(' '+k+' ')&&!(k==='pomme'&&n==='Pomme de terre'))}
// « poulet sans tomate ni crème » -> mots cherchés, aliments à écarter
function lireRecherche(q){const m=/sans p[âa]te\b/i.test(q)?null:/(^|\s)sans\s+/i.exec(q),avec=m?q.slice(0,m.index):q,sans=[]
if(m)for(const t of q.slice(m.index+m[0].length).split(/,|\s+(?:ni|et|sans)\s+/i)){const x=t.replace(/^\s*(?:de |d['’]|du |la |le |les )/i,'').trim();if(!x)continue
let l=resoudre(x);if(!l.length)l=x.split(/\s+/).flatMap(resoudre);sans.push(...l)}
return {avec,sans:[...new Set(sans)]}}
const info=id=>get('r:'+id,{})
const setInfo=(id,o)=>put('r:'+id,{...info(id),...o})

/* ---------- Repas ---------- */
// Créneau 0..13 : pair = midi, impair = soir.
const mk=(date,soir)=>'m:'+date+':'+(soir?1:0)
const repas=(date,soir)=>get(mk(date,soir))
const estPlat=m=>!!m&&R.has(m.id)
// Ce qu'on sert autour du plat : entrée, dessert, apéro… et pour combien de personnes.
const autour=m=>(m?.plus||[]).filter(id=>R.has(id)&&!interdit(R.get(id)))
const partsAutour=m=>m.id==='rest'||m.p==null?cfg().people:m.p/(m.dbl?2:1)
const prixAutour=(m,p)=>autour(m).reduce((s,id)=>s+prix(V(id),p),0)
const titre=m=>estPlat(m)?V(m.id).name:m?.id==='rest'?'Restes'+(m.of!=null&&R.has(m.of)?' de '+V(m.of).name.replace(/^./,c=>c.toLowerCase()):''):m?.id==='free'?(m.note||'Pas de repas à prévoir'):'À compléter'
function semaine(lun){const c=cfg(),out=[];for(let j=0;j<7;j++)for(const s of [0,1]){const d=plus(lun,j),m=repas(d,s);if(m||c.slots.includes(j*2+s)&&!(gens().length&&absents(d,s).split(',').length===gens().length&&absents(d,s)))out.push({d,s,j,m})}return out}
function repasEntre(a,b){const out=[];for(let d=a;d<=b;d=plus(d,1))for(const s of[0,1]){const m=repas(d,s);if(m)out.push({d,s,m})}return out}

/* ---------- Prix ---------- */
const taux=i=>get('prix:'+i.key)??window.PRIX[i.key]
const cout=(i,q)=>(taux(i)??0)*q/(i.u==='pièce'?1:1000)
const prix=(r,p)=>r.items.reduce((s,i)=>s+cout(i,i.q),0)*p/4
const prixConnu=r=>r.items.every(i=>taux(i)!=null)
const eur=(v,d=2)=>v.toLocaleString('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:d,minimumFractionDigits:d})

/* ---------- Stock ---------- */
const stock=()=>all('stk:').map(([id,v])=>{const s={id,...v},p=s.u==='g'&&POIDS[s.n];return p?{...s,u:'pièce',q:Math.round(s.q/p*100)/100}:s})
function stockPar(){const m=new Map();for(const s of stock()){const k=cle(s.n,s.u);m.set(k,(m.get(k)||0)+s.q)}return m}
function retire(n,u,q){for(const s of stock().filter(s=>s.n===n&&s.u===u).sort((a,b)=>(a.d||'9')<(b.d||'9')?-1:1)){if(q<=0)break
const p=Math.min(s.q,q);q-=p;const{id,...v}=s;put('stk:'+id,s.q-p>.5||(u==='pièce'&&s.q-p>.05)?{...v,q:Math.round((s.q-p)*100)/100}:null)}}
// Part des ingrédients déjà là (les basiques ne comptent pas) + produits à finir vite.
function correspond(r,noms,basiques){let ok=0,n=0,urg=0;for(const i of r.items){if(basiques.includes(i.n))continue;n++;const s=noms.get(i.n);if(s!==undefined){ok++;if(s<=3)urg++}}return {ok,n,urg,part:n?ok/n:0}}
function nomsStock(){const m=new Map(),t=today();for(const s of stock()){const j=s.d&&s.loc!=='congel'?ecart(t,s.d):99;m.set(s.n,Math.min(m.get(s.n)??99,j))}return m}

/* ---------- Proposition de menus ---------- */
const COUPE=/ · |\u00a0: |, /
const famille=r=>r.base||r.name.split(COUPE)[0]
const parties=r=>{if(r.base)return [r.base,r.name];const i=r.name.search(COUPE);return i<0?[r.name]:[r.name.slice(0,i),r.name.slice(i).replace(/^( · |\u00a0: |, )/,'')]}
function tempsMax(c,j){return j>=5?c.timeWe:c.time}
function autorisees(c,max,genre='plat'){return [...R.values()].filter(r=>r.genre===genre&&!info(r.id).hidden).map(r=>r.id).map(ver).filter(v=>v.etat!=='non'&&v.r.time<=max).map(v=>v.r)}
function contexte(date){const vus=new Map()
for(const{d,m}of repasEntre(plus(date,-21),plus(date,34)))if(estPlat(m)){const e=Math.abs(ecart(d,date));vus.set(m.id,Math.min(e,vus.get(m.id)??99))}
const fam=new Map();for(const[id,e]of vus)for(const k of parties(V(id)))fam.set(k,Math.min(e,fam.get(k)??99))
return {vus,fam,noms:nomsStock(),mois:jour(date).getMonth()+1}}
function note(r,x,c){let s=Math.random()*1.1;const i=info(r.id)
for(const t in c.taste)if(c.taste[t]===1&&contient(r,t))s+=.7
s+=envie(r);if(!r.base)s+=.3;if(i.fav)s+=.5;if(i.stars)s+=(i.stars-3)*.35
if(c.season){const k=saisonOK(r,x.mois);if(k!=null)s+=(k-.5)*1.1}
if(x.vus.has(r.id))s-=5
for(const k of parties(r)){const f=x.fam.get(k);if(f!=null&&f<=10)s-=1.8}
const m=correspond(r,x.noms,c.basiques);s+=m.part*.8+Math.min(m.urg,2)*.9
for(const cat of x.voisins||[])if(cat===r.cat&&cat!=='vege')s-=.8
if(x.nbCat)s-=(x.nbCat[r.cat]||0)*.4
if(x.frais){let n=0;for(const i of r.items)if(x.frais.has(i.key))n++;s+=Math.min(n,2)*.3}
if(x.parRepas!=null)s-=Math.max(0,prix(r,c.people)-x.parRepas)*.45
if(x.eco)s-=prix(r,c.people)*.22
return s}
// Remplit une semaine. seulementVides : ne touche pas aux plats déjà choisis.
function proposer(lun,{seulementVides=false,eco=false}={}){const c=cfg(),t=today(),res=[]
const S=semaine(lun).filter(x=>x.d>=t)
const libre=x=>c.slots.includes(x.j*2+x.s)&&!(x.m&&(x.m.lock||x.m.done||!estPlat(x.m)||seulementVides))
const aFaire=S.filter(libre)
if(!seulementVides)for(const x of aFaire)if(x.m)put(mk(x.d,x.s),null)
const tous=semaine(lun).filter(x=>estPlat(repas(x.d,x.s))).map(x=>({...x,r:VM({...x,m:repas(x.d,x.s)})}))
let veg=c.veg-tous.filter(x=>x.r.cat==='vege').length,fish=c.fish-tous.filter(x=>x.r.cat==='poisson').length
let depense=tous.reduce((s,x)=>s+prix(x.r,repas(x.d,x.s).p),0),reste=aFaire.length
const bases=new Map(),frais=new Set()
for(const x of tous)for(const i of x.r.items)if(/légumes|Frais/.test(ING.get(i.key)?.rayon))frais.add(i.key)
const nbCat={};for(const x of tous)nbCat[x.r.cat]=(nbCat[x.r.cat]||0)+1
const ancien=new Set(aFaire.map(x=>x.m?.id))
for(const x of aFaire)pour(x,()=>{const c=cfg();if(!bases.has(_abs))bases.set(_abs,autorisees(c,Math.max(c.time,c.timeWe)));const base=bases.get(_abs),cx=contexte(x.d);cx.frais=frais;cx.nbCat=nbCat;cx.eco=eco
cx.voisins=[[x.s?x.d:plus(x.d,-1),x.s?0:1],[x.s?plus(x.d,1):x.d,x.s?0:1]].map(([d,s])=>repas(d,s)).filter(estPlat).map(m=>V(m.id).cat)
if(c.budget)cx.parRepas=Math.max(0,c.budget-depense)/Math.max(1,reste)
let pool=base.filter(r=>r.time<=tempsMax(c,x.j)&&!cx.vus.has(r.id)&&!ancien.has(r.id))
if(!pool.length)pool=base.filter(r=>r.time<=tempsMax(c,x.j)&&!(cx.vus.get(r.id)<7))
const oblige=cat=>{const p=pool.filter(r=>r.cat===cat);if(p.length)pool=p}
const besoin=Math.max(0,veg)+Math.max(0,fish)
if(besoin&&(besoin>=reste||Math.random()<besoin/reste))oblige(fish>0&&(veg<=0||x.j<3)?'poisson':'vege')
let best=null,bs=-1e9;for(const r of pool){const s=note(r,cx,c);if(s>bs){bs=s;best=r}}
reste--
if(!best){res.push(x);return}
put(mk(x.d,x.s),{id:best.id,p:c.people,...garderTable(x.m)});depense+=prix(best,c.people);nbCat[best.cat]=(nbCat[best.cat]||0)+1
if(best.cat==='vege')veg--;if(best.cat==='poisson')fish--
for(const i of best.items)if(/légumes|Frais/.test(ING.get(i.key)?.rayon))frais.add(i.key)})
return res} // créneaux impossibles à remplir
const suggestions=(date,soir,n=12,sauf=[])=>pour({d:date,s:+soir,m:repas(date,soir)},()=>suggerer(date,soir,n,sauf))
function suggerer(date,soir,n,sauf){const c=cfg(),x=contexte(date),j=(jour(date).getDay()+6)%7
x.voisins=[[soir?date:plus(date,-1),soir?0:1],[soir?plus(date,1):date,soir?0:1]].map(([d,s])=>repas(d,s)).filter(estPlat).map(m=>V(m.id).cat)
const out=[],fam=new Set();for(const[r]of autorisees(c,tempsMax(c,j)).filter(r=>!sauf.includes(r.id)).map(r=>[r,note(r,x,c)]).sort((a,b)=>b[1]-a[1])){if(fam.has(famille(r)))continue;fam.add(famille(r));out.push(r);if(out.length>=n)break}
return out}
// Meilleur plat de remplacement pour un créneau, en gardant l'équilibre végétarien et poisson.
function choisir(date,soir,sauf=[]){const m=repas(date,soir),cat=estPlat(m)?V(m.id).cat:'',vus=contexte(date).vus
let L=suggestions(date,soir,80,[...sauf,...(m?[m.id]:[])]);const neufs=L.filter(r=>!vus.has(r.id));if(neufs.length)L=neufs
return (/vege|poisson/.test(cat)&&L.slice(0,40).find(r=>r.cat===cat))||L[0]||null}
// Repas à venir, pas encore cuisinés, qui répondent au test.
const aVenir=test=>all('m:').map(([k,m])=>({d:k.slice(0,10),s:+k.slice(11),m})).filter(x=>x.d>=today()&&estPlat(x.m)&&!x.m.done&&pour(x,()=>test(V(x.m.id),x.m))).sort((a,b)=>a.d+a.s<b.d+b.s?-1:1)
const conflits=()=>nbBannis()?aVenir((r,m)=>!m.ok&&interdit(r)):[]
// Remplace des repas prévus ; les restes liés suivent le nouveau plat. Renvoie [remplacés, laissés vides].
function remplacer(L){let n=0,v=0
for(const{d,s,m}of L){const r=choisir(d,s);put(mk(d,s),r?{id:r.id,p:m.p,...garderTable(m)}:null);r?n++:v++
for(const x of repasEntre(d,plus(d,3)))if(x.m.id==='rest'&&x.m.of===m.id&&(x.d>d||x.s>s))put(mk(x.d,x.s),r?{...x.m,of:r.id}:null)
if(ui.cook?.slot===d+'|'+s&&!ui.cook.ouvert)ui.cook=null}
return [n,v]}
function bilan(lun){const L=semaine(lun),P=L.filter(x=>estPlat(x.m)),b={nb:P.length,vides:L.filter(x=>!x.m&&x.d>=today()).length,total:0,parts:0,cats:{}}
for(const x of P){const r=VM(x);b.total+=prix(r,x.m.p)+pour(x,()=>prixAutour(x.m,partsAutour(x.m)));b.parts+=x.m.p;b.cats[r.cat]=(b.cats[r.cat]||0)+1}
return b}

/* ---------- Courses ---------- */
function finPeriode(){const t=today();return ui.range==='sem'?plus(lundi(t),6):plus(t,ui.range==='14'?13:ui.range==='28'?27:6)}
function besoins(a,b){const m=new Map();for(const{d,s,m:p}of repasEntre(a,b)){if(p.done)continue;const x={d,s,m:p},ajoute=(r,n)=>{for(const i of r.items){if(!m.has(i.key))m.set(i.key,{...ING.get(i.key),need:0,pour:[],premier:d});const e=m.get(i.key);e.need+=i.q*n/4;if(!e.pour.includes(r.id))e.pour.push(r.id)}}
if(estPlat(p))ajoute(VM(x),p.p);if(p.plus)pour(x,()=>autour(p).forEach(id=>ajoute(V(id),partsAutour(p))))}
return m}
function courses(){const c=cfg(),st=stockPar(),L=[]
for(const e of besoins(today(),finPeriode()).values()){const have=st.get(e.key)||0,left=Math.max(0,e.need-have),q=e.u==='pièce'?Math.ceil(left-.05):Math.ceil(left),pk=e.u!=='pièce'&&PAQUETS[e.n],k='chk:'+slug(e.key)
L.push({...e,k,have,left:q,basique:c.basiques.includes(e.n),paquets:pk&&q?Math.ceil(q/pk):0,pk,fait:q>0&&(get(k)?.q||0)>=q})}
return L.sort((a,b)=>a.n.localeCompare(b.n,'fr'))}

/* ---------- Quantités lisibles ---------- */
const FRAC=[[.25,'¼'],[.33,'⅓'],[.5,'½'],[.67,'⅔'],[.75,'¾']]
function nb(q){const e=Math.floor(q+.04),f=q-e;if(f<.12)return String(e||Math.round(q*100)/100).replace('.',',');const x=FRAC.reduce((a,b)=>Math.abs(b[0]-f)<Math.abs(a[0]-f)?b:a);return (e?e+' ':'')+x[1]}
const PLUR={'Œuf':'Œufs'}
function qte(q,u){if(u==='pièce')return nb(q)
if(q>=1000)return (Math.round(q/10)/100).toLocaleString('fr-FR')+(u==='g'?' kg':' L')
if(u==='ml'&&q>=100&&q%10<.01)return (Math.round(q)/10).toLocaleString('fr-FR')+' cl'
return (q>=20?Math.round(q):Math.round(q*2)/2).toLocaleString('fr-FR')+' '+u}
const EPICE=/^(paprika|cumin|curry|curcuma|garam|ras-el|sumac|origan|thym|herbes|cardamome|epices|piment doux|muscade|romarin)/
function cuil(q,i){const n=norm(i.n);let cs=0
if(i.u==='ml')cs=15;else if(i.u==='g')cs=EPICE.test(n)?7.5:/^(miel|sirop|concentre|miso|harissa|tahini|pesto|beurre de cac|gochujang|pate de tam|gelee)/.test(n)?20:/^(moutarde|mayonnaise|ketchup|creme)/.test(n)?15:/^(farine|fecule|chapelure|cacao)/.test(n)?9:/^sucre/.test(n)?13:0
if(!cs||q>cs*5.5)return ''
if(q>=cs*.8)return nb(Math.round(q/cs*2)/2)+' c. à s.'
return nb(Math.max(.25,Math.round(q/(cs/3)*2)/2))+' c. à c.'}
const nomNu=i=>i.n.replace(/ \(.*\)/,'')
const qteC=(q,i)=>{const g=i.n.match(/\((gousse|feuille|tranche|dose)\)/);return g?q+' '+g[1]+(q>1?'s':''):qte(q,i.u)}
const nomIng=(i,q)=>{if(i.n==='Céleri branche')return q>=2?'branches de céleri':'branche de céleri'
let n=i.n.replace(/ \((gousse|feuille|tranche|dose)\)/,'');const g=i.n.match(/\((gousse|feuille|tranche|dose)\)/);if(g)return g[1]+(q>=2?'s':'')+(/^[aeiouéœ]/i.test(n)?' d’':' de ')+n[0].toLowerCase()+n.slice(1)
if(i.u==='pièce'&&q>=2)n=n.replace(/^(\S+?)(eau|s|x|z)?(?=\s|$)/,(_,a,b)=>b==='eau'?a+'eaux':b?a+b:a+'s').replace(/ nouveau$/,' nouveaux').replace(/ (vert|rouge|confit|nature)$/,' $1s');return n}

/* ---------- Étapes : minuteurs et ingrédients utilisés ---------- */
const MOTS={une:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10,douze:12,quinze:15,vingt:20,trente:30}
const N='(\\d+|'+Object.keys(MOTS).join('|')+')'
const DUREE=new RegExp('(?<![\\p{L}\\d])'+N+'(?:\\s?(?:à|ou|-)\\s?'+N+')?\\s?(min(?:utes?)?|h(?:eures?)?|s(?:econdes?)?)(?![\\p{L}])(?:\\s?(\\d{2})(?!\\d| ?°|\\s?(?:g|ml|min)))?','giu')
const val=s=>MOTS[s.toLowerCase()]||+s
// Découpe un texte en morceaux : chaînes et durées {txt,sec}.
function morceaux(t){const out=[];let p=0;for(const m of t.matchAll(DUREE)){const u=m[3][0].toLowerCase(),k=u==='h'?3600:u==='m'?60:1;const sec=val(m[1])*k+(u==='h'&&m[4]?+m[4]*60:0)
if(sec<20||sec>86400)continue;const txt=m[4]&&u!=='h'?m[0].slice(0,m[0].lastIndexOf(m[4])).trimEnd():m[0]
out.push(t.slice(p,m.index),{txt,sec,max:m[2]?val(m[2])*k:0});p=m.index+txt.length}
out.push(t.slice(p));return out.filter(x=>x!=='')}
const phrases=t=>t.split(/(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Þ«])/).filter(Boolean)
const VAGUE=/^(cuit|cuits|frais|fraiche|crue|decortiquee|naturel|ferme|sec|seche|fume|hache|emince|moulue|brut|blanc|blancs|rouge|rouges|noir|noirs|vert|verte|verts|vertes|nature|neutre|filet|haut|cuisse|morceaux|poeler|confit|doux|corail|fraiche|desosse|griller|braiser|mijoter|liquide|the|pour|provence)$/
// Le texte désigne l'ingrédient autrement : « les blancs », « les agrumes », « les épices »…
const ALLUSIONS=[[/^oeuf/,/ blancs| jaunes|mollet/],[/biscuit|speculoos|petits-beurre/,/biscuit/],[/^(farine|levure|sucre)/,/poudres|poudre de/],[/^(the|rooibos|verveine)/,/infus/],[/^(citron|orange|pamplemousse)/,/agrume|zeste/],[/^(sucre|miel|sirop)/,/sucrer|produit sucre|le sucre/],[/^(poivre|cannelle|cardamome|cumin|paprika|curry|muscade|piment|gingembre|curcuma)/,/epices/],[/^(persil|menthe|basilic|coriandre|aneth|estragon|ciboulette|sauge|romarin|thym)/,/herbes/],[/^eau gazeuse|^tonic|^limonade|^prosecco|^cremant/,/bulles|eau gazeuse/],[/^(comte|emmental|feta|parmesan|cheddar)/,/fromages? /],[/^pate a pizza/,/la pate/]]
const sousEntendu=(n,t)=>/^huile/.test(n)||VIANDE.test(n)&&/viande|steaks/.test(t)||t.includes(n.replace(/ \(.*|s$/g,''))||ALLUSIONS.some(([a,b])=>a.test(n)&&b.test(t))
function utilises(t,r){const s=' '+norm(t).replace(/[^a-z]+/g,' ')+' '
return r.items.filter(i=>{const n=norm(i.n)
if(n==='pomme')return / pommes? (?!de terre)/.test(s);if(n==='pomme de terre')return / pommes? de terre| pommes? grenaille/.test(s)
if(n==='pates')return / pates | penne | spaghetti| fusilli| tagliatelle| linguine/.test(s)
if(/^huile/.test(n))return / huil/.test(s);if(/cuisse/.test(n)&&/ (hauts|cuisses?) /.test(s))return true;if(n==='citron'&&/ (agrumes?|zeste) /.test(s))return true
if(/^pate /.test(n))return / pates? /.test(s);if(/^citron vert/.test(n))return / citrons? vert| zeste| jus /.test(s)
if(/ legumes /.test(s)&&FL.test(n)&&!/^(ail|citron|orange|pomme$|poire|persil|menthe|basilic|coriandre|aneth|estragon|ciboulette|sauge|romarin|thym|gingembre|citronnelle|piment|raisin|ananas|avocat)/.test(n))return true
if(VIANDE.test(n)&&/ viande /.test(s)&&!/lardon|jambon/.test(n))return true
if(POISSON.test(n)&&/ (poisson|filets|paves) /.test(s))return true
if(/^(emmental|comte|cheddar|parmesan|feta|mozzarella|gorgonzola|bleu|reblochon|beaufort)/.test(n)&&/ fromage /.test(s))return true
const mots=n.replace(/\(.*?\)/g,'').split(/[^a-z]+/).filter(w=>w.length>2&&!VAGUE.test(w)&&!/^(des|les)$/.test(w))
return mots.length&&mots.slice(0,2).some(w=>s.includes(' '+w.replace(/[sx]$/,'')))})}
