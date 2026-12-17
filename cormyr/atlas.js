const sheets = {toril:'Toril', faerun:'Faerûn', cormyr:'Cormyr'}
// Each region has a centre and the width of its initial view, in map units.
const regions = {
 toril:[
 ['Anchôromé',207,142,384,'Navnet bruges både om øerne og om landet nord for Maztica. Afgrænsningen er usikker.'],
 ['Maztica',227,329,292,'På den anden side af Trackless Sea ligger Payit og Nexal.'],
 ['Katashaka',316,543,440,'Syd for Maztica ligger dette vidtstrakte kontinent. Kysten og indlandet er skøn.'],
 ['Arandron',619,632,350,'Et sparsomt beskrevet sydligt land. Placeringen er usikker.'],
 ['Faerûn',695,200,425,'Åbn regionskortet fra Sword Coast til de østlige stepper.','faerun'],
 ['Zakhara',826,455,349,'Ørkenvejene i Land of Fate forbinder oaser og handelsbyer.'],
 ['Kara-Tur',1068,225,506,'Øst for Faerûn ligger kejserrigerne Shou Lung og T’u Lung.'],
 ['Ossë',1330,547,385,'Et fjernt kontinent på den anden side af Kara-Tur. Omrids og størrelse er usikre.'],
 ['Evermeet',454,220,210,'Alfernes ø i Trackless Sea.'],
 ['Kozakura og Wa',1283,285,230,'Øriger langs Kara-Turs østkyst.'],
 ['Akota',697,479,225,'Øgruppe vest for Zakhara. Omridset er omtrentligt.'],
 ['Hordelands',886,172,255,'Stepperne mellem Faerûn og Kara-Tur.']
 ],
 faerun:[
 ['Icewind Dale',269,53,224,'Nord for Spine of the World ligger Ten-Towns.'],
 ['The North',355,142,322,'Veje og floder forbinder de nordlige dale og fæstninger.'],
 ['Sword Coast',304,281,326,'Kyststrækningen mellem de store handelsbyer mod vest.'],
 ['Moonshae Isles',144,320,228,'Øerne vest for Sword Coast er hjemsted for både Ffolk og nordboer.'],
 ['Western Heartlands',415,351,231,'Handelsvejene langs Chionthar fører mod Baldur’s Gate.'],
 ['Anauroch',536,181,300,'Store sand- og stenørkener dækker ruinerne af Netheril.'],
 ['Cormyr',609,343,186,'Åbn det detaljerede kort med veje, bjergpas og lokale rejseafstande.','cormyr'],
 ['Dalelands',672,289,164,'Selvstændige dale mellem Cormanthor og Thunder Peaks.'],
 ['Sembia',694,341,146,'Handelsbyer mellem Dalelands og Sea of Fallen Stars.'],
 ['Moonsea',735,218,216,'Befæstede byer konkurrerer om handelen langs søens bredder.'],
 ['The Vast',803,274,169,'Området øst for Dragon Reach, med havnebyen Ravens Bluff.'],
 ['Damara',838,142,212,'Bjerglandet nord for Impiltur grænser op til Vaasa.'],
 ['Impiltur',881,216,188,'Kongerige ved den nordøstlige del af det indre hav.'],
 ['Rashemen',1011,204,217,'Skovland med barske vintre nord for Thay.'],
 ['Thay',1029,335,220,'De røde troldmænds højslette øst for Thesk.'],
 ['Thesk',943,309,156,'Karavaner fra øst møder skibsfarten ved Telflamm.'],
 ['The Ride',685,162,210,'Græsland mellem Anauroch og Moonsea.'],
 ['Amn',375,450,190,'Købmandsriget ved Sea of Swords har Athkatla som vigtig havn.'],
 ['Tethyr',365,495,166,'Landet mellem Amn og Calimshan.'],
 ['Calimshan',344,557,190,'Handel langs kysten fra Calimport til Memnon.'],
 ['Dragon Coast',621,422,210,'Havne og uafhængige byer syd for Dragonmere.'],
 ['Turmish',728,444,168,'En skovrig halvø med den store handelsby Alaghôn.'],
 ['Chessenta',824,484,181,'Rivaliserende bystater syd for det indre hav.'],
 ['Mulhorand',942,458,198,'Et af de gamle riger langs Alamber Sea.'],
 ['Unther',876,515,164,'Gammelt rige ved Alamber Seas vestlige kyst.'],
 ['Chult',302,677,262,'Tæt jungle og bjerge på den vestlige halvø.'],
 ['Halruaa',620,736,235,'Et bjergrigt land med en lang tradition for magi.'],
 ['The Shaar',681,613,334,'Vidstrakte sydlige græssletter.'],
 ['Dambrath',850,696,234,'Hestesletter ved den sydlige kyst.'],
 ['The Great Rift',803,601,167,'Gulddværgenes hjem i den dybe kløft.'],
 ['Durpar',1063,621,245,'Handelsland ved Golden Water.'],
 ['Raurin',1174,460,249,'Ørkenområdet med spor efter Imaskar.'],
 ['The Endless Waste',1244,252,385,'Store stepper og karavaneruter mod Kara-Tur.']
 ],cormyr:[]
}
const towns={
 toril:[
 ['Waterdeep',581,211,'Stor havneby på Faerûns vestkyst.'],['Suzail',694,245,'Cormyrs hovedstad ved Dragonmere.'],['Port Nyanzaru',626,322,'Havn på Chults nordkyst.'],
 ['Nexal',217,311,'By i Mazticas højland.'],['Ulatos',284,329,'By i Payit i det østlige Maztica.'],['Kultaka',229,277,'Krigerrige i Maztica.'],
 ['Huzuz',834,478,'Zakhara har sit politiske centrum i den gyldne by.'],['Hiyal',803,448,'Karavaneby i Zakhara.'],['Qudra',847,398,'Befæstet havn i det nordlige Zakhara.'],
 ['Kuo Te’ Lung',1105,235,'Shou Lungs kejserlige hovedstad.'],['Shou Lung',1060,179,'Stort kejserrige i det østlige Kara-Tur.'],['T’u Lung',1110,332,'Rige syd for Shou Lung.'],['Tabot',964,281,'Bjergland i det vestlige Kara-Tur.'],['Wa',1244,295,'Ørige i Kara-Tur.'],['Kozakura',1267,245,'Øgruppe øst for fastlandet.'],['Leuthilspar',454,220,'Evermeets hovedstad.']
 ],
 faerun:[
 ['Bryn Shander',268,59,'Handelscentrum i Ten-Towns.'],['Luskan',228,157,'Havn ved floden Mirar.'],['Neverwinter',232,193,'Kystby ved Neverwinter River.'],['Waterdeep',247,232,'City of Splendors ved Sword Coast.'],['Silverymoon',371,145,'By ved Rauvin og centrum for lærdom.'],['Mirabar',291,128,'Mineby ved Mirar.'],['Yartar',321,197,'Handelsby ved Dessarin.'],['Daggerford',261,268,'Befæstet by ved Delimbiyr.'],['Baldur’s Gate',282,364,'Havneby ved Chionthar.'],['Candlekeep',302,394,'Kloster og bibliotek på kysten.'],['Beregost',324,406,'Vejby syd for Baldur’s Gate.'],['Elturel',357,366,'By ved Chionthar.'],['Iriaebor',419,337,'Tårnbyen på handelsvejen mod øst.'],['Scornubel',398,350,'Karavaneby ved floden.'],['Caer Callidyrr',162,316,'Sæde for kongemagten på Alaron.'],
 ['Athkatla',320,443,'Amns store handelshavn.'],['Murann',308,471,'Havn i det sydlige Amn.'],['Zazesspur',328,507,'Havneby i Tethyr.'],['Darromar',396,508,'By ved Ith.'],['Calimport',331,579,'Calimshans gamle havneby.'],['Memnon',309,546,'Havn ved floden Agis.'],
 ['Suzail',593,369,'Hovedstaden ved Dragonmere.'],['Arabel',620,328,'Karavaneknudepunkt nord for Wyvernwater.'],['Marsember',617,365,'Byen af kanaler og krydderier.'],['Tilverton',644,305,'Ved passet mod Dalelands.'],['Shadowdale',680,271,'Landsby ved Ashaba.'],['Myth Drannor',719,257,'Ruiner i Cormanthor.'],['Highmoon',665,315,'By i Deepingdale.'],['Selgaunt',707,347,'Sembisk handelshavn.'],['Ordulin',722,315,'Sembias politiske centrum.'],['Westgate',659,402,'Handelshavn på Dragon Coast.'],['Teziir',605,411,'By syd for Dragonmere.'],
 ['Zhentil Keep',681,214,'Fæstningsby ved Moonsea.'],['Hillsfar',731,242,'Havn syd for Moonsea.'],['Mulmaster',797,245,'By ved Moonseas østlige ende.'],['Ravens Bluff',800,304,'Havn i The Vast.'],['Tantras',791,282,'By ved Dragon Reach.'],['Halarahh',627,749,'Halruaas hovedstad.'],['Port Nyanzaru',306,633,'Havn ved Chults nordkyst.'],['Alaghôn',714,433,'Handelsby ved Vilhon Reach.'],
 ['Heliogabalus',851,160,'Damaras hovedstad.'],['Lyrabar',857,241,'Kystby i Impiltur.'],['Telflamm',947,297,'Vestlig havn på karavaneruten fra øst.'],['Immilmar',1010,202,'Rashemen har sit politiske centrum her.'],['Eltabbar',1034,327,'Troldmandsby i Thay.'],['Bezantur',980,376,'Thayansk havneby.'],['Cimbar',838,455,'En af Chessentas bystater.'],['Skuld',919,483,'Mulhorands gamle hovedstad.'],['Unthalass',879,499,'Hovedstad i Unther.'],['Eartheart',799,613,'Gulddværgenes by ved Great Rift.'],['Delzimmer',847,652,'Karavaneby syd for The Shaar.'],['Heldapan',1076,655,'Handelsby i Durpar.']
 ],cormyr:places
}
const worldEvents=[
 [1350,'Azoun IV regerer i Cormyr.','Suzail'],
 [1352,'Gondegal forsøger at danne sit eget rige i Cormyr.','Suzail'],
 [1356,'Drager hærger Dalelands. Syluné dør under angrebet på Shadowdale.','Shadowdale'],
 [1357,'Prinsens år. Kong Virdin falder i krigen mod Zhengyi.','Heliogabalus'],
 [1358,'Time of Troubles. Guderne vandrer på Toril, og magien bliver ustabil.','Waterdeep'],
 [1360,'Tuigan-hæren lider nederlag ved Phsant i Thesk.','Telflamm'],
 [1361,'Cordells ekspedition fra Amn når Maztica.','Ulatos'],
 [1371,'Azoun IV dør i kampen mod Nalavara.','Suzail'],
 [1372,'Tilverton ødelægges i kampen mod Shadovar.','Tilverton']
]
let sheet='toril'
let targets=[]
const noteSheet=n=>n.sheet||'cormyr'
const currentEvents=()=>sheet==='cormyr'?events:worldEvents
function switchMap(id,reset=true){
 if(placing||mode==='edit')return
 if(tracing)finishTracing()
 closePanel()
 const changeSheet=sheet!==id || currentTrip===null
 sheet=id
 if(changeSheet)readWaypoints()
 highlightedPlace=null
 $('brand-name').textContent=sheets[id]
 updatePlayerControls()
 $('world').style.backgroundImage='url('+id+'.webp)'
 view.classList.toggle('local',id==='cormyr')
 $('tilver').hidden=id!=='cormyr'
 $('maps').replaceChildren()
 for(const [key,name] of Object.entries(sheets)){
  const b=document.createElement('button')
  b.textContent=name
  b.className=key===id?'primary':''
  b.setAttribute('aria-current',key===id?'true':'false')
  b.onclick=()=>{history.replaceState(null,'','#'+key);switchMap(key);}
  $('maps').append(b)
 }
 if(reset)fit()
 render()
}
function selectRegion(id,r){
 if(r[5]){switchMap(r[5]);return}
 switchMap(id)
 scale=Math.max(min,Math.min(5,view.clientWidth/r[3],view.clientHeight/(r[3]*.63)))
 x=view.clientWidth/2-r[1]*scale
 y=view.clientHeight/2-r[2]*scale
 paint()
 toast(r[0]+' · '+r[4])
}
function drawNames(){
 const layer=$('labels')
 layer.replaceChildren()
 targets=[]
 if(sheet==='cormyr')return
 const boxes=[]
 const full=scale/min
 const large=full>=2.1
 const w=view.clientWidth,h=view.clientHeight
 function add(p,kind){
  const px=x+p[1]*scale,py=y+p[2]*scale
  const town=kind==='town'
  const title=town?placeName(p):p[0]
  const size=town?13:Math.min(24,Math.max(14,scale*23))
  const half=title.length*size*.28+(kind==='gateway'?28:5)
  const cy=py+(town?12:0)
  if(px<0||py<0||px>w||py>h)return
  if(boxes.some(b=>Math.abs(b.x-px)<b.half+half&&Math.abs(b.y-cy)<(town?28:35)))return
  const el=document.createElement('span')
  el.className=kind
  el.style.left=px+'px';el.style.top=py+'px'
  if(!town)el.style.fontSize=size+'px'
  el.textContent=title
  layer.append(el)
  boxes.push({x:px,y:cy,half})
  targets.push({p,town,px,cy,half})
 }
 const list=regions[sheet]
 for(const r of list)if(r[5]&&full<3.6)add(r,'gateway')
 if(large)for(const p of towns[sheet])add(p,'town')
 for(const r of list)if(!r[5]&&(full>1.3||r[3]>=210||sheet==='toril')&&!['Anauroch','The Shaar','The Endless Waste','Chult'].includes(r[0]))add(r,'region')
}
function mapTap(px,py){
 const hit=targets.find(a=>Math.abs(a.px-px)<=a.half+4&&Math.abs(a.cy-py)<21)
 if(hit){if(hit.town)place(hit.p);else selectRegion(sheet,hit.p);return}
 const near=regions[sheet].map(r=>[r,Math.hypot((px-x)/scale-r[1],(py-y)/scale-r[2])]).sort((a,b)=>a[1]-b[1])[0]
 if(near&&near[1]<near[0][3]*.38)selectRegion(sheet,near[0])
 else zoom(1.7,px,py)
}
function browse(regionsOnly){
 openPanel('search',regionsOnly?'Regioner':'Find sted','<input id="query" type="search" placeholder="Søg på tværs af kort"><div id="results"></div>')
 function filter(){
  const q=$('query').value.toLocaleLowerCase().trim()
  const results=$('results')
  results.replaceChildren()
  for(const id of [sheet,...Object.keys(sheets).filter(k=>k!==sheet)]){
   const list=regionsOnly?regions[id]:id==='cormyr'?playerPlaces:towns[id]
   const hits=list.filter(p=>[p[0],placeName(p)].some(t=>t.toLocaleLowerCase().includes(q)))
   if(!hits.length)continue
   const heading=document.createElement('h3')
   heading.textContent=sheets[id];results.append(heading)
   for(const p of hits)entry(results,regionsOnly?p[0]:placeName(p),regionsOnly?p[4]:description(p),()=>{
    if(regionsOnly){selectRegion(id,p);return}
    switchMap(id);if(id==='cormyr'){inspectPlace(p);return}
    focusPoint(p[1],p[2]);place(p)
   })
  }
  if(!results.children.length)results.textContent='Ingen resultater.'
 }
 $('query').oninput=filter;filter()
}
function visitEvent(event){
 const id=[sheet,'faerun','toril','cormyr'].find(k=>towns[k].some(p=>p[0]===event[2]))
 switchMap(id);setYear(event[0])
 const p=towns[id].find(p=>p[0]===event[2])
 focusPoint(p[1],p[2]);toast(placeName(p))
}
