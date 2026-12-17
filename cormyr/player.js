const mapWidth = 1496;
const mapHeight = 829;
const playerStorage = 'cormyr.player.route.v1';
const layers = {
  settlements: ['Byer og landsbyer', ['city','capital','village','town','protectorate']],
  strongholds: ['Borge og ruiner', ['fort','ruin']],
  crossings: ['Broer og pas', ['bridge','pass']],
  landscape: ['Floder og terræn', ['river','terrain']]
};
const kindNames = {
  city:'By', capital:'Hovedstad', village:'Landsby', town:'By', protectorate:'By',
  fort:'Fæstning', ruin:'Ruin', bridge:'Bro', pass:'Bjergpas', river:'Flod', terrain:'Landskab'
};
const landmarks = [
  ['Gnoll Pass',827,238,'Bjergpas på Moonsea Ride nord for Castle Crag.','pass'],
  ['Tilver’s Gap',1206,76,'Passagen mellem Tilverton og Mistledale.','pass'],
  ['Thunder Gap',1245,257,'East Ways passage gennem Thunder Peaks.','pass'],
  ['High Horn Pass',250,451,'High Roads vestlige passage ved High Horn.','pass'],
  ['Shadow Gap',1110,39,'Passagen mod Shadowdale nord for Tilverton.','pass'],
  ['King’s Forest',465,607,'Skoven mellem Eveningstar, Waymoot og Suzail.','terrain'],
  ['Hullack Forest',1142,420,'Skov øst for Wyvernwater og nord for Thunderstone.','terrain'],
  ['The Stonelands',595,94,'Højlandet nord for Storm Horns.','terrain'],
  ['Wyvernwater',887,532,'Sø med havne ved Immersea og Hultail.','terrain'],
  ['Dragonmere',728,795,'Lake of Dragons. Suzail og Marsember ligger på nordkysten.','terrain'],
  ['The Vast Swamp',1210,592,'Sumpområde nord for vejen mod Daerlun.','terrain'],
  ['Starwater',553,620,'Floden passerer Eveningstar og løber ud ved Marsember.','river'],
  ['Wyvernflow',914,598,'Løber fra Wyvernwater via Wheloon til Dragonmere.','river'],
  ['Thunder River',1132,486,'Løber fra Thunder Peaks via Thunderstone til Wyvernwater.','river']
];
const playerPlaces = [...places,...landmarks];
function placeKind(p){return p[4] || cormyrKinds[p[0]];}
let playerLayer = '';
let shownRoad = null;
let highlightedPlace = null;
let tracing = false;
let waypoints = [];
let currentTrip = null;
let routeStyle = 'roads';
let travelFactor = 1;
let dailyRates = travelModes.map(m=>m.miles);
const sessionRoutes=new Map();
const routeStorageKey = () => sheet==='cormyr' ? playerStorage : sheet+'.player.route.v1';
const routeOptionsKey = () => sheet+'.player.travel-options.v1';

function readWaypoints() {
  waypoints=[];
  routeStyle='roads';
  travelFactor=1;
  const session=sessionRoutes.get(sheet);
  if (session) {
    waypoints=session.points;routeStyle=session.style;travelFactor=session.factor;
    currentTrip=measureRoute(sheet,waypoints,routeStyle);
    return;
  }
  try {
    const saved = JSON.parse(localStorage.getItem(routeStorageKey()));
    if (Array.isArray(saved)) {
      waypoints = saved.filter(p => p && Number.isFinite(p.x) && p.x >= 0 && p.x <= mapWidth &&
        Number.isFinite(p.y) && p.y >= 0 && p.y <= mapHeight && typeof p.name === 'string').slice(0,100);
    }
    const options=JSON.parse(localStorage.getItem(routeOptionsKey()));
    // Older Cormyr routes were intentionally drawn by hand.
    if (sheet==='cormyr' && waypoints.length && !options) routeStyle='direct';
    if (['roads','wagon','direct'].includes(options?.style)) routeStyle=options.style;
    if ([1,.5,.25].includes(options?.factor)) travelFactor=options.factor;
  } catch { /* The map can still be used with a route for the current session. */ }
  currentTrip=measureRoute(sheet,waypoints,routeStyle);
}
function saveRouteOptions() {
  sessionRoutes.set(sheet,{points:waypoints,style:routeStyle,factor:travelFactor});
  try {localStorage.setItem(routeOptionsKey(),JSON.stringify({style:routeStyle,factor:travelFactor}));}
  catch {toast('Indstillingen gælder kun i denne visning.');}
}
function refreshRoute() {
  currentTrip=measureRoute(sheet,waypoints,routeStyle);
  drawPlayerLayer();updatePlayerControls();
}
function saveWaypoints() {
  try {localStorage.setItem(routeStorageKey(),JSON.stringify(waypoints));}
  catch {toast('Ruten kan kun gemmes i denne visning.');}
  saveRouteOptions();refreshRoute();
}
function svgShape(name, attrs) {
  const shape = document.createElementNS('http://www.w3.org/2000/svg',name);
  for (const [k,v] of Object.entries(attrs)) shape.setAttribute(k,v);
  return shape;
}
function drawPlayerLayer() {
  const svg = $('route-layer');
  const navigator = $('navigator');
  navigator.hidden = sheet !== 'cormyr' || scale < min*1.3 || tracing || placing;
  if (!navigator.hidden) {
    const x0 = Math.max(0,-x/scale), y0 = Math.max(0,-y/scale);
    const x1 = Math.min(mapWidth,(view.clientWidth-x)/scale);
    const y1 = Math.min(mapHeight,(view.clientHeight-y)/scale);
    const style = $('viewport-box').style;
    style.left = x0/mapWidth*100+'%'; style.top = y0/mapHeight*100+'%';
    style.width = (x1-x0)/mapWidth*100+'%'; style.height = (y1-y0)/mapHeight*100+'%';
  }
  svg.replaceChildren();
  if (sheet==='cormyr' && shownRoad) {
    const points=namedRoadTrip(shownRoad).shape.map(p=>p.join(',')).join(' ');
    for (const name of ['road-halo','road-line']) svg.append(svgShape('polyline',{class:name,points}));
  }
  if (sheet==='cormyr' && playerLayer) {
    for (const p of playerPlaces.filter(p => layers[playerLayer][1].includes(placeKind(p)))) {
      svg.append(svgShape('circle',{class:'site-ring',cx:p[1],cy:p[2],r:8/scale}));
    }
  }
  if (waypoints.length) {
    for (const leg of currentTrip?.legs||[]) {
      const points=leg.shape.map(p=>p.join(',')).join(' ');
      for (const name of ['trip-halo',leg.water?'trip-water':'trip-line']) svg.append(svgShape('polyline',{class:name,points}));
    }
    waypoints.forEach(p => svg.append(svgShape('circle',{class:'trip-point',cx:p.x,cy:p.y,r:5/scale})));
  }
  if (sheet==='cormyr' && highlightedPlace) svg.append(svgShape('circle',{class:'active-ring',cx:highlightedPlace[1],cy:highlightedPlace[2],r:13/scale}));
}
function updatePlayerControls() {
  $('cormyr-tools').hidden = placing || mode === 'edit' || tracing;
  $('layer-btn').hidden = $('road-btn').hidden = sheet !== 'cormyr';
  $('route-draft').hidden = !tracing;
  $('layer-btn').setAttribute('aria-pressed',String(Boolean(playerLayer)));
  $('road-btn').setAttribute('aria-pressed',String(Boolean(shownRoad)));
  $('trip-btn').setAttribute('aria-pressed',String(waypoints.length > 0));
  $('point-count').textContent = waypoints.length>1 ? 'Ca. '+distanceText(currentTrip.miles,'km',sheet!=='cormyr') :
    waypoints.length===1 ? 'Vælg næste punkt' : 'Vælg startpunkt';
  $('route-undo').disabled = waypoints.length === 0;
}
function inspectPlace(p) {
  highlightedPlace = p;
  if (sheet === 'cormyr') focusPoint(p[1],p[2]);
  place(p);
}
function showLayers() {
  openPanel('player-layers','Steder i Cormyr','<div id="layer-options" class="layer-grid" aria-label="Stedtyper"></div><div id="layer-results"></div>');
  for (const [key,label] of [['','Alle steder'],...Object.entries(layers).map(([id,[label]])=>[id,label])]) {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-pressed',String(key===playerLayer));
    button.onclick = () => {playerLayer=key;highlightedPlace=null;drawPlayerLayer();updatePlayerControls();showLayers();};
    $('layer-options').append(button);
  }
  const visiblePlaces = playerPlaces.filter(p => !playerLayer || layers[playerLayer][1].includes(placeKind(p)));
  for (const p of visiblePlaces.sort((a,b) => a[0].localeCompare(b[0],'da'))) {
    entry($('layer-results'),placeName(p),kindNames[placeKind(p)],()=>inspectPlace(p));
  }
}
function showRoads() {
  openPanel('player-roads','Veje og stier','<div id="road-list"></div>');
  if (shownRoad) {
    entry($('road-list'),'Fjern fremhævning',shownRoad.name,()=>{
      shownRoad=null;drawPlayerLayer();updatePlayerControls();showRoads();
    });
  }
  for (const road of cormyrRoads) {
    const estimate=namedRoadTrip(road);
    entry($('road-list'),road.name+' · ca. '+distanceText(estimate.miles),road.description,()=>showRoadEstimate(road));
  }
}
function addWaypoint(x,y,name='Kortpunkt') {
  if (waypoints.length >= 100) {toast('Ruten har allerede 100 punkter.');return false;}
  waypoints.push({x,y,name});
  saveWaypoints();return true;
}
const routePlaces=()=>sheet==='cormyr'?playerPlaces:[...towns[sheet],...regions[sheet].filter(r=>!towns[sheet].some(p=>p[0]===r[0]))];
function takeRoutePoint(px,py) {
  const snap = routePlaces().map(p=>[p,Math.hypot(p[1]-px,p[2]-py)*scale]).sort((a,b)=>a[1]-b[1])[0];
  if (snap[1] < 16) addWaypoint(snap[0][1],snap[0][2],snap[0][0]);
  else addWaypoint(Math.round(px),Math.round(py));
}
function removeWaypoint(index) {
  waypoints.splice(index,1);
  saveWaypoints();
}
function routeName(p) {
  return p.name==='Tilverton' ? placeName(['Tilverton']) : p.name;
}
function legDescription(leg) {
  if (leg.basis==='road' || leg.basis==='localRoad') return (leg.basis==='localRoad'?'Cormyr · ':'')+(leg.roadNames.join(' · ')||'Vejnet');
  if (leg.water) return 'Krydser åbent vand';
  if (leg.missingWagon) return 'Ingen kendt vognvej · lige linje';
  if (leg.missingRoad) return 'Uden for vejnettet · lige linje';
  if (leg.basis==='regional') return 'Lige linje på Faerûn-kortet';
  if (leg.basis==='localLine') return 'Lige linje på Cormyr-kortet';
  return 'Lige linje';
}
function showRoute() {
  const count=waypoints.length;
  const next=count===0?'Vælg startsted':count===1?'Vælg destination':'Tilføj næste stop';
  const selectStyle=sheet==='cormyr' ?
    '<label for="route-style">Ruteføring</label><select id="route-style"><option value="roads">Følg veje og stier</option><option value="wagon">Følg vognveje</option><option value="direct">Tegn i lige linjer</option></select>' : '';
  openPanel('player-route','Min rute','<div id="trip-estimate"></div>'+
    '<label for="route-place">'+next+'</label><div class="trip-add"><select id="route-place"><option value="">Steder på kortet…</option></select>'+
    '<button id="trace" class="line">Vælg på kort</button></div>'+selectStyle+
    '<div id="route-points"></div><div id="trip-settings"></div>');
  const locations=routePlaces().slice().sort((a,b)=>a[0].localeCompare(b[0],'da'));
  locations.forEach((p,i)=>{
    const option=document.createElement('option');
    option.value=String(i);option.textContent=placeName(p);$('route-place').append(option);
  });
  $('route-place').onchange=e=>{
    if (e.target.value==='') return;
    const p=locations[Number(e.target.value)];
    if (addWaypoint(p[1],p[2],p[0])) showRoute();
  };
  if (selectStyle) {
    $('route-style').value=routeStyle;
    $('route-style').onchange=e=>{routeStyle=e.target.value;saveRouteOptions();refreshRoute();showRoute();};
  }
  if (count>=2) renderTripEstimate(currentTrip,waypoints.map(routeName),sheet!=='cormyr');
  else {
    $('trip-estimate').innerHTML='<p class="trip-empty">'+(count===0?'Vælg to steder for at se afstand og rejsetid.':
      'Fra <strong>'+escapeText(routeName(waypoints[0]))+'</strong>. Vælg, hvor du vil hen.')+'</p>';
  }
  $('trace').onclick=()=>{
    closePanel();
    tracing=true;
    lock(true);
    toast('Tryk på kortet for at tilføje et rutepunkt.');
  };
  waypoints.forEach((p,index)=>{
    const row=document.createElement('div');
    row.className='route-row';
    const leg=index>0?currentTrip.legs[index-1]:null;
    const label=leg?'Ca. '+distanceText(leg.miles,'km',sheet!=='cormyr')+' · '+legDescription(leg):'Startsted';
    entry(row,(index+1)+'. '+routeName(p),label,()=>{closePanel();focusPoint(p.x,p.y);});
    const remove=document.createElement('button');
    remove.className='remove';remove.innerHTML=icon('close');
    remove.setAttribute('aria-label','Fjern rutepunkt '+(index+1));
    remove.onclick=()=>{removeWaypoint(index);showRoute();};
    row.append(remove);$('route-points').append(row);
  });
  showTripSettings(()=>showRoute());
}
function finishTracing() {
  tracing=false;lock(false);
}
function registerPlayerControls() {
  try {
    const saved=JSON.parse(localStorage.getItem('toril.travel-rates.v1'));
    if (Array.isArray(saved) && saved.length===3 && saved.every(v=>Number.isFinite(v)&&v>=1&&v<=240)) dailyRates=saved;
  } catch { /* Use the AD&D defaults. */ }
  $('layer-btn').onclick=showLayers;
  $('road-btn').onclick=showRoads;
  $('trip-btn').onclick=showRoute;
  $('route-undo').onclick=()=>removeWaypoint(waypoints.length-1);
  $('route-done').onclick=()=>{finishTracing();showRoute();};
  $('navigator').onclick=e=>{
    const rect=$('navigator').getBoundingClientRect();
    const relativeX=e.detail ? (e.clientX-rect.left)/rect.width : 0.5;
    const relativeY=e.detail ? (e.clientY-rect.top)/rect.height : 0.5;
    x=view.clientWidth/2-relativeX*mapWidth*scale;
    y=view.clientHeight/2-relativeY*mapHeight*scale;
    paint();
  };
}
