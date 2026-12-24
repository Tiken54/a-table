'use strict'
// Liste noire : décide pour chaque recette si elle reste telle quelle, s'adapte, ou disparaît.

/* ---------- Remplaçants ----------
   Ingrédient: [!]remplaçant*quantité(g|ml|p)#conseil ; … ; ~ = on peut simplement s'en passer.
   « ! » = équivalent direct (sans gluten, sans lait…) : utilisable même si l'aliment est au cœur du plat,
   et seulement quand c'est toute une famille allergène qui est bloquée. */
const SUBS=new Map()
for(const l of `Crème: !Crème de soja*1ml; Fromage frais*.6g#détendu avec un peu de lait ou d’eau; Yaourt nature*.8g#hors du feu, pour qu’il ne tranche pas; Lait de coco*1ml
Lait: !Boisson au soja*1ml; !Boisson au riz*1ml; Crème*.5ml#allongée d’autant d’eau; Lait de coco*1ml
Beurre: !Margarine végétale*1g; Huile d’olive*.8ml; Huile neutre*.8ml
Yaourt nature: !Yaourt de soja*1g; Fromage frais*.8g; Lait de coco*1ml; Crème*.8ml
Fromage frais: Ricotta*1g; Fromage de chèvre*.8g; !Yaourt de soja*1g#égoutté dans un filtre à café
Ricotta: Fromage frais*.9g; Tofu ferme*.9g#mixé avec un filet d’huile d’olive
Parmesan: Comté*1g; Emmental*1g; !Levure nutritionnelle*.4g; ~
Emmental: Comté*1g; Mozzarella*1g; !Râpé végétal*1g
Comté: Emmental*1g; Parmesan*.7g; !Râpé végétal*1g
Beaufort: Comté*1g; Emmental*1g; !Râpé végétal*1g
Cheddar: Emmental*1g; Comté*1g; !Râpé végétal*1g
Mozzarella: Emmental*.7g; Ricotta*1g; !Râpé végétal*.8g
Feta: Fromage de chèvre*1g; Mozzarella*1g; Tofu ferme*1g#émietté avec citron et sel; Olives*.4g
Fromage de chèvre: Feta*1g; Ricotta*1.1g; Tofu ferme*1g#émietté avec citron et sel
Gorgonzola: Fromage de chèvre*1g; Comté*1g
Bleu d’Auvergne: Fromage de chèvre*1g; Comté*1g
Halloumi: Feta*1g; Tofu ferme*1g#bien poêlé
Paneer: !Tofu ferme*1g; Halloumi*1g; Feta*1g
Œuf: Yaourt nature*50g; Fécule de maïs*15g#délayée dans trois cuillères d’eau par œuf
Mayonnaise: Yaourt nature*1g; Fromage frais*1g; !Yaourt de soja*1g
Moutarde: Câpres*.4g#hachées; Citron*.02p; ~
Pesto: Basilic*.3g#mixé avec un filet d’huile d’olive; Tomate séchée*.5g#hachée avec de l’huile d’olive
Pâtes: !Pâtes sans gluten*1g; Riz*.8g; Quinoa*.7g
Macaroni: !Pâtes sans gluten*1g; Riz*.8g
Feuilles de lasagne: !Lasagnes sans gluten*1g
Nouilles de blé: !Nouilles de riz*1g; Vermicelles de riz*.9g; Pâtes*1g
Nouilles soba: Nouilles de riz*1g; Nouilles de blé*1g
Nouilles de riz: Nouilles de blé*1g; Vermicelles de patate douce*1g; Riz*.9g
Vermicelles de riz: Nouilles de blé*1g; Vermicelles de patate douce*1g; Riz*.9g
Vermicelles de patate douce: Vermicelles de riz*1g; Nouilles de blé*1g
Gnocchis à poêler: Pomme de terre*1.1g#en petits cubes bien dorés; !Pâtes sans gluten*.7g
Farine: !Fécule de maïs*.6g; !Farine de riz*1g
Fécule de maïs: Farine*1.5g; Farine de riz*1.2g
Farine de sarrasin: Farine*1g; Farine de riz*1g
Chapelure: !Chapelure sans gluten*1g; Farine de maïs précuite*1g; Amandes*.8g#hachées fin
Semoule: Quinoa*1g; Riz*1g; Polenta instantanée*.8g; Boulgour*1g
Boulgour: Quinoa*1g; Riz*1g; Semoule*1g
Orge perlé: Riz à risotto*1g; Quinoa*1g
Quinoa: Boulgour*1g; Riz*1g; Semoule*1g
Sarrasin décortiqué: Quinoa*1g; Riz*1g; Boulgour*1g
Riz: Quinoa*1g; Boulgour*1g; Semoule*1g; Pomme de terre*3g
Riz basmati: Quinoa*1g; Boulgour*1g; Semoule*1g; Pomme de terre*3g
Riz à risotto: Orge perlé*1g; Quinoa*1g
Polenta: Semoule*1g; Riz*1g; Pomme de terre*4g
Polenta instantanée: Semoule*1g; Riz*1g; Pomme de terre*4g
Pain: !Pain sans gluten*1g; Pomme de terre*2g
Pain de seigle: !Pain sans gluten*1g; Pain*1g; Chapelure*.7g
Pain de mie (tranche): !Pain sans gluten*35g; Pain*35g
Baguette: !Pain sans gluten*250g; Pain*250g
Pain à burger: !Pain sans gluten*80g; Pain pita*1p
Pain pita: Pain naan*1p; Tortilla de maïs*1p; !Pain sans gluten*70g
Pain naan: Pain pita*1p; Tortilla de maïs*1p; !Pain sans gluten*80g
Tortilla de blé: Tortilla de maïs*1p; Galette de sarrasin*1p
Tortilla de maïs: Tortilla de blé*1p; Galette de sarrasin*1p
Galette de sarrasin: Crêpe nature*1p; Tortilla de blé*1p
Crêpe nature: Galette de sarrasin*1p; Tortilla de blé*1p
Pâte brisée: !Pâte brisée sans gluten*1p; Pâte feuilletée*1p
Pâte feuilletée: !Pâte feuilletée sans gluten*1p; Pâte brisée*1p
Pâte à pizza: !Pâte à pizza sans gluten*1p
Feuille de brick: Feuille de riz*1p; Tortilla de maïs*1p
Feuille de riz: Feuille de brick*1p; Salade*.1p#les feuilles servent d’enveloppe
Sauce soja: !Tamari sans gluten*1ml; Nuoc-mâm*.5ml; Vinaigre balsamique*.6ml#avec une pincée de sel
Nuoc-mâm: Sauce soja*1ml; !Tamari sans gluten*1ml; ~
Miso: Sauce soja*.6ml; Tahini*.6g#avec une pincée de sel; ~
Gochujang: Concentré de tomate*.8g#avec une pointe de miel; Paprika*.2g; ~
Anchois: Olives*1g; Câpres*.8g; ~
Lardons: !Allumettes de dinde*1g; Champignon*1.3g#bien dorés; Tofu fumé*1g; Allumettes de dinde*1g
Bacon fumé: !Allumettes de dinde*1g; Champignon*1.3g#bien dorés; Tofu fumé*1g; Allumettes de dinde*1g
Jambon: !Jambon de dinde*1g; Champignon*1.3g#bien dorés; Tofu fumé*1g; Jambon de dinde*1g
Jambon cru (tranche): !Jambon de dinde*25g; Tomate séchée*12g; Jambon de dinde*25g
Saucisson sec: !Allumettes de dinde*.8g; Olives*.6g; ~
Vin blanc sec: Vinaigre de cidre*.12ml#allongé d’eau pour garder le même volume; Citron*.003p#et de l’eau pour garder le même volume
Vin rouge: Vinaigre balsamique*.1ml#allongé d’eau pour garder le même volume; Bouillon de légumes*.004p#dans le même volume d’eau
Bière blonde: Jus de pomme*1ml; Bouillon de légumes*.004p#dans le même volume d’eau
Cidre brut: Jus de pomme*1ml; Bouillon de légumes*.004p#dans le même volume d’eau
Xérès sec: Vinaigre de cidre*.3ml#avec un peu d’eau; ~
Bouillon de légumes: !Bouillon sans céleri*1p; ~
Lait de coco: Crème*.9ml; Yaourt nature*.9g#hors du feu; !Crème de soja*1ml
Courgette: Brocoli*200g; Aubergine*.8p; Haricots verts*200g; Fenouil*.8p
Aubergine: Courgette*1.2p; Champignon*250g; Poivron*1.2p
Poivron: Courgette*.8p; Carotte*1.5p; Fenouil*.6p
Tomate: Poivron*.7p; Courgette*.5p; Concombre*.4p
Tomate cerise: Poivron*.006p; Radis*1g; Courgette*.004p
Tomates concassées: Poivron*.006p#cuit puis mixé avec un verre d’eau; Lait de coco*.5ml; Crème*.5ml
Concentré de tomate: Paprika*.2g; ~
Tomate séchée: Olives*1g; Poivron*.006p; ~
Ketchup: Moutarde*.5g; Yaourt nature*1g; ~
Oignon: Poireau*.8p; Fenouil*.4p; ~
Oignon rouge: Radis*60g; Concombre*.3p; ~
Oignon nouveau: Ciboulette*8g; Coriandre*5g; ~
Échalote: Poireau*.25p; Ciboulette*5g; ~
Ail (gousse): Échalote*.3p; Ciboulette*3g; ~
Carotte: Panais*110g; Patate douce*120g; Navet*1p; Courgette*.5p
Navet: Carotte*1p; Panais*110g; Pomme de terre*110g
Panais: Carotte*.008p; Navet*.009p; Pomme de terre*1g
Céleri-rave: Panais*1g; Pomme de terre*1g; Navet*.009p
Céleri branche: Fenouil*.25p; Concombre*.2p; Carotte*.4p; ~
Poireau: Courgette*.7p; Fenouil*.7p; Oignon*1p
Fenouil: Céleri branche*4p; Courgette*1p; Poireau*1p
Champignon: Courgette*.004p; Aubergine*.0035p; Poivron*.005p
Brocoli: Haricots verts*1g; Courgette*.004p; Petits pois*.8g; Chou-fleur*.00125p
Chou-fleur: Brocoli*600g; Pomme de terre*600g; Courgette*2.5p
Chou vert: Épinards*500g; Haricots verts*500g; Poireau*3p
Chou vert (feuille): Blette*40g; Épinards*30g
Chou blanc: Carotte*.007p; Endive*.005p; Concombre*.003p; Courgette*.004p
Chou rouge: Betterave cuite*.8g; Carotte*.007p; Endive*.005p
Choucroute cuite: Chou blanc*1g; Pomme de terre*1g
Épinards: Blette*1g; Petits pois*.8g; Courgette*.004p
Blette: Épinards*1g; Poireau*.005p; Courgette*.004p
Oseille: Épinards*1g#avec un trait de citron; Roquette*1g
Haricots verts: Brocoli*1g; Petits pois*.8g; Courgette*.004p
Petits pois: Haricots verts*1g; Fève surgelée*1g; Courgette*.004p
Fève surgelée: Petits pois*1g; Haricots verts*1g
Asperge verte: Haricots verts*1g; Brocoli*1g
Salade: Roquette*100g; Endive*2p; Épinards*120g; Concombre*1p
Roquette: Salade*.008p; Épinards*1g; Persil*.3g
Endive: Salade*.4p; Fenouil*.6p
Concombre: Radis*150g; Courgette*.8p#crue, en lamelles fines; Carotte*2p
Radis: Concombre*.004p; Carotte*.008p
Avocat: Concombre*.6p; Petits pois*100g; Feta*60g
Betterave cuite: Carotte*.007p; Radis*1g
Cœur d’artichaut: Champignon*1g; Courgette*.004p; Asperge verte*1g
Maïs: Petits pois*1g; Haricots rouges cuits*1g; Poivron*.005p
Patate douce: Potimarron*1g; Pomme de terre*1g; Carotte*.008p
Potimarron: Courge butternut*1g; Patate douce*1g; Carotte*.008p
Courge butternut: Potimarron*1g; Patate douce*1g; Carotte*.008p
Pomme de terre: Patate douce*1g; Céleri-rave*1g; Riz*.3g; Polenta instantanée*.25g
Pousse de haricot mungo: Chou blanc*1g; Carotte*.008p; ~
Banane plantain: Patate douce*200g
Papaye verte: Concombre*.003p; Carotte*.008p
Pois chiches cuits: Haricots blancs cuits*1g; Lentilles cuites*1g; Quinoa*.4g; Pomme de terre*1g
Haricots rouges cuits: Haricots noirs cuits*1g; Pois chiches cuits*1g; Maïs*1g
Haricots noirs cuits: Haricots rouges cuits*1g; Pois chiches cuits*1g; Maïs*1g
Haricots blancs cuits: Pois chiches cuits*1g; Lentilles cuites*1g; Pomme de terre*1g
Flageolets cuits: Haricots blancs cuits*1g; Haricots verts*1g; Petits pois*1g
Lentilles cuites: Pois chiches cuits*1g; Quinoa*.4g
Lentilles vertes: Quinoa*1g; Boulgour*1g; Riz*1g
Lentilles corail: Pois chiches cuits*2g#en partie écrasés; Potimarron*1.5g
Pomme: Poire*1p; Carotte*1p
Poire: Pomme*1p
Orange: Citron*.5p#avec une cuillère de miel; Pomme*1p
Ananas: Pomme*.006p; Poivron*.005p; ~
Raisin sec: Abricot sec*1g; Figue sèche*1g; ~
Raisin frais: Pomme*.006p; Raisin sec*.3g; ~
Abricot sec: Raisin sec*1g; Figue sèche*1g; ~
Figue sèche: Abricot sec*1g; Raisin sec*1g; ~
Pruneau dénoyauté: Figue sèche*1g; Abricot sec*1g; Pomme*.005p; ~
Citron: Vinaigre de cidre*18ml; Vinaigre*15ml; Orange*.5p; ~
Citron vert: Citron*.7p; Vinaigre de cidre*12ml; ~
Citron confit: Citron*.5p#zeste et jus; Olives*25g; ~
Persil: Ciboulette*.8g; Basilic*.8g; ~
Coriandre: Persil*1g; Menthe*.6g; ~
Basilic: Persil*1g; Menthe*.6g; ~
Menthe: Basilic*1g; Persil*1g; ~
Aneth: Ciboulette*1g; Persil*1g; ~
Estragon: Aneth*.8g; Persil*1g; ~
Ciboulette: Persil*1g; Aneth*.8g; ~
Thym: Romarin*.7g; Origan*.6g; ~
Romarin: Thym*1g; Sauge*.6g; ~
Sauge: Thym*.8g; Romarin*.7g; ~
Origan: Thym*1g; Herbes de Provence*1g; ~
Curry: Cumin*.6g#avec une pointe de curcuma; ~
Garam masala: Curry*1g; Cumin*.7g; ~
Paprika: Cumin*.6g; ~
Piment: Paprika*.5g; Poivre en grains*.3g; ~
Harissa: Concentré de tomate*1g; Paprika*.3g; ~
Épices cajun: Paprika*1g; ~
Gingembre: Citronnelle*.08p; ~
Citronnelle: Citron vert*.5p#le zeste surtout; Gingembre*6g; ~
Safran (dose): Curcuma*1g; ~
Noix: Noisettes*1g; Amandes*1g; Graines de tournesol*1g; Sésame*.4g; ~
Noisettes: Noix*1g; Amandes*1g; Graines de tournesol*1g; Sésame*.4g; ~
Amandes: Noisettes*1g; Noix*1g; Graines de tournesol*1g; Sésame*.4g; ~
Amandes effilées: Noisettes*1g; Graines de tournesol*1g; Sésame*.5g; ~
Pignons de pin: Amandes*1g; Noix*1g; Sésame*.5g; ~
Noix de cajou: Amandes*1g; Cacahuète*1g; Graines de tournesol*1g; Sésame*.4g; ~
Cacahuète: Noix de cajou*1g; Amandes*1g; Sésame*.4g; ~
Beurre de cacahuète: Tahini*1g; Lait de coco*1ml
Tahini: Beurre de cacahuète*1g; Yaourt nature*1.5g; Huile d’olive*.5ml
Sésame: Amandes*.7g; ~
Huile de sésame: Huile neutre*1ml; Huile d’olive*1ml
Huile d’olive: Huile neutre*1ml; Beurre*1g
Huile neutre: Huile d’olive*1ml; Beurre*1g
Vinaigre: Citron*.03p; Vinaigre de cidre*1ml
Vinaigre de cidre: Citron*.03p; Vinaigre*1ml
Vinaigre de vin: Citron*.03p; Vinaigre de cidre*1ml
Vinaigre balsamique: Vinaigre de vin*1ml#avec une pincée de sucre; Citron*.03p
Olives: Câpres*.4g; Tomate séchée*.8g; ~
Câpres: Cornichon*1g; Olives*1.5g; ~
Cornichon: Câpres*.6g; ~
Miel: Sirop d’érable*.75ml; Sucre*.8g; ~
Sirop d’érable: Miel*1.3g; Sucre*.8g; ~
Sucre: Miel*1g; ~
Pâte de tamarin: Citron vert*.04p#avec une pincée de sucre; ~
Gelée de cassis: Miel*1g; ~
Tofu fumé: Tofu ferme*1g; Champignon*1.2g
Chocolat noir: !Chocolat noir sans soja*1g
Pépites de chocolat: !Chocolat noir sans soja*1g#haché; Raisin sec*1g; Noisettes*.8g
Chocolat au lait: !Chocolat noir sans soja*1g; Chocolat noir*1g
Chocolat blanc: Chocolat noir*1g; Noix de coco râpée*.5g
Cacao non sucré: Café*.3g; ~
Mascarpone: Ricotta*1g; Fromage frais*1g; !Yaourt de soja*1g#égoutté dans un filtre à café
Yaourt grec: Yaourt nature*1g; Fromage blanc*1g; !Yaourt de soja*1g
Fromage blanc: Yaourt grec*1g; Ricotta*1g; !Yaourt de soja*1g
Roquefort: Fromage de chèvre*1g; Comté*1g
Caramel au beurre salé: Miel*.7g; Sirop d’érable*.6ml
Poudre d’amande: Noix de coco râpée*.8g; Graines de tournesol*1g#mixées en poudre; Farine*.6g
Pistache: Graines de courge*1g; Amandes*1g; ~
Noix de pécan: Noix*1g; Graines de tournesol*1g; ~
Graines de courge: Graines de tournesol*1g; Sésame*.6g; ~
Graines de tournesol: Graines de courge*1g; Sésame*.6g; ~
Noix de coco râpée: Amandes effilées*.8g; Sésame*.4g; ~
Datte: Figue sèche*1g; Abricot sec*1g; Raisin sec*1g
Cranberry séchée: Raisin sec*1g; Abricot sec*1g; ~
Cannelle: Extrait de vanille*2ml; ~
Extrait de vanille: Cannelle*.2g; ~
Vanille (gousse): Extrait de vanille*8ml; Cannelle*2g; ~
Eau de fleur d’oranger: Extrait de vanille*.4ml; ~
Sucre roux: Sucre*1g; Miel*.8g
Sucre glace: Sucre*1g#mixé très fin; Miel*.7g
Fraise: Framboise*1g; Pêche*1g; Kiwi*.008p
Framboise: Fraise*1g; Myrtille*1g; Mûre*1g
Myrtille: Mûre*1g; Framboise*1g; Raisin frais*1g
Mûre: Myrtille*1g; Framboise*1g
Fruits rouges surgelés: Cerise*1g; Pêche*1g
Cerise: Prune*1g; Framboise*1g
Pêche: Abricot*1g; Poire*.006p; Mangue*.003p
Abricot: Pêche*1g; Prune*1g
Banane: Poire*1p; Mangue*.5p
Mangue: Pêche*300g; Ananas*300g
Chorizo: !Allumettes de dinde*1g; Poivron*.006p#avec une cuillère de paprika; ~
Magret séché: Jambon cru (tranche)*.05p; Champignon*1.3g#bien dorés; ~
Truite fumée: Saumon fumé*1g; Jambon cru (tranche)*.05p
Sardine en boîte: Maquereau en boîte*1g; Thon au naturel*1g
Maquereau en boîte: Sardine en boîte*1g; Thon au naturel*1g
Edamame: Petits pois*1g; Fève surgelée*1g
Lait d’amande: Lait*1ml; !Boisson au soja*1ml; !Boisson au riz*1ml
Farine complète: Farine*1g; !Farine de riz*1g
Rhum blanc: Jus de pomme*1ml; ~
Sauce Worcestershire: Sauce soja*.8ml; ~
Raifort: Moutarde*1g; ~
Matcha: Thé vert*1g#en poudre fine; ~
Pain polaire: Tortilla de blé*1p; !Pain sans gluten*60g
Brioche: Pain*1g; !Pain sans gluten*1g
Allumettes de dinde: Champignon*1.3g; Tofu fumé*1g`.split('\n')){
const i=l.indexOf(':'),L=[];let sans=false
for(const x of l.slice(i+1).split(';').map(s=>s.trim())){if(x==='~'){sans=true;continue}
const m=x.match(/^(!?)(.+)\*([\d.]+)(g|ml|p)(?:#(.+))?$/);L.push({fort:!!m[1],n:m[2],k:+m[3],u:m[4]==='p'?'pièce':m[4],note:m[5]||''})}
SUBS.set(l.slice(0,i),{L,sans})}
// Épices et petites touches absentes du tableau : on peut toujours s'en passer.
const ACCESSOIRE=/^(cumin|curcuma|laurier|muscade|cardamome|sumac|ras-el|herbes de|poivre|piment|baies|cacao|paprika)/
const remplacants=n=>SUBS.get(n)||{L:[],sans:ACCESSOIRE.test(norm(n))}

/* ---------- Rôle d'un ingrédient dans un plat ---------- */
const PESE={'Œuf':55,'Ail (gousse)':5,'Laurier (feuille)':1,'Citron':60,'Citron vert':40,'Bouillon de légumes':10,'Oignon':110,'Échalote':30,'Oignon nouveau':20,'Oignon rouge':110,'Citronnelle':20,'Citron confit':50,'Safran (dose)':1,'Tomate':120,'Pain de mie (tranche)':35,'Jambon cru (tranche)':20,'Chou vert (feuille)':40,'Feuille de riz':10,'Feuille de brick':20,'Tortilla de blé':50,'Tortilla de maïs':40,'Céleri branche':60,'Carotte':125,'Navet':120,'Endive':150,'Chou vert':1000,'Chou-fleur':800,'Aubergine':280,'Courgette':230,'Poivron':180}
const masse=i=>i.u==='pièce'?i.q*(PESE[i.n]||150):i.q
const CHAIR=n=>{const k=norm(n);return (VIANDE.test(k)||POISSON.test(k)&&!/anchois/.test(k))&&!/bouillon|lardon|bacon|^jambon|saucisson|allumettes/.test(k)||/thon|tofu/.test(k)}
const _mots=new Map()
const motsDe=n=>{if(!_mots.has(n))_mots.set(n,norm(n).replace(/\(.*?\)/g,'').split(/[^a-z]+/).filter(w=>w.length>2&&!VAGUE.test(w)&&!/^(des|les|huile|gousse|feuilles?|filet|branche|graine)$/.test(w)).map(racine));return _mots.get(n)}
// Vrai si le nom du plat cite l'ingrédient.
function dansLeNom(r,n){if(/^(huile|vinaigre d|vinaigre b)/.test(norm(n)))return false
let t=' '+racine(r.name)+' ';if(n==='Pomme'||n==='Poire')t=t.replace(/ pomme (de terre|vapeur|a l huile)/g,' ')
if(n==='Pâtes'&&/ (penne|spaghetti|fusilli|tagliatelle|linguine) /.test(t))return true
if(/^Citron/.test(n)&&n!=='Citronnelle')return / citron(ne)? /.test(t)
const m=motsDe(n);return m.length>0&&m.slice(0,2).some(w=>t.includes(' '+w+' '))}
// Ce qui porte la recette et ne se remplace pas : les œufs montés en neige, la farine d'un pain, la crème fouettée.
const SALE=/^(Huile d’olive|Fromage de chèvre|Ail|Moutarde|Comté|Emmental|Tahini|Vinaigre|Sésame|Olives|Persil|Bouillon)/
function socle(r,i){if(!r.base)return false;const t=r._tx??(r._tx=norm(r.steps.join(' ')))
return i.n==='Œuf'?/en neige|jaunes|les blancs/.test(t):/^Farine/.test(i.n)?r.genre==='pain'||/petrir|jeter la farine/.test(t):i.n==='Crème'?/chantilly/.test(t):false}
function auCoeur(r,i){if(CHAIR(i.n))return true
if(dansLeNom(r,i.n))return true
if(i.n==='Œuf')return i.q>2
const tot=r._masse||(r._masse=r.items.reduce((s,x)=>s+(x.u==='ml'?x.q*.5:masse(x)),0)||1)
return masse(i)/tot>=(i.u==='ml'?.4:.24)}

/* ---------- Verdict ---------- */
const touche=(i,t,perso)=>i.n===t||famillesDe(i.n).includes(t)||t.startsWith('mot:')&&(' '+racine(i.n)).includes(' '+racine(t.slice(4)))||!!perso&&!FAMILLES[t]&&!GROUPES[t]&&!t.startsWith('mot:')&&(' '+racine(i.n)+' ').includes(' '+racine(t)+' ')
const MAXI=3 // au-delà, ce n'est plus le même plat
// Le lait de coco ne passe en premier que dans les plats qui s'y prêtent.
const COCO=/curry|gingembre|citronnelle|garam|curcuma|coriandre|citron vert|nuoc|sauce soja|tamarin/
const NOIX=['Fruits à coque','Arachide']
// Remplaçants possibles pour un ingrédient dans une recette donnée.
function optionsPour(r,i,ex,{coeur=false,groupe=true}={}){const S=remplacants(i.n),exo=r.items.some(x=>COCO.test(norm(x.n))),rang=o=>o.fort?-2:o.n==='Lait de coco'?(exo?-1:5):0
const doux=SUCRE.has(r.genre)&&r.base
return {L:S.L.filter(o=>!(doux&&SALE.test(o.n))&&!(doux&&i.n==='Farine'&&o.n==='Fécule de maïs'&&i.q>50)&&(!o.fort||groupe)&&(!coeur||o.fort)&&!r.items.some(x=>x.n===o.n)&&!ex.some(t=>touche({n:o.n},t))&&!(ex.some(t=>NOIX.includes(t))&&famillesDe(o.n).some(f=>NOIX.includes(f)))).filter((o,k,a)=>a.findIndex(x=>x.n===o.n)===k).sort((a,b)=>rang(a)-rang(b)),sans:S.sans&&!coeur}}
const chiffre=(o,q)=>{const v=q*o.k;return o.u==='pièce'?Math.max(.25,Math.round(v*4)/4):v>=20?Math.round(v/5)*5:Math.max(1,Math.round(v*2)/2)}
// niveaux : Map aliment -> 'adapter' | 'strict'. Renvoie {etat:'ok'|'adapte'|'non', r, causes, rempl, coupable}
function juger(r,niv,choix,perso){const ex=[...niv.keys()],items=[],rempl=[],causes=new Set();let coupable=null
for(const i of r.items){const L=ex.filter(t=>touche(i,t,r.perso)&&!sansObjet(t,r)),ov=choix[i.n]
if(!L.length&&ov===undefined){items.push(i);continue}
L.forEach(t=>causes.add(t))
if(coupable)continue
if(L.some(t=>niv.get(t)==='strict')||L.length&&socle(r,i)){coupable=i;continue}
const groupe=!L.length||L.every(t=>GROUPES[t]),coeur=L.length>0&&auCoeur(r,i),o=optionsPour(r,i,ex,{coeur,groupe}),veut=ov!==undefined?ov:perso[i.n]
let v=veut?o.L.find(x=>x.n===veut):null
if(!v&&!(veut===''&&o.sans))v=o.L[0]||null
if(!v&&!o.sans){coupable=i;continue}
if(!v){rempl.push({de:i,vers:null,note:'',t:L});continue}
const n={q:chiffre(v,i.q),u:v.u,n:v.n,key:cle(v.n,v.u)},deja=items.find(x=>x.key===n.key)
if(deja){items[items.indexOf(deja)]={...deja,q:deja.q+n.q}}else items.push(n)
rempl.push({de:i,vers:n,note:v.note,t:L})}
if(r.perso)for(const t of ex)if(t.startsWith('mot:')&&contient(r,t)&&!causes.has(t)){causes.add(t);coupable=coupable||{n:nomGout(t)}}
if(!coupable&&rempl.filter(x=>x.vers).length>MAXI)coupable=rempl[0].de
const C=[...causes]
if(coupable)return {etat:'non',r,causes:C,rempl:[],coupable}
if(!rempl.length)return {etat:'ok',r,causes:C,rempl}
return {etat:'adapte',r:r.avec(items,{rempl}),causes:C,rempl}}

/* ---------- Versions des recettes selon la liste noire en cours ---------- */
let _ver=new Map(),_vrev='',_vers=new Map()
const niveaux=(taste=cfg().taste)=>new Map(Object.keys(taste).filter(k=>taste[k]<0).map(k=>[k,taste[k]===-2?'strict':'adapter']))
const VIDE_={}
let _niv=null,_choix=null,_sub=null
function preparer(){const etat=rev+'|'+_abs;if(_vrev===etat)return;_vrev=etat
const n=niveaux(),s=Object.fromEntries(all('sub:')),c=Object.fromEntries(all('rs:')),sig=JSON.stringify([[...n],s,c,R.size,all('my:').map(x=>x[0])])
_ver=_vers.get(sig);if(!_ver){if(_vers.size>24)_vers.clear();_ver=new Map();_vers.set(sig,_ver)}
_niv=n;_sub=s;_choix=c}
function ver(id){preparer();let v=_ver.get(id);if(!v){const r=R.get(id);if(!r)return {etat:'ok',r:undefined,causes:[],rempl:[]};v=juger(r,_niv,_choix[id]||VIDE_,_sub);_ver.set(id,v)}return v}
const V=id=>ver(id).r
const tous=()=>[...R.keys()].map(V)
const interdit=r=>ver(r.id).etat==='non'
const raisons=r=>ver(r.id).causes
// Effet d'une liste noire (réelle ou à l'essai) sur tout le catalogue, éventuellement limité à un aliment.
function effet(niv=niveaux(),t=null){const e={ok:0,adapte:0,non:0},s=Object.fromEntries(all('sub:')),c=Object.fromEntries(all('rs:'))
for(const r of R.values()){if(t&&!contient(r,t))continue;e[juger(r,niv,c[r.id]||VIDE_,s).etat]++}return e}
const essai=(L,mode='adapter')=>{const n=niveaux();for(const t of L)n.set(t,mode);return n}
const jugeEssai=(r,niv)=>juger(R.get(r.id)||r,niv,get('rs:'+r.id)||VIDE_,Object.fromEntries(all('sub:')))
// Plats proches, autorisés, pour remplacer un plat écarté.
function pareils(r,n=6){const o=R.get(r.id)||r,gros=new Set(o.items.filter(i=>!cfg().basiques.includes(i.n)).map(i=>i.n)),fam=new Set([famille(o)]),out=[]
const S=[...R.values()].filter(x=>x.genre===o.genre).map(x=>V(x.id)).filter(x=>x.id!==o.id&&!interdit(x)&&!info(x.id).hidden).map(x=>{let s=(x.type===o.type)*1.4+(x.cat===o.cat)*1.2+(x.four===o.four)*.3-Math.abs(x.time-o.time)/60;let k=0;for(const i of x.items)if(gros.has(i.n))k++
return [x,s+k/Math.max(4,x.items.length)*3]}).sort((a,b)=>b[1]-a[1])
for(const[x]of S){if(fam.has(famille(x)))continue;fam.add(famille(x));out.push(x);if(out.length>=n)break}return out}

/* ---------- Étapes d'une recette adaptée ---------- */
// Découpe un texte et repère les mots qui désignent un ingrédient remplacé : [texte, remplacement|null].
function reperer(t,r){if(!r.rempl?.length)return [[t,null]]
const C=r.rempl.map(x=>({x,m:motsDe(x.de.n)})).filter(c=>c.m.length),out=[],T=t.split(/([\p{L}]+)/u);let cours=null
for(let k=0;k<T.length;k++){const w=racine(T[k]||'');let c=null
if(k%2&&w.length>2){c=C.find(c=>c.m[0]===w)||(cours&&cours.m.includes(w)?cours:null)
if(c&&c.x.de.n==='Pomme'&&/^ de terre/.test(T.slice(k+1,k+4).join('')))c=null
if(c&&c.x.de.n==='Lait'&&/^ de coco/.test(T.slice(k+1,k+4).join('')))c=null
if(c&&c.x.de.n==='Beurre'&&/^ de cacah/.test(T.slice(k+1,k+4).join('')))c=null}
if(c&&cours===c){for(let j=cours.i;j<out.length;j++)out[cours.i][0]+=j>cours.i?out[j][0]:'';out.length=cours.i+1;out[cours.i][0]+=T[k]}
else if(c){out.push([T[k],c.x]);cours={...c,i:out.length-1};C.splice(C.indexOf(C.find(z=>z.x===c.x)),1,cours)}
else{out.push([T[k],null]);if(k%2&&!/^(de|du|des|d|la|le|les|l|a|au|en)$/.test(norm(T[k]))||!(k%2)&&/[.,;:!?/]/.test(T[k]))cours=null}}
return out.filter(x=>x[0]!=='')}
// Ingrédients utilisés dans une étape, version adaptée, et ceux dont il faut signaler le remplacement.
function usages(t,r){const o=R.get(r.id)||r,u=utilises(t,o),L=[];for(const i of u){const x=r.rempl?.find(x=>x.de.n===i.n);if(!x)L.push(r.items.find(y=>y.n===i.n)||i);else if(x.vers)L.push(r.items.find(y=>y.key===x.vers.key)||x.vers)}
const cites=new Set(reperer(t,r).filter(x=>x[1]).map(x=>x[1]))
return {L:[...new Set(L)],muets:(r.rempl||[]).filter(x=>u.some(i=>i.n===x.de.n)&&!cites.has(x))}}
const nomBas=n=>{const s=nomNu({n});return s[0].toLowerCase()+s.slice(1)}
const parle=(t,r)=>reperer(t,r).map(([s,x])=>x?(x.vers?nomBas(x.vers.n):'(sans '+s+')'):s).join('')

/* ---------- Ce que l'appli apprend de vos choix ---------- */
let _er=-1,_ew=null
function envie(r){if(_er!==rev){_er=rev;_ew={};for(const[id,v]of all('env:')){const o=R.get(isNaN(id)?id:+id);if(o)for(const i of o.items)if(!BASIQUES.includes(i.n)){const w=_ew[i.n]||(_ew[i.n]=[0,0]);w[0]+=v.v;w[1]++}}}
let s=0,n=0;for(const i of r.items){const w=_ew[i.n];if(w){s+=w[0]/(w[1]+2);n++}}
const moi=get('env:'+r.id);return (n?s/n:0)*1.6+(moi?moi.v*(moi.v<0?2:.5):0)}
