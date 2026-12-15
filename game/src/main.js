(function (M) {
'use strict';
const $=selector=>document.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const app=$('#app'), overlay=$('#overlay');
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const num=n=>String(n).padStart(2,'0');
const score=n=>n.toLocaleString('en-US');
const clock=t=>Math.floor(t/60)+':'+num(t%60);
const paths={
  sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
  music:'M9 17V6L20 3V15M9 9L20 6M9 17a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0',
  quiet:'M9 17V6L20 3V14M9 17a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0M3 3L21 21',
  help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9C9 4 17 5 15 10C14 12 12 11 12 14M12 17v.4',
  pause:'M8 5V19M16 5V19',
  play:'M6 3L21 12L6 21Z',
  hint:'M8 16C8 13 5 12 5 9a7 7 0 1 1 14 0C19 12 16 13 16 16ZM9 19H15M11 22H13M10 9L12 11L14 9M12 11V16',
  lens:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15L21 21M7 10H13M10 7V13',
  keys:'M2 5H22V19H2ZM5 9h.5m3 0H9m3 0h.5m3 0h.5m3 0h.5M5 12h.5m3 0H9m3 0h.5m3 0h.5m3 0h.5M8 15.5h8',
  restart:'M3 4V10H9M4 10A8.5 8.5 0 1 1 5 17',
  map:'M3 5L9 3L15 6L21 4V19L15 21L9 18L3 20ZM9 3V18M15 6V21',
  charts:'M2 4Q8 2 12 6Q16 2 22 4V20Q16 18 12 22Q8 18 2 20ZM12 6V21M5 8L9 9M5 12L9 13M15 9L19 8M15 13L19 12',
  star:'M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z',
  spark:'M12 1Q12 11 22 12Q12 13 12 23Q12 13 2 12Q12 11 12 1Z',
  lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
  time:'M21 13a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 8V13L16 15M10 1H14M12 1V4',
  points:'M18 8A7.5 7.5 0 1 1 3 9A7.5 7.5 0 0 1 18 8ZM6 15L4 22L10 19L16 22L15 15M10.5 5L11.5 8L14.5 9L11.5 10L10.5 13L9.5 10L6.5 9L9.5 8Z',
  flame:'M12 2Q14 9 8 11L7 7Q-2 19 11 22Q7 18 13 14Q17 18 14 22Q24 19 19 10L17 12Q18 6 12 2Z',
  misses:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M8.5 8.5L15.5 15.5M15.5 8.5L8.5 15.5',
  pointer:'M5 3L19 13L13 14L11 20Z',
  next:'M4 12H20M14 6L20 12L14 18'
};
function icon(name,cls=''){
  return '<svg aria-hidden="true" class="icon '+cls+'" viewBox="0 0 24 24"><path d="'+paths[name]+'" '+
    (name==='play'?'fill="currentColor"':name==='pause'?'stroke-width="3.8"':'')+'/></svg>';
}
const ornament=flip=>'<svg class="orn '+(flip?'flip':'')+'" viewBox="0 0 88 16" aria-hidden="true"><path d="M0 8H70M31 5H63L70 8L63 11H49" stroke="currentColor" opacity=".74" fill="none"/><path fill="currentColor" d="M79 0Q80 7 87 8Q80 9 79 16Q78 9 71 8Q78 7 79 0M16 5L19 8L16 11L13 8Z"/></svg>';
const eyebrow=name=>'<div class="eyebrow">'+ornament()+name+ornament(true)+'</div>';
function crest(){
  const wing='<path d="M0 3Q15 -14 49 -17Q48 0 29 5Q34 21 19 23Q10 20 3 11Z" fill="#dda962" stroke="#ffe4a4" stroke-width="1.5"/><path d="M5 4Q18 -9 45 -14Q34 5 11 6Q28 4 29 12Q22 26 9 11Z" fill="#422d47"/><path d="M8 5L40 -12M13 7L23 18M15 1Q28 3 35 -9M3 1Q5 -14 16 -17" stroke="#ffe198" stroke-width="1.4" fill="none"/><circle cx="26" cy="-4" r="5.3" fill="#ffdf8d"/><circle cx="26" cy="-4" r="2.4" fill="#342542"/><circle cx="18" cy="12" r="3" fill="#ffdf8d"/>';
  return '<svg aria-hidden="true" class="crest" viewBox="-146 -48 292 88"><g fill="none" stroke="#f4c272"><circle r="33" opacity=".6"/><circle r="29" opacity=".55"/><path d="M-134 0H-47M47 0H134M-107 4H-60M60 4H107" opacity=".75"/></g>'+
    each(9,i=>'<circle r="1.45" transform="rotate('+((i-4)*18)+') translate(0 -38)" fill="#ffe193"/>')+
    '<path d="M0 -47Q1 -34 8 -33Q1 -32 0 -20Q-1 -32 -8 -33Q-1 -34 0 -47M-80 -6L-76 0L-80 6L-84 0ZM80 -6L76 0L80 6L84 0Z" fill="#ffde8e"/>'+
    wing+'<g transform="scale(-1 1)">'+wing+'</g><path d="M0 -4Q10 4 0 27Q-10 4 0 -4" fill="#ffdf87" stroke="#452841" stroke-width="2"/><circle cy="-4" r="4" fill="#ffe6a2"/></svg>';
}
function sky(){
  let s=653;
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  $('#sky').innerHTML='<svg viewBox="0 0 1460 900" preserveAspectRatio="xMidYMid slice">'+
    '<g stroke="#eac485" fill="none" opacity=".13"><circle cx="30" cy="35" r="377"/><circle cx="30" cy="35" r="391"/><circle cx="1350" cy="935" r="415"/><circle cx="1350" cy="935" r="438"/><path d="M7 238L78 188L49 110L120 131L170 74L192 111L242 57M1218 876L1236 803L1336 831L1357 774L1431 746L1409 682L1452 608"/></g>'+
    each(420,i=>'<g opacity="'+(.19+rand()*.66)+'" transform="translate('+rand()*1460+' '+rand()*900+')" fill="'+(i%3?'#d7dafa':'#ffdc8d')+'">'+(i%14?'<circle r="'+(.3+rand()*1.25)+'"/>':'<path d="M0 -6Q.5 -.6 4 0Q.5 .6 0 6Q-.5 .6 -4 0Q-.5 -.6 0 -6"/>')+'</g>')+
    '</svg>';
  const c=document.createElement('canvas');c.width=c.height=110;
  const brush=c.getContext('2d');
  for(let i=0;i<3300;i++){brush.fillStyle='rgba(220,211,247,'+rand()*.7+')';brush.fillRect(~~(rand()*110),~~(rand()*110),1,1);}
  $('.grain').style.backgroundImage='url('+c.toDataURL()+')';
}
const shotName=new URLSearchParams(location.search).get('shot');
const shot=/^(cover|play[1-8]|complete|finale|dawn)$/.test(shotName);
let frozen=shot, store;
try { if(!shot) store=window.localStorage; } catch {}
const profile=M.read(store);
const persist=()=>M.save(store,profile);
let game=null, preview, modal='', priorFocus, last=0, patrol=[], keyboard=false, hover=null;
const active=()=>game?.phase==='playing';
const diffs=()=>M.scenes[game.index].differences;
const announce=message=>$('#status').textContent=message;
const remaining=s=>s.found.length+' of 8 found. '+(8-s.found.length)+' left.';
const hintsLeft=()=> (3-game.hints)+(game.hints===2?' hint':' hints')+' left';
const saveSettings=()=>{persist();sound.update();};
// Audio objects are created exclusively inside a trusted input handler.
const sound=(()=>{
  let ctx,master,pad;
  function update(){
    if(!ctx) return;
    master.gain.setTargetAtTime(profile.muted?0:.32,ctx.currentTime,.025);
    pad.gain.setTargetAtTime(profile.pad?.045:0,ctx.currentTime,.6);
  }
  function wake(){
    if(!window.AudioContext) return;
    if(!ctx){
      ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);
      pad=ctx.createGain();pad.gain.value=0;pad.connect(master);
      [110,164.81,220.4,277.18,329.6].forEach((f,i)=>{
        const v=ctx.createOscillator(),lfo=ctx.createOscillator(),vol=ctx.createGain(),amp=ctx.createGain();
        v.frequency.value=f;lfo.frequency.value=.047+i*.024;amp.gain.value=.22;vol.gain.value=.37;
        lfo.connect(amp);amp.connect(vol.gain);v.connect(vol);vol.connect(pad);v.start();lfo.start();
      });update();
    }
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  }
  function play(type,n=1){
    if(!ctx||profile.muted) return;
    const buzz=type==='miss';
    const notes={find:[440,554,659],miss:[132,96],hint:[784,988,1175,1568],win:[392,494,587,784,988,1175],press:[523,659]}[type];
    notes.forEach((freq,i)=>{
      const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*(type==='win'?.125:.073);
      osc.type=buzz?'triangle':'sine';
      osc.frequency.value=freq*2**((n-1)/12);
      if(buzz)osc.frequency.exponentialRampToValueAtTime(56,t+.18);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.27,t+.014);
      g.gain.exponentialRampToValueAtTime(.0001,t+(buzz?.25:.86));
      osc.connect(g);g.connect(master);osc.start(t);osc.stop(t+1);
    });
  }
  return {wake,update,play};
})();
function gesture(e){
  if(!e.isTrusted)return;
  if(frozen){frozen=false;document.body.classList.remove('shot');last=performance.now();}
  sound.wake();
}
function button(action,body,cls='',tip='',attrs=''){
  return '<button type="button" data-action="'+action+'" class="'+cls+'" '+(tip?'title="'+tip+'" aria-label="'+tip+'" ':'')+attrs+'>'+body+'</button>';
}
const toggle=(v)=>'aria-pressed="'+v+'"';
const audioButtons=()=>button('music',icon(profile.pad?'music':'quiet'),'round '+(profile.pad?'':'off'),'Ambient music',toggle(profile.pad))+
  button('sound',icon(profile.muted?'mute':'sound'),'round',profile.muted?'Unmute':'Mute',toggle(profile.muted));
const helpButton=()=>button('help',icon('help')+'How to play');
function stars(n){
  return '<div class="stars" aria-label="'+n+' out of 3 stars">'+each(3,i=>icon('star',i<n?'lit':''))+'</div>';
}
function counter(n){
  return '<div class="counter"><b>'+n+' of 8 found</b><span class="sep">·</span><span>'+(8-n)+(n===7?' remains':' remain')+'</span></div>'+
    '<div class="progress" aria-hidden="true">'+each(8,i=>'<i class="pip '+(i<n?'lit':'')+'"></i>')+'</div>';
}
function marker(d){
  const r=d.r+1, p=Math.round(r*.72);
  return '<g class="found" data-id="'+d.id+'"><g transform="translate('+d.x+' '+d.y+')">'+
    '<circle r="'+r+'" stroke="#102d3f" stroke-opacity=".84" stroke-width="7" fill="#5ffac414"/>'+
    '<circle r="'+r+'" stroke="#79ffd3" stroke-width="4" fill="none"/>'+
    '<g transform="translate('+p+' '+(-p)+')"><circle r="13" fill="#82ffcd" stroke="#123e47" stroke-width="2"/><path d="M-6 0L-2 4L6 -5" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" stroke="#133447"/></g></g></g>';
}
function pair(index,found,small=false){
  return '<div class="pair">'+each(2,i=>{
    const title=(i?'Right':'Left')+' telescope';
    return '<div>'+(small?'':'<div class="label">'+ornament()+title+ornament(true)+'</div>')+
    '<div class="frame"><div class="pins">'+each(4,()=>'<i class="screw"></i>')+'</div><div class="plate">'+
    '<div class="scope" data-side="'+i+'" role="img" aria-label="'+title+(small?', playable preview':'')+'">'+M.build(index,!!i,'p'+i)+
    '<svg viewBox="0 0 640 480" aria-hidden="true" class="marks" id="marks'+i+'">'+M.scenes[index].differences.filter(d=>found.includes(d.id)).map(marker).join('')+'</svg></div></div></div></div>';
  })+'</div>';
}
const playShots=[
  [72,[0,1,2]],
  [109,[0,'miss',1,2]],
  [48,[0,1,2]],
  [155,[0,1,'miss',2]],
  [199,[0,1,2,'miss','miss']],
  [136,['hint',0,'miss',1,'miss',2]],
  [264,[0,1,2,'miss']],
  [173,['hint',0,'hint',1,2]]
];
const fullChart=Array.from({length:8},(_,i)=>i);
function demo(s,elapsed,steps){
  const ds=M.scenes[s.index].differences;
  for(const step of steps){
    if(step==='hint'){
      M.hint(s,ds);M.tick(s,2.5);
    }else if(step==='miss'){
      M.mark(s,ds,0,0);
    }else{
      // Account for the search time before the last find can stop the clock.
      if(s.found.length===ds.length-1)M.tick(s,elapsed-s.elapsed);
      const d=ds[step];
      M.mark(s,ds,d.x,d.y);
    }
  }
  M.tick(s,elapsed-s.elapsed);
  return s;
}
function cover(){
  closeModal(false);game=null;patrol=[];preview=demo(M.start(0,'Relaxed'),0,[0,1,2]);
  const cards=M.scenes.map((s,i)=>{
    const b=profile.best[i],open=M.unlocked(profile,i);
    return button('chart'+i,'<span class="thumb">'+M.build(i,false,'t'+i).replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ')+'</span>'+
     '<span class="card-info"><span class="tag row">Chart '+num(i+1)+(open?icon('next'):icon('lock'))+'</span>'+
     '<strong>'+s.name+'</strong><span class="row">'+stars(b.stars)+'<span class="best">Best '+(b.stars?score(b.score):'—')+'</span></span></span>',
     'card',s.name+(open?' · Play':' · Locked')+' · Best '+score(b.score)+' · '+b.stars+' stars',open?'':'disabled');
  }).join('');
  app.innerHTML='<main class="cover"><div class="cover-top">'+helpButton()+audioButtons()+'</div>'+
    '<section class="hero"><div class="title-art">'+crest()+
    '<h1><i>The</i> Mothlight<span>Observatory</span></h1>'+
    '<p class="story">One comet, two telescopes that disagree.</p>'+
    '<div class="cover-stats"><strong class="volume">8 star-charts · 64 shifts</strong>'+
    '<div class="features"><span>'+icon('lens')+'2× magnifier</span><span>'+icon('keys')+'Keyboard</span><span>'+icon('hint')+'Hints</span></div></div>'+
    button('patrol',icon('play')+'Start Night Patrol','patrol gold','Start Night Patrol · Play all eight charts in order')+'</div>'+
    '<div class="preview">'+eyebrow('Spot the difference')+pair(0,preview.found,true)+'<div id="count">'+counter(3)+'</div></div></section>'+
    '<section><div class="mapbar bar"><h2>'+icon('charts')+'Star Charts</h2>'+
    '<span class="tally">'+profile.best.filter(b=>b.stars).length+' / 8</span><div class="rule"></div><span class="tiny">Difficulty</span>'+
    '<div class="modes" role="group" aria-label="Difficulty">'+Object.keys(M.modes).map((v,i)=>button('mode'+i,v,'','',toggle(v===profile.mode))).join('')+
    '</div></div><div class="cards">'+cards+'</div></section><p class="mapnote"></p></main>';
  refreshMode();
  document.title='The Mothlight Observatory · Twin Telescopes';
  announce('Star chart map. '+profile.mode+' difficulty selected.');
}
function refreshMode(){
  all('.modes button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===profile.mode));
  const rules=M.modes[profile.mode];
  $('.mapnote').innerHTML=icon('spark')+(rules.limit?clock(rules.limit)+' per chart · −'+rules.penalty+'s per mistake':'No time limit · Take as long as you like')+' · Hints cost '+rules.cost+' points'+icon('spark');
}
function stat(symbol,title,id,style=''){
  return '<div class="stat '+style+'">'+icon(symbol)+'<div><small>'+title+'</small><span id="'+id+'"></span></div></div>';
}
function render(){
  const index=game.index,title=M.scenes[index].name;
  document.title=title+' · The Mothlight Observatory';
  app.innerHTML='<main class="play"><header class="play-top"><div class="group">'+button('map',icon('map')+'Map','','Star chart map (Esc)')+
    '<span class="mode-label">'+game.mode+'</span></div><div>'+eyebrow((game.patrol?'Night Patrol · ':'')+'Chart '+num(index+1)+' / 08')+'<h1>'+title+'</h1></div>'+
    '<div class="group">'+audioButtons()+button('pause',icon('pause'),'round','Pause (P)')+'</div></header>'+
    '<div class="hud">'+stat('time',M.modes[game.mode].limit?'Time left':'Elapsed','clock')+stat('points','Score','score')+
    '<div id="count"></div>'+stat('flame','Streak','streak','streak')+stat('misses','Mistakes','mistakes','errors')+'</div>'+
    pair(index,game.found)+'<div class="tools">'+
    button('hint',icon('hint')+'<span id="hintText"></span><kbd>H</kbd>','gold')+
    button('lens',icon('lens')+'Magnifier <kbd>M</kbd>','','Toggle 2× magnifier (M)',toggle(false))+
    button('restart',icon('restart')+'Restart')+helpButton()+'</div>'+
    '<div class="shortcuts"><span class="shortcut">'+icon('pointer')+'Click a difference in either view</span>'+
    '<span class="shortcut"><kbd>WASD</kbd> / <kbd>↑ ↓ ← →</kbd> Move</span>'+
    '<span class="shortcut"><kbd>Tab</kbd> Switch view</span><span class="shortcut"><kbd>Space</kbd> Mark</span>'+
    '<span class="shortcut"><kbd>P</kbd> Pause</span></div></main>';
  update();
  announce(title+'. '+remaining(game));
}
function drawClock(){
  const txt=clock(M.modes[game.mode].limit?Math.ceil(game.time):Math.floor(game.elapsed));
  if($('#clock').textContent!==txt)$('#clock').textContent=txt;
  $('#clock').classList.toggle('low',!!M.modes[game.mode].limit && game.time<=30);
}
function update(){
  drawClock();
  $('#score').textContent=score(game.score);
  $('#count').innerHTML=counter(game.found.length);
  const streak=$('#streak');
  streak.textContent='×'+game.streak;
  streak.classList.toggle('zero',game.streak===0);
  $('#mistakes').textContent=game.mistakes;
  $('#hintText').textContent='Hint · '+(3-game.hints);
  const hintButton=$('[data-action=hint]');
  hintButton.disabled=game.hints>=3||game.hintTime>0;
  hintButton.title='Hint (H) · '+hintsLeft()+' · Costs '+M.modes[game.mode].cost+' points';
  hintButton.setAttribute('aria-label',hintButton.title);
  if(!game.hintId)all('.hint').forEach(el=>el.remove());
}
function start(nextGame){
  closeModal(false);
  keyboard=false;hover=null;
  game=nextGame;
  patrol.length=game.patrol?game.index:0;
  render();
  last=performance.now();
}
function sync(){
  if(!active()||frozen)return;
  const now=performance.now(),hinted=game.hintId;
  M.tick(game,(now-last)/1000);last=now;
  if(hinted&&!game.hintId)update();else drawClock();
  if(game.phase==='failed')finish();
}
function addMark(d){
  all('.marks').forEach(svg=>svg.insertAdjacentHTML('beforeend',marker(d)));
}
function repeat(d){
  all('.echo').forEach(el=>el.remove());
  all('.marks').forEach(svg=>{
    svg.insertAdjacentHTML('beforeend','<circle class="echo" cx="'+d.x+'" cy="'+d.y+'" r="'+(d.r+8)+'"/>');
    const ring=svg.lastElementChild;
    setTimeout(()=>ring.remove(),650);
  });
  announce('Already logged. '+remaining(game||preview));
}
function miss(x,y,side,reset){
  all('.mistake,.flash').forEach(el=>el.remove());
  const svg=all('.marks')[side];
  x=Math.max(22,Math.min(618,x));y=Math.max(22,Math.min(458,y));
  const crossPath='M-9 -9L9 9M-9 9L9 -9';
  svg.insertAdjacentHTML('beforeend','<g class="mistake"><g transform="translate('+x+' '+y+')">'+
    '<circle class="ripple" r="26"/><circle r="19" fill="#441b32" stroke="#ff9a9d" stroke-width="2.5"/>'+
    '<path d="'+crossPath+'" fill="none" stroke="#ff717a" stroke-width="5.5" stroke-linecap="round"/></g></g>');
  const cross=svg.lastElementChild;
  const flash=document.createElement('div');
  flash.className='flash'+(reset?' streak-break':'');flash.setAttribute('aria-hidden','true');
  document.body.append(flash);
  setTimeout(()=>{cross.remove();flash.remove();},780);
}
function check(x,y,side){
  if(modal)return;
  sync();
  const s=game||preview,ds=M.scenes[s.index].differences;
  if(s.phase!=='playing') return;
  const d=M.hit(ds,x,y),hadStreak=s.streak>0,outcome=M.mark(s,ds,x,y);
  if(outcome==='repeat'){repeat(d);return;}
  if(outcome==='miss'){
    miss(x,y,side,hadStreak);
    if(s.phase==='playing')sound.play('miss');
    const penalty=M.modes[s.mode].penalty;
    announce('No shift there. '+(game&&penalty?'Lost '+penalty+' seconds. ':'')+
      (hadStreak?'Streak reset. ':'')+remaining(s));
  }else{
    addMark(d);
    sound.play('find',s.streak);
    announce(d.label+' logged. '+remaining(s));
  }
  if(!game){
    $('#count').innerHTML=counter(s.found.length);
    if(s.phase==='complete')announce('Preview complete. Start Night Patrol for the full game.');
    return;
  }
  update();
  if(!active())finish();
}
function showHint(){
  sync();
  if(!active())return;
  const d=M.hint(game,diffs());
  if(!d)return;
  update();sound.play('hint');
  all('.marks').forEach(svg=>svg.insertAdjacentHTML('beforeend','<g class="hint"><g transform="translate('+d.x+' '+d.y+')">'+
    '<circle r="'+(d.r+4)+'" fill="#ffdc5124" stroke="#522338" stroke-width="9"/><circle r="'+(d.r+4)+'" fill="none" stroke="#fff89c" stroke-width="6" pathLength="120" stroke-dasharray="6 4"/></g></g>'));
  announce('Hint. Look for '+d.label.toLowerCase()+' in the dashed gold ring. '+hintsLeft()+'.');
}
function point(event,el){
  const box=el.getBoundingClientRect();
  return {x:(event.clientX-box.left)*640/box.width,y:(event.clientY-box.top)*480/box.height,side:+el.dataset.side};
}
function aim(){
  $('.aim')?.remove();
  if(!keyboard||!active())return;
  const {x,y,side}=game.cursor;
  const shape='<circle r="22"/><path d="M0 -33V-11M0 11V33M-33 0H-11M11 0H33"/><circle r="1.5"/>';
  all('.marks')[side].insertAdjacentHTML('beforeend','<g class="aim"><g transform="translate('+x+' '+y+')" fill="none" stroke-linecap="round"><g stroke="#100e2a" stroke-width="8.5">'+shape+'</g><g stroke="#fffef0" stroke-width="4">'+shape+'</g></g></g>');
}
// The rim sits inside this diameter. At 2×, the SVG spans half as many chart units.
const lensDiameter=640*.34;
function lens(){
  const p=keyboard?game?.cursor:hover;
  if(!game?.magnifying||!p||!active()){ $('.lens')?.remove();return; }
  const plate=all('.plate')[p.side];
  let el=plate.querySelector('.lens');
  if(!el){
    $('.lens')?.remove();
    el=document.createElement('div');el.className='lens';
    el.style.width=(100*lensDiameter/640)+'%';
    el.setAttribute('aria-hidden','true');
    el.innerHTML='<div class="glass">'+M.build(game.index,!!p.side,'mag')+
      '<svg class="zoommarks"><use href="#marks'+p.side+'" width="640" height="480"/></svg></div>';
    plate.appendChild(el);
  }
  const r=lensDiameter/2;
  const x=Math.max(r,Math.min(640-r,p.x)),y=Math.max(r,Math.min(480-r,p.y));
  el.style.left=(100*x/640)+'%';el.style.top=(100*y/480)+'%';
  el.style.setProperty('--angle',x>640-1.3*r?'142deg':'38deg');
  const view=[(p.x+x-r)/2,(p.y+y-r)/2,r,r].join(' ');
  for(const layer of el.firstElementChild.children)layer.setAttribute('viewBox',view);
}
function toggleLens(){
  if(!active())return;
  M.toggleLens(game);
  if(!hover)hover={...game.cursor};
  $('[data-action=lens]').setAttribute('aria-pressed',game.magnifying);
  lens();announce('2× magnifier '+(game.magnifying?'on. Move the pointer or use the arrow keys.':'off.'));
}
function dialog(kind,body,party=false){
  if(!modal)priorFocus=document.activeElement;
  modal=kind;
  app.inert=true;
  overlay.innerHTML='<div class="backdrop">'+(party?confetti():'')+
    '<section role="dialog" aria-modal="true" aria-labelledby="heading" class="dialog '+kind+'">'+body+'</section></div>';
  (overlay.querySelector('.gold')||overlay.querySelector('button'))?.focus({preventScroll:true});
}
function closeModal(focus=true){
  overlay.replaceChildren();app.inert=false;modal='';
  if(!focus)all('.flash').forEach(el=>el.remove());
  if(focus&&priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
}
const heading=text=>'<h2 id="heading">'+text+'</h2>';
const group=content=>'<div class="group">'+content+'</div>';
const mapButton=()=>button('map',icon('map')+'Chart Map');
const replayButton=()=>button('replay','Replay');
function confetti(){
  return '<div class="particles" aria-hidden="true">'+each(38,i=>'<i style="left:'+((i*67+3)%99)+'%;top:'+(22+(i*41+13)%75)+'%;width:'+(i%3?15+i%9:59)+'px;height:30px;color:'+(i%2?'#ffe185':'#8ee8d5')+';animation-delay:'+(i%7)*.11+'s">'+(i%3?icon(i%2?'star':'spark'):crest())+'</i>')+'</div>';
}
function breakdown(label,value,cls=''){
  return '<div class="row '+cls+'"><span>'+label+'</span><b>'+value+'</b></div>';
}
function finish(){
  // Keep the finished chart on screen with its logged finds.
  aim();lens();
  if(game.phase==='failed'){
    announce('Dawn breaks. Time is up. '+remaining(game)+' '+score(game.score)+' points.');
    sound.play('miss');
    dialog('failed',eyebrow('Chart '+num(game.index+1)+' of 08 · Time expired')+heading('Dawn breaks')+stars(0)+
      '<div class="breakdown">'+breakdown('Shifts logged',game.found.length+' / 8')+
      breakdown('Mistakes',game.mistakes)+breakdown('Chart score',score(game.score),'total')+'</div>'+
      '<p class="log">Sunlight washes the chart from the telescopes.</p>'+
      group(button('replay',icon('restart')+'Retry Chart','gold')+mapButton()));
    return;
  }
  sound.play('win');
  M.record(profile,game);persist();
  if(game.patrol)patrol[game.index]={score:game.score,stars:game.stars};
  const cost=800+game.bonus+game.clockBonus-game.score;
  const lastChart=game.index===7;
  dialog('complete',eyebrow('Chart '+num(game.index+1)+' of 08')+heading('Chart complete')+stars(game.stars)+
    '<div class="breakdown">'+breakdown('8 shifts × 100','800')+breakdown('Streak bonus','+'+game.bonus)+
    breakdown('Time bonus','+'+game.clockBonus)+breakdown('Hints used · '+game.hints,cost?'−'+cost:'0')+
    breakdown('Chart score',score(game.score),'total')+'</div>'+
    '<p class="log">'+M.scenes[game.index].log+'</p>'+
    group(button(lastChart?'finale':'next',(lastChart?'View finale':'Next Chart')+icon('next'),'gold')+replayButton()+mapButton()),true);
  announce('Chart complete. '+game.stars+' stars. '+score(game.score)+' points. '+remaining(game));
}
function finale(){
  const totals=M.totals(game.patrol?patrol:profile.best);
  dialog('finale',eyebrow(game.patrol?'Night Patrol complete':'Observatory log complete')+heading('Comet logged')+
    '<div class="rank">'+icon('spark')+totals.rank+icon('spark')+'</div>'+
    '<div class="breakdown">'+breakdown('Shifts logged','64 / 64')+
    breakdown('Stars earned',totals.stars+' / 24')+
    breakdown(game.patrol?'Night Patrol total':'Total of best scores',score(totals.score),'total')+'</div>'+
    '<p class="log">The twin telescopes agree at last. The keeper closes the book.</p>'+
    group(button('patrol',icon('play')+'New Night Patrol','gold')+mapButton()),true);
  announce('Comet logged. '+totals.rank+'. '+score(totals.score)+' points.');
}
function pause(){
  sync();if(!active())return;
  M.pause(game);
  dialog('paused',crest()+heading('Patrol paused')+'<p>'+M.scenes[game.index].name+'<br>'+remaining(game)+'</p>'+
   group(button('resume',icon('play')+'Resume','gold')+button('replay','Restart')+mapButton()));
}
function resume(){
  if(game?.phase==='paused')M.pause(game);
  closeModal();last=performance.now();
}
function help(){
  sync();if(modal)return;
  if(active())M.pause(game);
  dialog('help',eyebrow('Keeper’s guide')+heading('How to play')+
    '<p>Compare the two telescopes. Click a difference in either view to mark it in both. Find all eight to unlock the next chart. Night Patrol plays all eight in order.</p>'+
    '<p><strong>Move</strong> with the arrow keys or WASD. Hold Shift for fine steps. Switch views with Tab, Q or E. Mark with Space or Enter. Press M for 2× magnification, P to pause or Esc for the map.</p>'+
    '<p><strong>Keeper</strong> gives you five minutes. Mistakes cost 10 seconds. <strong>Comet Rush</strong> gives you three minutes and mistakes cost 20 seconds. <strong>Relaxed</strong> has no deadline.</p>'+
    '<p><strong>H</strong> highlights a shift for 2.5 seconds. Each of your three hints costs 150 points, or 300 in Rush. Costs count against future finds, but your score never goes below zero.</p>'+
    '<p>Each find earns 100 points, plus 25 for each earlier find in your streak. A miss breaks it. Finish for two points per full second left. For three stars, avoid hints and mistakes and keep a third of your time, or finish Relaxed in four minutes.</p>'+
    group(button('resume','Got it','gold')));
}
function action(id,el){
  if(id.startsWith('mode')){
    profile.mode=Object.keys(M.modes)[+id.slice(4)];
    saveSettings();refreshMode();announce(profile.mode+'. '+$('.mapnote').textContent);return;
  }
  if(id.startsWith('chart')){
    const i=+id.slice(5);
    if(M.unlocked(profile,i))start(M.start(i,profile.mode));
    return;
  }
  switch(id){
    case 'sound':
    case 'music': {
      const prop=id==='music'?'pad':'muted';
      profile[prop]=!profile[prop];saveSettings();
      el.innerHTML=icon(id==='music'?(profile.pad?'music':'quiet'):(profile.muted?'mute':'sound'));
      el.classList.toggle('off',id==='music'&&!profile.pad);
      el.setAttribute('aria-pressed',profile[prop]);
      if(id==='sound'){el.title=profile.muted?'Unmute':'Mute';el.setAttribute('aria-label',el.title);}
      announce(id==='music'?'Ambient music '+(profile.pad?'on':'off'):(profile.muted?'Muted':'Sound on'));
      if(id==='sound')sound.play('press');
      break;
    }
    case 'patrol':start(M.start(0,profile.mode,true));break;
    case 'next':start(M.start(game.index+1,game.mode,game.patrol));break;
    case 'restart':
    case 'replay':start(M.restart(game));break;
    case 'finale':finale();break;
    case 'map':cover();break;
    case 'help':help();break;
    case 'hint':showHint();break;
    case 'lens':toggleLens();break;
    case 'pause':pause();break;
    case 'resume':resume();break;
  }
}
document.addEventListener('pointerdown',gesture);
document.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(el){
    if(e.detail)el.blur();
    if(!el.disabled)action(el.dataset.action,el);
    return;
  }
  const panel=e.target.closest('.scope');
  if(panel){
    keyboard=false;aim();hover=point(e,panel);lens();
    check(hover.x,hover.y,hover.side);
  }
});
document.addEventListener('pointermove',e=>{
  if(!active()||frozen)return;
  const panel=e.target.closest('.scope');
  if(!panel){
    if(!keyboard&&hover){hover=null;lens();}
    return;
  }
  if(keyboard){keyboard=false;aim();}
  hover=point(e,panel);lens();
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  gesture(e);
  const k=e.key.toLowerCase();
  if(modal){
    if(k==='tab'){
      e.preventDefault();
      const choices=all('#overlay button');
      choices[(choices.indexOf(document.activeElement)+(e.shiftKey?-1:1)+choices.length)%choices.length].focus();
    }
    if(e.repeat)return;
    if((modal==='help'&&k==='escape')||(modal==='paused'&&k==='p')){e.preventDefault();resume();}
    else if(k==='escape'){e.preventDefault();cover();}
    return;
  }
  if(!active())return;
  const dirs={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
  const swap=['tab','q','e'].includes(k);
  if(Object.hasOwn(dirs,k)||swap){
    e.preventDefault();if(swap&&e.repeat)return;
    keyboard=true;
    const [dx,dy]=dirs[k]||[0,0],step=e.shiftKey?4:12;
    M.move(game,dx*step,dy*step,swap);aim();lens();
    if(swap)announce((game.cursor.side?'Right':'Left')+' telescope.');
    return;
  }
  if(!['enter',' ','m','h','p','escape'].includes(k))return;
  e.preventDefault();if(e.repeat)return;
  if(k==='escape')cover();
  else if(k==='p')pause();
  else if(k==='h')showHint();
  else if(k==='m')toggleLens();
  else{
    keyboard=true;aim();lens();
    const {x,y,side}=game.cursor;
    check(x,y,side);
  }
});
document.addEventListener('visibilitychange',()=>{
  if(!frozen&&document.hidden&&active())pause();
});
function init(){
  sky();
  if(shot)document.body.classList.add('shot');
  if(!shot||shotName==='cover'){cover();return;}
  if(shotName==='complete'){
    start(demo(M.start(),93,fullChart));finish();return;
  }
  if(shotName==='dawn'){
    const s=demo(M.start(4),253,[0,7,'miss',2,4,'miss',6]);
    M.tick(s,s.time);
    start(s);finish();return;
  }
  if(shotName==='finale'){
    const elapsed=[64,97,108,141,123,153,112,132];
    const s=demo(M.start(7,'Keeper',true),elapsed[7],fullChart);
    start(s);
    elapsed.slice(0,7).forEach((time,index)=>{
      const steps=index===2?['hint',...fullChart]:fullChart;
      const cleared=demo(M.start(index,'Keeper',true),time,steps);
      patrol[index]={score:cleared.score,stars:cleared.stars};
    });
    finish();finale();return;
  }
  const i=+shotName.slice(-1)-1;
  start(demo(M.start(i),...playShots[i]));
  if(i===1){hover={side:1,x:117,y:340};toggleLens();}
  if(i===2)showHint();
  if(i===3){keyboard=true;aim();}
}
M.init=init;
init();
setInterval(sync,80);
})(window.Mothlight);
