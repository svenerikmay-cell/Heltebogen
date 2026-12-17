function renderTripEstimate(trip,names,overview=false) {
  const trips=trip.legs || [trip];
  const approximateOverview=overview && trips.some(l=>!l.basis.startsWith('local'));
  const heading=names[0]+' – '+names.at(-1);
  const basis=approximateOverview ? 'Oversigtskort · groft skøn' :
    trips.every(l=>l.basis==='road'||l.basis==='localRoad') ? 'Vejafstand' :
    trips.every(l=>l.basis==='line'||l.basis==='localLine') ? 'Afstand i lige linjer' : 'Afstand langs ruten';
  const land=trips.filter(l=>!l.water);
  const landMiles=land.reduce((sum,l)=>sum+l.miles,0);
  const partial=trip.water && landMiles>0;
  const caption=partial?'Hele landetaper · ca. '+distanceText(landMiles,'km',approximateOverview):'Anslået rejsetid';
  const rows=travelModes.map((m,i)=>{
    const time=trip.water&&!partial?'Overfart kræves':m.id==='wagon'&&land.some(l=>l.missingWagon)?'Vognvej ukendt':timeText(landMiles,dailyRates[i],travelFactor);
    return '<tr><th scope="row">'+m.name+'</th><td>'+time+'</td></tr>';
  }).join('');
  const notes=[];
  if (trip.water) notes.push('Ruten krydser åbent vand. Læg et stop ved havnen på hver side for at skille landetaperne fra overfarten. Overfartens varighed kommer oveni.');
  else {
    if (trip.trail) notes.push('Vogntiden forudsætter en farbar sti. Vælg “Følg vognveje” under Min rute for at søge efter en anden vej.');
    if (trip.missingWagon) notes.push('En del af ruten mangler en forbindelse på de kortlagte vognveje.');
    else if (trips.some(l=>l.missingRoad)) notes.push('Uden for det kortlagte vejnet måles der i lige linje. Læg mellempunkter ved sving og overgange.');
    else if (trips.some(l=>['line','localLine','regional'].includes(l.basis)) && trip.miles>0) notes.push('Rejsetiderne forudsætter en farbar landrute langs linjen.');
  }
  const pace=travelFactor===1?'normalt tempo':travelFactor===.5?'halv fart':'kvart fart';
  $('trip-estimate').innerHTML='<section class="travel-card" aria-label="Afstand og rejsetid">'+
    '<p class="trip-endpoints">'+escapeText(heading)+'</p><p class="trip-distance"><span class="approx">ca.</span> '+
    '<strong>'+distanceText(trip.miles,'km',approximateOverview)+'</strong><span>'+distanceText(trip.miles,'miles',approximateOverview)+'</span></p>'+
    '<p class="trip-basis">'+basis+'</p><table class="travel-times"><caption>'+caption+'</caption><tbody>'+rows+'</tbody></table>'+
    '<p class="trip-pace">En rejsedag er 10 timer · '+pace+'</p></section>'+
    notes.map(n=>'<p class="trip-advice">'+n+'</p>').join('');
}
function showRoadEstimate(road) {
  if (shownRoad!==road) {shownRoad=road;fit();updatePlayerControls();}
  const trip=namedRoadTrip(road);
  openPanel('player-road',road.name,'<div id="trip-estimate"></div>'+
    '<button class="primary wide" id="view-road">Vis vejen på kortet</button><button class="line wide" id="all-roads">Alle veje</button>'+
    '<div id="trip-settings"></div>');
  renderTripEstimate(trip,road.ends.map(name=>placeName([name])));
  $('view-road').onclick=()=>{closePanel();fit();};
  $('all-roads').onclick=showRoads;
  showTripSettings(()=>showRoadEstimate(road));
}
function scaleExplanation() {
  if (sheet==='cormyr') return '<p>Cormyrs kort er skematisk. Mod nord bruges de ca. 30 miles i fugleflugt mellem Eveningstar og Arabel. Mod syd bruges Dragoneye Ways ca. 50 miles mellem Suzail og Marsember. Målestokken skifter gradvist mellem de to områder. Vejafstande følger de indtegnede sving.</p>'+
    '<p class="source-links"><a href="https://forgottenrealms.fandom.com/wiki/Eveningstar" target="_blank" rel="noopener">Eveningstar</a> · '+
    '<a href="https://www.gameedu.eu/explore/forgotten-realms/location/dragoneye-way/" target="_blank" rel="noopener">Dragoneye Way</a></p>';
  const shared='Hvis begge steder findes på et mere detaljeret kort, bruges dets måling. På oversigten vises etapen som en ret linje.';
  if (sheet==='faerun') return '<p>Faerûn er skematisk. Overslaget tager udgangspunkt i ca. 540 miles i fugleflugt mellem Waterdeep og Baldur’s Gate på et senere Sword Coast-kort. Usikkerheden stiger langt fra vestkysten. '+shared+'</p>'+
    '<p class="source-links"><a href="https://rpg.stackexchange.com/questions/207083/would-the-map-of-the-sword-coast-in-the-front-of-tyranny-of-dragons-be-considere" target="_blank" rel="noopener">Målestok for Sword Coast</a></p>';
  return '<p>Torils skematiske verdenskort fordeles over 360° længde og 180° bredde med ækvator midt på kortet. Skønnet bruger en omkreds på ca. 25.000 miles og korrigerer for breddegraden langs din linje. '+shared+'</p>'+
    '<p class="source-links"><a href="https://forgottenrealms.fandom.com/wiki/Toril" target="_blank" rel="noopener">Torils geografi</a></p>';
}
function showTripSettings(redraw) {
  const fields=travelModes.map((m,i)=>'<label>'+m.name+'<input id="rate-'+m.id+'" type="number" inputmode="decimal" min="1" max="240" step="any" required value="'+dailyRates[i]+'"></label>').join('');
  $('trip-settings').innerHTML='<details class="trip-settings" id="pace-details"><summary>Rejsetempo og målestok</summary>'+
    '<label for="travel-factor">Tempo på denne rejse</label><select id="travel-factor"><option value="1">Normalt tempo</option><option value="0.5">Halv fart</option><option value="0.25">Kvart fart</option></select>'+
    '<p>Vælg lavere fart ved fx mudder eller stejle stigninger. Grundtempoet gælder for ti timers rejse med korte pauser. Ekstra hviledage og ventetid ved færger kommer oveni.</p>'+
    '<form id="rate-form"><fieldset><legend>Engelske miles pr. rejsedag</legend><div class="rate-fields">'+fields+'</div></fieldset>'+
    '<div class="rate-actions"><button type="submit" class="line">Gem tempo</button><button type="button" id="rate-reset">Nulstil dagsetaper</button></div></form>'+
    '<p>Udgangspunktet i AD&amp;D 2e er et menneske uden tung last (24 miles), en vogn med trækheste på jævn vej (12 miles) og en let lastet ridehest efter <i>Monstrous Manual</i> (48 miles).</p>'+
    '<p class="source-links"><a href="https://studylib.net/doc/26120983/dnd-second-edition--all-26-books" target="_blank" rel="noopener">Player’s Handbook, kap. 14</a> · '+
    '<a href="https://naggaroth.daerma.com/2e/corerule-page=DD00632.htm.php.html" target="_blank" rel="noopener">DMG, Vehicles</a> · '+
    '<a href="https://maraudeursdegreyhawk.fr/monstres/cmm/horse.php" target="_blank" rel="noopener">Monstrous Manual, Horse</a></p>'+scaleExplanation()+'</details>';
  $('travel-factor').value=String(travelFactor);
  function showChange(message) {
    const oldScroll=panel.scrollTop;
    redraw();
    $('pace-details').open=true;panel.scrollTop=oldScroll;
    toast(message);
  }
  $('travel-factor').onchange=e=>{
    travelFactor=Number(e.target.value);saveRouteOptions();showChange('Rejsetiderne er opdateret.');
  };
  function saveRates(values) {
    dailyRates=values;
    let message='Rejsetempoet er gemt på denne enhed.';
    try {localStorage.setItem('toril.travel-rates.v1',JSON.stringify(values));}
    catch {message='Rejsetempoet gælder i denne visning.';}
    showChange(message);
  }
  $('rate-form').onsubmit=e=>{
    e.preventDefault();
    const values=travelModes.map(m=>$('rate-'+m.id).valueAsNumber);
    if (values.every(v=>Number.isFinite(v)&&v>=1&&v<=240)) saveRates(values);
  };
  $('rate-reset').onclick=()=>saveRates(travelModes.map(m=>m.miles));
}
