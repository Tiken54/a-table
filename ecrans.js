'use strict'
// Écrans : accueil, liste noire, recettes, fiche, fil, choix en glissant. Charge en dernier et démarre l'appli.
let glisse=null

/* ---------- Accueil ---------- */
const VIDE_A=enImage('<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 120 120"><circle cx="60" cy="60" r="55" fill="#dfe6f7"/><circle cx="60" cy="60" r="41" fill="#cfd9f0"/></svg>','art')
const MOMENT=()=>{const h=new Date().getHours();return h<5||h>=22?'Bonne nuit':h<11?'Bonjour':h<18?'Bon après-midi':'Bonsoir'}
const couvert=(x,i)=>pour(x,()=>couvert_(x,i))
const couvert_=(x,i)=>{const r=estPlat(x.m)?V(x.m.id):null,k=x.d+'|'+x.s
return `<div class="couvert">${B(`<span class="assiette">${FOURCHETTE}${r?dessin(r):VIDE_A}${COUTEAU}</span><span class="carton"><small>${esc(quand(x).replace(/^./,c=>c.toUpperCase()))}</small><b>${esc(titre(x.m))}</b>${r?`<small>${r.time} min, ${quiMange(x)}${r.rempl?' <i>adapté</i>':''}</small>`:''}${avecHtml(x.m)}</span>`,'repas',k,'poser')}
${i?'':`<div class="row">${r?B(ic('feu')+(ui.cook?.rid===r.id?'Reprendre':'Cuisiner'),'cuisine',r.id+'|'+k,'go grow'):B('C’est fait','fait',k,'go grow')}${IB('swap','changer',k,'Changer de plat')}${r?IB('ban','degage',r.id+'|'+k,'Je n’en veux pas'):''}</div>`}</div>`}
function addition(){const c=cfg(),t=today(),l=lundi(t),b=bilan(l),n=bilan(plus(l,7)),w=get('sem:'+l,{}),C=courses().filter(x=>x.left&&!x.basique&&!x.fait),cu=C.reduce((s,x)=>s+cout(x,x.left),0)
const lig=(a,v,act,x)=>B(`<span>${a}</span><i></i><b>${v}</b>`,act,x,'lig')
return `<section class="ticket" aria-label="Prix de la semaine"><div class="tt"><h2>L’addition</h2>${B(b.nb?eur(b.total,0):'—','voirSem',t,'gros',`aria-label="Prix estimé de la semaine : ${b.nb?eur(b.total,0):'aucun plat'}"`)}</div><p>Cette semaine, ${b.nb?`${b.nb} plat${s1(b.nb)}, prix estimé`:'aucun plat prévu'}</p>
${b.nb?lig('Par personne et par repas',eur(b.total/b.parts),'voirSem',t):''}${lig(C.length?`Reste à acheter, ${C.length} article${s1(C.length)}`:'Courses faites',eur(cu,0),'va','courses')}${lig('Semaine prochaine',n.nb?eur(n.total,0):'à prévoir','voirSem',plus(t,7))}${w.spent?lig('Dépensé pour de vrai',eur(w.spent),'voirSem',t):''}
${c.budget?`<div class="jauge ${b.total>c.budget?'bad':''}"><i style="width:${Math.min(100,b.total/c.budget*100)}%"></i></div><p>${b.total>c.budget?eur(b.total-c.budget,0)+' de trop pour votre':'Il reste '+eur(c.budget-b.total,0)+' sur votre'} budget de ${eur(c.budget,0)}</p>`:lig('Budget de la semaine','fixer','reglages','')}</section>`}
VUE.jour=()=>{const t=today(),st=stock(),x=prochain(),r=x&&estPlat(x.m)?VM(x):null,c=cfg(),cf=conflits()
const S=repasEntre(t,plus(t,6)).filter(z=>!z.m.done&&z.m.id!=='free'&&(!x||z.d>x.d||z.d===x.d&&z.s>=x.s))
const L=[];for(const a of rappelsChezMoi().slice(0,2))L.push(`<a class="alerte" href="${esc(a.l)}" target="_blank" rel="noopener">${ic('alerte')}<span class="grow">Rappel : ${esc(a.n)}<br><small>Vous avez « ${esc(a.chez)} » au placard. Comparez la marque et le lot.</small></span></a>`)
if(cf.length)L.push(ligneConflit(cf))
if(ui.cook&&R.has(ui.cook.rid)&&ui.cook.rid!==r?.id)L.push(B(ic('feu')+`<span class="grow">Reprendre « ${esc(V(ui.cook.rid).name)} »</span>`,'reprend'))
if(r){const sp=stockPar(),man=r.items.filter(i=>!c.basiques.includes(i.n)&&(sp.get(i.key)||0)<i.q*x.m.p/4-.05&&!get('chk:'+slug(i.key)))
if(man.length)L.push(B(ic('courses')+`<span class="grow">${quand(x)} : ${man.length} ingrédient${s1(man.length)} à acheter ou à vérifier<br><small>${esc(man.slice(0,5).map(i=>nomNu(i).toLowerCase()).join(', '))}${man.length>5?'…':''}</small></span>`,'va','courses'))}
for(const{d,s,m}of repasEntre(t,plus(t,1)))if(estPlat(m)&&!m.done)for(const i of VM({d,s,m}).items){const f=st.filter(z=>z.n===i.n);if(f.length&&f.every(z=>z.loc==='congel'))L.push(`<div>${ic('neige')}<span class="grow">Sortir du congélateur : ${esc(i.n.toLowerCase())}<br><small>Pour ${quand({d,s}).toLowerCase()}, à décongeler au réfrigérateur</small></span></div>`)}
const urg=st.filter(z=>z.d&&z.loc!=='congel'&&ecart(t,z.d)<=2).sort((a,b)=>a.d<b.d?-1:1)
if(urg.length)L.push(B(ic('alerte')+`<span class="grow">À finir vite : ${esc(urg.slice(0,4).map(z=>z.n.toLowerCase()).join(', '))}<br><small>Voir les recettes qui les utilisent</small></span>`,'cuisineStock'))
const vides=semaine(lundi(t)).filter(z=>!z.m&&z.d>=t).length
if(vides)L.push(B(ic('semaine')+`<span class="grow">${vides} repas sans plat cette semaine</span><small>Compléter</small>`,'complete'))
if(ecart(t,plus(lundi(t),6))<=3){const nx=semaine(plus(lundi(t),7));if(nx.length&&nx.every(z=>!z.m))L.push(B(ic('semaine')+'<span class="grow">La semaine prochaine n’est pas prévue</span><small>Proposer</small>','proposeProchaine'))}
for(const[id,v]of all('vote:'))if(v.d>=t&&Object.keys(v.v).length)L.push(B(ic('vote')+`<span class="grow">Vote pour ${quand(v).toLowerCase()} : ${Object.keys(v.v).length} voix<br><small>${esc(Object.keys(v.v).join(', '))}</small></span><small>Voir</small>`,'voteVoir',id))
if(!gens().length&&c.people>1)L.push(B(ic('gens')+'<span class="grow">Chacun ses goûts<br><small>Donnez un profil à chaque personne, le menu s’adapte à qui est là</small></span>','va','tablee'))
if(install&&!installee())L.push(B(ic('plus')+'<span class="grow">Installer À table ! sur cet appareil</span>','installer'))
return titreP('À table&nbsp;!')+`<p class="salut">${MOMENT()}. ${jour(t).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())}.</p>
<div class="acc"><section class="nappe" aria-label="Les repas à venir">${S.length?`<div class="couverts">${S.map(couvert).join('')}</div>`:`<div class="vide"><span class="assiette">${FOURCHETTE}${VIDE_A}${COUTEAU}</span><div class="carton"><b>La table est vide</b><small>On remplit la semaine ?</small></div><div class="row">${B('Proposer la semaine','propose','','go')}${B('Choisir moi-même','glisser')}</div></div>`}</section>${addition()}</div>
<div class="outils">${[['cartes','Glisser','glisser'],['vote','Voter','voter'],['stock','Vider le frigo','cuisineStock'],['lame','D’avance','avance'],['scan','Scanner','scan'],['monde','Passeport','va','passeport'],['gens',gens().length?'La tablée':'Qui mange ?','va','tablee'],['ban','Liste noire','va','noire']].map(([i,l,a,x])=>B(ic(i)+`<span>${l}</span>`,a,x||'')).join('')}</div>
${L.length?`<section class="bloc"><h2>À prévoir</h2><div class="lines">${L.join('')}</div></section>`:''}
<section class="bloc"><div class="row between"><h2>Quoi de neuf</h2>${B('Tout lire','va','fil','ghost')}</div>${filCourt()}</section>`}

/* ---------- Le fil ---------- */
const carteAl=n=>B(vignette(n)+`<span>${esc(nomNu({n}))}</span>`,'rechIng',n,'alim')
const railPlats=(L,noms)=>`<div class="rail">${L.map(r=>carte(r,noms)).join('')}</div>`
const ligneR=a=>`<a class="rap" href="${esc(a.l)}" target="_blank" rel="noopener"><span class="grow"><b>${esc(a.n)}</b>${a.m?`<small>${esc(a.m)}${a.ou&&norm(a.ou)!==norm(a.m)?', vendu chez '+esc(a.ou):''}</small>`:''}<small>${esc(a.pq)}</small></span><small>${a.d?fdate(a.d):''}</small></a>`
function filFete(){const f=fete();if(!f)return '';const L=platsFete(f);if(L.length<2)return '';const j=ecart(today(),f.d)
return `<article class="fil fete"><h3>${esc(f.n)}${j?`, dans ${j} jour${s1(j)}`:', c’est ce soir'}</h3><p>${esc(f.p)}</p>${railPlats(L.slice(0,10))}</article>`}
function filSaison(){const s=saisonDuMois(),L=[...new Set([...s.arrive,...s.finit,...s.plein])].slice(0,14)
return `<article class="fil"><h3>De saison en ${s.mois}</h3><p>${s.finit.length?`Bientôt fini : ${esc(liste2(s.finit.slice(0,3).map(nomBas)))}. `:''}${s.arrive.length?`De retour : ${esc(liste2(s.arrive.slice(0,3).map(nomBas)))}. `:''}${s.bientot.length?`En ${s.suivant} : ${esc(liste2(s.bientot.slice(0,3).map(nomBas)))}.`:''}</p><div class="rail al">${L.map(carteAl).join('')}</div></article>`}
const filAstuce=()=>`<article class="fil astuce"><h3>L’astuce du jour</h3><p>${astuce()}</p></article>`
function filRappels(n){const chez=new Set(rappelsChezMoi().map(x=>x.id)),L=[...Actu.L].sort((a,b)=>chez.has(b.id)-chez.has(a.id)).slice(0,n)
return `<article class="fil"><h3>Rappels de produits</h3><p>${L.length?'Publiés par l’État sur RappelConso.'+(chez.size?` ${chez.size} ressemble${chez.size>1?'nt':''} à ce que vous avez au placard.`:''):Actu.err?'Les rappels n’ont pas pu être chargés. Vérifiez la connexion.':navigator.onLine?'Chargement des derniers rappels…':'Hors connexion : les rappels s’afficheront au retour du réseau.'}</p>${L.map(ligneR).join('')}</article>`}
function filDecouverte(){const n=decouverte();if(!n)return '';const L=tous().filter(r=>!interdit(r)&&!info(r.id).hidden&&r.items.some(i=>i.n===n)).sort((a,b)=>dansLeNom(b,n)-dansLeNom(a,n)||a.time-b.time),v=new Set(),K=L.filter(r=>!v.has(famille(r))&&v.add(famille(r))).slice(0,8)
return `<article class="fil"><h3>Pas encore cuisiné ici : ${esc(nomBas(n))}</h3><p>C’est la saison, et ${nbR(L.length)} l’utilisent.</p>${railPlats(K)}</article>`}
const filCourt=()=>`${filFete()}<div class="cols">${filAstuce()}${filRappels(3)}</div>${filSaison()}`
VUE.fil=()=>titreP('Quoi de neuf',IB('g','va','jour','Retour à l’accueil'))+`<div class="bloc">${filFete()}${filSaison()}${filDecouverte()}<div class="cols">${filAstuce()}${filPlantes()}</div>${filRappels(25)}</div>`
// Variété : combien de végétaux différents dans la semaine.
function plantes(){const l=lundi(today()),S=new Set();for(const x of semaine(l))if(estPlat(x.m))for(const i of VM(x).items){const k=norm(i.n);if(FL.test(k)||/lentille|pois|haricot|feve|flageolet|noix|noisette|amande|pignon|sesame|quinoa|boulgour|sarrasin|orge|riz|mais|olives|champignon|tomate|raisin|abricot|figue|pruneau/.test(k))S.add(motsDe(i.n)[0]||k)}return S.size}
const filPlantes=()=>{const n=plantes();return `<article class="fil"><h3>${n} végétaux différents cette semaine</h3><p>${n<15?'Changez de légume ou de céréale dans un ou deux plats pour varier.':'Belle variété dans vos menus.'}</p></article>`}

/* ---------- Liste noire ---------- */
const RAY_N=[['Familles',null],['Légumes et fruits',0],['Viandes et poissons',1],['Frais',2],['Épicerie',4]]
const REGIMES={'Sans viande':['Toutes les viandes'],'Végétarien':['Toutes les viandes','Poisson','Fruits de mer'],'Végétalien':['Toutes les viandes','Poisson','Fruits de mer','Lait et fromages','Œufs'],'Sans porc':['Porc'],'Sans alcool':['Alcool'],'Sans gluten':['Gluten (blé, orge, seigle)'],'Sans lait':['Lait et fromages']}
let nq='',nr=0,nqui=''
const G=()=>goutsDe(nqui),EX=()=>{const g=G();return Object.keys(g).filter(k=>g[k]<0)}
A.nqui=q=>{nqui=q;nq='';const y=scrollY;rendre();scrollTo(0,y)}
function ficheNoire(t){const n=G()[t],strict=n===-2,e=effet(new Map([[t,strict?'strict':'adapter']]),t),f=FAMILLES[t]||GROUPES[t]
const S=!f&&!t.startsWith('mot:')?remplacants(t):null,ops=S?S.L.filter(o=>!o.fort&&!cfg().ex.some(x=>touche({n:o.n},x))):[],ch=get('sub:'+t)
return `<article class="banni"><div class="row">${vignette(t.replace('mot:',''))}<div class="grow"><h3>${esc(nomGout(t))}</h3><small>${f?esc(exemples(t)):''}</small></div>${IB('x','gout',t+'|0','Retirer '+nomGout(t)+' de la liste noire','ghost')}</div>
<div class="seg">${B('Adapter les plats','gout',t+'|-1','',`aria-pressed="${!strict}"`)}${B('Tout retirer','gout',t+'|-2','',`aria-pressed="${strict}"`)}</div>
<p class="sub">${strict?`${nbR(e.non)} retirée${s1(e.non)}, sans exception.`:[e.adapte?`${nbR(e.adapte)} adaptée${s1(e.adapte)}.`:'',e.non?`${nbR(e.non)} retirée${s1(e.non)}, parce que c’est le cœur du plat.`:''].filter(Boolean).join(' ')||'Aucune recette concernée.'}</p>
${!strict&&(ops.length>1||ops.length&&S.sans)?`<label class="f">À la place<select data-sub="${esc(t)}"><option value="*">Le plus adapté au plat</option>${ops.map(o=>`<option ${ch===o.n?'selected':''}>${esc(o.n)}</option>`).join('')}${S.sans?`<option value="" ${ch===''?'selected':''}>Rien, on s’en passe</option>`:''}</select></label>`:''}</article>`}
const tuileN=n=>{const v=G()[n]||0;return B(vignette(n)+`<span>${esc(nomNu({n}))}</span>`,'bannir',n,'tuileN'+(v<0?' non':''),`aria-pressed="${v<0}"`)}
function grilleN(){const q=nq.trim();let L
if(q)L=alimentsPour(q).filter(n=>nbAvec(n)).slice(0,30)
else if(RAY_N[nr][1]===null)L=[...Object.keys(FAMILLES),...Object.keys(GROUPES)].filter(n=>nbAvec(n))
else L=nomsIng().filter(n=>rayon(n)===RAYONS[RAY_N[nr][1]]).sort((a,b)=>nbAvec(b)-nbAvec(a))
const mot='mot:'+q.toLowerCase().replace(/[|<>"]/g,'').slice(0,40)
return L.length?`<div class="tuilesN">${L.map(tuileN).join('')}</div>`:`<p>Aucun aliment du catalogue ne porte ce nom.</p>${q.length>2?B(ic('ban')+'Bannir '+esc(nomGout(mot))+' quand même','bannir',mot,'wide')+'<p class="sub">Utile pour vos propres recettes.</p>':''}`}
VUE.noire=()=>{const P=gens();if(nqui&&!P.some(p=>p.id===nqui))nqui='';const c={taste:G(),ex:EX()},e=effet(niveaux(c.taste)),T=R.size,moi=P.find(p=>p.id===nqui),ca=[...R.keys()].filter(id=>info(id).hidden),ai=Object.keys(c.taste).filter(k=>c.taste[k]===1),pc=n=>n/T*100
return titreP('Liste noire',IB('g','va','jour','Retour à l’accueil'))+`<p class="chapo">Bannissez un aliment une fois, il ne revient nulle part. S’il est au cœur d’un plat, le plat disparaît. S’il est secondaire, la recette est adaptée.</p>
<div class="onglets">${B('<span>Toute la maison</span>','nqui','','',`aria-pressed="${!nqui}"`)}${P.map(p=>B(rondP(p)+`<span>${esc(p.n)}</span>`,'nqui',p.id,'',`aria-pressed="${nqui===p.id}"`)).join('')}${B(ic('plus')+'<span>Une personne</span>','ajoutP','','ghost')}</div>${moi?`<p class="sub" style="margin-bottom:12px">Ne compte que lorsque ${esc(moi.n)} est à table.</p>`:''}
<div class="search">${ic('loupe')}<input id="nq" type="search" data-live="_nq" value="${esc(nq)}" placeholder="Bannir : tomate, porc, coriandre…" aria-label="Chercher un aliment à bannir" autocomplete="off"></div>
${c.ex.length?`<div class="part" role="img" aria-label="${e.ok} recettes intactes, ${e.adapte} adaptées, ${e.non} retirées"><i style="flex:${pc(e.ok)}"></i><i class="ad" style="flex:${pc(e.adapte)}"></i><i class="no" style="flex:${pc(e.non)}"></i></div><p class="leg"><span>${nbR(e.ok)} intactes</span><span class="ad">${e.adapte} adaptées</span><span class="no">${e.non} retirées</span></p>
<section class="bannis" id="bannis">${c.ex.map(ficheNoire).join('')}</section>`:''}
<section class="bloc" id="choixN"><h2>${c.ex.length?'Ajouter':'Qu’est-ce qui ne passe pas ?'}</h2><div class="chips tas" ${nq?'hidden':''} id="ongN">${RAY_N.map((x,i)=>B(x[0],'rayN',i,'',`aria-pressed="${nr===i}"`)).join('')}</div><div id="gN">${grilleN()}</div></section>
<section class="bloc"><h2>En un geste</h2><div class="chips tas">${Object.keys(REGIMES).map(k=>{const on=REGIMES[k].every(t=>c.taste[t]<0);return B(k,'regime',k,'',`aria-pressed="${on}"`)}).join('')}</div></section>
${ca.length?`<section class="bloc"><h2>Plats écartés</h2><div class="lines">${ca.map(i=>`<div>${dessin(V(i))}<span class="grow">${esc(R.get(i).name)}</span>${B('Remettre','cache',i)}</div>`).join('')}</div></section>`:''}
<section class="bloc"><h2>À l’inverse, on adore</h2><p class="sub">Ces aliments reviennent plus souvent dans les idées.</p><div class="chips tas">${ai.map(t=>B(esc(t)+ic('x'),'gout',t+'|0','',`aria-label="Ne plus favoriser ${esc(t)}"`)).join('')}${B(ic('coeur')+'Ajouter','adorer')}</div></section>
<p class="sub">La liste noire lit les ingrédients des recettes, pas les traces. En cas d’allergie, choisissez « Tout retirer » et vérifiez les étiquettes.</p>`}
A._nq=v=>{nq=v;$('ongN').hidden=!!v;$('gN').innerHTML=grilleN()}
A.rayN=i=>{nr=+i;const y=scrollY;rendre();scrollTo(0,y)}
A.bannir=t=>{if(G()[t]<0)return A.gout(t+'|0');nq='';const[u,m]=bloquer([t],-1,nqui);toast(m,u);if(!pile.length&&ui.tab==='noire')scrollTo({top:0,behavior:'smooth'})}
A.regime=k=>{const L=REGIMES[k],on=L.every(t=>G()[t]<0);if(on){idees=null;toast(k+' : retiré',act(()=>L.forEach(t=>setGout(t,0,nqui))));return}const[u]=bloquer(L,-1,nqui);toast(k+' : c’est réglé',u)}
A.adorer=()=>{let q='';A._qA=v=>{q=v;$('lA').innerHTML=l()};const l=()=>`<div class="tuilesN">${(q?alimentsPour(q):nomsIng().sort((a,b)=>nbAvec(b)-nbAvec(a))).filter(n=>nbAvec(n)&&!(G()[n]<0)).slice(0,30).map(n=>B(vignette(n)+`<span>${esc(nomNu({n}))}</span>`,'gout',n+'|'+(G()[n]===1?0:1),'tuileN'+(G()[n]===1?' oui':''))).join('')}</div>`
feuille(()=>['On adore',`<div class="search">${ic('loupe')}<input id="qA" type="search" data-live="_qA" value="${esc(q)}" placeholder="Courgette, feta, saumon…" aria-label="Chercher un aliment" autocomplete="off"></div><div id="lA">${l()}</div>`])}
// Depuis la liste noire on modifie la liste affichée ; ailleurs, celle de toute la maison.
A.gout=x=>{const i=x.lastIndexOf('|'),n=x.slice(0,i),v=+x.slice(i+1),qui=ui.tab==='noire'?nqui:'',av=goutsDe(qui)[n]||0;idees=null;if(av===v)return
if(v<0){const[u,m]=bloquer([n],v,qui);toast(av<0?(v===-2?'Tous les plats concernés sont retirés':'Les plats sont adaptés quand c’est possible'):m,u);return}
const u=act(()=>setGout(n,v,qui));if(av<0)toast('De retour : '+nomGout(n),u)}
A.gouts=A.bloques=()=>{ferme();nq='';nqui='';va('noire')}
// Bannit, puis remplace aussitôt les repas prévus qui ne tiennent plus.
function bloquer(L,v=-1,qui=''){let b;idees=null;const nom=gens().find(p=>p.id===qui)?.n,u=act(()=>{for(const t of L)setGout(t,v,qui);b=remplacer(aVenir((r,m)=>interdit(r)&&(!m.ok||L.some(t=>contient(R.get(r.id),t)))))}),ad=aVenir(r=>r.rempl&&L.some(t=>raisons(r).includes(t))).length
return [u,[(nom?`Liste noire de ${nom} : `:'Sur la liste noire : ')+liste2(L.map(nomGout)),bilanR(b),ad?`${ad} plat${s1(ad)} du menu adapté${s1(ad)}`:''].filter(Boolean).join('. ')]}

/* ---------- Je n'en veux pas ---------- */
A.degage=x=>{const[id,d,s]=x.split('|');dg={id:nid(id),k:d?d+'|'+s:'',sel:{},mode:'adapter',qui:''};feuille(()=>{if(!dg.k)return ficheDegage();const{d,s}=sl(dg.k);return pour({d,s,m:repas(d,s)},ficheDegage)})}
function ficheDegage(){const r=V(dg.id),c=cfg();if(!r)return ['Je n’en veux pas','<p>Cette recette n’existe plus.</p>']
const vus=new Set(),ing=r.items.filter(i=>!vus.has(i.n)&&vus.add(i.n)).sort((a,b)=>auCoeur(r,b)-auCoeur(r,a)||c.basiques.includes(a.n)-c.basiques.includes(b.n)),L=[...new Set(Object.values(dg.sel))]
let pied='',suite=''
if(L.length){const niv=essai(L,dg.mode),v=jugeEssai(r,niv),a=effet(),b=effet(niv),rp=aVenir(z=>jugeEssai(z,niv).etat==='non')
suite=`<section class="sort ${v.etat}"><h3>${v.etat==='non'?`Ce plat s’en va : ${esc(nomBas(v.coupable.n))} ${dg.mode==='strict'?'est banni sans exception':'en est le cœur'}`:'Ce plat peut rester, adapté'}</h3>${v.etat==='adapte'?`<p>${v.rempl.map(x=>x.vers?`<s>${esc(nomBas(x.de.n))}</s> ${esc(nomBas(x.vers.n))}`:`sans ${esc(nomBas(x.de.n))}`).join(', ')}</p>`:''}
${gens().length?`<div><p><b>Pour qui ?</b></p>${choixQui('dgQui',dg.qui)}</div>`:''}
<div class="seg">${B('Adapter les plats','dgMode','adapter','',`aria-pressed="${dg.mode==='adapter'}"`)}${B('Tout retirer','dgMode','strict','',`aria-pressed="${dg.mode==='strict'}"`)}</div></section>`
pied=`<div class="foot col"><p><b>${esc(liste2(L.map(nomGout)))}</b> : ${nbR(Math.max(0,b.non-a.non))} en moins, ${Math.max(0,b.adapte-a.adapte)} adaptée${s1(b.adapte-a.adapte)}.${rp.length?` ${rp.length>1?`${rp.length} repas prévus seront remplacés`:'Un repas prévu sera remplacé'} (${esc(rp.slice(0,3).map(x=>quand(x).toLowerCase()).join(', '))}${rp.length>3?'…':''}).`:''}</p>${B(ic('ban')+'Mettre sur la liste noire','dgOK','','noir wide')}</div>`}
return ['Je n’en veux pas',`<div class="qui">${dessin(r)}<b>${esc(r.name)}</b></div>
<section><h2>À cause d’un aliment ?</h2><p class="sub">Touchez ce qui ne passe pas, il ne reviendra plus.</p><div class="tuilesN">${ing.map(i=>B(vignette(i.n)+`<span>${esc(nomNu(i))}</span>`,'dgIng',i.n,'tuileN'+(i.n in dg.sel?' non':''),`aria-pressed="${i.n in dg.sel}"`)).join('')}</div></section>
${Object.entries(dg.sel).map(([n,v])=>{const po=portees(n);return po.length<2?'':`<section><h3>${esc(nomNu({n}))} : jusqu’où ?</h3><div class="portees" role="radiogroup" aria-label="Étendue">${po.map(p=>B(`<span class="grow">${p===n?esc(nomNu({n}))+' seulement':esc(p)}${p===n?'':`<small>aussi ${esc(exemples(p,n))}</small>`}</span><small>${nbR(nbAvec(p))}</small>`,'dgPor',n+'|'+p,'',`role="radio" aria-checked="${p===v}"`)).join('')}</div></section>`}).join('')}${suite}
${L.length?'':`<section><h2>Ou juste ce plat</h2><div class="stack" style="margin-top:12px">${dg.k?B(ic('swap')+'<span class="grow">Pas cette fois<small>Un autre plat prend sa place</small></span>','dgPlat','0','pick wide'):''}${B(ic('ban')+'<span class="grow">Plus jamais ce plat<small>Il sort des idées et des menus prévus</small></span>','dgPlat','1','pick wide')}</div></section>`}${pied}`]}
A.dgMode=m=>{dg.mode=m;majFeuille()}
A.dgOK=()=>{const[u,m]=bloquer([...new Set(Object.values(dg.sel))],dg.mode==='strict'?-2:-1,dg.qui);finDegage();reprendG();toast(m,u)}

/* ---------- Fiche recette ---------- */
const enParts=r=>r.fait&&!/^(plat|boisson|entree|accomp)$/.test(r.genre)
const eton=(r,i)=>`<div class="stars row" style="gap:0">${[1,2,3,4,5].map(n=>B(ic('star'),'note',r.id+'|'+n,i.stars>=n?'y':'',`aria-label="${n} sur 5"`)).join('')}</div>`
function corps(r,p,k,act=''){const c=cfg(),sp=stockPar(),i=info(r.id),so=saisonOK(r,new Date().getMonth()+1),v=ver(r.id),non=v.etat==='non',par=pareils(r,8)
return `<div class="rhead nappe"><span class="assiette">${FOURCHETTE}${dessin(r)}${COUTEAU}</span></div>
<div class="rtitre"><h2>${esc(r.name)}</h2><p>${r.time} min, ${estRepas(r)?CAT[r.cat].toLowerCase():GENRES[r.genre][1]}${r.four?', au four':''}${so===1?', de saison':''}. ${prixConnu(r)?eur(prix(r,1))+(enParts(r)?' la part':' par personne'):'Prix incomplet'}.${i.n?` Cuisiné ${i.n} fois, la dernière le ${fdate(i.last,{day:'numeric',month:'long'})}.`:''}</p>
<div class="row wrap">${eton(r,i)}${IB('coeur','fav',r.id,i.fav?'Retirer des favoris':'Mettre en favori',i.fav?'on':'')}${IB('part','partager',r.id,'Partager la recette')}${i.hidden?B(ic('ban')+'Écarté, remettre','cache',r.id,'go'):B(ic('ban')+'Je n’en veux pas','degage',r.id+(k?'|'+k:''))}</div></div>
${non?`<div class="avis no"><h3>${esc(nomGout(v.causes[0]))} : sur ${pourQui(v.causes[0]).length?'la liste noire de '+esc(liste2(pourQui(v.causes[0]))):'votre liste noire'}</h3><p>${cfg().taste[v.causes[0]]===-2?'Vous avez choisi de tout retirer.':'C’est le cœur de ce plat, on ne peut pas l’adapter.'} Voici ce qui s’en rapproche.</p>${railPlats(par)}</div>`:r.rempl?`<div class="avis ad"><h3>Recette adaptée pour vous</h3>${r.rempl.map(x=>`<p>${x.vers?`<b>${esc(nomNu({n:x.vers.n}))}</b> à la place de ${esc(nomBas(x.de.n))}${x.note?`, ${esc(x.note)}`:''}`:`Sans ${esc(nomBas(x.de.n))}`}${pourNoms(x.t)}</p>`).join('')}</div>`:''}${act}
<div class="rcols"><section><div class="row between"><h2>Ingrédients</h2>${pas(enParts(r)?nb(p)+' part'+(p>1?'s':''):Number.isInteger(p)?p+' pers.':nb(p)+' parts','parts',k||'libre','Nombre de personnes')}</div>
<div class="ings">${r.items.map(x=>{const q=x.q*p/4,h=sp.get(x.key)||0,cu=cuil(q,x),z=r.rempl?.find(y=>y.vers&&y.vers.key===x.key),ko=non&&c.ex.some(t=>touche(x,t,r.perso));return B(vignette(x.n)+`<span class="grow">${esc(nomIng(x,q))}${z?`<small class="ad">au lieu de ${esc(nomBas(z.de.n))}</small>`:ko?'<small class="ko">sur votre liste noire</small>':cu?`<small>environ ${cu}</small>`:''}</span>${c.basiques.includes(x.n)?'':h>=q-.05?'<small class="ok">en stock</small>':h?'<small>il en manque</small>':''}<b>${x.u==='pièce'?nb(q):qte(q,x.u)}</b>`,'ingr',r.id+'|'+(z?z.de.n:x.n),'ing')}).join('')}</div>
<p class="sub">Touchez un ingrédient pour le remplacer ou le bannir. Sel, poivre et eau en plus.${r.groups.length?' Contient : '+esc(r.groups.join(', ').toLowerCase())+'.':''} En cas d’allergie, vérifiez les étiquettes.</p></section>
<section><h2>Préparation</h2><ol class="steps">${r.steps.map(s=>`<li>${etapeHtml(s,r)}</li>`).join('')}</ol>${SOURCES[r.ref]?`<a href="${SOURCES[r.ref][1]}" target="_blank" rel="noopener">Voir une variante sur ${SOURCES[r.ref][0]}</a>`:''}</section></div>
<label class="f">Mes notes sur ce plat<textarea id="noteR" data-note="${r.id}" style="min-height:76px" placeholder="Moins de sel, plus de citron…">${esc(i.note||'')}</textarea></label>
${!non&&par.length?`<section><h2>Dans le même esprit</h2>${railPlats(par)}</section>`:''}
${r.perso?`<div class="row wrap">${B('Modifier','editer',r.id,'ghost')+B('Supprimer','supprPerso',r.id,'ghost')}</div>`:''}`}
const remplHtml=(s,x)=>x?`<s>${esc(s)}</s>${x.vers?` <mark>${esc(nomBas(x.vers.n))}</mark>`:''}`:esc(s)
function etapeHtml(s,r){const m=usages(s,r).muets;return reperer(s,r).map(([a,x])=>remplHtml(a,x)).join('')+(m.length?`<small class="ad">${m.map(x=>x.vers?`Ici, ${esc(nomBas(x.vers.n))} remplace ${esc(nomBas(x.de.n))}`:`Ici, sans ${esc(nomBas(x.de.n))}`).join('. ')}.</small>`:'')}
A.partager=async id=>{const r=V(nid(id)),p=pLibre||Math.round(cfg().people),t=r.name+'\n'+r.time+' min, pour '+p+' personnes\n\n'+r.items.map(i=>'- '+(i.u==='pièce'?nb(i.q*p/4):qte(i.q*p/4,i.u))+' '+nomIng(i,i.q*p/4)).join('\n')+'\n\n'+r.steps.map((s,i)=>(i+1)+'. '+parle(s,r)).join('\n');feuille(()=>['Partager la recette',`<div class="stack">${B(ic('part')+'Envoyer un lien','lienPlat',r.id,'go wide')}<p class="sub">Le lien ouvre la recette telle quelle, adaptée aux goûts de celui qui la reçoit.</p>${B('Copier la recette en texte','copieTexte','','wide')}</div>`]);A.copieTexte=()=>copie(t,'Recette copiée, prête à envoyer')}
// Un ingrédient d'une recette : le remplacer ici, ou le bannir partout.
A.ingr=x=>{const i=x.indexOf('|'),id=nid(x.slice(0,i)),n=x.slice(i+1),fn=()=>{const o=R.get(id),it=o?.items.find(z=>z.n===n);if(!it)return ['Ingrédient','<p>Cet ingrédient n’est plus dans la recette.</p>']
const ex=cfg().ex,op=optionsPour(o,it,ex,{coeur:false}),ch=get('rs:'+id,{}),cur=ch[n],ici=V(id).rempl?.find(z=>z.de.n===n),actif=ici?(ici.vers?ici.vers.n:''):null,banni=ex.some(t=>touche(it,t)),m=SAISON[n]
const bt=(l,v,s,note)=>B(`<span class="grow">${l}${note?`<small>${esc(note)}</small>`:''}</span>`,'remplIci',id+'|'+n+'|'+v,'',`role="radio" aria-checked="${s}"`)
return [esc(nomNu({n})),`<div class="qui">${vignette(n)}<div><p>${nbR(nbAvec(n))} l’utilisent.${auCoeur(o,it)?' Il est au cœur de ce plat.':''}</p>${m?`<p class="sub">De saison : ${m.length===12?'toute l’année':esc(m.map(k=>MOIS[k-1]).join(', '))}</p>`:''}</div></div>
${op.L.length||op.sans?`<section><h2>Le remplacer dans ce plat</h2><div class="portees" role="radiogroup" aria-label="Remplacer">${banni?'':bt('Garder '+esc(nomBas(n)),'*',actif===null)}${op.L.map(z=>{const q=chiffre(z,it.q);return bt(`${esc(nomNu({n:z.n}))}, ${z.u==='pièce'?nb(q):qte(q,z.u)}`,z.n,actif===z.n,z.note)}).join('')}${op.sans?bt('S’en passer','',actif===''):''}</div></section>`:'<p>Pas de remplaçant qui tienne la route pour ce plat.</p>'}
<div class="row wrap">${banni?B('Voir ma liste noire','bloques'):B(ic('ban')+'Bannir partout','bannirIci',n,'noir grow')}${B(ic('loupe')+'Autres recettes','rechIng',n,'grow')}</div>`]};fn.reste=1;feuille(fn)}
A.remplIci=x=>{const[id,n,v]=x.split('|'),k='rs:'+id,o={...get(k,{})};v==='*'?delete o[n]:o[n]=v;act(()=>put(k,Object.keys(o).length?o:null))}
A.bannirIci=n=>{const t=porteeParDefaut(n),go=q=>{const[u,m]=bloquer([t],-1,q);finDegage();toast(m,u)};if(!gens().length)return go('')
A.bannirQui=go;feuille(()=>['Bannir : '+esc(nomGout(t)),`<p>Pour qui ?</p>${choixQui('bannirQui',null)}`])}

/* ---------- Recettes ---------- */
const COLL=[['Pour ce soir','Selon la saison, vos goûts et votre placard',{}],['Avec votre placard','Ce que vous avez déjà couvre l’essentiel',{stock:1}],['Prêt en vingt minutes','',{max:20}],['De saison','',{saison:1}],['Tour du monde','Tokyo, Séoul, Mexico, Marrakech…',{monde:1}],['Moins d’un euro cinquante','Par personne',{prix:1}],['Soupes et bouillons','',{type:'soupe'}],['Un dessert ?','Ceux de saison d’abord',{genre:'dessert'}],['L’apéro','À picorer, à tartiner, à partager',{genre:'apero'}],['Une entrée','',{genre:'entree'}],['Sans viande ni poisson','',{cat:'vege'}],['Pour accompagner','',{genre:'accomp'}],['Au goûter','',{genre:'gouter'}],['Au réveil','',{genre:'matin'}],['À boire','Avec ou sans alcool',{genre:'boisson'}]]
const vierge=f=>!f.q&&!f.genre&&!f.max&&!f.cat&&!f.type&&!f.fav&&!f.saison&&!f.stock&&!f.four&&!f.perso&&!f.monde&&!f.pays&&!f.prix&&!f.tous&&!f.adapte
// La vitrine s'adresse à ceux qui sont cochés en haut de page.
const enVitrine=fn=>avecTable(cleAbs(ui.sansR||[]),fn)
A.sansR=id=>{const L=ui.sansR||[];ui.sansR=L.includes(id)?L.filter(x=>x!==id):[...L,id];saveUI();idees=null;rendre()}
VUE.recettes=()=>enVitrine(VUE_recettes)
function VUE_recettes(){const f=filtre,ch=(l,k,v)=>B(l,'filtre',k+':'+v,'',`aria-pressed="${f[k]==v&&!!v}"`),v=vierge(f)
return titreP('Recettes',IB('plus','nouvelle','','Ajouter ma recette'))+`<div class="search">${ic('loupe')}<input id="q" type="search" placeholder="Un truc rapide sans tomate pour deux" value="${esc(f.q)}" data-live="_q" aria-label="Rechercher une recette" autocomplete="off">${window.SpeechRecognition||window.webkitSpeechRecognition?IB('micro','dicter','','Dicter','ghost dict'):''}</div>${gens().length>1?`<div class="gens petit">${gens().map(p=>{const la=!(ui.sansR||[]).includes(p.id);return B(rondP(p,la?'':'abs')+`<span>${esc(p.n)}</span>`,'sansR',p.id,'',`aria-pressed="${la}"`)}).join('')}</div>`:''}${f.pays?`<h2 style="margin-top:18px">${esc(f.pays)}</h2>`:''}
<nav class="chips moments" aria-label="Moment du repas">${v?'':B(ic('g')+'Vitrine','raz')}${Object.entries(GENRES).map(([k,[l]])=>B(l,'moment',k,'',`aria-pressed="${f.genre===k}"`)).join('')}</nav><div class="chips tri">${ch('Mon placard','stock',1)}${ch('20 min','max',20)}${ch('30 min','max',30)}${ch('De saison','saison',1)}${ch('Petit prix','prix',1)}${ch('Favoris','fav',1)}${ch('Tour du monde','monde',1)}${!f.genre||f.genre==='plat'||f.genre==='entree'||f.genre==='apero'?Object.entries(CAT).map(([k,l])=>ch(l,'cat',k)).join(''):''}${!f.genre||f.genre==='plat'?ch('Soupes','type','soupe')+ch('Salades','type','salade')+ch('Pâtes et nouilles','type','pates'):''}${ch('Sans four','four',1)}${cfg().ex.length?ch('Adaptées pour moi','adapte',1):''}${ch('Mes recettes','perso',1)}</div><div id="grille">${grille()}</div>`}
function vitrine(){const f0=filtre,H=COLL.map(([t,s,f])=>{if(f.stock&&!stock().length)return '';filtre={...f0,...f,n:12};const L=resultats(),noms=f.stock?nomsStock():null;return L.length<3?'':`<section class="coll"><div class="row between"><div><h2>${t}</h2>${s?`<p class="sub">${s}</p>`:''}</div>${B('Voir tout','collection',JSON.stringify(f),'ghost')}</div>${railPlats(L.slice(0,12),noms)}</section>`}).join('');filtre=f0
return `<div class="row wrap duoB">${B(ic('cartes')+'Choisir en glissant','glisser','','go grow')}${B('Voir les '+nbR(nbOK()),'collection','{"tous":1}','grow')}</div>${filFete()}${H}`}
// Un moment du repas : on repart d'une grille propre, en gardant ce qui est tapé.
A.moment=g=>{const q=filtre.q;filtre={q,tri:'idee',max:0,cat:'',type:'',n:30,genre:filtre.genre===g?'':g};const x=document.querySelector('.moments').scrollLeft;rendre();const z=document.querySelector('.moments');if(z)z.scrollLeft=x}
let _nok=[0,0];const nbOK=()=>{const k=rev+'|'+_abs+'|'+R.size;if(_nok[0]!==k)_nok=[k,[...R.values()].filter(r=>!info(r.id).hidden&&ver(r.id).etat!=='non').length];return _nok[1]}
A.collection=j=>{filtre={q:'',tri:'idee',max:0,cat:'',type:'',n:30,...JSON.parse(j)};rendre();scrollTo(0,0)}

/* ---------- Choisir en glissant ---------- */
// Un créneau après l'autre : à droite on garde, à gauche on passe. L'appli retient les deux.
function creneaux(){const t=today(),out=[];for(let l=lundi(t);out.length<14&&ecart(t,l)<21;l=plus(l,7))for(const x of semaine(l))if(x.d>=t&&!x.m?.done&&!x.m?.lock&&(!x.m||estPlat(x.m)))out.push(x);const h=new Date().getHours();return out.filter(x=>x.d>t||(x.s?h<22:h<14)).slice(0,14)}
A.glisser=()=>{ferme();const C=creneaux();glisse={C,i:Math.max(0,C.findIndex(x=>!x.m)),vus:new Set(),L:[],gardes:0};garde1();document.body.classList.add('cooking');$('glisse').hidden=false;pioche();dessineG()}
function pioche(){const x=glisse.C[glisse.i];if(x)glisse.L=suggestions(x.d,x.s,40,[...glisse.vus]).slice(0,25)}
function finG(){glisse=null;document.body.classList.remove('cooking');$('glisse').hidden=true;$('glisse').innerHTML='';rendre()}
A.finG=finG
const ficheG=(r,k)=>`<article class="gc${k?' der':''}" ${k?'aria-hidden="true"':'id="gc"'}><div class="nappe"><span class="assiette">${FOURCHETTE}${dessin(r)}${COUTEAU}</span></div><div class="gt"><h2>${esc(r.name)}</h2><p>${r.time} min, ${eur(prix(r,1))} par personne${r.rempl?', adapté pour vous':''}</p><p class="sub">${esc(r.items.filter(i=>!cfg().basiques.includes(i.n)).slice(0,7).map(nomNu).join(', '))}</p></div></article>`
const titreG=x=>x?'Pour '+quand(x).toLowerCase():'C’est tout bon'
function dessineG(){const g=glisse;if(!g)return;const x=g.C[g.i],L=g.L,r=L[0]
const tete=`<div class="ctop">${IB('x','finG','','Fermer','ghost')}<div class="grow" id="gq" style="text-align:center">${titreG(x)}</div>${x?B('Passer','sauteG','','ghost'):'<span style="width:46px"></span>'}</div>`
if(!x||!r){$('glisse').innerHTML=tete+`<div class="gfin"><h2>${g.gardes?`${g.gardes} repas choisi${s1(g.gardes)}`:x?'Plus d’idées pour ce repas':'Tous les repas sont déjà fixés'}</h2><p>${g.gardes?'Vos courses sont à jour.':x?'Élargissez le temps de cuisine dans les réglages, ou revoyez la liste noire.':'Déverrouillez un repas dans les menus pour le changer.'}</p>${B('Voir mes menus','menusG','','go')}</div>`;return}
$('glisse').innerHTML=tete+`<div class="gpile">${L[1]?ficheG(L[1],1):''}${ficheG(r,0)}<span class="oui">Au menu</span><span class="nonn">Pas envie</span></div><div class="gb">${B(ic('x'),'nonG','','rond','aria-label="Pas envie"')}${B(ic('ban'),'banG','','rond pt','aria-label="Je n’en veux pas, choisir un aliment à bannir"')}${B(ic('livre'),'voirG','','rond pt','aria-label="Voir la recette"')}${B(ic('coeur'),'ouiG','','rond go','aria-label="Mettre au menu"')}</div>`}
// La carte part seule pendant que la suivante est déjà en main ; calculs et enregistrement attendent la fin du geste.
function lancerG(sens,dx=0){const g=glisse,e=$('gc');if(!g||!e||!g.L.length)return
const r=g.L.shift(),x=g.C[g.i];g.vus.add(r.id)
e.removeAttribute('id');e.classList.add('part');const fin=()=>e.remove()
if(e.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)e.animate([{transform:`translate3d(${dx}px,0,0) ${leger()?'':`rotate(${dx/24}deg)`}`},{transform:`translate3d(${sens*130}%,0,0) ${leger()?'':`rotate(${sens*14}deg)`}`}],{duration:260,easing:'cubic-bezier(.3,.1,.6,1)'}).onfinish=fin;else fin()
if(sens>0){g.gardes++;g.i++;$('gq').textContent=titreG(g.C[g.i])}
const n=document.querySelector('.gc.der');if(n&&g.C[g.i]){n.id='gc';n.classList.remove('der');n.removeAttribute('aria-hidden')}
setTimeout(()=>{act(()=>{if(sens>0){const z=garderTable(x.m);delete z.dbl;put(mk(x.d,x.s),{id:r.id,p:gens().length?partsDe(x.d,x.s,z):x.m?.p||cfg().people,...z,wish:true,lock:true})};put('env:'+r.id,{v:sens})})
if(glisse!==g)return
if(!n||!g.C[g.i]){if(!g.L.length&&g.C[g.i])pioche();dessineG();return}
const z=document.querySelector('.gpile'),tete=g.L[0]
if(sens>0||g.L.length<3){pioche();g.L=[tete,...g.L.filter(y=>y.id!==tete.id)]}
if(z&&g.L[1]&&!z.querySelector('.der'))z.insertAdjacentHTML('afterbegin',ficheG(g.L[1],1))},280)}
A.ouiG=()=>lancerG(1);A.nonG=()=>lancerG(-1)
A.sauteG=()=>{glisse.i++;pioche();dessineG()}
A.voirG=()=>{if(glisse.L[0])A.recette(glisse.L[0].id)}
A.banG=()=>{if(glisse.L[0])A.degage(String(glisse.L[0].id))}
A.menusG=()=>{finG();lun=lundi(today());va('semaine')}
const reprendG=()=>{if(glisse){pioche();dessineG()}}
// Appareil lent : sans ombres ni rotation. Se décide en mesurant les gestes, ou à la main dans les réglages.
const leger=()=>ui.leger===true||ui.leger===undefined&&ui.lent===true
const poserLeger=()=>document.documentElement.classList.toggle('leger',leger())
{let d=null,im=0;const z=$('glisse'),tourne=x=>leger()?'':` rotate(${x/24}deg)`,T=[];let t0=0
const peins=t=>{im=0;if(!d)return;if(t0)T.push(t-t0);t0=t;const{c,dx}=d;c.style.transform=`translate3d(${dx}px,0,0)${tourne(dx)}`;const o=Math.max(0,Math.min(1,dx/90)),n=Math.max(0,Math.min(1,-dx/90));if(o!==d.vo)d.o.style.opacity=d.vo=o;if(n!==d.vn)d.n.style.opacity=d.vn=n;if(d.x1!==dx){d.x1=dx}}
const juge=()=>{t0=0;if(T.length<40)return;const m=[...T].sort((a,b)=>a-b)[T.length>>1];T.length=0;if(m>26&&ui.lent!==true){ui.lent=true;saveUI();poserLeger()}}
z.addEventListener('pointerdown',e=>{const c=e.target.closest('#gc');if(!c||d)return;d={x:e.clientX,t:e.timeStamp,c,dx:0,vo:0,vn:0,o:z.querySelector('.oui'),n:z.querySelector('.nonn')};c.classList.add('main');try{c.setPointerCapture(e.pointerId)}catch{}})
z.addEventListener('pointermove',e=>{if(!d)return;d.dx=e.clientX-d.x;if(!im)im=requestAnimationFrame(peins)},{passive:true})
const fin=e=>{if(!d)return;const{dx,c,t,o,n}=d,v=Math.abs(dx)/Math.max(1,e.timeStamp-t);d=null;juge();c.classList.remove('main');o.style.opacity=n.style.opacity=0;if(e.type==='pointerup'&&(Math.abs(dx)>90||Math.abs(dx)>35&&v>.5))lancerG(Math.sign(dx),dx);else c.style.transform=''}
z.addEventListener('pointerup',fin);z.addEventListener('pointercancel',fin)}
// Mesure réelle : une carte bouge pendant deux secondes, on compte les images.
A.fluidite=()=>{A.glisser();const c=$('gc');if(!c)return;const T=[];let t0=0,d0=0;const pas=t=>{if(!d0)d0=t;if(t0)T.push(t-t0);t0=t;const x=Math.sin((t-d0)/260)*150;c.style.transition='none';c.style.transform=`translate3d(${x}px,0,0)${leger()?'':` rotate(${x/24}deg)`}`
if(t-d0<2200&&glisse)requestAnimationFrame(pas);else{finG();const S=T.slice(5).sort((a,b)=>a-b),moy=Math.round(1000/(S.reduce((a,b)=>a+b,0)/S.length)),pire=Math.round(S.at(-1)),txt=`Fluidité À table ! : ${moy} images/s, pire ${pire} ms, écran ${screen.width}x${screen.height}@${devicePixelRatio}, ${navigator.hardwareConcurrency||'?'} cœurs, mode ${leger()?'léger':'normal'}, ${navigator.userAgent}`
if(ui.leger===undefined&&moy<45){ui.lent=true;saveUI();poserLeger()}
feuille(()=>['Fluidité',`<div class="tour"><h2>${moy} images par seconde</h2><p>${moy>=55?'Votre appareil suit parfaitement.':moy>=45?'C’est correct.':moy>=27&&moy<=32?'Pile 30 : l’économie d’énergie du téléphone bride sans doute l’affichage. Coupez-la et refaites le test.':'Votre appareil peine. Le mode léger est activé.'}</p><p class="sub">Image la plus longue : ${pire} ms</p></div>${B('Copier le résultat','copieFluide','','wide')}${B('Refaire le test','fluidite','','ghost wide')}`]);A.copieFluide=()=>copie(txt,'Résultat copié')}};requestAnimationFrame(pas)}
A.leger=()=>{ui.leger=!leger();saveUI();poserLeger();majFeuille()}
// À la souris, les rangées de plats se tirent comme au doigt.
{let r=null;const rail=e=>e.target.closest?.('.rail,.couverts,.chips')
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button)return;const c=rail(e);if(c&&c.scrollWidth>c.clientWidth+4)r={c,x:e.clientX,s:c.scrollLeft,b:0}})
document.addEventListener('pointermove',e=>{if(!r)return;const dx=e.clientX-r.x;if(!r.b&&Math.abs(dx)<6)return;if(!r.b){r.b=1;r.c.classList.add('tire')}r.c.scrollLeft=r.s-dx})
const lache=()=>{if(!r)return;const x=r;r=null;if(x.b){x.c.classList.remove('tire');const stop=e=>{e.stopPropagation();e.preventDefault()};document.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>document.removeEventListener('click',stop,{capture:true}),60)}}
document.addEventListener('pointerup',lache);document.addEventListener('pointercancel',lache);document.addEventListener('dragstart',e=>{if(r)e.preventDefault()},true)}
document.addEventListener('keydown',e=>{if(!glisse||pile.length)return;if(e.key==='ArrowRight')A.ouiG();if(e.key==='ArrowLeft')A.nonG();if(e.key==='Escape')finG()})
document.addEventListener('submit',e=>{if(e.target.id==='fScan')produit($('scN').value)})
document.addEventListener('change',e=>{const n=e.target.dataset.sub;if(n!==undefined){const v=e.target.value;idees=null;toast(v==='*'?'L’appli choisit selon le plat':v?`${nomNu({n})} : remplacé par ${nomBas(v)}`:`${nomNu({n})} : on s’en passe`,act(()=>put('sub:'+n,v==='*'?null:v)))}})

/* ---------- Démarrage ---------- */
charge();chargePerso();document.documentElement.dataset.mode=ui.mode
$('cook').style.setProperty('--z',ui.zoom);poserLeger()
if(!(ui.tab in VUE))ui.tab='jour'
Actu.lire();reprise();lireLien();rendre();dessineT();Sync.va()
if(ui.cook?.ouvert)R.has(ui.cook.rid)?ouvreCuisine():(ui.cook=null)
if(get('cfg'))Actu.charge()
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})
