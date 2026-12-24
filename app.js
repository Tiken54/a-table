'use strict'
// Écrans et interactions.
const $=id=>document.getElementById(id)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const P={jour:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',semaine:'M5 5h14v15H5zM8 3v4m8-4v4M5 10h14',recettes:'M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1v14',courses:'M3 9h18l-3 11H6zM7 9l4-6m6 6-4-6',stock:'M6 3h12v18H6zM6 10h12M9 6v1m0 6v3',
regl:'M4 7h9m4 0h3M4 17h3m4 0h9M13 5h4v4h-4zM7 15h4v4H7z',lock:'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3',coeur:'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',swap:'M4 8h13l-3-3m6 11H7l3 3',plus:'M12 5v14M5 12h14',x:'M6 6l12 12M18 6 6 18',g:'M15 5l-7 7 7 7',d:'M9 5l7 7-7 7',loupe:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM16 16l4 4',feu:'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z',temps:'M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9v4l3 2M9 2h6',ban:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM6.5 6.5l11 11',son:'M4 10v4h4l5 4V6L8 10zM16 9q3 3 0 6m2-8q5 5 0 10',micro:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM6 11a6 6 0 0 0 12 0M12 17v4',star:'M12 4l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z',ok:'M5 13l4 4L19 7',neige:'M12 3v18M4 7.5l16 9M20 7.5l-16 9',alerte:'M12 4 3 20h18zM12 10v4m0 3v.1',poub:'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'}
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`
// a('nom',args…) produit un bouton relié à A.nom
const B=(txt,act,arg='',cls='',more='')=>`<button type="button" class="${cls}" data-a="${act}" data-x="${esc(arg)}" ${more}>${txt}</button>`
const IB=(icon,act,arg,label,cls='')=>B(ic(icon),act,arg,'ico '+cls,`aria-label="${esc(label)}" title="${esc(label)}"`)
const A={}
let lun=lundi(today()),filtre={q:'',tri:'idee',max:0,cat:'',type:'',fav:false,saison:false,stock:false,four:false,tout:false,n:30},idees=null

/* ---------- Messages, fenêtres, retour arrière ---------- */
// Une fiche ouverte passe devant toute la page : le message doit y être rangé pour rester visible et cliquable.
let tt
const bulle=$('toast'),placeBulle=()=>{const h=$('sheet').open?$('sheet'):document.body;if(bulle.parentNode!==h)h.append(bulle)}
function toast(m,undo){placeBulle();bulle.innerHTML=`<span>${esc(m)}</span>`+(undo?B('Annuler','undo'):'');A.undo=()=>{undo?.();idees=null;bulle.className=''};bulle.className='show';clearTimeout(tt);tt=setTimeout(()=>bulle.className='',undo?8000:3200)}
let pile=[]
const garde1=()=>{if(history.state!=='g')history.pushState('g','')}
function feuille(fn,remplace){if(remplace)pile.pop();pile.push(fn);majFeuille(true)}
function majFeuille(haut){const fn=pile.at(-1),d=$('sheet');if(!fn)return
const y=d.scrollTop,[t,h,big]=fn();d.className=big?'big':''
d.innerHTML=`<div class="in"><div class="head">${pile.length>1?IB('g','retour','','Retour','ghost'):''}<b>${t}</b>${IB('x','ferme','','Fermer','ghost')}</div>${h}</div>`
if(!d.open){garde1();d.showModal()}placeBulle();d.scrollTop=haut?0:y}
A.retour=()=>{pile.pop();pile.length?majFeuille(true):ferme()}
function ferme(){pile=[];if($('sheet').open)$('sheet').close();placeBulle()}
A.ferme=ferme
$('sheet').addEventListener('cancel',e=>{e.preventDefault();A.retour()})
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))ferme()})
addEventListener('popstate',()=>{if(pile.length){A.retour();if(pile.length||ui.cook?.ouvert)garde1()}else if(ui.cook?.ouvert)A.quitteCuisine();else if(ui.tab!=='jour')va('jour')})
function va(t){ui.tab=t;saveUI();rendre();scrollTo(0,0)}
A.va=va

/* ---------- Rendu ---------- */
const ONGLETS=[['jour','Accueil'],['semaine','Menus'],['recettes','Recettes'],['courses','Courses'],['stock','Stock']]
function rendre(){if(!get('cfg')){$('nav').hidden=true;$('app').innerHTML=bienvenue();return}
$('nav').hidden=false
const n=courses().filter(x=>x.left&&!x.basique&&!x.fait).length
$('nav').innerHTML=`<div class="brand serif">À table&nbsp;!</div>`+ONGLETS.map(([k,l])=>B(ic(k)+l+(k==='courses'&&n?`<b>${n}</b>`:''),'va',k,'',ui.tab===k?'aria-current="page"':'')).join('')
$('app').innerHTML=(stockageOK?'':'<p class="warn">Ce navigateur bloque l’enregistrement : vos menus seront perdus en fermant la page.</p>')+VUE[ui.tab]()}
const VUE={}
onChange=()=>{const f=document.activeElement?.id;rendre();if(pile.length)majFeuille();if(f&&$(f)&&f!=='q')$(f).focus();Sync.bientot()}
const titreP=(t,x='')=>`<div class="top"><h1>${t}</h1>${x}${IB('regl','reglages','','Réglages')}</div>`
const heure=(h,min)=>{const[a,b]=h.split(':').map(Number),t=(a*60+b-min+1440)%1440;return (t/60|0)+' h '+pad(t%60)}
const hhmm=h=>heure(h,0)

/* ---------- Première ouverture ---------- */
let debut={people:4,rythme:'mix',time:35,taste:{}}
const RYTHMES={soirs:[[1,3,5,7,9,11,13],'Tous les soirs'],mix:[[1,3,5,7,9,10,11,12,13],'Soirs + midis du week-end'],tout:[[...Array(14).keys()],'Midi et soir']}
function bienvenue(){const ex=['Porc','Poisson','Fruits de mer','Lait et fromages','Gluten (blé, orge, seigle)','Fruits à coque','Champignons','Alcool'];for(const k in debut.taste)if(!ex.includes(k))ex.push(k)
return `<div class="hero" style="margin-bottom:16px"><div class="pic">${dessin(R.get(34)||R.get(0))}</div><div class="txt"><h1>À table&nbsp;!</h1><p>Vos menus, vos courses et vos recettes pas à pas. Trois réponses et la semaine est prête.</p></div></div>
<div class="panel stack"><div class="row between"><h3>On est combien ?</h3><div class="step">${B('−','deb','people:-1','ghost','aria-label="Une personne de moins"')}<b>${debut.people}</b>${B('+','deb','people:1','ghost','aria-label="Une personne de plus"')}</div></div>
<div><h3>Quels repas prévoir ?</h3><div class="chips" style="flex-wrap:wrap">${Object.entries(RYTHMES).map(([k,v])=>B(v[1],'deb','rythme:'+k,'',`aria-pressed="${debut.rythme===k}"`)).join('')}</div></div>
<div><h3>Temps maximum en semaine</h3><div class="chips" style="flex-wrap:wrap">${[20,30,35,45,60].map(t=>B(t+' min','deb','time:'+t,'',`aria-pressed="${debut.time===t}"`)).join('')}</div></div>
<div><h3>Rien de tout ça</h3><p class="sub">Touchez ce qu’il ne faut jamais proposer. Le détail se règle ensuite.</p><div class="chips" style="flex-wrap:wrap">${ex.map(t=>B(t,'deb','taste:'+t,'',`aria-pressed="${!!debut.taste[t]}"`)).join('')}</div>
<div class="search" style="margin-top:10px">${ic('loupe')}<input id="qD" type="search" data-live="_qD" placeholder="Un autre aliment ? Olives, chou…" aria-label="Chercher un autre aliment à bloquer" autocomplete="off"></div><div class="chips" style="flex-wrap:wrap" id="rD"></div></div>
${B('Créer ma première semaine','demarre','','go wide')}${B('J’ai déjà mes données sur un autre appareil','transfert','','ghost wide')}</div>`}
A.deb=x=>{const[k,...r]=x.split(':'),v=r.join(':');if(k==='people')debut.people=Math.max(1,Math.min(20,debut.people+ +v));else if(k==='taste'){debut.taste[v]?delete debut.taste[v]:debut.taste[v]=-1}else debut[k]=k==='time'?+v:v
const y=scrollY;rendre();scrollTo(0,y)}
A._qD=v=>{$('rD').innerHTML=v.trim().length<2?'':alimentsPour(v).slice(0,8).map(t=>B(ic('ban')+esc(t),'deb','taste:'+t,'',`aria-pressed="${!!debut.taste[t]}"`)).join('')||'<p class="sub">Aucun aliment trouvé.</p>'}
A.demarre=()=>{act(()=>{setCfg({people:debut.people,time:debut.time,timeWe:Math.max(60,debut.time),slots:RYTHMES[debut.rythme][0]});for(const t in debut.taste)setGout(t,-1);proposer(lundi(today()))
if(ecart(today(),plus(lundi(today()),6))<3)proposer(plus(lundi(today()),7))});ui.tab='jour';scrollTo(0,0);toast('Votre semaine est prête')}

/* ---------- Aujourd'hui ---------- */
function prochain(){const c=cfg(),t=today(),h=new Date(),mn=h.getHours()*60+h.getMinutes(),[a,b]=c.lunch.split(':').map(Number)
const L=repasEntre(t,plus(t,2)).filter(x=>!x.m.done&&x.m.id!=='free'&&!(x.d===t&&!x.s&&mn>a*60+b+75));return L[0]}
const quand=x=>x.d===today()?(x.s?'Ce soir':'Ce midi'):x.d===plus(today(),1)?(x.s?'Demain soir':'Demain midi'):fdate(x.d,ecart(today(),x.d)>6?{weekday:'long',day:'numeric',month:'short'}:{weekday:'long'})+(x.s?' soir':' midi')
// En-tête de l'accueil : ce que coûte la semaine, ce qu'il reste à acheter, les sept jours à venir.
function entete(){const c=cfg(),t=today(),l=lundi(t),b=bilan(l),n=bilan(plus(l,7)),w=get('sem:'+l,{}),C=courses().filter(x=>x.left&&!x.basique&&!x.fait),cu=C.reduce((s,x)=>s+cout(x,x.left),0)
const per={sem:'jusqu’à dimanche','7':'sur 7 jours','14':'sur 14 jours','28':'sur 4 semaines'}[ui.range]||'sur 7 jours'
const tuile=(v,l,s,act,x)=>B(`<small>${l}</small><b>${v}</b><small>${s}</small>`,act,x,'tuile')
return `<header class="acc"><div class="row between"><div><h1>À table&nbsp;!</h1><p class="sub">${jour(t).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())}</p></div>${IB('regl','reglages','','Réglages')}</div>
<div class="tuiles">${tuile(b.nb?eur(b.total,0):'—','Prix estimé cette semaine',b.nb?`${b.nb} plat${s1(b.nb)} · ${eur(b.total/b.parts)} par personne et par repas`:'Aucun plat prévu','voirSem',t)}${tuile(n.nb?eur(n.total,0):'—','Semaine prochaine',n.nb?`${n.nb} plat${s1(n.nb)} · ${eur(n.total/n.parts)} / pers.`:'À prévoir','voirSem',plus(t,7))}${tuile(C.length?eur(cu,0):'0 €','Reste à acheter',C.length?`${C.length} article${s1(C.length)} ${per}`:'Rien '+per,'va','courses')}</div>
${c.budget?`<div><div class="bar ${b.total>c.budget?'bad':''}"><i style="width:${Math.min(100,b.total/c.budget*100)}%"></i></div><small>${b.total>c.budget?eur(b.total-c.budget,0)+' au-dessus du':eur(c.budget-b.total,0)+' de marge sur le'} budget de ${eur(c.budget,0)}</small></div>`:''}${w.spent?`<small>Déjà dépensé en vrai cette semaine : ${eur(w.spent)}</small>`:''}
<div class="frise">${[0,1,2,3,4,5,6].map(i=>{const d=plus(t,i),M=[0,1].map(s=>repas(d,s)).filter(Boolean),nom=JOURS[(jour(d).getDay()+6)%7];return B(`<small>${i?nom.slice(0,3):'Auj.'}</small><b>${jour(d).getDate()}</b>${M.map(m=>estPlat(m)?dessin(R.get(m.id)):'<i></i>').join('')||'<i class="vide"></i>'}`,'voirSem',d,i?'':'auj',`aria-label="${esc(nom+' '+jour(d).getDate()+' : '+(M.map(titre).join(', ')||'rien de prévu'))}"`)}).join('')}</div></header>`}
A.voirSem=d=>{lun=lundi(d);ui.vueS='sem';va('semaine')}
VUE.jour=()=>{const c=cfg(),t=today(),x=prochain(),r=x&&R.get(x.m.id)
const main=!x?`<div class="hero"><div class="txt" style="padding:26px;grid-column:1/-1"><h2>Rien de prévu pour l’instant</h2><p>Laissez l’appli proposer un menu, ou choisissez un plat vous-même.</p><div class="row wrap">${B('Proposer la semaine','propose','','go')}${B('Choisir un plat','va','recettes')}</div></div></div>`
:r?`<div class="hero"><div class="pic">${dessin(r)}</div><div class="txt"><p class="sub" style="font-size:16px">${quand(x)} · ${x.m.p} personnes</p><h2 style="font-size:clamp(25px,4.6vw,36px)">${esc(r.name)}</h2>
<p>${ic('temps').replace('class="i"','class="i" style="vertical-align:-5px"')} ${r.time} min. Pour manger à ${hhmm(x.s?c.dinner:c.lunch)}, commencez vers <b>${heure(x.s?c.dinner:c.lunch,r.time+5)}</b>.</p>
<div class="row wrap">${B(ic('feu')+(ui.cook?.rid===r.id?'Reprendre':'Cuisiner'),'cuisine',r.id+'|'+x.d+'|'+x.s,'go')}${B('Recette','repas',x.d+'|'+x.s,'grow')}${IB('swap','changer',x.d+'|'+x.s,'Changer de plat')}${IB('ban','degage',r.id+'|'+x.d+'|'+x.s,'Je n’en veux pas')}</div></div></div>`
:`<div class="hero"><div class="txt" style="padding:26px;grid-column:1/-1"><p class="sub">${quand(x)}</p><h2>${esc(titre(x.m))}</h2><div class="row">${B('C’est fait','fait',x.d+'|'+x.s,'go')}${B('Changer','changer',x.d+'|'+x.s)}</div></div></div>`
const L=[],st=stock(),cf=conflits()
if(cf.length)L.push(ligneConflit(cf))
if(ui.cook&&R.has(ui.cook.rid)&&ui.cook.rid!==r?.id)L.push(B(ic('feu')+`<span class="grow">Reprendre « ${esc(R.get(ui.cook.rid).name)} »</span>`,'reprend'))
if(r){const sp=stockPar(),man=r.items.filter(i=>!c.basiques.includes(i.n)&&(sp.get(i.key)||0)<i.q*x.m.p/4-.05&&!get('chk:'+slug(i.key)))
if(man.length)L.push(B(ic('courses')+`<span class="grow">${quand(x)} : ${man.length} ingrédient${man.length>1?'s':''} à acheter ou à vérifier<br><small>${esc(man.slice(0,5).map(i=>nomNu(i).toLowerCase()).join(', '))}${man.length>5?'…':''}</small></span>`,'va','courses'))}
for(const{d,s,m}of repasEntre(t,plus(t,1)))if(estPlat(m)&&!m.done)for(const i of R.get(m.id).items){const f=st.filter(z=>z.n===i.n);if(f.length&&f.every(z=>z.loc==='congel'))L.push(`<div>${ic('neige')}<span class="grow">Sortir du congélateur : ${esc(i.n.toLowerCase())}<br><small>Pour ${quand({d,s}).toLowerCase()}, à décongeler au réfrigérateur</small></span></div>`)}
const urg=st.filter(z=>z.d&&z.loc!=='congel'&&ecart(t,z.d)<=2).sort((a,b)=>a.d<b.d?-1:1)
if(urg.length)L.push(B(ic('alerte')+`<span class="grow">À finir vite : ${esc(urg.slice(0,4).map(z=>z.n.toLowerCase()).join(', '))}<br><small>Voir les recettes qui les utilisent</small></span>`,'cuisineStock'))
const vides=semaine(lundi(t)).filter(z=>!z.m&&z.d>=t).length
if(vides)L.push(B(ic('semaine')+`<span class="grow">${vides} repas sans plat cette semaine</span><small>Compléter</small>`,'complete'))
if(ecart(t,plus(lundi(t),6))<=2){const nx=semaine(plus(lundi(t),7));if(nx.length&&nx.every(z=>!z.m))L.push(B(ic('semaine')+'<span class="grow">La semaine prochaine n’est pas prévue</span><small>Proposer</small>','proposeProchaine'))}
const suite=repasEntre(t,plus(t,3)).filter(z=>!(x&&z.d===x.d&&z.s===x.s)&&!z.m.done&&(z.d>t||!x||z.d>x.d||z.s>x.s)).slice(0,5)
return entete()+`<div class="stack">${main}<div class="duo"><section class="panel"><h2>À prévoir</h2><div class="lines">${L.join('')||'<p class="sub" style="padding-top:12px">Tout est prêt. Rien à acheter ni à décongeler.</p>'}</div></section>
<section class="panel"><h2>Ensuite</h2><div style="margin-top:12px">${suite.map(z=>`<div style="margin-top:8px">${ligneRepas(z,quand(z))}</div>`).join('')||'<p class="sub">Aucun autre repas prévu dans les trois jours.</p>'}</div></section></div></div>`}

const s1=n=>n>1?'s':''
const ligneConflit=L=>B(ic('ban')+`<span class="grow">${L.length} repas prévu${s1(L.length)} avec un aliment bloqué<br><small>${esc(L.slice(0,3).map(x=>quand(x)+' : '+raisons(R.get(x.m.id),cfg()).map(nomGout).join(', ').toLowerCase()).join(' · '))}</small></span><small>Remplacer</small>`,'remplaceBloques')
A.remplaceBloques=()=>{let v;const u=act(()=>v=remplacer(conflits()));toast(bilanR(v)||'Rien à remplacer',u)}
const bilanR=([n,v])=>[n?`${n} repas remplacé${s1(n)}`:'',v?`${v} créneau${v>1?'x':''} à compléter`:''].filter(Boolean).join(', ')

/* ---------- Menus ---------- */
function ligneRepas(x,lab){const{d,s,m}=x,k=d+'|'+s,l=lab?lab[0].toUpperCase()+lab.slice(1):s?'Soir':'Midi'
if(!m)return B(ic('plus')+`<span class="t">${l}<small>Choisir un plat</small></span>`,'changer',k,'meal empty',`data-slot="${k}"`)
const r=R.get(m.id),ko=r&&!m.done&&!m.ok?raisons(r,cfg()):[]
return B((r?dessin(r):'')+`<span class="t"><small style="margin:0 0 2px">${l}${m.wish?' · envie':''}</small>${esc(titre(m))}${ko.length?`<small class="ko">Bloqué : ${esc(ko.map(nomGout).join(', ').toLowerCase())}</small>`:r?`<small>${r.time} min · ${m.p} pers.</small>`:m.note&&m.id!=='free'?`<small>${esc(m.note)}</small>`:''}</span>${m.done?ic('ok'):m.lock?ic('lock'):''}`,'repas',k,'meal'+(m.done?' done':''),`data-slot="${k}" draggable="true"`)}
VUE.semaine=()=>{const seg=`<div class="seg" style="margin-bottom:16px">${B('Semaine','vueS','sem','',`aria-pressed="${ui.vueS!=='mois'}"`)}${B('Prévisions sur 4 semaines','vueS','mois','',`aria-pressed="${ui.vueS==='mois'}"`)}</div>`
if(ui.vueS==='mois')return titreP('Menus')+seg+previsions()
const t=today(),S=semaine(lun).filter(x=>x.m||x.d>=t),b=bilan(lun),c=cfg(),cour=lun===lundi(t),w=get('sem:'+lun,{}),cf=conflits()
return titreP('Menus')+seg+`<div class="row between">${IB('g','sem',-7,'Semaine précédente')}<div style="text-align:center"><b>${cour?'Cette semaine':lun===plus(lundi(t),7)?'Semaine prochaine':'Semaine du '+fdate(lun)}</b><br><small>${fdate(lun)} au ${fdate(plus(lun,6))}</small></div>${IB('d','sem',7,'Semaine suivante')}</div>
<div class="row wrap" style="margin-top:14px">${b.vides&&b.nb?B('Compléter les vides','complete','','go grow'):B(b.nb?'Proposer d’autres plats':'Proposer un menu','propose','',(b.nb?'':'go ')+'grow')}${B('Plus d’options','optionsSem','')}</div>
${cf.length?`<div class="panel lines" style="margin-top:14px;padding-block:6px">${ligneConflit(cf)}</div>`:''}<div class="week">${[0,1,2,3,4,5,6].map(j=>{const d=plus(lun,j),L=S.filter(x=>x.j===j);return `<section class="day ${d===t?'today':d<t?'past':''}"><h3><span>${d===t?'Aujourd’hui':JOURS[j]}</span><small>${fdate(d)}</small></h3>${L.map(x=>ligneRepas(x)).join('')||(d<t?'<p class="sub" style="padding:4px">Rien de noté</p>':'')||B(ic('plus')+'<span class="t">Ajouter un repas</span>','changer',d+'|1','meal empty',`data-slot="${d}|1"`)}</section>`}).join('')}</div>
${b.nb?`<section class="panel" style="margin-top:16px"><div class="facts"><div><b>${eur(b.total,0)}</b><small>estimés pour ${b.nb} plat${b.nb>1?'s':''}</small></div><div><b>${eur(b.total/b.parts)}</b><small>par personne et par repas</small></div>${w.spent?`<div><b>${eur(w.spent)}</b><small>dépensés en vrai</small></div>`:''}${Object.keys(CAT).filter(k=>b.cats[k]).map(k=>`<div><b>${b.cats[k]}</b><small>${CAT[k].toLowerCase()}</small></div>`).join('')}</div>
${c.budget?`<div class="bar ${b.total>c.budget?'bad':''}" style="margin-top:14px"><i style="width:${Math.min(100,b.total/c.budget*100)}%"></i></div><small>${b.total>c.budget?'Dépassement de '+eur(b.total-c.budget,0):'Marge de '+eur(c.budget-b.total,0)} sur un budget de ${eur(c.budget,0)}</small>`:B('Fixer un budget par semaine','reglages','','ghost')}</section>`:''}
<p class="sub noprint" style="margin-top:14px">Touchez un repas pour l’ouvrir, le déplacer ou le verrouiller. Sur ordinateur, glissez-le vers un autre créneau.</p>`}
A.vueS=v=>{ui.vueS=v;saveUI();rendre()}
A.sem=n=>{lun=plus(lun,+n);rendre()}
const apresProp=(vides,u,msg)=>toast(vides.length?`${vides.length} créneau${vides.length>1?'x':''} sans plat possible : assouplissez les réglages`:msg,u)
A.propose=()=>{let v;const u=act(()=>v=proposer(lun));if(ui.tab==='jour')va('semaine');apresProp(v,u,'Nouveau menu proposé')}
A.complete=()=>{let v;if(ui.tab==='jour')lun=lundi(today());const u=act(()=>v=proposer(lun,{seulementVides:true}));apresProp(v,u,'Semaine complétée')}
A.proposeProchaine=()=>{lun=plus(lundi(today()),7);let v;ui.vueS='sem';const u=act(()=>v=proposer(lun));va('semaine');apresProp(v,u,'Semaine prochaine prête')}
A.optionsSem=()=>feuille(()=>['Options de la semaine',`<div class="stack">${B('Menu à petit prix','eco','','wide')}<p class="sub">Remplace les plats non verrouillés par des recettes bon marché.</p>${B('Recopier la semaine précédente','recopie','','wide')}${B('Copier le menu en texte','copieMenu','','wide')}${B('Tout verrouiller','toutLock','','wide')}${B('Vider les plats non verrouillés','vider','','wide')}</div>`])
A.eco=()=>{let v;ferme();const u=act(()=>v=proposer(lun,{eco:true}));apresProp(v,u,'Menu à petit prix prêt')}
A.recopie=()=>{ferme();const u=act(()=>{for(const x of semaine(plus(lun,-7)))if(estPlat(x.m)){const d=plus(x.d,7);if(d>=today()&&!repas(d,x.s)?.lock)put(mk(d,x.s),{id:x.m.id,p:x.m.p})};remplacer(conflits())});toast('Semaine recopiée',u)}
A.vider=()=>{ferme();const u=act(()=>{for(const x of semaine(lun))if(x.m&&!x.m.lock&&!x.m.done)put(mk(x.d,x.s),null)});toast('Semaine vidée',u)}
A.toutLock=()=>{ferme();const u=act(()=>{for(const x of semaine(lun))if(x.m)put(mk(x.d,x.s),{...x.m,lock:true})});toast('Tous les repas sont verrouillés',u)}
A.copieMenu=()=>copie('Menus du '+fdate(lun)+' au '+fdate(plus(lun,6))+'\n'+semaine(lun).filter(x=>x.m).map(x=>JOURS[x.j]+(x.s?' soir':' midi')+' : '+titre(x.m)).join('\n'),'Menu copié')
async function copie(t,msg){try{await navigator.clipboard.writeText(t);toast(msg)}catch{feuille(()=>['À copier',`<textarea style="height:50dvh" readonly>${esc(t)}</textarea>`]);$('sheet').querySelector('textarea').select()}}

// Prévisions : quatre semaines à venir, dépenses et achats en gros.
function previsions(){const t=today(),l0=lundi(t),W=[0,7,14,21].map(n=>{const l=plus(l0,n);return {l,S:semaine(l),b:bilan(l)}}),c=cfg()
const passe=[-21,-14,-7].map(n=>{const l=plus(l0,n);return {l,b:bilan(l),spent:get('sem:'+l,{}).spent}}).filter(x=>x.b.nb||x.spent)
const barres=[...passe,...W.map(w=>({...w,spent:get('sem:'+w.l,{}).spent}))],mx=Math.max(c.budget||0,...barres.map(x=>Math.max(x.b.total,x.spent||0)),1)*1.05
const tot=W.reduce((s,w)=>s+w.b.total,0),nbp=W.reduce((s,w)=>s+w.b.nb,0),vides=W.reduce((s,w)=>s+w.S.filter(x=>!x.m&&x.d>=t).length,0)
const gros=[...besoins(t,plus(l0,27)).values()].filter(e=>e.pour.length>=3&&e.rayon==='Épicerie'&&(e.u==='pièce'||e.need>=150)&&!c.basiques.includes(e.n)).sort((a,b)=>b.pour.length-a.pour.length).slice(0,10),sp=stockPar()
return `${vides?`<div class="hero" style="margin-bottom:16px"><div class="txt" style="padding:20px;grid-column:1/-1"><h2>${vides} repas à remplir sur quatre semaines</h2><p>L’appli évite les répétitions, suit les saisons et respecte vos objectifs. Vos choix actuels ne bougent pas.</p>${B('Remplir les quatre semaines','mois','','go')}</div></div>`:''}
<div class="duo"><section class="panel">${W.map((w,i)=>B(`<span><b>${i?i===1?'Semaine prochaine':'Semaine du '+fdate(w.l):'Cette semaine'}</b><br><small>${w.b.nb} plat${w.b.nb>1?'s':''}${w.b.vides?` · ${w.b.vides} à choisir`:''}</small></span><b>${w.b.nb?eur(w.b.total,0):'—'}</b><span class="minis">${w.S.map(x=>x.m&&estPlat(x.m)?dessin(R.get(x.m.id)):'<i></i>').join('')}</span>`,'ouvreSem',w.l,'fc')).join('')}</section>
<section class="panel stack"><h2>${nbp?eur(tot,0)+' prévus pour '+nbp+' plats':'Dépenses à venir'}</h2><div class="chart">${barres.map(x=>`<div title="Semaine du ${fdate(x.l)} : ${eur(x.b.total)} estimés${x.spent?', '+eur(x.spent)+' dépensés':''}"><span>${x.l===l0?'En cours':fdate(x.l)}</span><span class="track"><i style="width:${x.b.total/mx*100}%${x.spent?';height:9px;margin-bottom:2px':''}"></i>${x.spent?`<i class="reel" style="width:${x.spent/mx*100}%;height:9px"></i>`:''}${c.budget?`<u style="left:${c.budget/mx*100}%"></u>`:''}</span><b>${eur(x.spent||x.b.total,0)}</b></div>`).join('')}</div>
<p class="sub">Barre pleine : estimation. ${barres.some(x=>x.spent)?'Contour : ticket réel. ':''}${c.budget?`Trait vertical : votre budget de ${eur(c.budget,0)}. `:''}Les prix sont indicatifs et modifiables dans les réglages.</p></section>
<section class="panel"><h2>À acheter en gros</h2><div class="lines">${gros.map(e=>{const left=Math.max(0,e.need-(sp.get(e.key)||0)),pk=PAQUETS[e.n];return `<div><span class="grow">${esc(e.n)}<br><small>${e.pour.length} plats prévus</small></span><b>${left?qte(left,e.u):'en stock'}${left&&pk&&e.u!=='pièce'?`<br><small>${Math.ceil(left/pk)} × ${qte(pk,e.u)}</small>`:''}</b></div>`}).join('')||'<p class="sub" style="padding-top:12px">Les ingrédients secs qui reviennent dans au moins trois plats s’afficheront ici.</p>'}</div></section>
<section class="panel"><h2>L’équilibre du mois</h2><div class="facts" style="margin-top:14px">${Object.keys(CAT).map(k=>`<div><b>${W.reduce((s,w)=>s+(w.b.cats[k]||0),0)}</b><small>${CAT[k].toLowerCase()}</small></div>`).join('')}</div></section></div>`}
A.mois=()=>{let v=[];const u=act(()=>{for(const n of[0,7,14,21])v.push(...proposer(plus(lundi(today()),n),{seulementVides:true}))});apresProp(v,u,'Quatre semaines de menus prêtes')}
A.ouvreSem=l=>{lun=l;ui.vueS='sem';saveUI();rendre();scrollTo(0,0)}

/* ---------- Fiche d'un repas et d'une recette ---------- */
const sl=k=>{const[d,s]=k.split('|');return {d,s:+s}}
const pas=(v,act,arg,l)=>`<div class="step">${B('−',act,arg+'|-1','ghost',`aria-label="${l} : moins"`)}<b>${v}</b>${B('+',act,arg+'|1','ghost',`aria-label="${l} : plus"`)}</div>`
function corps(r,p,k,act=''){const c=cfg(),sp=stockPar(),i=info(r.id),so=saisonOK(r,new Date().getMonth()+1),ko=raisons(r,c)
const etoiles=`<div class="stars row" style="gap:0">${[1,2,3,4,5].map(n=>B(ic('star'),'note',r.id+'|'+n,i.stars>=n?'y':'',`aria-label="${n} sur 5"`)).join('')}</div>`
return `${ko.length?`<div class="warn row wrap"><span style="flex:1 1 230px">Contient ${ko.length>1?'des aliments que vous avez bloqués':'un aliment que vous avez bloqué'} : <b>${esc(ko.map(nomGout).join(', '))}</b></span>${ko.map(t=>B('Débloquer '+esc(nomGout(t).toLowerCase()),'gout',t+'|0','ghost')).join('')}</div>`:''}<div class="rhead">${dessin(r)}<div class="stack"><h2>${esc(r.name)}</h2><div class="tags"><span>${r.time} min</span><span>${CAT[r.cat]}</span>${r.four?'<span>au four</span>':''}${so===1?'<span>de saison</span>':''}<span>${prixConnu(r)?'≈ '+eur(prix(r,p))+' ('+eur(prix(r,1))+' / pers.)':'prix incomplet'}</span></div>
<div class="row wrap">${etoiles}${B(ic('coeur')+(i.fav?'Favori':'Mettre en favori'),'fav',r.id,i.fav?'on':'')}${i.hidden?B(ic('ban')+'Dégagé, remettre','cache',r.id,'go'):B(ic('ban')+'Je n’en veux pas','degage',r.id+(k?'|'+k:''))}</div>${i.n?`<small>Cuisiné ${i.n} fois, la dernière le ${fdate(i.last,{day:'numeric',month:'long'})}</small>`:''}</div></div>${act}
<section><div class="row between"><h2>Ingrédients</h2>${pas(p+' pers.','parts',k||'libre','Nombre de personnes')}</div>
<div style="margin-top:8px">${r.items.map(x=>{const q=x.q*p/4,h=sp.get(x.key)||0,cu=cuil(q,x);return `<div class="ing"><b>${x.u==='pièce'?nb(q):qte(q,x.u)}</b><span class="grow">${esc(nomIng(x,q))}${ko.some(t=>t===x.n||famillesDe(x.n).includes(t))?'<small class="ko">bloqué</small>':''}${cu?`<small>environ ${cu}</small>`:''}</span>${c.basiques.includes(x.n)?'<small>basique</small>':h>=q-.05?'<span class="ok">en stock</span>':h?'<small>il en manque</small>':''}</div>`}).join('')}</div>
<p class="sub">Sel, poivre et eau en plus.${r.groups.length?' Contient : '+esc(r.groups.join(', ').toLowerCase())+'.':''} En cas d’allergie, vérifiez toujours les étiquettes.</p></section>
<section><h2 style="margin-bottom:14px">Préparation</h2><ol class="steps">${r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${SOURCES[r.ref]?`<a href="${SOURCES[r.ref][1]}" target="_blank" rel="noopener">Voir une variante sur ${SOURCES[r.ref][0]}</a>`:''}</section>
<label class="f">Mes notes sur ce plat<textarea id="noteR" data-note="${r.id}" style="min-height:76px" placeholder="Moins de sel, plus de citron…">${esc(i.note||'')}</textarea></label>
${r.perso?`<div class="row wrap">${B('Modifier','editer',r.id,'ghost')+B('Supprimer','supprPerso',r.id,'ghost')}</div>`:''}`}
let pLibre=null
// Fiche à garder ouverte quand on dégage un plat depuis elle : elle se met à jour toute seule.
const reste=fn=>{fn.reste=1;feuille(fn)}
A.recette=id=>{const r=R.get(isNaN(id)?id:+id);if(!r)return;pLibre=cfg().people
feuille(()=>['Recette',corps(r,pLibre)+`<div class="foot noprint">${B('Mettre au menu','placer',r.id)}${B(ic('feu')+'Cuisiner','cuisineLibre',r.id,'go')}</div>`,true])}
A.repas=k=>{const{d,s}=sl(k);reste(()=>{const m=repas(d,s);if(!m)return ['Repas',`<p>Ce créneau est vide.</p>${B('Choisir un plat','changer',k,'go wide')}`]
const t=quand({d,s}).replace(/^./,c=>c.toUpperCase())+' · '+fdate(d),r=R.get(m.id)
const act=`<div class="row wrap">${B(ic('swap')+'Changer','changer',k)}${B('Déplacer','deplacer',k)}${B(ic('lock')+(m.lock?'Déverrouiller':'Verrouiller'),'lock',k,m.lock?'on':'')}${r&&!m.done?B('Prévoir des restes','restes',k):''}${B(m.done?'Pas encore cuisiné':'Déjà mangé',m.done?'pasFait':'fait',k,'ghost')}${IB('poub','retire',k,'Retirer du menu','ghost')}</div>`
if(!r)return [t,`<h2>${esc(titre(m))}</h2>${act}`]
return [t,corps(r,m.p,k,act)+(m.done?'':`<div class="foot noprint">${B(ic('feu')+(ui.cook?.rid===r.id?'Reprendre la recette':'Cuisiner maintenant'),'cuisine',r.id+'|'+k,'go')}</div>`),true]})}
A.parts=x=>{const L=x.split('|'),n=+L.pop();if(L[0]==='libre'){pLibre=Math.max(1,Math.min(30,pLibre+n));majFeuille();return}
const[d,s]=L,m=repas(d,+s);act(()=>put(mk(d,+s),{...m,p:Math.max(1,Math.min(30,m.p+n))}))}
const majR=(id,o)=>act(()=>setInfo(id,o)),nid=id=>isNaN(id)?id:+id
A.fav=id=>majR(id,{fav:!info(id).fav});A.note=x=>{const[id,n]=x.split('|');majR(id,{stars:info(id).stars===+n?0:+n})}
A.cache=id=>{const h=!info(id).hidden,u=majR(id,{hidden:h,fav:h?false:info(id).fav});toast(h?'Ce plat ne sera plus proposé':'Ce plat peut revenir',u)}
A.lock=k=>{const{d,s}=sl(k),m=repas(d,s);act(()=>put(mk(d,s),{...m,lock:!m.lock}))}
A.retire=k=>{const{d,s}=sl(k);ferme();toast('Repas retiré',act(()=>put(mk(d,s),null)))}
A.pasFait=k=>{const{d,s}=sl(k);act(()=>put(mk(d,s),{...repas(d,s),done:false}))}
A.fait=k=>{const{d,s}=sl(k),m=repas(d,s);ferme();toast('Bon appétit',act(()=>termine(d,s,m)))}
function termine(d,s,m){put(mk(d,s),{...m,done:true});if(!estPlat(m))return
const r=R.get(m.id);for(const i of r.items)retire(i.n,i.u,i.q*m.p/4);const f=info(r.id);setInfo(r.id,{n:(f.n||0)+1,last:today()})}

/* ---------- Dégager un plat, bloquer un aliment ---------- */
let dg=null
const liste2=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' et '+L.at(-1)
const nbR=n=>n.toLocaleString('fr-FR')+' recette'+s1(n)
const exemples=(t,sauf)=>{const m=[...new Set(membres(t).filter(n=>n!==sauf).map(n=>nomNu({n}).toLowerCase()))];return m.slice(0,5).join(', ')+(m.length>5?'…':'')}
A.degage=x=>{const[id,d,s]=x.split('|');dg={id:nid(id),k:d?d+'|'+s:'',sel:{}};feuille(ficheDegage)}
function ficheDegage(){const r=R.get(dg.id),c=cfg();if(!r)return ['Je n’en veux pas','<p>Cette recette n’existe plus.</p>']
const vus=new Set(),ing=r.items.filter(i=>!vus.has(i.n)&&vus.add(i.n)).sort((a,b)=>c.basiques.includes(a.n)-c.basiques.includes(b.n)),deja=n=>c.ex.some(t=>t===n||famillesDe(n).includes(t))
const L=[...new Set(Object.values(dg.sel))]
let pied=''
if(L.length){const avant=autorisees(c,999),perd=avant.filter(r=>L.some(t=>contient(r,t))).length,rp=aVenir(r=>L.some(t=>contient(r,t)))
pied=`<div class="foot col"><p><b>${esc(liste2(L.map(nomGout)))}</b> : ${nbR(perd)} en moins, il en reste ${(avant.length-perd).toLocaleString('fr-FR')}.${rp.length?` ${rp.length>1?`${rp.length} repas prévus seront remplacés`:'Un repas prévu sera remplacé'} (${esc(rp.slice(0,3).map(x=>quand(x).toLowerCase()).join(', '))}${rp.length>3?'…':''}).`:''}</p>${B(ic('ban')+'Bloquer partout','dgOK','','go wide')}</div>`}
return ['Je n’en veux pas',`<div class="qui">${dessin(r)}<b>${esc(r.name)}</b></div>
<section><h2>À cause d’un aliment ?</h2><p class="sub" style="margin-top:6px">Touchez ce qui ne passe pas. Il disparaît des idées, des menus et des courses.</p>
<div class="chips tas">${ing.map(i=>deja(i.n)?`<span class="deja">${esc(nomNu(i))}, déjà bloqué</span>`:B(esc(nomNu(i)),'dgIng',i.n,'non',`aria-pressed="${i.n in dg.sel}"`)).join('')}</div></section>
${Object.entries(dg.sel).map(([n,v])=>{const po=portees(n);return po.length<2?'':`<section class="panel"><h3>${esc(nomNu({n}))} : jusqu’où ?</h3><div class="portees" role="radiogroup" aria-label="Étendue du blocage">${po.map(p=>B(`<span class="grow">${p===n?esc(nomNu({n}))+' seulement':esc(p)}${p===n?'':`<small>aussi ${esc(exemples(p,n))}</small>`}</span><small>${nbR(nbAvec(p))}</small>`,'dgPor',n+'|'+p,'',`role="radio" aria-checked="${p===v}"`)).join('')}</div></section>`}).join('')}
${L.length?'':`<section><h2>Ou juste ce plat</h2><div class="stack" style="--g:8px;margin-top:12px">${dg.k?B(ic('swap')+'<span class="grow">Pas cette fois<small>Un autre plat prend sa place</small></span>','dgPlat','0','pick wide'):''}${B(ic('ban')+'<span class="grow">Plus jamais ce plat<small>Il sort des idées et des menus prévus</small></span>','dgPlat','1','pick wide')}</div></section>`}${pied}`]}
A.dgIng=n=>{n in dg.sel?delete dg.sel[n]:dg.sel[n]=porteeParDefaut(n);majFeuille()}
A.dgPor=x=>{const i=x.indexOf('|');dg.sel[x.slice(0,i)]=x.slice(i+1);majFeuille()}
// Revient à la fiche d'où l'on vient si elle a encore un sens, sinon à la page.
function finDegage(){pile.pop();while(pile.length&&!pile.at(-1).reste)pile.pop();pile.length?majFeuille(true):ferme()}
// Bloque des aliments et remplace aussitôt les repas prévus qui en contiennent.
function bloquer(L){let v;idees=null;const u=act(()=>{for(const t of L)setGout(t,-1);v=remplacer(aVenir(r=>L.some(t=>contient(r,t))))});return [u,['Bloqué partout : '+liste2(L.map(nomGout)),bilanR(v)].filter(Boolean).join('. ')]}
A.dgOK=()=>{const[u,m]=bloquer([...new Set(Object.values(dg.sel))]);finDegage();toast(m,u)}
A.dgPlat=x=>{const{id,k}=dg;let v;const u=act(()=>{if(x==='1'){setInfo(id,{hidden:true,fav:false});v=remplacer(aVenir((r,m)=>m.id===id))}else{const{d,s}=sl(k);v=remplacer([{d,s,m:repas(d,s)}])}})
const n=k&&repas(...Object.values(sl(k)));finDegage();toast(estPlat(n)&&n.id!==id?'À la place : '+R.get(n.id).name:x==='1'?'Ce plat ne sera plus proposé':bilanR(v),u)}
// Choisir ou changer un plat
A.changer=k=>{const{d,s}=sl(k),act0=repas(d,s),L=suggestions(d,s,10,act0?[act0.id]:[]);let q=''
A._listeQ=v=>{q=v;$('choix').innerHTML=liste()}
const lig=r=>`<div class="row" style="gap:4px">${B(dessin(r)+`<span class="grow">${esc(r.name)}<small>${r.time} min · ${eur(prix(r,1))} / pers.${info(r.id).fav?' · favori':''}</small></span>`,'mettre',k+'|'+r.id,'pick grow')}${IB('ban','degage',r.id,'Je n’en veux pas : '+r.name,'ghost')}</div>`
const liste=()=>{const c=cfg(),T=q?cherche(q):[],ok=(q?T:L.filter(r=>!info(r.id).hidden)).filter(r=>!interdit(r,c)),ko=q?T.filter(r=>interdit(r,c)).length:0
return `<div class="stack" style="--g:8px">${ok.slice(0,40).map(lig).join('')||(ko?'':'<p>Aucune recette trouvée. Essayez un mot plus court.</p>')}${ko?`<p class="sub">${nbR(ko)} de plus, avec un aliment que vous avez bloqué.</p>`:''}</div>`}
reste(()=>[quand({d,s}).replace(/^./,c=>c.toUpperCase())+' · '+fdate(d),`<div class="search">${ic('loupe')}<input id="qChoix" type="search" placeholder="Une envie ? Plat ou ingrédient" data-live="_listeQ" value="${esc(q)}" aria-label="Rechercher un plat"></div>
<div class="row wrap">${B('Restes','mettre',k+'|rest')}${B('Dehors ou libre','mettre',k+'|free')}${B(ic('swap')+'Autres idées','changerEncore',k)}</div><div id="choix">${liste()}</div>`])}
A.changerEncore=k=>{pile.pop();A.changer(k)}
A.mettre=x=>{const[d,s,id]=x.split('|'),n=nid(id),r=R.get(n),old=repas(d,+s),wish=!!$('qChoix')?.value
const u=act(()=>put(mk(d,+s),r?{id:n,p:old?.p||cfg().people,lock:wish,wish,...(interdit(r,cfg())?{ok:true}:{})}:{id:n}));ferme();toast(r?'C’est au menu':'Noté',u)}
A.placer=id=>feuille(()=>{const t=today(),L=[];for(let n=0;n<14;n++)for(const s of[0,1]){const d=plus(t,n),m=repas(d,s);if(m?.done)continue;L.push(B(`<span class="grow">${JOURS[(jour(d).getDay()+6)%7]} ${s?'soir':'midi'}, ${fdate(d)}<small>${m?'Remplace : '+esc(titre(m)):'Libre'}</small></span>`,'mettre',d+'|'+s+'|'+id,'pick wide'))}
return ['Pour quel repas ?',`<div class="two">${L.join('')}</div>`]})
A.deplacer=k=>{const{d,s}=sl(k),l=lundi(d);feuille(()=>['Déplacer vers',`<p class="sub">Si le créneau est occupé, les deux repas sont échangés.</p><div class="two">${[...Array(14).keys()].map(i=>{const e=plus(l,i>>1),z=i%2,m=repas(e,z);return e===d&&z===s||e<today()?'':B(`<span class="grow">${JOURS[i>>1]} ${z?'soir':'midi'}<small>${m?esc(titre(m)):'Libre'}</small></span>`,'echange',k+'|'+e+'|'+z,'pick wide')}).join('')}</div>`])}
A.echange=x=>{const[a,s,b,z]=x.split('|'),m=repas(a,+s),n=repas(b,+z);ferme();toast('Repas déplacé',act(()=>{put(mk(b,+z),m);put(mk(a,+s),n||null)}))}
A.restes=k=>{const{d,s}=sl(k);feuille(()=>['Prévoir des restes',`<p>On cuisine en double et l’autre repas est déjà prêt. Les courses suivent.</p><div class="two">${[1,2,3,4,5].map(n=>{const e=plus(d,(s+n)>>1),z=(s+n)%2,m=repas(e,z);return B(`<span class="grow">${JOURS[(jour(e).getDay()+6)%7]} ${z?'soir':'midi'}<small>${m?'Remplace : '+esc(titre(m)):'Libre'}</small></span>`,'restesOK',k+'|'+e+'|'+z,'pick wide',m?.lock||m?.done?'disabled':'')}).join('')}</div>`])}
A.restesOK=x=>{const[d,s,e,z]=x.split('|'),m=repas(d,+s);ferme();toast('Quantités doublées, restes prévus',act(()=>{put(mk(d,+s),{...m,p:m.p*2});put(mk(e,+z),{id:'rest',of:m.id})}))}

/* ---------- Recettes ---------- */
function cherche(q){const{avec,sans}=lireRecherche(q),w=norm(avec).split(/[\s,]+/).filter(Boolean).map(x=>x.length>3?x.replace(/[sx]$/,''):x);return [...R.values()].filter(r=>w.every(x=>r.search.includes(x))&&!sans.some(t=>contient(r,t))).sort((a,b)=>w.every(x=>norm(b.name).includes(x))-w.every(x=>norm(a.name).includes(x)))}
function resultats(){const f=filtre,c=cfg(),mois=new Date().getMonth()+1,noms=f.stock?nomsStock():null
let L=(f.q?cherche(f.q):[...R.values()]).filter(r=>(f.tout&&f.q||!interdit(r,c))&&(!info(r.id).hidden||f.q)&&(!f.max||r.time<=f.max)&&(!f.cat||r.cat===f.cat)&&(!f.type||r.type===f.type)&&(!f.fav||info(r.id).fav)&&(!f.perso||r.perso)&&(!f.saison||saisonOK(r,mois)===1)&&(!f.four||!r.four))
if(noms){L=L.map(r=>[r,correspond(r,noms,c.basiques)]).filter(x=>x[1].ok).sort((a,b)=>(b[1].part+b[1].urg*.25)-(a[1].part+a[1].urg*.25)).map(x=>x[0])}
else if(f.tri==='prix')L.sort((a,b)=>prix(a,4)-prix(b,4));else if(f.tri==='temps')L.sort((a,b)=>a.time-b.time);else if(f.tri==='nom')L.sort((a,b)=>a.name.localeCompare(b.name,'fr'));else if(f.tri==='note')L.sort((a,b)=>(info(b.id).stars||0)-(info(a.id).stars||0))
else if(!f.q){if(!idees){const x=contexte(today());idees=new Map([...R.values()].map(r=>[r.id,note(r,x,c)]))}
L.sort((a,b)=>(idees.get(b.id)??9)-(idees.get(a.id)??9));const n=new Map();L=L.map((r,i)=>{const k=famille(r),v=n.get(k)||0;n.set(k,v+1);return [r,i+v*60]}).sort((a,b)=>a[1]-b[1]).map(x=>x[0])}
return L}
function carte(r,noms){const c=cfg(),m=noms&&correspond(r,noms,c.basiques),ko=interdit(r,c)?raisons(r,c):info(r.id).hidden?['plat dégagé']:[];return `<div class="carte">`+B(dessin(r)+(info(r.id).fav?`<span class="fav">${ic('coeur')}</span>`:'')+`<span>${esc(r.name)}</span><small>${r.time} min · ${eur(prix(r,1))} / pers.${info(r.id).stars?' · '+info(r.id).stars+'/5':''}</small>${m?`<em>${m.ok} sur ${m.n} déjà là</em>`:''}${ko.length?`<small class="ko">Bloqué : ${esc(ko.map(nomGout).join(', ').toLowerCase())}</small>`:''}`,'recette',r.id,'dish')+(ko.length?'':IB('ban','degage',r.id,'Je n’en veux pas : '+r.name,'ghost jeter'))+'</div>'}
function grille(){const f=filtre,c=cfg(),L=resultats(),noms=f.stock?nomsStock():null,ko=f.q&&!f.tout?cherche(f.q).filter(r=>interdit(r,c)):[],sans=f.q?lireRecherche(f.q).sans.filter(t=>!c.ex.includes(t)):[]
const pq=[...new Set(ko.flatMap(r=>raisons(r,c)))]
const cache=ko.length?`<div class="panel row wrap" style="margin-top:14px"><p style="flex:1 0 100%">${ko.length>1?nbR(ko.length)+' cachées':'Une recette cachée'} à cause de vos blocages : ${esc(pq.slice(0,3).map(nomGout).join(', ').toLowerCase())}${pq.length>3?'…':''}.</p>${B('Voir quand même','voirTout')}${B('Mes blocages','bloques','','ghost')}</div>`:''
return `<p class="sub" style="margin-top:12px">${nbR(L.length)}${f.tout&&f.q?', blocages ignorés':c.ex.length?', sans '+esc(c.ex.slice(0,2).map(nomGout).join(', ').toLowerCase())+(c.ex.length>2?` et ${c.ex.length-2} autre${s1(c.ex.length-2)}`:''):''}</p>
${sans.length&&sans.length<4?`<div class="row wrap" style="margin-top:6px">${sans.map(t=>B(ic('ban')+'Bloquer partout : '+esc(nomGout(t)),'gout',t+'|-1')).join('')}</div>`:''}${L.length?'':cache}
<div class="cards">${L.slice(0,f.n).map(r=>carte(r,noms)).join('')}</div>${L.length>f.n?`<div style="margin-top:16px">${B('Voir plus de recettes','plusR','','wide')}</div>`:''}${L.length?cache:''}${!L.length&&!ko.length?`<div class="panel" style="margin-top:14px"><p>${f.stock&&!stock().length?'Votre stock est vide. Ajoutez ce que vous avez dans l’onglet Stock.':'Aucune recette ne correspond à ces filtres.'}</p>${B('Enlever les filtres','raz','','wide','style="margin-top:12px"')}</div>`:''}`}
A.voirTout=()=>{filtre.tout=true;majG()}
VUE.recettes=()=>{const f=filtre,ch=(l,k,v)=>B(l,'filtre',k+':'+v,'',`aria-pressed="${f[k]==v&&!!v}"`)
return titreP('Recettes',IB('plus','nouvelle','','Ajouter ma recette'))+`<div class="search">${ic('loupe')}<input id="q" type="search" placeholder="Poulet, courgette sans tomate…" value="${esc(f.q)}" data-live="_q" aria-label="Rechercher une recette" autocomplete="off"></div>
<div class="chips">${B(ic('ban')+'Bloqués'+(cfg().ex.length?' · '+cfg().ex.length:''),'bloques')}${ch('Avec mon stock','stock',1)}${ch('20 min max','max',20)}${ch('30 min max','max',30)}${ch('De saison','saison',1)}${ch('Favoris','fav',1)}${Object.entries(CAT).map(([k,l])=>ch(l,'cat',k)).join('')}${ch('Soupes','type','soupe')}${ch('Salades','type','salade')}${ch('Pâtes','type','pates')}${ch('Sans four','four',1)}${ch('Mes recettes','perso',1)}
<select id="tri" aria-label="Trier" data-tri>${[['idee','Trier : idées du moment'],['temps','Trier : plus rapides'],['prix','Trier : moins chères'],['note','Trier : mieux notées'],['nom','Trier : A à Z']].map(([v,l])=>`<option value="${v}" ${f.tri===v?'selected':''}>${l}</option>`).join('')}</select></div><div id="grille">${grille()}</div>`}
const majG=()=>{$('grille').innerHTML=grille()}
A._q=v=>{filtre.q=v;filtre.n=30;filtre.tout=false;majG()}
A.filtre=x=>{const[k,v]=x.split(':');filtre[k]=filtre[k]==v?'':(isNaN(v)?v:+v);filtre.n=30;const s=document.querySelector('.chips').scrollLeft;rendre();document.querySelector('.chips').scrollLeft=s}
A.plusR=()=>{filtre.n+=30;majG()}
A.raz=()=>{filtre={q:'',tri:'idee',max:0,cat:'',type:'',n:30};rendre()}
A.cuisineStock=()=>{ferme();A.raz();filtre.stock=1;va('recettes')}

// Recettes personnelles : saisie libre ou texte collé.
let brouillon=null
function formR(){const b=brouillon;return [b.id?'Modifier la recette':'Ajouter ma recette',`<form id="fR" class="stack">${b.id?'':`<details><summary>Coller une recette trouvée ailleurs</summary><textarea id="colle" placeholder="Collez le texte complet : titre, ingrédients, étapes"></textarea>${B('Remplir la fiche avec ce texte','analyse','','wide','style="margin-top:8px"')}</details>`}
<label class="f">Nom du plat<input id="rN" name="name" required maxlength="120" value="${esc(b.name)}"></label><div class="two"><label class="f">Durée totale (min)<input id="rT" name="time" type="number" min="1" max="600" required value="${esc(b.time)}"></label><label class="f">Pour combien ?<input id="rP" name="p" type="number" min="1" max="30" required value="${esc(b.p)}"></label></div>
<label class="f">Ingrédients, un par ligne<textarea id="rI" name="items" required style="height:190px" placeholder="400 g poulet&#10;2 courgettes&#10;20 cl crème&#10;1 c. à s. huile d’olive">${esc(b.items)}</textarea></label>
<label class="f">Étapes, une par ligne<textarea id="rS" name="steps" required style="height:190px" placeholder="Écrivez les durées (« 10 min ») : elles deviennent des minuteurs">${esc(b.steps)}</textarea></label><p id="rE" role="alert"></p><div class="foot"><button class="go">Enregistrer</button></div></form>`]}
const VIDE={name:'',time:30,p:4,items:'',steps:''}
A.nouvelle=()=>{if(!brouillon||brouillon.id){try{brouillon=JSON.parse(localStorage.getItem('atable.brouillon'))}catch{}brouillon=brouillon&&!brouillon.id?brouillon:{...VIDE}}feuille(formR)}
A.editer=id=>{const r=R.get(id);brouillon={id,name:r.name,time:r.time,p:4,items:get('my:'+id).items.map(i=>i.q+(i.u==='pièce'?' ':' '+i.u+' ')+i.n).join('\n'),steps:r.steps.join('\n')};feuille(formR)}
A.supprPerso=id=>feuille(()=>['Supprimer cette recette ?',`<p>« ${esc(R.get(id)?.name)} » sera retirée de vos recettes et des menus.</p>${B('Supprimer','supprOK',id,'go wide')}`])
A.supprOK=id=>{ferme();const u=act(()=>{put('my:'+id,null);chargePerso()});toast('Recette supprimée',()=>{u();chargePerso();rendre()})}
A.analyse=()=>{const L=$('colle').value.split('\n').map(s=>s.trim()).filter(Boolean);if(!L.length)return
const iI=L.findIndex(l=>/^ingr[eé]dients?\b/i.test(l)&&l.length<60),iS=L.findIndex((l,i)=>i>iI&&/^(pr[eé]paration|[eé]tapes?|r[eé]alisation|instructions?)\b(?!.*\d+ ?min)/i.test(l)&&l.length<40)
const est=l=>/^[\-•*·]?\s*(\d|½|¼|¾|une?\s)/i.test(l)&&l.length<70&&!/^\d+[.)]\s/.test(l)
let it,st;if(iI>=0){const f=iS>iI?iS:L.findIndex((l,i)=>i>iI+1&&l.length>75);it=L.slice(iI+1,f>0?f:undefined);st=f>0?L.slice(iS>iI?f+1:f):[]}else{it=L.slice(1).filter(est);st=L.slice(1).filter(l=>!est(l)&&l.length>25)}
const tx=L.join(' '),tm=[...tx.matchAll(/(?:temps total|pr[eé]paration|cuisson|dur[eé]e)\s*:?\s*(?:(\d+)\s*h)?\s*(\d+)?\s*(?:min|h)?/gi)].map(m=>(+m[1]||0)*60+(+m[2]||0)).filter(Boolean)
brouillon={name:L[0].slice(0,120),time:/temps total/i.test(tx)?tm[0]||30:Math.min(600,tm.slice(0,2).reduce((a,b)=>a+b,0)||30),p:+(tx.match(/(\d+)\s*(?:personnes|pers\b|parts|portions)/i)?.[1])||4,items:it.join('\n'),steps:st.map(s=>s.replace(/^(\d+[.)]|[eé]tape \d+\s*:?)\s*/i,'')).filter(Boolean).join('\n')};majFeuille(true);$('rE').textContent='Vérifiez les quantités avant d’enregistrer.'}

/* ---------- Courses ---------- */
let voirTout=false
VUE.courses=()=>{const L=courses(),X=all('x:').map(([id,v])=>({id,...v})),buy=L.filter(x=>!x.basique&&x.left),fait=buy.filter(x=>x.fait).length+X.filter(x=>x.ok).length,tot=buy.length+X.length,bas=L.filter(x=>x.basique&&x.left),la=L.filter(x=>!x.left)
const cu=buy.reduce((s,x)=>s+cout(x,x.left),0)
const li=x=>`<label class="art-l"><input type="checkbox" data-chk="${esc(x.key)}" ${x.fait?'checked':''}><span>${esc(nomNu(x))}<small>${esc(x.pour.slice(0,2).map(id=>R.get(id).name.split(/ · |, /)[0]).join(', '))}${x.pour.length>2?' et '+(x.pour.length-2)+' autre'+(x.pour.length>3?'s':''):''}${x.have?' · déjà '+qte(x.have,x.u):''}</small></span><b>${qteC(x.left,x)}${x.paquets?`<small>${x.paquets} × ${qte(x.pk,x.u)}</small>`:''}</b></label>`
const ray=RAYONS.map(g=>{const a=buy.filter(x=>x.rayon===g&&!(ui.masque&&x.fait)),b=X.filter(x=>x.rayon===g&&!(ui.masque&&x.ok));return a.length+b.length?`<h3>${g}</h3>`+a.map(li).join('')+b.map(x=>`<label class="art-l"><input type="checkbox" data-xchk="${x.id}" ${x.ok?'checked':''}><span>${esc(x.n)}</span><b>${esc(x.q||'')}</b>${IB('x','supX',x.id,'Retirer '+x.n,'ghost')}</label>`).join(''):''}).join('')
return titreP('Courses')+`<div class="seg">${[['sem','Jusqu’à dimanche'],['7','7 jours'],['14','14 jours'],['28','4 semaines']].map(([k,l])=>B(l,'range',k,'',`aria-pressed="${ui.range===k}"`)).join('')}</div>
<div class="panel stack" style="margin-top:14px"><div class="row between"><h2>${tot?`${fait} sur ${tot} dans le panier`:'Rien à acheter'}</h2><b>≈ ${eur(cu,0)}</b></div><div class="bar"><i style="width:${tot?fait/tot*100:0}%"></i></div>
<form id="fX" class="row"><input id="xN" name="n" placeholder="Ajouter : lait, éponges, 2 baguettes…" maxlength="80" required aria-label="Ajouter un article"><button class="ico on" aria-label="Ajouter">${ic('plus')}</button></form>
<div class="row wrap">${B(ui.masque?'Montrer les cochés':'Cacher les cochés','masque','','grow')}${B('Copier la liste','copieC','','grow')}${fait?B('Ranger au stock','ranger','','go grow'):''}</div></div>
<div class="shop">${ray||(tot?'<p style="margin-top:18px">Tout est coché. Touchez « Ranger au stock » une fois rentré.</p>':'<p style="margin-top:18px">Planifiez des repas : la liste se remplit toute seule.</p>')}
${bas.length?`<details style="margin-top:18px"><summary>${bas.length} basique${bas.length>1?'s':''} à vérifier dans le placard</summary>${bas.map(li).join('')}</details>`:''}
${la.length?`<details><summary>${la.length} ingrédient${la.length>1?'s':''} déjà en stock</summary><div class="lines">${la.map(x=>`<div><span class="grow">${esc(x.n)}</span><small>besoin de ${qte(x.need,x.u)}, vous avez ${qte(x.have,x.u)}</small></div>`).join('')}</div></details>`:''}</div>`}
A.range=r=>{ui.range=r;saveUI();rendre()};A.masque=()=>{ui.masque=!ui.masque;saveUI();rendre()}
A.supX=id=>toast('Article retiré',act(()=>put('x:'+id,null)))
A.copieC=()=>{const L=courses().filter(x=>x.left&&!x.fait&&!x.basique),X=all('x:').filter(x=>!x[1].ok);copie('Courses jusqu’au '+fdate(finPeriode())+'\n'+RAYONS.map(g=>{const a=[...L.filter(x=>x.rayon===g).map(x=>'- '+nomNu(x)+' : '+qteC(x.left,x)),...X.filter(x=>x[1].rayon===g).map(x=>'- '+x[1].n+(x[1].q?' : '+x[1].q:''))];return a.length?'\n'+g+'\n'+a.join('\n')+'\n':''}).join(''),'Liste copiée, prête à envoyer')}
A.ranger=()=>feuille(()=>{const L=courses().filter(x=>x.fait);return ['Ranger les courses',`<p>${L.length} ingrédient${L.length>1?'s':''} coché${L.length>1?'s':''} ${L.length>1?'passent':'passe'} dans votre stock, avec une date limite estimée que vous pourrez corriger. Les articles ajoutés à la main sont retirés de la liste.</p>
<form id="fTicket" class="stack"><label class="f">Montant du ticket (facultatif)<input id="tk" name="t" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Ex. 84,50"></label><p class="sub">Il s’ajoute aux dépenses réelles de la semaine et s’affiche dans les prévisions.</p><button class="go wide">Ranger au stock</button></form>`]})
function ranger(ticket){for(const x of courses().filter(x=>x.fait)){const q=x.paquets?x.paquets*x.pk:x.left,g=garde(x.n);put('stk:'+uid(),{n:x.n,u:x.u,q,loc:g&&!/^(oignon|ail\b|echalote|pomme de terre|patate|banane|pain|baguette|courge|potimarron)/.test(norm(x.n))?'frigo':'placard',d:g?plus(today(),g):'',est:!!g});put(x.k,null)}
for(const[id,v]of all('x:'))if(v.ok)put('x:'+id,null)
if(ticket>0){const l=lundi(today()),w=get('sem:'+l,{});put('sem:'+l,{...w,spent:Math.round(((w.spent||0)+ticket)*100)/100})}}

/* ---------- Stock ---------- */
const LOC={frigo:'Réfrigérateur',congel:'Congélateur',placard:'Placard'}
VUE.stock=()=>{const S=stock(),t=today(),noms=nomsStock(),c=cfg()
const L=S.length?[...R.values()].filter(r=>!interdit(r,c)&&!info(r.id).hidden).map(r=>[r,correspond(r,noms,c.basiques)]).filter(x=>x[1].ok>1||x[1].urg).sort((a,b)=>(b[1].part+b[1].urg*.3)-(a[1].part+a[1].urg*.3)).map(x=>x[0]).filter((r,i,a)=>a.findIndex(z=>famille(z)===famille(r))===i).slice(0,5):[]
const badge=s=>{if(!s.d)return '';if(s.loc==='congel')return '';const j=ecart(t,s.d);return `<span class="badge ${j<0?'red':j<=2?'mid':''}">${j<0?'dépassé':j===0?'aujourd’hui':j===1?'demain':j<=10?j+' jours':fdate(s.d)}</span>`}
return titreP('Stock')+`<form id="fS" class="panel stack"><label class="f">J’ai à la maison<input id="sN" name="n" list="ings" placeholder="400 g poulet, 3 courgettes…" required maxlength="90" autocomplete="off"></label><datalist id="ings">${[...new Set([...ING.values()].map(i=>i.n))].sort((a,b)=>a.localeCompare(b,'fr')).map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
<div class="row"><select id="sL" name="loc" aria-label="Où ?" class="grow">${Object.entries(LOC).map(([k,l])=>`<option value="${k}" ${ui.loc===k?'selected':''}>${l}</option>`).join('')}</select><button class="on">${ic('plus')}Ajouter</button></div></form>
${L.length?`<section style="margin-top:20px"><div class="row between"><h2>À cuisiner avec ça</h2>${B('Tout voir','cuisineStock','','ghost')}</div><div class="cards">${L.map(r=>carte(r,noms)).join('')}</div></section>`:''}
<div class="duo" style="margin-top:18px">${Object.entries(LOC).map(([k,l])=>{const a=S.filter(s=>s.loc===k).sort((x,y)=>(x.d||'9')<(y.d||'9')?-1:1);return `<section class="panel"><h2>${l}</h2><div class="lines">${a.map(s=>B(`<span class="grow">${esc(s.n)}<br><small>${qte(s.q,s.u)}${s.est&&s.loc!=='congel'?' · date estimée':''}</small></span>${badge(s)}`,'stk',s.id)).join('')||'<p class="sub" style="padding-top:10px">Vide pour l’instant.</p>'}</div></section>`}).join('')}</div>
<p class="sub" style="margin-top:14px">Quand vous terminez une recette, les quantités utilisées sont retirées toutes seules. La date écrite sur l’emballage reste la référence.</p>`}
A.stk=id=>feuille(()=>{const s=get('stk:'+id);if(!s)return ['Stock','<p>Cet article n’est plus en stock.</p>']
return [esc(s.n),`<form id="fE" data-id="${id}" class="stack"><div class="two"><label class="f">Quantité (${s.u})<input id="eQ" name="q" type="number" step="any" min="0" inputmode="decimal" value="${s.q}"></label><label class="f">À finir avant le<input id="eD" name="d" type="date" value="${esc(s.d||'')}"></label></div>
<label class="f">Rangé dans<select id="eL" name="loc">${Object.entries(LOC).map(([k,l])=>`<option value="${k}" ${s.loc===k?'selected':''}>${l}</option>`).join('')}</select></label><button class="go wide">Enregistrer</button></form>${B('Terminé, retirer du stock','stkFini',id,'wide')}${B('Recettes avec cet ingrédient','rechIng',s.n,'ghost wide')}`]})
A.stkFini=id=>{ferme();toast('Retiré du stock',act(()=>put('stk:'+id,null)))}
A.rechIng=n=>{ferme();A.raz();filtre.q=n.replace(/ \(.*/,'');va('recettes')}

/* ---------- Réglages ---------- */
A.reglages=()=>feuille(()=>{const c=cfg(),ex=exclus(c),ai=Object.keys(c.taste).filter(k=>c.taste[k]===1),ca=[...R.keys()].filter(id=>info(id).hidden)
return ['Réglages',`<div class="seg">${B('Sombre','mode','sombre','',`aria-pressed="${ui.mode!=='clair'}"`)}${B('Clair','mode','clair','',`aria-pressed="${ui.mode==='clair'}"`)}</div>
<section class="panel stack"><h2>Nos repas</h2><div class="row between"><b>Personnes à table</b>${pas(c.people,'cfgN','people|1|1|20','Personnes')}</div>
<div class="slots"><small>Repas prévus</small><small style="text-align:center">Midi</small><small style="text-align:center">Soir</small>${JOURS.map((j,i)=>`<b>${j}</b>`+[0,1].map(s=>B(c.slots.includes(i*2+s)?ic('ok'):'–','slot',i*2+s,c.slots.includes(i*2+s)?'on':'',`aria-pressed="${c.slots.includes(i*2+s)}" aria-label="${j} ${s?'soir':'midi'}"`)).join('')).join('')}</div>
<div class="two"><label class="f">Midi<input id="cL" type="time" data-cfg="lunch" value="${c.lunch}"></label><label class="f">Soir<input id="cD" type="time" data-cfg="dinner" value="${c.dinner}"></label>
<label class="f">Max en semaine<select id="cT" data-cfg="time">${[15,20,25,30,35,40,45,60].map(t=>`<option value="${t}" ${c.time===t?'selected':''}>${t} min</option>`).join('')}</select></label><label class="f">Max le week-end<select id="cW" data-cfg="timeWe">${[20,30,35,45,60,90,180].map(t=>`<option value="${t}" ${c.timeWe===t?'selected':''}>${t} min</option>`).join('')}</select></label></div></section>
<section class="panel stack"><h2>Équilibre et budget</h2><div class="row between"><span class="grow"><b>Repas végétariens</b><br><small>au moins, par semaine</small></span>${pas(c.veg,'cfgN','veg|1|0|14','Repas végétariens')}</div><div class="row between"><span class="grow"><b>Repas de poisson</b><br><small>au moins, par semaine</small></span>${pas(c.fish,'cfgN','fish|1|0|14','Repas de poisson')}</div>
<label class="row between"><span class="grow"><b>Privilégier la saison</b></span><input type="checkbox" id="cS" data-cfg="season" ${c.season?'checked':''}></label>
<label class="f">Budget par semaine en euros<input id="cB" type="number" inputmode="decimal" min="0" data-cfg="budget" value="${c.budget||''}" placeholder="Pas de limite"></label>${B('Modifier les prix des ingrédients','prixS','','wide')}</section>
<section class="panel stack"><h2>Ce qu’on ne veut pas</h2><p>${ex.length?'Jamais : '+esc(ex.map(nomGout).join(', '))+'.':'Aucun aliment bloqué.'}${ca.length?` ${ca.length} plat${s1(ca.length)} dégagé${s1(ca.length)}.`:''}${ai.length?' On adore : '+esc(ai.join(', '))+'.':''}</p>${B(ic('ban')+'Gérer les blocages','bloques','','wide')}${B('Basiques toujours au placard','basiques','','wide')}</section>
<section class="panel stack"><h2>Téléphone et ordinateur</h2><p>${Sync.etat()}</p>${B('Passer mes données sur un autre appareil','transfert','','wide')}</section>
${B('Aide-mémoire de cuisine','memo','','wide')}`]})
A.mode=m=>{ui.mode=m;document.documentElement.dataset.mode=m;document.querySelector('meta[name=theme-color]').content=m==='clair'?'#d3dfc6':'#12211c';saveUI();majFeuille()}
A.cfgN=x=>{const[k,,mi,mx,n]=x.split('|');act(()=>setCfg({[k]:Math.max(+mi,Math.min(+mx,cfg()[k]+ +n))}))}
A.slot=i=>act(()=>{const s=cfg().slots;setCfg({slots:s.includes(+i)?s.filter(x=>x!==+i):[...s,+i].sort((a,b)=>a-b)})})
A.gout=x=>{const i=x.lastIndexOf('|'),n=x.slice(0,i),v=+x.slice(i+1);idees=null
if(v===-1){const[u,m]=bloquer([n]);if(pile.at(-1)?.n==='bloques'&&qG){qG='';majFeuille()}toast(m,u);return}
const etait=cfg().taste[n],u=act(()=>setGout(n,v));if(etait===-1&&!v)toast('Débloqué : '+nomGout(n),u)}
const IDEES=['Champignons','Olives','Fruits de mer','Coriandre','Fruits (sucré-salé)','Choux','Boudin et andouillette','Fromages bleus','Aubergine','Piment et harissa','Coco','Endive']
// Aliments et familles correspondant à une saisie : ceux dont le nom commence pareil d'abord.
function alimentsPour(v){const q=racine(v);if(!q)return []
return [...new Set([...Object.keys(FAMILLES),...Object.keys(GROUPES),...nomsIng()])].map(n=>{const k=racine(n),e=(FAMILLES[n]||GROUPES[n])&&membres(n).some(m=>(' '+racine(m)).includes(' '+q));return [n,k.startsWith(q)?0:(' '+k).includes(' '+q)?1:e?2:k.includes(q)?3:9]}).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]||nbAvec(b[0])-nbAvec(a[0])).map(x=>x[0])}
let qG=''
const ligneB=n=>{const v=cfg().taste[n]||0,f=FAMILLES[n]||GROUPES[n];return `<div><span class="grow">${esc(nomGout(n))}<br><small>${nbR(nbAvec(n))}${f&&membres(n).length>1?' · '+esc(exemples(n)):''}</small></span>${v===-1?'':IB('coeur','gout',n+'|'+(v===1?0:1),v===1?'Ne plus favoriser '+n:'On adore '+n,v===1?'on':'ghost')}${B(v===-1?'Débloquer':'Bloquer','gout',n+'|'+(v===-1?0:-1),v===-1?'go':'')}</div>`}
function corpsB(){const c=cfg()
if(qG.trim()){const L=alimentsPour(qG).slice(0,30),mot='mot:'+qG.trim().toLowerCase().replace(/[|<>"]/g,'').slice(0,40);return `<div class="lines">${L.map(ligneB).join('')}</div>${L.length?'':`<p>Aucun aliment du catalogue ne porte ce nom.</p>${qG.trim().length>2?B(ic('ban')+'Bloquer '+esc(nomGout(mot))+' quand même','gout',mot+'|-1','wide')+'<p class="sub">Utile pour vos propres recettes.</p>':''}`}`}
const ai=Object.keys(c.taste).filter(k=>c.taste[k]===1),ca=[...R.keys()].filter(id=>info(id).hidden),tot=autorisees(c,999).length,vite=autorisees(c,c.time).length,id=IDEES.filter(t=>!c.taste[t])
return `<section class="panel"><h2>${c.ex.length?'Bloqués partout':'Rien n’est bloqué'}</h2>${c.ex.length?`<div class="chips tas">${c.ex.map(t=>B(esc(nomGout(t))+ic('x'),'gout',t+'|0','bl',`aria-label="Débloquer ${esc(nomGout(t))}"`)).join('')}</div>`:'<p class="sub" style="margin-top:8px">Cherchez un aliment, ou touchez une idée ci-dessous.</p>'}
<p style="margin-top:14px"><b>${tot.toLocaleString('fr-FR')}</b> recettes possibles sur ${R.size.toLocaleString('fr-FR')}, dont <b>${vite.toLocaleString('fr-FR')}</b> en ${c.time} min ou moins.${vite<60?' C’est peu pour varier : débloquez un aliment ou allongez le temps en semaine.':''}</p></section>
<section><h3>Idées rapides</h3><div class="chips tas">${id.map(t=>B(esc(t),'gout',t+'|-1')).join('')}</div></section>
${ca.length?`<section class="panel"><h2>Plats dégagés</h2><div class="lines">${ca.map(i=>`<div><span class="grow">${esc(R.get(i).name)}</span>${B('Remettre','cache',i)}</div>`).join('')}</div></section>`:''}
${ai.length?`<section class="panel"><h2>On adore</h2><div class="chips tas">${ai.map(t=>B(esc(t)+ic('x'),'gout',t+'|0','',`aria-label="Ne plus favoriser ${esc(t)}"`)).join('')}</div></section>`:''}
<p class="sub">Le blocage lit les ingrédients affichés, pas les traces. En cas d’allergie, vérifiez les étiquettes.</p>`}
A._qG=v=>{qG=v;$('lG').innerHTML=corpsB()}
A.bloques=()=>{qG='';const fn=()=>['Aliments bloqués',`<div class="search">${ic('loupe')}<input id="qG" type="search" data-live="_qG" value="${esc(qG)}" placeholder="Tomate, porc, coriandre…" aria-label="Chercher un aliment à bloquer" autocomplete="off"></div><div id="lG" class="stack">${corpsB()}</div>`];fn.n='bloques';fn.reste=1;feuille(fn)}
A.basiques=()=>feuille(()=>{const c=cfg(),L=[...new Set([...c.basiques,...BASIQUES,...[...ING.values()].filter(i=>i.rayon==='Épicerie').map(i=>i.n)])];return ['Basiques du placard',`<p class="sub">Cochés, ils n’encombrent pas la liste de courses : ils apparaissent à part, « à vérifier ».</p><div class="lines">${L.map(n=>`<label><span class="grow">${esc(n)}</span><input type="checkbox" data-bas="${esc(n)}" ${c.basiques.includes(n)?'checked':''}></label>`).join('')}</div>`]})
let qP='';const lignesP=()=>[...ING.values()].filter(i=>norm(i.n).includes(norm(qP))).sort((a,b)=>a.n.localeCompare(b.n,'fr')).slice(0,60).map(i=>`<label><span class="grow">${esc(i.n)}<br><small>€ par ${i.u==='g'?'kg':i.u==='ml'?'litre':'pièce'}</small></span><input style="width:110px" type="number" inputmode="decimal" min="0" step="0.01" data-prix="${esc(i.key)}" value="${taux(i)??''}"></label>`).join('')
A._qP=v=>{qP=v;$('lP').innerHTML=lignesP()}
A.prixS=()=>{qP='';feuille(()=>['Prix des ingrédients',`<p class="sub">Prix indicatifs. Corrigez ceux de votre magasin, videz la case pour revenir au prix de départ.</p><div class="search">${ic('loupe')}<input id="qP" type="search" data-live="_qP" value="${esc(qP)}" placeholder="Chercher un ingrédient" aria-label="Chercher un ingrédient"></div><div class="lines" id="lP">${lignesP()}</div>`])}
A.memo=()=>feuille(()=>{const T=(h,L)=>`<table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead>${L.map(l=>`<tr>${l.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</table>`
return ['Aide-mémoire',`<h2>Cuisson à cœur</h2>${T(['Aliment','Repère'],[['Volaille','74 °C, jus clair, plus de rose'],['Viande hachée','70 °C au centre'],['Porc','65 à 70 °C'],['Bœuf et agneau en pièce','50 °C saignant, 55 °C à point, 65 °C bien cuit'],['Poisson','60 °C, la chair se détache en lamelles'],['Œuf dans l’eau bouillante','3 min coque, 6 min mollet, 10 min dur']])}
<h2>Mesures</h2>${T(['Mesure','Équivalent'],[['1 c. à s.','3 c. à c., 15 ml, 10 g de farine, 12 g de sucre'],['1 c. à c.','5 ml, 5 g de sel fin'],['1 verre à eau','environ 20 cl'],['Riz par personne','60 à 70 g cru'],['Pâtes par personne','80 à 100 g crues'],['Semoule par personne','60 g crue'],['Légumes par personne','200 à 250 g']])}
<h2>Il me manque…</h2>${T(['À la place de','Essayez'],[['20 cl de crème','15 cl de lait + 40 g de fromage frais, ou crème de soja'],['1 œuf dans une pâte','50 g de compote ou 3 c. à s. de yaourt'],['100 g de beurre (cuisson)','80 g d’huile'],['Vin blanc','bouillon + un trait de citron'],['Chapelure','pain sec ou biscottes écrasés'],['Lait de coco','crème + une pincée de sucre'],['1 oignon','2 échalotes ou 1 blanc de poireau'],['Fécule de maïs, 1 c. à s.','2 c. à s. de farine']])}
<h2>Four</h2>${T(['Thermostat','Température'],[['5','150 °C'],['6','180 °C'],['7','210 °C'],['8','240 °C'],['Chaleur tournante','baisser de 20 °C environ']])}
<h2>Garder les restes</h2>${T(['Plat','Au frais'],[['Plats cuisinés','3 jours'],['Riz et pâtes cuits','2 jours, au frais moins de 2 h après cuisson'],['Viande hachée crue','le jour même'],['Poisson cru','1 à 2 jours'],['Soupe','3 jours']])}<p class="sub">Repères généraux. Un aliment décongelé ne se recongèle pas cru.</p>`]})

/* ---------- Passage d'un appareil à l'autre ---------- */
// Synchro facultative : un fichier dans un dépôt GitHub privé, lu et écrit avec une clé limitée à ce dépôt.
const b64=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)}
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)))
const Sync={actif:()=>!!(ui.sync?.repo&&ui.sync?.cle),occupe:false,err:'',t:0,
etat(){return this.actif()?(this.err?'Synchro en pause : '+esc(this.err):'Synchro automatique active'+(ui.sync.vu?', dernière à '+new Date(ui.sync.vu).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'')+'.'):'Vos données restent sur cet appareil. Vous pouvez les envoyer sur un autre, ou les garder synchronisées.'},
bientot(){if(!this.actif())return;clearTimeout(this.t);this.t=setTimeout(()=>this.va(),4000)},
async api(m,body){const r=await fetch('https://api.github.com/repos/'+ui.sync.repo+'/contents/a-table.json',{method:m,cache:'no-store',headers:{Authorization:'Bearer '+ui.sync.cle,Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});return r},
async lire(){const r=await this.api('GET');if(r.status===404)return [{},null]
if(!r.ok)throw Error(r.status===401?'la clé est refusée ou expirée':r.status===403?'accès refusé par GitHub':'GitHub répond '+r.status)
const j=await r.json();let c=j.content;if(!c&&j.size){const g=await fetch(j.git_url,{headers:{Authorization:'Bearer '+ui.sync.cle}});if(!g.ok)throw Error('lecture impossible');c=(await g.json()).content}
return [JSON.parse(unb64(c||'')||'{}'),j.sha]},
async va(){if(!this.actif()||this.occupe||!navigator.onLine)return;this.occupe=true
try{for(let n=0;n<4;n++){const[d,sha]=await this.lire();const[recu,envoi]=fusionne(d);if(recu)rafraichir()
if(!envoi)break
const w=await this.api('PUT',{message:'À table : mise à jour',content:b64(JSON.stringify(DB)),...(sha?{sha}:{})})
if(w.ok)break
if(w.status!==409&&w.status!==422)throw Error(w.status===404||w.status===403?'dépôt introuvable ou clé sans droit d’écriture':'GitHub répond '+w.status)
if(n===3)throw Error('plusieurs appareils écrivent en même temps, nouvel essai bientôt')
await new Promise(r=>setTimeout(r,400+Math.random()*900))}
this.err='';ui.sync.vu=Date.now();saveUI()}catch(e){this.err=e instanceof TypeError?'pas de connexion':e.message}
this.occupe=false}}
// Ne redessine pas sous les doigts de quelqu'un qui écrit.
function rafraichir(){if(document.activeElement?.matches('input:not([type=checkbox]),textarea,select')){addEventListener('focusout',()=>setTimeout(rafraichir,250),{once:true});return}
if(ui.cook?.ouvert)return;const y=scrollY;rendre();scrollTo(0,y);if(pile.length)majFeuille()}
const fichier=()=>new File([JSON.stringify({appli:'a-table',version:2,data:DB})],'a-table-'+today()+'.json',{type:'application/json'})
A.transfert=()=>feuille(()=>{const s=ui.sync||{};return ['D’un appareil à l’autre',`<section class="panel stack"><h2>Une fois, avec un fichier</h2><p>Enregistrez le fichier ici, envoyez-le sur l’autre appareil, puis ouvrez-le là-bas. Rien n’est écrasé : la version la plus récente de chaque élément est gardée.</p>${get('cfg')?B('Enregistrer le fichier','exporte','','wide')+(navigator.canShare?.({files:[fichier()]})?B('Envoyer le fichier','partage','','wide'):''):''}
<label class="f">J’ai reçu un fichier<input id="imp" type="file" accept=".json,application/json"></label><p id="impE" role="alert"></p></section>
<section class="panel stack"><h2>Tout le temps, automatiquement</h2><p>${this_etat()}</p><form id="fY" class="stack"><p class="sub">Il faut un dépôt GitHub privé, réservé à ces données, et une clé d’accès limitée à ce seul dépôt (permission « Contents » en lecture et écriture). À saisir une fois par appareil.</p>
<label class="f">Dépôt privé<input id="yR" name="repo" value="${esc(s.repo||'')}" placeholder="mon-compte/a-table-donnees" pattern="[\\w.\\-]+/[\\w.\\-]+" required autocapitalize="off" autocomplete="off"></label><label class="f">Clé d’accès<input id="yC" name="cle" type="password" placeholder="${s.cle?'Enregistrée':'github_pat_…'}" ${s.cle?'':'required'} autocomplete="off"></label>
<button class="go wide">${s.cle?'Enregistrer et synchroniser':'Activer la synchro'}</button><p id="yE" role="alert"></p></form>${s.cle?B('Synchroniser maintenant','syncNow','','wide')+B('Arrêter sur cet appareil','syncStop','','ghost wide'):`<a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Créer la clé sur GitHub</a>`}<p class="sub">La clé reste dans ce navigateur. Ne l’activez pas sur un appareil partagé avec des inconnus.</p></section>`]})
const this_etat=()=>Sync.etat()
A.exporte=()=>{const f=fichier(),a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Fichier enregistré')}
A.partage=()=>navigator.share({files:[fichier()],title:'À table !'}).catch(()=>{})
A.syncNow=async()=>{await Sync.va();majFeuille();toast(Sync.err?'Échec : '+Sync.err:'Tout est à jour')}
A.syncStop=()=>{delete ui.sync;Sync.err='';saveUI();majFeuille()}
async function importe(f){try{const j=JSON.parse(await f.text());if(j.appli!=='a-table'||typeof j.data!=='object')throw 0;const[n]=fusionne(j.data);idees=null;ferme();va('jour');toast(n?'Données reçues':'Vous aviez déjà tout');Sync.bientot()}catch{$('impE').textContent='Ce fichier ne vient pas d’À table ! Rien n’a été changé.'}}

/* ---------- Mode cuisine ---------- */
let veille=null
async function garderEcran(){try{veille=await navigator.wakeLock.request('screen');veille.addEventListener('release',()=>veille=null)}catch{veille=null}
const e=$('ecran');if(e)e.hidden=!!veille}
A.cuisine=x=>{const[id,d,s]=x.split('|'),k=nid(id);if(ui.cook?.rid!==k||ui.cook.slot!==d+'|'+s)ui.cook={rid:k,slot:d+'|'+s,p:repas(d,+s)?.p||cfg().people,step:0,vu:{}};ouvreCuisine()}
A.cuisineLibre=id=>{const k=nid(id);if(ui.cook?.rid!==k)ui.cook={rid:k,p:pLibre||cfg().people,step:0,vu:{}};ouvreCuisine()}
A.reprend=()=>ouvreCuisine()
function ouvreCuisine(){ferme();ui.cook.ouvert=true;saveUI();garde1();document.body.classList.add('cooking');$('cook').hidden=false;deverrouilleSon();garderEcran();cuisine()}
A.quitteCuisine=()=>{ui.cook.ouvert=false;saveUI();arretVoix();veille?.release();document.body.classList.remove('cooking');$('cook').hidden=true;rendre()}
function texteEtape(){const c=ui.cook,r=R.get(c.rid);return c.step===0?'Préparez les ingrédients. '+r.items.map(i=>{const q=i.q*c.p/4;return (i.u==='pièce'?nb(q):qte(q,i.u))+' '+nomIng(i,q)}).join(', '):r.steps[c.step-1]}
function cuisine(){const c=ui.cook,r=R.get(c.rid);if(!r)return A.quitteCuisine()
const n=r.steps.length,fin=c.step>n
let h
if(c.step===0)h=`<h2>On sort tout</h2><p class="sub" style="font-size:17px">Pour ${c.p} personnes. Touchez ce qui est prêt.</p>${r.items.map((i,j)=>{const q=i.q*c.p/4,cu=cuil(q,i);return `<button class="say ${c.vu['i'+j]?'y':''}" data-a="vu" data-x="i${j}"><b>${i.u==='pièce'?nb(q):qte(q,i.u)}</b> ${esc(nomIng(i,q))}${cu?` <small>(${cu})</small>`:''}</button>`}).join('')}${r.four?'<p class="warn" style="margin-top:16px">Le four va servir : regardez la température dans les étapes et préchauffez-le.</p>':''}`
else if(!fin){const t=r.steps[c.step-1],u=utilises(t,r)
h=`<h2>Étape ${c.step} sur ${n}</h2>${phrases(t).map((p,j)=>`<div role="button" tabindex="0" class="say ${c.vu[c.step+'.'+j]?'y':''}" data-a="vu" data-x="${c.step}.${j}">${morceaux(p).map(m=>typeof m==='string'?esc(m):`<button class="tm" data-a="minuteur" data-x="${m.sec}|${esc(p.replace(/[|]/g,'').slice(0,40))}" aria-label="Lancer un minuteur de ${esc(m.txt)}">${ic('temps')}${esc(m.txt)}</button>`).join('')}</div>`).join('')}
${u.length?`<div class="use">${u.map(i=>{const q=i.q*c.p/4;return `<span><b>${i.u==='pièce'?nb(q):qte(q,i.u)}</b> ${esc(nomIng(i,q))}</span>`}).join('')}</div>${u.some(i=>r.steps.filter(s=>utilises(s,r).includes(i)).length>1)?'<p class="sub" style="margin-top:8px">Quantités totales : certaines se partagent entre plusieurs étapes.</p>':''}`:''}`}
else{const i=info(r.id);h=`<div class="stack" style="text-align:center">${dessin(r).replace('class="art"','class="art" style="width:min(300px,70%);margin:auto;display:block"')}<h2>C’est prêt, à table&nbsp;!</h2><p>Alors, c’était comment ?</p><div class="stars row" style="justify-content:center;gap:4px">${[1,2,3,4,5].map(k=>B(ic('star').replace('class="i"','class="i" style="width:36px;height:36px"'),'noteC',k,i.stars>=k?'y':'',`aria-label="${k} sur 5"`)).join('')}</div><label class="f" style="text-align:left">À retenir pour la prochaine fois<textarea id="noteC" data-note="${r.id}" style="min-height:80px">${esc(i.note||'')}</textarea></label></div>`}
const voix='speechSynthesis'in window,mic=window.SpeechRecognition||window.webkitSpeechRecognition
$('cook').innerHTML=`<div class="ctop">${IB('x','quitteCuisine','','Quitter le mode cuisine','ghost')}<div class="grow">${esc(r.name)}</div>${B('A+','zoom','','ghost','aria-label="Agrandir le texte"')}${IB('temps','minuteurLibre','','Ajouter un minuteur','ghost')}${voix?IB('son','lire','','Lire à voix haute',ui.lire?'on':'ghost'):''}${mic?IB('micro','ecoute','','Commande vocale',micro?'on':'ghost'):''}</div>
<div class="prog">${[...Array(n+2).keys()].map(i=>`<i class="${i<=c.step?'y':''}"></i>`).join('')}</div>
<div class="cbody" id="cb"><div>${h}<p id="ecran" class="sub" style="margin-top:22px" ${veille?'hidden':''}>L’écran peut s’éteindre tout seul sur cet appareil : allongez la mise en veille le temps de cuisiner.</p></div></div>
<div class="cfoot">${B(ic('g')+'<span class="btxt">Retour</span>','etape',-1,'',c.step?'':'disabled')}${fin?B(ic('ok')+'Terminer','fini','','go'):B((c.step===n?'C’est prêt':c.step?'Suivant':'C’est parti')+ic('d'),'etape',1,'go')}</div>`
$('cook').classList.toggle('hast',!!ui.timers.length)}
A.vu=k=>{const v=ui.cook.vu;v[k]=!v[k];saveUI();document.querySelector(`#cook [data-x="${k}"]`)?.classList.toggle('y',v[k])}
A.etape=d=>{const c=ui.cook,n=R.get(c.rid).steps.length;c.step=Math.max(0,Math.min(n+1,c.step+ +d));saveUI();cuisine();$('cb').scrollTop=0;if(ui.lire&&c.step<=n)dire(texteEtape());else speechSynthesis?.cancel?.()}
A.zoom=()=>{ui.zoom=ui.zoom>=1.4?.85:Math.round((ui.zoom+.2)*100)/100;saveUI();$('cook').style.setProperty('--z',ui.zoom)}
A.noteC=n=>{act(()=>setInfo(ui.cook.rid,{stars:+n}));cuisine()}
A.fini=()=>{const c=ui.cook;let u;if(c.slot){const{d,s}=sl(c.slot),m=repas(d,s);u=act(()=>{if(m&&m.id===c.rid)termine(d,s,{...m,p:c.p});else horsMenu(c)})}else u=act(()=>horsMenu(c))
A.quitteCuisine();ui.cook=null;saveUI();ui.tab='jour';rendre();scrollTo(0,0);toast('Bravo ! Le stock est à jour',u)}
function horsMenu(c){const r=R.get(c.rid),f=info(c.rid);for(const i of r.items)retire(i.n,i.u,i.q*c.p/4);setInfo(c.rid,{n:(f.n||0)+1,last:today()})}

/* Voix : lecture et commandes */
function dire(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/(\d+) g\b/g,'$1 grammes').replace(/(\d+) cl\b/g,'$1 centilitres').replace(/\bml\b/g,'millilitres').replace(/ min\b/g,' minutes').replace(/c\. à s\./g,'cuillère à soupe'));u.lang='fr-FR';u.rate=.95
const v=speechSynthesis.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch{}}
A.lire=()=>{ui.lire=!ui.lire;saveUI();cuisine();if(ui.lire){dire(texteEtape());toast('Chaque étape sera lue à voix haute')}else speechSynthesis.cancel()}
let micro=null
function arretVoix(){try{speechSynthesis?.cancel()}catch{}const m=micro;micro=null;m?.abort()}
A.ecoute=()=>{if(micro){const m=micro;micro=null;m.abort();cuisine();return}
if(!ui.micOK){feuille(()=>['Commande vocale',`<p>Dites « suivant », « retour », « répète », « minuteur 10 minutes » ou « stop ».</p><p class="sub">C’est votre navigateur qui reconnaît la voix : selon l’appareil, le son est envoyé à son éditeur (Google ou Apple). Le micro s’arrête quand vous quittez le mode cuisine.</p>${B('Activer le micro','micOK','','go wide')}`]);return}
const C=window.SpeechRecognition||window.webkitSpeechRecognition,m=new C();m.lang='fr-FR';m.continuous=true;m.interimResults=false
m.onresult=e=>{if(speechSynthesis?.speaking)return;const s=norm(e.results[e.results.length-1][0].transcript);let t
if(/minut|chrono/.test(s)&&(t=s.match(/(\d+)|(une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze|quinze|vingt|trente)/)))A.minuteur((+t[1]||MOTS[t[2]])*60+'|Minuteur vocal')
else if(/suivant|apres|continue/.test(s))A.etape(1);else if(/retour|precedent|arriere/.test(s))A.etape(-1);else if(/repete|lis|relis/.test(s))dire(texteEtape());else if(/stop|arrete|silence/.test(s)){speechSynthesis?.cancel();for(const x of ui.timers.filter(x=>x.sonne))A.tStop(x.id)}else return
toast('« '+e.results[e.results.length-1][0].transcript.trim()+' »')}
m.onerror=e=>{if(/not-allowed|service|audio/.test(e.error)){micro=null;cuisine();toast('Le micro n’est pas disponible ici')}}
m.onend=()=>{if(micro===m)setTimeout(()=>{try{micro===m&&m.start()}catch{}},300)}
micro=m;try{m.start()}catch{}cuisine();toast('Je vous écoute : « suivant », « répète »…')}
A.micOK=()=>{ui.micOK=true;saveUI();ferme();A.ecoute()}

/* ---------- Minuteurs ---------- */
let son=null,bip=0
function deverrouilleSon(){try{son??=new(window.AudioContext||window.webkitAudioContext)();son.resume()}catch{}}
function sonne(){try{const t=son.currentTime;for(const[d,f]of[[0,880],[.18,1175],[.36,880]]){const o=son.createOscillator(),g=son.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.5,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.16);o.connect(g).connect(son.destination);o.start(t+d);o.stop(t+d+.17)}}catch{}try{navigator.userActivation?.hasBeenActive&&navigator.vibrate?.([250,120,250])}catch{}}
A.minuteur=x=>{const i=x.indexOf('|'),sec=+x.slice(0,i),l=x.slice(i+1);deverrouilleSon();ui.timers.push({id:uid(),l,fin:Date.now()+sec*1000,dur:sec});saveUI();dessineT();toast('Minuteur lancé : '+dureeTxt(sec))}
const dureeTxt=s=>s<60?s+' s':s<3600?Math.round(s/60)+' min':(s/3600|0)+' h '+(s%3600?pad(Math.round(s%3600/60)):'')
A.minuteurLibre=()=>feuille(()=>['Nouveau minuteur',`<div class="two">${[1,3,5,8,10,15,20,30,45,60].map(m=>B(m+' min','tLibre',m)).join('')}</div><form id="fT" class="row"><input id="tM" name="m" type="number" min="1" max="1440" inputmode="numeric" placeholder="Autre durée, en minutes" required aria-label="Durée en minutes"><button class="go">Lancer</button></form>`])
A.tLibre=m=>{ferme();A.minuteur(m*60+'|Minuteur')}
A.tStop=id=>{ui.timers=ui.timers.filter(t=>t.id!==id);saveUI();dessineT()}
A.tPlus=id=>{const t=ui.timers.find(t=>t.id===id);t.fin=Math.max(Date.now(),t.fin)+(t.reste?0:60000);if(t.reste)t.reste+=60;t.sonne=false;saveUI();dessineT()}
A.tPause=id=>{const t=ui.timers.find(t=>t.id===id);if(t.reste){t.fin=Date.now()+t.reste*1000;t.reste=0}else t.reste=Math.max(1,Math.round((t.fin-Date.now())/1000));saveUI();dessineT()}
const chrono=t=>{const s=t.reste||Math.max(0,Math.ceil((t.fin-Date.now())/1000)),h=s/3600|0;return (h?h+':'+pad(s%3600/60|0):s/60|0)+':'+pad(s%60)}
function dessineT(){$('timers').innerHTML=ui.timers.map(t=>`<div class="${t.sonne?'ring':''}"><span title="${esc(t.l)}"><b data-t="${t.id}">${t.sonne?'C’est l’heure':chrono(t)}</b>${esc(t.l)}</span>${B('+1','tPlus',t.id,'','aria-label="Ajouter une minute"')}${t.sonne?B('OK','tStop',t.id):B(t.reste?'Reprendre':'Pause','tPause',t.id)+IB('x','tStop',t.id,'Arrêter ce minuteur')}</div>`).join('')
$('cook').classList.toggle('hast',!!ui.timers.length)}
setInterval(()=>{let re=false,ring=false;for(const t of ui.timers){if(!t.reste&&!t.sonne&&t.fin<=Date.now()){t.sonne=true;re=true}if(t.sonne)ring=true}
if(re){saveUI();dessineT()}
for(const e of document.querySelectorAll('[data-t]')){const t=ui.timers.find(t=>t.id===e.dataset.t);if(t&&!t.sonne)e.textContent=chrono(t)}
const p=ui.timers.filter(t=>!t.reste).sort((a,b)=>a.fin-b.fin)[0];document.title=ring?'C’est l’heure !':p?chrono(p)+' · À table !':'À table !'
if(ring&&Date.now()-bip>1800){bip=Date.now();sonne()}},400)

/* ---------- Écouteurs ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(b.closest('label')&&b.tagName==='BUTTON')e.preventDefault()
A[b.dataset.a]?.(b.dataset.x)})
document.addEventListener('keydown',e=>{if(e.target.matches?.('[role=button]')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.click();return}
if(ui.cook?.ouvert&&!pile.length&&!e.target.matches?.('input,textarea')){if(e.key==='ArrowRight'){e.preventDefault();A.etape(1)}if(e.key==='ArrowLeft'){e.preventDefault();A.etape(-1)}if(e.key==='Escape')A.quitteCuisine()}})
let tx0=null
$('cook').addEventListener('touchstart',e=>{tx0=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true})
$('cook').addEventListener('touchend',e=>{if(!tx0)return;const t=e.changedTouches[0],dx=t.clientX-tx0[0],dy=t.clientY-tx0[1];tx0=null;if(Math.abs(dx)>90&&Math.abs(dx)>2.5*Math.abs(dy)){const n=R.get(ui.cook.rid).steps.length;if(dx>0||ui.cook.step<=n)A.etape(dx<0?1:-1)}},{passive:true})
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.live)A[t.dataset.live](t.value)
if(t.form?.id==='fR'&&t.name){brouillon[t.name]=t.value;if(!brouillon.id)try{localStorage.setItem('atable.brouillon',JSON.stringify(brouillon))}catch{}}})
document.addEventListener('change',e=>{const t=e.target,s=t.dataset
if(s.chk){const x=courses().find(x=>x.key===s.chk);act(()=>put(x.k,t.checked?{q:x.left}:null))}
else if(s.xchk)act(()=>put('x:'+s.xchk,{...get('x:'+s.xchk),ok:t.checked}))
else if('tri'in s){filtre.tri=t.value;majG()}
else if(s.cfg){let v=t.type==='checkbox'?t.checked:t.value;if(['time','timeWe','budget'].includes(s.cfg))v=Math.max(0,+v||0);if(['lunch','dinner'].includes(s.cfg)&&!v)return;act(()=>setCfg({[s.cfg]:v}))}
else if(s.bas)act(()=>{const b=cfg().basiques;setCfg({basiques:t.checked?[...b,s.bas]:b.filter(x=>x!==s.bas)})})
else if(s.prix){const v=t.value===''||+t.value===window.PRIX[s.prix]?null:Math.max(0,+t.value);act(()=>put('prix:'+s.prix,v))}
else if(s.note!==undefined)act(()=>setInfo(nid(s.note),{note:t.value.slice(0,2000)}))
else if(t.id==='sL'){ui.loc=t.value;saveUI()}
else if(t.id==='imp'&&t.files[0])importe(t.files[0])})
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f))
if(f.id==='fX'){const u=act(()=>{for(const p of d.n.split(',').map(s=>s.trim()).filter(Boolean)){const m=p.match(/^(\d[\d.,]*\s*(?:kg|g|l|cl|ml)?)\s+(.+)$/i),n=(m?m[2]:p).replace(/^./,c=>c.toUpperCase()),k=rayon(n);put('x:'+uid(),{n,q:m?m[1]:'',rayon:k==='Épicerie'&&!NOMS.has(norm(n))?'Autres':k})}});$('xN').value='';$('xN').focus();toast('Ajouté à la liste',u)}
if(f.id==='fS'){const L=d.n.split(/,(?!\d)/).map(lireIngredient).filter(Boolean);ui.loc=d.loc;saveUI()
const u=act(()=>{for(const i of L){if(i.u==='pièce'&&!ING.has(cle(i.n,'pièce'))&&ING.has(cle(i.n,'g'))&&i.q<20){i.u='g';i.q*=PAQUETS[i.n]||250}
const g=garde(i.n);put('stk:'+uid(),{...i,loc:d.loc,d:g&&d.loc!=='congel'?plus(today(),g):'',est:!!g})}});$('sN').value='';$('sN').focus();toast(L.map(i=>i.n+' : '+qte(i.q,i.u)).join(', '),u)}
if(f.id==='fE'){const k='stk:'+f.dataset.id,o=get(k);ferme();act(()=>put(k,+d.q>0?{...o,q:+d.q,d:d.d,loc:d.loc,est:o.est&&o.d===d.d}:null))}
if(f.id==='fTicket'){ferme();toast('Courses rangées dans le stock',act(()=>ranger(+d.t||0)))}
if(f.id==='fT'){ferme();A.minuteur(d.m*60+'|Minuteur')}
if(f.id==='fR'){const p=+d.p||4,items=d.items.split('\n').map(lireIngredient).filter(Boolean).map(i=>({...i,q:Math.round(i.q*400/p)/100})),steps=d.steps.split('\n').map(s=>s.trim()).filter(Boolean)
if(!items.length||!steps.length){$('rE').textContent='Il faut au moins un ingrédient et une étape.';return}
const id=brouillon.id||'u'+uid();act(()=>{put('my:'+id,{name:d.name.trim(),time:+d.time,items:items.map(({n,u,q})=>({n,u,q})),steps});chargePerso()});brouillon=null;try{localStorage.removeItem('atable.brouillon')}catch{}_art.delete(id);ferme();A.recette(id);toast('Recette enregistrée')}
if(f.id==='fY'){ui.sync={repo:d.repo.trim(),cle:d.cle.trim()||ui.sync?.cle};$('yE').textContent='Connexion…';await Sync.va();if(Sync.err){const m=Sync.err;$('yE').textContent='Échec : '+m}else{idees=null;ferme();rendre();toast('Synchro active')}saveUI()}})
// Glisser-déposer sur ordinateur
let gl=null
document.addEventListener('dragstart',e=>{gl=e.target.closest?.('[data-slot]')?.dataset.slot||null;if(gl)e.dataTransfer.setData('text/plain',gl)})
document.addEventListener('dragover',e=>{const c=gl&&e.target.closest?.('[data-slot]');document.querySelectorAll('.over').forEach(x=>x!==c&&x.classList.remove('over'));if(c){e.preventDefault();c.classList.add('over')}})
document.addEventListener('drop',e=>{const c=gl&&e.target.closest?.('[data-slot]');if(c){e.preventDefault();if(c.dataset.slot!==gl)A.echange(gl+'|'+c.dataset.slot)}gl=null})
document.addEventListener('dragend',()=>{gl=null;document.querySelectorAll('.over').forEach(x=>x.classList.remove('over'))})
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(ui.cook?.ouvert)garderEcran();Sync.va();if(jourVu!==today()){jourVu=today();idees=null;if(!ui.cook?.ouvert)rafraichir()}}})
let jourVu=today()
setInterval(()=>document.visibilityState==='visible'&&Sync.va(),45000)
addEventListener('online',()=>Sync.va())
addEventListener('storage',e=>{if(e.key===DB_KEY&&e.newValue){try{fusionne(JSON.parse(e.newValue))&&rafraichir()}catch{}}})

/* ---------- Reprise des données de la première ébauche ---------- */
function reprise(){let o;try{o=JSON.parse(localStorage.getItem('atable.family.v1'))}catch{}if(!o?.defaults||get('cfg'))return
const vieux={'Produits laitiers':'Lait et fromages','Crevettes':'Fruits de mer','Oignon':'Oignons','Champignons':'Champignons'},taste={}
for(const[k,v]of Object.entries(o.defaults.taste||{})){if(!v)continue;const n=vieux[k]||k;if(GROUPES[n]||[...ING.values()].some(i=>i.n===n))taste[n]=v}
act(()=>{setCfg({people:o.defaults.people,time:o.defaults.time,timeWe:Math.max(60,o.defaults.time),slots:o.defaults.slots,taste})
const conv=id=>id>=NB?(o.custom?.[id-NB]?'u'+(id-NB):null):id
;(o.custom||[]).forEach((r,i)=>put('my:u'+i,{name:r.name,time:r.time,items:r.items.map(({n,u,q})=>({n,u,q})),steps:r.steps}))
for(const id of o.fav||[])if(conv(id)!=null)setInfo(conv(id),{fav:true});for(const id of o.hidden||[])if(conv(id)!=null)setInfo(conv(id),{hidden:true})
for(const[k,v]of Object.entries(o.prices||{}))put('prix:'+k,v)
for(const[l,w]of Object.entries(o.weeks||{}))for(const[i,m]of Object.entries(w.meals||{})){const id=typeof m.id==='number'?conv(m.id):m.id;if(id!=null)put(mk(plus(l,i>>1),i%2),{id,p:m.p,lock:!!m.lock,wish:!!m.wish})}
chargePerso()})}

charge();chargePerso();document.documentElement.dataset.mode=ui.mode
$('cook').style.setProperty('--z',ui.zoom)
reprise();rendre();dessineT();Sync.va()
if(ui.cook?.ouvert)R.has(ui.cook.rid)?ouvreCuisine():(ui.cook=null)
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{})
