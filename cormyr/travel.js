// Distances stay in English miles for the AD&D rules. Convert only for display.
const kmPerMile = 1.609344;
const travelModes = [
  {id:'foot', name:'Til fods', miles:24},
  {id:'wagon', name:'Med vogn', miles:12},
  {id:'horse', name:'Til hest', miles:48}
];
const northernScale = 30 / Math.hypot(666-492, 385-415);
const faerunScale = 540 / Math.hypot(282-247, 364-232);
function unpackLine(xy) {
  const points = [];
  for (let i=0; i<xy.length; i+=2) points.push([xy[i],xy[i+1]]);
  return points;
}
function straight(a,b) { return Math.hypot(b[0]-a[0], b[1]-a[1]); }
function sumLine(points, measure) {
  return points.slice(1).reduce((sum,p,i) => sum + measure(points[i],p), 0);
}
const coastTrack = cormyrTracks.find(r => r.name === 'Dragoneye Way');
const southernScale = 50 / coastTrack.edges.reduce((n,[,,xy]) => n+sumLine(unpackLine(xy),straight),0);

function cormyrDistance(a,b) {
  // Integrate the local scale along the line. The scale changes linearly between
  // the Eveningstar/Arabel area and the coast and is constant beyond the anchors.
  const dy=b[1]-a[1];
  const cuts=[0,1];
  if (dy) for (const boundary of [415,710]) {
    const t=(boundary-a[1])/dy;
    if (t>0 && t<1) cuts.push(t);
  }
  cuts.sort((p,q)=>p-q);
  const length=straight(a,b);
  let total=0;
  for (let i=1;i<cuts.length;i++) {
    const y=a[1]+dy*(cuts[i-1]+cuts[i])/2;
    const blend=Math.max(0,Math.min(1,(y-415)/(710-415)));
    total+=length*(cuts[i]-cuts[i-1])*(northernScale+(southernScale-northernScale)*blend);
  }
  return total;
}
function worldDistance(a,b) {
  // Measure the line the player drew on the equidistant world overview.
  // Sum short latitude-adjusted steps so east/west scale decreases towards the poles.
  const steps=Math.max(1,Math.ceil(Math.abs(b[1]-a[1])/8));
  const dx=(b[0]-a[0])/steps*25000/1496, dy=(b[1]-a[1])/steps*12500/829;
  let miles=0;
  for (let i=0;i<steps;i++) {
    const y=a[1]+(b[1]-a[1])*(i+.5)/steps;
    miles+=Math.hypot(dx*Math.cos(Math.PI*(.5-y/829)),dy);
  }
  return miles;
}
function crossesWater(id,a,b) {
  const {cell,rows}=waterGrids[id];
  const steps=Math.max(1,Math.ceil(straight(a,b)/(cell*.5)));
  for (let i=0;i<=steps;i++) {
    const t=i/steps;
    const col=Math.floor((a[0]+(b[0]-a[0])*t)/cell);
    const row=rows[Math.min(rows.length-1,Math.max(0,Math.floor((a[1]+(b[1]-a[1])*t)/cell)))];
    for (let j=0;j<row.length;j+=2) if (col>=row[j] && col<row[j+1]) return true;
  }
  return false;
}
const roadEdges = cormyrTracks.flatMap(track => track.edges.map(([from,to,xy]) => {
  const shape=unpackLine(xy);
  return {from,to,shape,name:track.name,trail:track.trail,miles:sumLine(shape,cormyrDistance)};
}));
function roadAccess(point,edges) {
  let best=null, nearest=7.5;
  for (const edge of edges) {
    const line=edge.shape;
    for (let n=1;n<line.length;n++) {
      const a=line[n-1], b=line[n], dx=b[0]-a[0], dy=b[1]-a[1];
      const t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dy)/(dx*dx+dy*dy||1)));
      const projected=[a[0]+t*dx,a[1]+t*dy];
      const distance=straight(point,projected);
      if (distance>=nearest) continue;
      nearest=distance;
      const position=n-1+t;
      const node=position===0 ? edge.from : position===line.length-1 ? edge.to : null;
      best={edge,position,projected,node};
      if (distance===0 && node) return best;
    }
  }
  return best;
}
function routeOnRoads(start,end,edges) {
  const a=roadAccess(start,edges), b=roadAccess(end,edges);
  if (!a || !b) return null;
  const origin=a.node || '•start', destination=b.node || '•end';
  const graph=new Map();
  function link(from,to,edge,reverse) {
    if (!graph.has(from)) graph.set(from,[]);
    graph.get(from).push({from,to,edge,reverse});
  }
  function both(from,to,edge) { link(from,to,edge,false); link(to,from,edge,true); }
  for (const edge of edges) {
    const cuts=[];
    if (a.edge===edge && !a.node) cuts.push({...a,id:origin});
    if (b.edge===edge && !b.node) cuts.push({...b,id:destination});
    if (!cuts.length) {both(edge.from,edge.to,edge);continue;}
    const line=edge.shape;
    cuts.push({position:0,id:edge.from,projected:line[0]},
              {position:line.length-1,id:edge.to,projected:line.at(-1)});
    cuts.sort((p,q)=>p.position-q.position);
    for (let i=1;i<cuts.length;i++) {
      const p=cuts[i-1], q=cuts[i];
      const shape=[p.projected,...line.slice(Math.floor(p.position)+1,Math.ceil(q.position)),q.projected];
      both(p.id,q.id,{...edge,shape,miles:sumLine(shape,cormyrDistance)});
    }
  }
  const distance=new Map([[origin,0]]), previous=new Map(), open=new Set([origin]);
  while (open.size) {
    let node=null;
    for (const candidate of open) if (node===null || distance.get(candidate)<distance.get(node)) node=candidate;
    if (node===destination) break;
    open.delete(node);
    for (const step of graph.get(node)||[]) {
      const cost=distance.get(node)+step.edge.miles;
      if (cost >= (distance.get(step.to)??Infinity)) continue;
      distance.set(step.to,cost);previous.set(step.to,step);open.add(step.to);
    }
  }
  if (!distance.has(destination)) return null;
  const path=[];
  for (let n=destination;n!==origin;) {
    const step=previous.get(n);path.push(step);n=step.from;
  }
  path.reverse();
  const shape=[start,a.projected], roadNames=[];
  let trail=false;
  for (const {edge,reverse} of path) {
    shape.push(...(reverse?[...edge.shape].reverse():edge.shape).slice(1));
    if (roadNames.at(-1)!==edge.name) roadNames.push(edge.name);
    trail ||= edge.trail;
  }
  shape.push(b.projected,end);
  return {shape,miles:distance.get(destination)+cormyrDistance(start,a.projected)+cormyrDistance(b.projected,end),
          water:crossesWater('cormyr',start,a.projected)||crossesWater('cormyr',b.projected,end),trail,roadNames,basis:'road'};
}
const roadEstimates=new Map();
function namedRoadTrip(track) {
  if (!roadEstimates.has(track.name)) {
    const edges=roadEdges.filter(e=>e.name===track.name ||
      (track.name==='Moonsea Ride' && e.from==='Arabel' && e.to==='@east'));
    const [a,b]=track.ends.map(name=>places.find(p=>p[0]===name).slice(1,3));
    roadEstimates.set(track.name,routeOnRoads(a,b,edges));
  }
  return roadEstimates.get(track.name);
}
function ownPlace(id,p) {
  return towns[id].some(n=>n[0]===p.name && n[1]===p.x && n[2]===p.y);
}
function freeLeg(id,a,b) {
  const miles=id==='cormyr' ? cormyrDistance(a,b) : id==='faerun' ? straight(a,b)*faerunScale : worldDistance(a,b);
  return {shape:[a,b],miles,water:crossesWater(id,a,b),basis:'line',roadNames:[]};
}
function travelLeg(id,p,q,style) {
  const a=[p.x,p.y], b=[q.x,q.y];
  if (straight(a,b)===0) return {shape:[a,b],miles:0,basis:'line',roadNames:[],water:false};
  if (id==='cormyr') {
    if (style!=='direct') {
      const road=routeOnRoads(a,b,style==='wagon' ? roadEdges.filter(e=>!e.trail) : roadEdges);
      if (road) return road;
    }
    return {...freeLeg(id,a,b),missingRoad:style!=='direct',missingWagon:style==='wagon'};
  }
  if (ownPlace(id,p) && ownPlace(id,q)) {
    // Both names must match the tapped positions on this map. Free points never inherit a place's distance.
    const local=[p,q].map(s=>places.find(n=>n[0]===s.name));
    if (local.every(Boolean)) {
      const [c,d]=local.map(n=>n.slice(1,3));
      const road=routeOnRoads(c,d,roadEdges);
      const leg=road||freeLeg('cormyr',c,d);
      return {...leg,shape:[a,b],basis:road?'localRoad':'localLine'};
    }
    if (id==='toril') {
      const regional=[p,q].map(s=>towns.faerun.find(n=>n[0]===s.name));
      if (regional.every(Boolean)) {
        const [c,d]=regional.map(n=>n.slice(1,3));
        return {...freeLeg('faerun',c,d),shape:[a,b],basis:'regional'};
      }
    }
  }
  return freeLeg(id,a,b);
}
function measureRoute(id,waypoints,style) {
  const legs=waypoints.slice(1).map((end,i)=>travelLeg(id,waypoints[i],end,style));
  return {legs,miles:legs.reduce((s,l)=>s+l.miles,0),water:legs.some(l=>l.water),
          trail:legs.some(l=>l.trail),missingWagon:legs.some(l=>l.missingWagon)};
}
const daNumber=new Intl.NumberFormat('da-DK',{maximumFractionDigits:1,useGrouping:true});
function distanceText(miles,unit='km',rough=false) {
  const v=unit==='km'?miles*kmPerMile:miles;
  if (v>0 && v<.1) return 'under 0,1 '+unit;
  const increment=v<1?.1:rough&&v>=1000?100:rough&&v>=100?10:v>=150?5:1;
  return daNumber.format(Math.round(v/increment)*increment)+' '+unit;
}
function timeText(miles,rate,factor) {
  if (miles===0) return '0 t.';
  const days=miles/(rate*factor);
  if (days>=7) {
    const step=days>=100?5:days>=30?1:.5;
    return daNumber.format(Math.round(days/step)*step)+' dage';
  }
  const halfHours=Math.round(days*20);
  if (!halfHours) return 'under ½ t.';
  const whole=Math.floor(halfHours/20), remainder=halfHours%20;
  const hours=remainder%2 ? (remainder===1?'':Math.floor(remainder/2))+'½' : String(remainder/2);
  return [whole ? whole+(whole===1?' dag':' dage') : '',remainder ? hours+' t.' : ''].filter(Boolean).join(' + ');
}
