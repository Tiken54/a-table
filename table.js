'use strict'
// La tablée : un profil par personne, qui mange à quel repas, et le vote.
const COUL=['#ffce45','#ff9d7a','#a9dd8a','#8fc3ff','#e3a6f0','#7fdccb','#ffb3c7','#d6c28f']
const rondP=(p,x='')=>`<span class="tete ${x}" style="--c:${COUL[p.c%COUL.length]}">${esc((p.n||'?').trim().slice(0,1).toUpperCase())}</span>`
const pourNoms=L=>{const N=[...new Set((L||[]).flatMap(pourQui))];return N.length?` <small class="qui1">pour ${esc(liste2(N))}</small>`:''}
function quiMange(x){const n=tetes(x.d,x.s,x.m),P=gens();if(!P.length)return n+' pers.'
const a=absents(x.d,x.s,x.m).split(','),la=P.filter(p=>!a.includes(p.id)),inv=x.m.inv?` et ${x.m.inv} invité${s1(x.m.inv)}`:''
return la.length===P.length?`${n} pers.`:la.length&&la.length<4?esc(liste2(la.map(p=>p.n)))+inv:n+' pers.'}
const choixQui=(act,v)=>`<div class="gens" role="radiogroup">${B('<span>Toute la maison</span>',act,'','',`role="radio" aria-checked="${v===''}"`)}${gens().map(p=>B(rondP(p)+`<span>${esc(p.n)}</span>`,act,p.id,'',`role="radio" aria-checked="${v===p.id}"`)).join('')}</div>`
// Bandeau « Qui mange ? » d'un repas.
function tableHtml(d,s,m){const P=gens();if(!P.length||!estPlat(m))return ''
const a=absents(d,s,m).split(',')
return `<section class="atable"><h2>Qui mange ?</h2><div class="gens">${P.map(p=>{const la=!a.includes(p.id);return B(rondP(p,la?'':'abs')+`<span>${esc(p.n)}</span>`,'present',d+'|'+s+'|'+p.id,'',`aria-pressed="${la}"`)}).join('')}${B(ic('plus')+`<span>${m.inv?`${m.inv} invité${s1(m.inv)}`:'Un invité'}</span>`,'invite1',d+'|'+s,'')}${m.inv?B('<span>−1</span>','invite0',d+'|'+s,'','aria-label="Un invité de moins"'):''}</div></section>`}
// Autour du plat : entrée, dessert, apéro… Les courses et l'addition suivent.
const avecHtml=m=>{const L=autour(m);return L.length?`<small class="avec">+ ${esc(L.map(id=>V(id).name).join(', '))}</small>`:''}
const AJOUTS=['entree','dessert','apero','accomp','boisson','pain']
function autourHtml(d,s,m){const k=d+'|'+s,L=(m.plus||[]).filter(id=>R.has(id));return `<section class="autour"><h2>Avec ce repas</h2>${L.length?`<div class="lines">${L.map(id=>{const r=V(id),non=interdit(r);return `<div>${B(dessin(r)+`<span class="grow">${esc(r.name)}<small${non?' class="ko"':''}>${non?'Sur votre liste noire, laissé de côté':maj(GENRES[r.genre][1])+', '+eur(prix(r,1))+' par personne'}</small></span>`,'recette',id,'pick grow')}${m.done?'':IB('x','sansAutour',k+'|'+id,'Retirer '+r.name,'ghost')}</div>`}).join('')}</div>`:''}${m.done?'':`<div class="chips">${AJOUTS.map(g=>B(ic('plus')+maj(GENRES[g][1]),'completer',k+'|'+g)).join('')}</div>`}</section>`}
A.sansAutour=x=>{const[d,s,id]=x.split('|'),m=repas(d,+s),L=(m.plus||[]).filter(y=>String(y)!==id);act(()=>put(mk(d,+s),{...m,plus:L.length?L:undefined}))}
A.ajouteAutour=x=>{const[d,s,id]=x.split('|'),m=repas(d,+s);pile.pop();const u=act(()=>put(mk(d,+s),{...m,plus:[...new Set([...(m.plus||[]),nid(id)])]}));majFeuille(true);toast('Ajouté au repas, les courses suivent',u)}
// Huit idées du moment, puis tout le rayon par la recherche.
A.completer=x=>{const[d,s,g]=x.split('|'),k=d+'|'+s,m=repas(d,+s),ctx=fn=>pour({d,s:+s,m},fn);let q=''
const idee=ctx(()=>{const vus=new Set(),cx=contexte(d),c=cfg();return autorisees(c,999,g).filter(r=>!(m.plus||[]).includes(r.id)).map(r=>[r,note(r,cx,c)]).sort((a,b)=>b[1]-a[1]).map(y=>y[0]).filter(r=>!vus.has(famille(r))&&vus.add(famille(r))).slice(0,10)})
const liste=()=>ctx(()=>{const L=q?cherche(q).filter(r=>r.genre===g&&!interdit(r)).slice(0,40):idee;return `<div class="stack" style="--g:8px">${L.map(r=>B(dessin(r)+`<span class="grow">${esc(r.name)}<small>${r.time} min, ${eur(prix(r,1))} par personne</small></span>`,'ajouteAutour',k+'|'+r.id,'pick wide')).join('')||'<p>Rien trouvé. Essayez un mot plus court.</p>'}</div>`})
A._autourQ=v=>{q=v;$('choix').innerHTML=liste()}
feuille(()=>[maj(GENRES[g][1])+', '+quand({d,s:+s}).toLowerCase(),`<div class="search">${ic('loupe')}<input id="qAutour" type="search" placeholder="Chocolat, citron, sans four…" data-live="_autourQ" aria-label="Rechercher"></div><div id="choix">${liste()}</div>`])}
const majTable=(d,s,o)=>{const m={...repas(d,s),...o};idees=null;act(()=>put(mk(d,s),{...m,p:partsDe(d,s,m)}))}
A.present=x=>{const[d,s,id]=x.split('|'),m=repas(d,+s),a=absents(d,+s,m).split(',').filter(Boolean);majTable(d,+s,{sans:a.includes(id)?a.filter(y=>y!==id):[...a,id]})
const z=repas(d,+s);if(pour({d,s:+s,m:z},()=>!z.ok&&interdit(V(z.id))))toast('Ce plat ne convient plus à tout le monde')}
A.invite1=x=>{const[d,s]=x.split('|');majTable(d,+s,{inv:Math.min(20,(repas(d,+s).inv||0)+1)})}
A.invite0=x=>{const[d,s]=x.split('|');majTable(d,+s,{inv:Math.max(0,(repas(d,+s).inv||0)-1)})}

/* ---------- Page de la tablée ---------- */
const FAIM={petit:'Petit',moyen:'Moyen',normal:'Normal',gros:'Gros'}
const ficheP=p=>{const g=goutsDe(p.id),ex=Object.keys(g).filter(k=>g[k]<0),ai=Object.keys(g).filter(k=>g[k]===1),n=(p.abs||[]).length
return `<article class="pers"><div class="row">${rondP(p,'gros')}<div class="grow"><h3>${esc(p.n)}</h3><small>Appétit ${(FAIM[p.f]||'Normal').toLowerCase()}${n?`, ${n} repas dehors par semaine`:''}</small></div>${B('Modifier','editP',p.id,'ghost')}</div>
<p>${ex.length?'Jamais : '+esc(ex.map(nomGout).join(', ').toLowerCase())+'.':'Mange de tout.'}${ai.length?' Adore : '+esc(ai.join(', ').toLowerCase())+'.':''}</p>${B(ic('ban')+'Sa liste noire','listeP',p.id)}</article>`}
VUE.tablee=()=>{const P=gens()
return titreP('La tablée',IB('g','va','jour','Retour à l’accueil'))+`<p class="chapo">${P.length?'Le menu s’adapte à ceux qui sont là : un aliment banni par l’un revient aux repas où il n’est pas à table.':'Donnez un profil à chacun : ce qu’il ne mange pas, son appétit, les repas où il n’est pas là. Les menus, les quantités et les courses suivent.'}</p>
<div class="bannis">${P.map(ficheP).join('')}</div><div class="row wrap" style="margin-top:16px">${B(ic('plus')+'Ajouter une personne','ajoutP','',P.length?'grow':'go grow')}${P.length>1?B(ic('vote')+'Voter pour un repas','voter','','go grow'):''}</div>`}
A.tablee=()=>va('tablee')
A.listeP=id=>{va('noire');nqui=id;rendre()}
let fp=null
const formP=()=>{const j=JOURS;return [fp.id?'Modifier '+esc(fp.n):'Une personne de plus',`<form id="fP" class="stack"><label class="f">Prénom<input id="pN" name="n" required maxlength="24" value="${esc(fp.n)}" autocomplete="off"></label>
<div><p><b>Appétit</b></p><div class="seg">${Object.entries(FAIM).map(([k,l])=>B(l,'fpF',k,'',`aria-pressed="${fp.f===k}"`)).join('')}</div><p class="sub" style="margin-top:6px">Petit compte pour une demi-portion, gros pour presque une et demie.</p></div>
<div><p><b>Couleur</b></p><div class="row wrap">${COUL.map((c,i)=>B('','fpC',i,'pastille'+(fp.c===i?' la':''),`style="--c:${c}" aria-label="Couleur ${i+1}" aria-pressed="${fp.c===i}"`)).join('')}</div></div>
<div><p><b>D’habitude à la maison</b></p><div class="slots" style="margin-top:8px"><small></small><small style="text-align:center">Midi</small><small style="text-align:center">Soir</small>${j.map((x,i)=>`<b>${x}</b>`+[0,1].map(s=>{const k=i*2+s,la=!fp.abs.includes(k);return B(la?ic('ok'):'–','fpS',k,la?'on':'',`aria-pressed="${la}" aria-label="${x} ${s?'soir':'midi'}"`)}).join('')).join('')}</div></div>
<div class="foot">${fp.id?B('Retirer','supprP',fp.id,'ghost'):''}<button class="go">Enregistrer</button></div></form>`]}
A.ajoutP=()=>{const n=gens().length;fp={id:'',n:'',f:'normal',c:n%COUL.length,abs:[]};feuille(formP)}
A.editP=id=>{const p=gens().find(p=>p.id===id);if(!p)return;fp={id,n:p.n,f:p.f||'normal',c:p.c||0,abs:[...(p.abs||[])]};feuille(formP)}
const gardeN=()=>{const e=$('pN');if(e)fp.n=e.value};A.fpF=k=>{gardeN();fp.f=k;majFeuille()};A.fpC=i=>{gardeN();fp.c=+i;majFeuille()}
A.fpS=k=>{gardeN();k=+k;fp.abs=fp.abs.includes(k)?fp.abs.filter(x=>x!==k):[...fp.abs,k];majFeuille()}
A.supprP=id=>{const p=gens().find(p=>p.id===id);ferme();idees=null;const u=act(()=>{put('p:'+id,null);for(const[k]of all('pg:'+id+':'))put('pg:'+id+':'+k,null);recompter()});toast(p.n+' n’est plus dans la tablée',()=>{u()})}
document.addEventListener('submit',e=>{if(e.target.id!=='fP')return;const n=$('pN').value.trim();if(!n)return
const neuf=!fp.id,id=fp.id||uid(),prem=!gens().length;idees=null;let b=[0,0];act(()=>{put('p:'+id,{n,f:fp.f,c:fp.c,abs:fp.abs,o:neuf?Date.now():gens().find(p=>p.id===id)?.o||0});recompter();b=remplacer(conflits())})
ferme();if(ui.tab==='noire'&&neuf)nqui=id;rendre();toast(neuf?`${n} est à table${prem?'. Ajoutez les autres':''}`:n+' : c’est noté')})

/* ---------- Voter ---------- */
// À plusieurs sur le même téléphone, ou à distance avec un lien.
let vt=null
const votants=()=>gens().length?gens().filter(p=>!absents(vt.d,vt.s,repas(vt.d,vt.s)).split(',').includes(p.id)):[...Array(Math.max(2,Math.min(8,cfg().people)))].map((_,i)=>({id:'v'+i,n:'Personne '+(i+1),c:i}))
A.voter=()=>{const C=creneaux(),x=C.find(x=>!x.m)||C[0];if(!x){toast('Tous les repas sont déjà fixés');return}
const L=[];for(const r of suggestions(x.d,x.s,40)){if(L.some(o=>o.cat===r.cat)&&L.length<3)continue;L.push(r);if(L.length===4)break}
vt={id:uid(),d:x.d,s:x.s,L:L.map(r=>r.id),v:{},i:0};feuille(ficheVote)}
const optV=(id,act,arg,n)=>{const r=V(id);return B(dessin(r)+`<span class="grow">${esc(r.name)}<small>${r.time} min</small></span>${n===undefined?'':`<b>${n}</b>`}`,act,arg,'pick wide')}
function ficheVote(){const P=votants(),q=P[vt.i],t='Vote : '+quand({d:vt.d,s:vt.s}).toLowerCase()
if(q)return [t,`<div class="tour">${rondP(q,'gros')}<h2>${gens().length?'Au tour de '+esc(q.n):esc(q.n)}</h2><p>Choisissez en secret, puis passez le téléphone.</p></div><div class="stack" style="--g:8px">${vt.L.map(id=>optV(id,'vote1',id)).join('')}</div><div class="row wrap">${vt.i?'':B('D’autres plats','voter','','ghost')}${vt.i?'':B(ic('part')+'Voter à distance','voteLien','','ghost')}${B('Je passe','vote1','','ghost')}</div>`]
const S=depouille(vt);return [t,`<div class="tour"><h2>${S[0][1]?esc(V(S[0][0]).name):'Personne n’a choisi'}</h2><p>${S[0][1]?`${S[0][1]} voix. ${vt.i===99?'En tête pour l’instant.':S[1]&&S[1][1]===S[0][1]?'Égalité, l’appli a tranché.':'C’est décidé.'}`:'On recommence ?'}</p></div><div class="stack">${S.map(([id,n])=>optV(id,'voteOK',id,n)).join('')}</div>${S[0][1]?`<div class="foot">${B('Mettre au menu','voteOK',S[0][0],'go wide')}</div>`:B('Recommencer','voter','','go wide')}`]}
const depouille=v=>v.L.map((id,i)=>[id,Object.values(v.v).filter(x=>x===id).length,i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2])
A.vote1=id=>{const q=votants()[vt.i];if(id!=='')vt.v[q.n]=nid(id);vt.i++;navigator.vibrate?.(30);majFeuille(true)}
A.voteOK=id=>{const{d,s}=vt,z=garderTable(repas(d,s));delete z.dbl;ferme();const u=act(()=>{put(mk(d,s),{id:nid(id),p:gens().length?partsDe(d,s,z):repas(d,s)?.p||cfg().people,...z,lock:true,wish:true});if(get('vote:'+vt.id))put('vote:'+vt.id,null)});toast('Au menu : '+V(nid(id)).name,u)}
A.voteLien=()=>{const j={k:vt.id,t:quand({d:vt.d,s:vt.s})+', '+fdate(vt.d),L:vt.L.filter(id=>typeof id==='number')};act(()=>put('vote:'+vt.id,{d:vt.d,s:vt.s,L:j.L,v:{}}));envoyer(lien('vote',j),'On mange quoi ? Votez pour votre plat préféré','Lien du vote copié. Les réponses reviennent aussi par un lien')}
A.voteVoir=id=>{const v=get('vote:'+id);if(!v)return;vt={id,...v,i:99};feuille(ficheVote)}
