const $=id=>document.getElementById(id)
const paths={search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6',book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',plus:'M12 4V20M4 12H20',minus:'M4 12H20',fit:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',prev:'M15 5L8 12L15 19',next:'M9 5L16 12L9 19',close:'M5 5L19 19M5 19L19 5',clock:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 6V12L16 14',pen:'M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10',flag:'M5 22V3Q10 1 14 4L21 3V14Q16 16 12 13L5 14'}
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const events=[
[1350,'Azoun IV regerer fra Suzail. Tilverton er selvstændig.','Suzail'],
[1352,'Gondegal indtager Arabel. Efter otte dages styre genvinder kronen byen.','Arabel'],
[1356,'Tilverton kommer under Cormyrs beskyttelse efter en orkbelejring.','Tilverton'],
[1357,'Prinsens år. Castle Crag er under opførelse ved Gnoll Pass.','Castle Crag'],
[1358,'Under Time of Troubles ødelægges Castle Kilgrave. Helmlands opstår.','Castle Kilgrave'],
[1360,'Azoun IV leder felttoget mod Tuigan-horden og fælder Yamun Khahan.','Suzail'],
[1367,'Castle Crag bevogter vejen gennem Gnoll Pass som kongelig garnison.','Castle Crag'],
[1371,'Azoun IV og dragen Nalavara dør i kamp. Alusair bliver regent for Azoun V.','Suzail'],
[1372,'Tilverton går til grunde. Et mørkt krater står tilbage på byens plads.','Tilverton']]
const panel=$('panel'),view=$('viewport'),key='cormyr.atlas.v1'
let year=1357,notes=[],showHistory=true,showNotes=true,mode='',draft=null,selected=null,placing=false
let revision=null,timer
function load(){
 try{revision=localStorage.getItem(key);if(revision){const state=JSON.parse(revision);notes=state.notes;year=state.year;showNotes=state.showNotes;showHistory=state.showHistory}}
 catch{warn()}
}
function warn(){ $('notice').hidden=false;$('notice').textContent='Lokal lagring er utilgængelig. Gem en fil under Kortlag, før du lukker.' }
function persist(){
 try{
 if(localStorage.getItem(key)!==revision){$('notice').hidden=false;$('notice').textContent='Ændringer i en anden fane. Eksportér dine noter, og genindlæs siden.';return false}
 const value=JSON.stringify({year,notes,showNotes,showHistory})
 localStorage.setItem(key,value);revision=value;return true
 }catch{warn();return false}
}
function toast(text){clearTimeout(timer);$('toast').hidden=false;$('toast').textContent=text;timer=setTimeout(()=>$('toast').hidden=true,2800)}
function escapeText(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function visible(note){return note.from<=year&&(note.to===null||note.to>=year)}
function period(note){return note.from+(note.to===null?' og frem':note.to===note.from?'':'–'+note.to)+' DR'}
function placeName(p){return p[0]==='Tilverton'&&showHistory&&year>=1372?'Tilverton Scar':p[0]}
function description(p){
 const name=p[0]
 if(!showHistory&&['Tilverton','Suzail','Castle Kilgrave','Castle Crag','Arabel','Skull Crag'].includes(name))return 'Historiske oplysninger er skjult.'
 if(name==='Tilverton')return year<1356?'Selvstændig by ved Tilver’s Gap.':year>=1372?'Et mørkt krater har erstattet byen.':'By under Cormyrs beskyttelse siden 1356 DR.'
 if(name==='Suzail')return year>=1371?'Hovedstad. Alusair regerer på vegne af Azoun V.':p[3]
 if(name==='Castle Kilgrave'&&year>=1358)return 'Ødelagt under Time of Troubles. Området kaldes Helmlands.'
 if(name==='Castle Crag'&&year!==1357)return year>=1367?'Bemandet fæstning ved Gnoll Pass.':year<1357?'Kronen bygger en fæstning ved passet.':'Kongeligt forsvarsværk ved Gnoll Pass.'
 if(name==='Arabel'&&year<1353)return 'Befæstet handelsby ved fire store veje.'
 if(name==='Skull Crag'&&year>=1358)return 'Mineby i Storm Horns.'
 return p[3]
}
let scale=1,x=0,y=0,min=1
function fit(){
 min=Math.min(view.clientWidth/1496,view.clientHeight/829)
 scale=min;x=y=0;paint()
}
function paint(){
 const w=view.clientWidth,h=view.clientHeight
 function bound(v,space){return space>=0?space/2:Math.min(0,Math.max(space,v))}
 x=bound(x,w-scale*1496);y=bound(y,h-scale*829)
 $('world').style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
 drawNames()
 drawPlayerLayer()
 for(const el of $('pins').children){el.style.left=x+scale*el.dataset.x+'px';el.style.top=y+scale*el.dataset.y+'px'}
}
function zoom(f,cx=view.clientWidth/2,cy=view.clientHeight/2){
 const next=Math.max(min,Math.min(5,scale*f))
 x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;paint()
}
function focusPoint(px,py){
 scale=Math.max(scale,sheet==="cormyr"?1.35:3.3);x=view.clientWidth*.5-px*scale;y=view.clientHeight*.5-py*scale;paint()
}
function pin(obj,label,type,fn){
 const b=document.createElement('button');b.className='pin';b.dataset.x=obj.x;b.dataset.y=obj.y;b.title=label;b.setAttribute('aria-label',label)
 b.innerHTML='<i style="background:'+(type==='flag'?'#634268':'#a1442f')+'">'+icon(type)+'</i>'
 b.onclick=fn;$('pins').append(b)
}
function render(){
 $('slider').value=year;$('slider').style.setProperty('--progress',(year-1350)*4+'%')
 $('year').textContent=year+' DR';$('prev').disabled=year===1350;$('next').disabled=year===1375
 const e=currentEvents().filter(a=>a[0]<=year).at(-1)
 $('event').textContent=showHistory?(e[0]===year?'':e[0]+' DR · ')+e[1]:'Historiske oplysninger er skjult.'
 const t=$('tilver');t.style.color=year>=1372&&showHistory?'#262128':'#593854'
 t.firstElementChild.innerHTML=placeName(places.find(p=>p[0]==='Tilverton'))+'<small>'+(showHistory?(year<1356?'SELVSTÆNDIG':year<1372?'PROTEKTORAT':'KRATER'):'')+'</small>'
 $('helmlands').hidden=sheet!=='cormyr'||!showHistory||year<1358
 $('pins').replaceChildren()
 if(showHistory&&year===e[0]){const p=towns[sheet].find(a=>a[0]===e[2]);if(p)pin({x:p[1],y:p[2]},e[2],'flag',()=>place(p))}
 if(showNotes)notes.filter(n=>noteSheet(n)===sheet&&visible(n)).forEach(n=>pin(n,n.title,'pen',()=>detail(n)))
 $('count').textContent=notes.filter(visible).length||''
 paint()
 if(mode==='place')place(selected)
 if(mode==='search')$('query').oninput()
 if(mode==='journal')journal()
 if(mode==='history')historyList()
 if(mode==='player-layers')showLayers()
 if(mode==='player-route')showRoute()
 if(mode==='player-road'&&shownRoad)showRoadEstimate(shownRoad)
 if(mode==='detail'&&!visible(selected))closePanel()
}
function setYear(v){
 if(mode==='edit'||placing)return
 year=Math.max(1350,Math.min(1375,v));render();persist()
}
$('slider').oninput=e=>setYear(+e.target.value)
$('prev').onclick=()=>setYear(year-1);$('next').onclick=()=>setYear(year+1)
$('zin').onclick=()=>zoom(1.35);$('zout').onclick=()=>zoom(1/1.35);$('fit').onclick=fit
const pointers=new Map()
let start,moved
function point(e){const r=view.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function pair(){const [a,b]=[...pointers.values()];return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
view.onpointerdown=e=>{
 if(e.target.closest('button')&&!placing)return
 view.setPointerCapture(e.pointerId);start=point(e);pointers.set(e.pointerId,start);moved=pointers.size>1
}
view.onpointermove=e=>{
 const before=pointers.get(e.pointerId);if(!before)return
 const now=point(e),two=pointers.size===2,old=two&&pair()
 if(Math.hypot(now[0]-start[0],now[1]-start[1])>5)moved=true
 pointers.set(e.pointerId,now)
 if(two){const a=pair();zoom(a[2]/Math.max(1,old[2]),old[0],old[1]);x+=a[0]-old[0];y+=a[1]-old[1]}
 else if(moved){x+=now[0]-before[0];y+=now[1]-before[1]}
 paint()
}
view.onpointercancel=e=>{pointers.delete(e.pointerId);moved=true}
// Et tryk på kortet kan åbne panelet, før browseren sender sit klik. Det klik må ikke ramme panelets knapper.
let ghostUntil=0
document.addEventListener('click',e=>{
 if(performance.now()>ghostUntil)return
 ghostUntil=0
 if(e.target.closest('#panel')){e.preventDefault();e.stopPropagation()}
},true)
view.onpointerup=e=>{
 if(!pointers.delete(e.pointerId)||moved)return
 ghostUntil=performance.now()+600
 const a=point(e),px=(a[0]-x)/scale,py=(a[1]-y)/scale
 if(px<0||py<0||px>1496||py>829)return
 if(placing){edit({...draft,x:px,y:py});return}
 if(tracing){takeRoutePoint(px,py);return}
 if(!panel.hidden){if(mode!=='edit')closePanel();return}
 if(sheet!=="cormyr"){mapTap(...a);return}
 const near=playerPlaces.map(p=>[p,Math.hypot(p[1]-px,p[2]-py)*scale]).sort((a,b)=>a[1]-b[1])[0]
 if(near[1]<26){highlightedPlace=near[0];drawPlayerLayer();place(near[0]);}
}
view.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),...point(e))}
new ResizeObserver(()=>{
 fit()
 if(sheet==='cormyr'&&view.clientHeight>view.clientWidth*.8)zoom(view.clientHeight/(829*scale))
}).observe(view)
function lock(on){
 $('maps').hidden=on
 view.classList.toggle('placing',placing||tracing)
 for(const id of ['regions','slider','prev','next','search','journal','options','historyBtn'])$(id).disabled=on
 if(!on){$('prev').disabled=year===1350;$('next').disabled=year===1375}
 $('pins').style.pointerEvents=on?'none':''
 updatePlayerControls();drawPlayerLayer()
}
function closePanel(){
 if((mode==='edit'||(placing&&draft.x!==undefined))&&!confirm('Kassér ændringerne i noten?'))return
 mode='';panel.hidden=true;placing=false;draft=null;$('banner').hidden=true;$('add').innerHTML=icon('plus')+'Ny note';lock(false)
}
function openPanel(type,title,html){
 mode=type;panel.hidden=false;panel.innerHTML='<div class="top"><h2>'+escapeText(title)+'</h2><button id="close" aria-label="Luk">'+icon('close')+'</button></div>'+html
 $('close').onclick=closePanel;panel.scrollTop=0
}
function entry(parent,title,text,fn){
 const b=document.createElement('button');b.className='entry';b.innerHTML='<span>'+escapeText(title)+'</span><small>'+escapeText(text)+'</small>';b.onclick=fn;parent.append(b)
}
function place(p){
 selected=p
 const label = sheet==='cormyr' ? '<p class="location-kind">'+kindNames[placeKind(p)]+'</p>' : ''
 const routeAction = '<button class="line wide" id="waypoint">Føj til min rute</button>'
 openPanel('place',placeName(p),label+'<p>'+escapeText(description(p))+'</p><button class="primary wide" id="here">Skriv note her</button>'+routeAction)
 $('waypoint').onclick=()=>{if(addWaypoint(p[1],p[2],p[0]))showRoute();}
 $('here').onclick=()=>edit({...fresh(),x:p[1],y:p[2],title:placeName(p)})
 if(showHistory)currentEvents().filter(a=>a[2]===p[0]&&a[0]<=year).reverse().forEach(a=>entry(panel,a[0]+' DR',a[1],()=>setYear(a[0])))
 notes.filter(n=>noteSheet(n)===sheet&&visible(n)&&Math.hypot(n.x-p[1],n.y-p[2])<24).forEach(n=>entry(panel,n.title,period(n),()=>detail(n)))
}
$('search').onclick=()=>browse(false)
$('regions').onclick=()=>browse(true)
function historyList(){
 openPanel('history','Krønike','<p class="muted">Udvalgte begivenheder til og med '+year+' DR. Kortet viser årets slutning. Lilla flag markerer årets begivenhed.</p>')
 if(showHistory)currentEvents().filter(a=>a[0]<=year).reverse().forEach(a=>entry(panel,a[0]+' DR · '+a[2],a[1],()=>visitEvent(a)))
 else panel.insertAdjacentHTML('beforeend','<p>Slå historien til under Kortlag.</p>')
 panel.insertAdjacentHTML('beforeend','<p class="muted">Kortene er skematiske. Især de fjerne kontinenter har omtrentlige kyster. Geografisk reference · <a href="https://atlasoficeandfireblog.wordpress.com/2023/12/30/a-new-world-map-of-toril-2023/" target="_blank" rel="noopener">Toril</a> og <a href="https://atlasoficeandfireblog.wordpress.com/2020/06/10/a-new-map-of-faerun/" target="_blank" rel="noopener">Faerûn</a>. Veje, terræn og øvrige stednavne ligger fast. Kilderne er Forgotten Realms Campaign Set (1987), Cormyr (1994) og <a href="https://forgottenrealms.fandom.com/wiki/History_of_Cormyr_(timeline)" target="_blank" rel="noopener">Cormyrs tidslinje</a>.</p>')
}
$('historyBtn').onclick=historyList
function fresh(){return {sheet,id:crypto.randomUUID(),title:'',body:'',from:year,to:null}}
function locate(n){
 switchMap(noteSheet(n));showNotes=true;setYear(visible(n)?year:n.from);focusPoint(n.x,n.y);toast(n.title)
}
function journal(all=false){
 openPanel('journal','Kampagnenoter','<div class="row"><button id="now">År '+year+'</button><button id="all">Alle år ('+notes.length+')</button></div>')
 $(all?'all':'now').className='primary';$('all').onclick=()=>journal(true);$('now').onclick=()=>journal(false)
 const list=notes.filter(n=>all||visible(n)).sort((a,b)=>b.from-a.from)
 if(!list.length)panel.insertAdjacentHTML('beforeend','<p>Ingen noter her endnu. Vælg Ny note, og tryk på kortet for at placere den.</p>')
 list.forEach(n=>entry(panel,n.title,sheets[noteSheet(n)]+' · '+period(n)+' · '+n.body.slice(0,75),()=>detail(n)))
 panel.insertAdjacentHTML('beforeend','<button class="line wide" id="backup">Sikkerhedskopi</button>')
 $('backup').onclick=options
}
$('journal').onclick=()=>journal()
function detail(n){
 selected=n;openPanel('detail','Kampagnenote','<h3 class="wrap">'+escapeText(n.title)+'</h3><div class="muted">'+period(n)+'</div><p class="wrap">'+escapeText(n.body)+'</p><button class="primary wide" id="locate">Vis på kort</button><button class="line wide" id="edit">Redigér</button><button class="danger wide" id="delete">Slet note</button>')
 $('locate').onclick=()=>locate(n);$('edit').onclick=()=>edit({...n})
 $('delete').onclick=()=>{if(confirm('Slet “'+n.title+'” fra alle år?')){notes=notes.filter(a=>a.id!==n.id);persist();closePanel();render();journal()}}
}
function position(n){
 draft=n;placing=true;mode='placing';lock(true);panel.hidden=true;$('banner').hidden=false;$('banner').textContent='Tryk på kortet for at placere noten';$('add').textContent='Annullér'
}
$('add').onclick=()=>{
 if(placing){if(draft.x!==undefined)edit(draft);else closePanel();return}
 if(mode==='edit'){closePanel();return}
 if(tracing)finishTracing()
 position(fresh())
}
function edit(n){
 draft=n;placing=false;lock(true);$('banner').hidden=true;$('add').textContent='Annullér'
 openPanel('edit',notes.some(a=>a.id===n.id)?'Redigér note':'Ny note','<form id="form"><label for="title">Titel</label><input id="title" required maxlength="120" placeholder="Fx Broen er styrtet sammen"><label for="body">Hvad skete der?</label><textarea id="body" maxlength="20000"></textarea><div class="row"><label>Fra år<input id="from" type="number" min="1350" max="1375" required></label><label>Til og med<input id="until" type="number" min="1350" max="1375" placeholder="Åben"></label></div><p class="muted">Lad slutåret stå tomt for at vise noten i alle efterfølgende år.</p><button class="primary wide">Gem note</button><button type="button" class="line wide" id="move">Flyt markør</button></form>')
 $('title').value=n.title;$('body').value=n.body;$('from').value=n.from;$('until').value=n.to??''
 function read(){return {...n,title:$('title').value.trim(),body:$('body').value,from:Number($('from').value),to:$('until').value===''?null:Number($('until').value)}}
 $('move').onclick=()=>{const n=read();mode='';switchMap(noteSheet(n));position(n)}
 $('form').onsubmit=e=>{
 e.preventDefault();const a=read()
 if(!a.title){$('title').focus();return}
 if(a.to!==null&&a.to<a.from){alert('Slutåret skal være lig med eller efter startåret.');return}
 notes=notes.filter(v=>v.id!==a.id).concat(a);mode='';closePanel();locate(a)
 }
}
function options(){
 openPanel('options','Kortlag og data','<button class="wide line" id="toggleHistory"></button><button class="wide line" id="toggleNotes"></button><h3>Sikkerhedskopi</h3><p>Noterne gemmes i denne browser på enheden. Gem en kopi i Filer for at kunne gendanne dem på en anden enhed.</p><button class="primary wide" id="save">Eksportér alle noter</button><button class="line wide" id="restore">Importér noter</button><p class="muted">Import tilføjer noter. Dubletter springes over. Forskellige udgaver af samme note bevares.</p><h3>På iPad</h3><p>Tryk på et områdenavn for at zoome ind. Brug Regioner for at se alle valg. Træk med én finger, og zoom med to. Tryk på et steds symbol for at læse om det. Brug årsskyderen eller knapperne til at skifte år.</p>')
 $('toggleHistory').textContent=(showHistory?'Skjul':'Vis')+' historiske oplysninger'
 $('toggleNotes').textContent=(showNotes?'Skjul':'Vis')+' notemarkører'
 $('toggleHistory').onclick=()=>{showHistory=!showHistory;persist();render();options()}
 $('toggleNotes').onclick=()=>{showNotes=!showNotes;persist();render();options()}
 $('save').onclick=()=>{
 const link=document.createElement('a');link.download='Toril-'+year+'-noter.json'
 link.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,notes},null,2)],{type:'application/json'}));document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 }
 $('restore').onclick=()=>$('file').click()
}
$('options').onclick=options
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
 const obj=JSON.parse(await file.text())
 const validYear=v=>Number.isInteger(v)&&v>=1350&&v<=1375
 if(![1,2].includes(obj.version)||!Array.isArray(obj.notes))throw Error()
 const merged=[...notes]
 for(const n of obj.notes){
 if(!Object.hasOwn(sheets,noteSheet(n))||!Number.isFinite(n.x)||!Number.isFinite(n.y)||n.x<0||n.x>1496||n.y<0||n.y>829||!validYear(n.from)||!(n.to===null||validYear(n.to)&&n.to>=n.from)||typeof n.title!=='string'||!n.title.trim()||n.title.length>120||typeof n.body!=='string'||n.body.length>20000)throw Error()
 if(!merged.some(a=>noteSheet(a)===noteSheet(n)&&['x','y','from','to','title','body'].every(k=>a[k]===n[k])))merged.push({...n,id:crypto.randomUUID()})
 }
 const count=merged.length-notes.length;notes=merged;showNotes=true;persist();render();journal(true);toast(count+' noter tilføjet')
 }catch{alert('Filen kunne ikke læses som en sikkerhedskopi fra atlaset.')}
}
load()
registerPlayerControls()
const mapFromHash=()=>Object.hasOwn(sheets,location.hash.slice(1))?location.hash.slice(1):'cormyr'
switchMap(mapFromHash())
window.addEventListener('hashchange',()=>switchMap(mapFromHash()))
