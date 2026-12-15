import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import M from '../game/src/logic.js';
import art from '../game/src/scenes.js';

const { scenes, build } = art;
const { start, restart, toggleLens, hit, hint, mark, tick, pause, move, read, save, record, totals, unlocked } = M;
const contents = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const names = [
  'The Dome at Dusk', 'The Clockwork Orrery', 'The Moth Conservatory',
  'The Chart Room', 'The Comet Balcony', 'The Lens Workshop',
  'The Night Train Platform', 'The Dawn Roof'
];
const allDiffs = scenes.flatMap(s => s.differences);
const kinds = ['colour', 'extra', 'letter', 'missing', 'moved', 'number', 'pattern', 'rotation', 'size'];
const entry = (s, d) => mark(s, scenes[s.index].differences, d.x, d.y);
const solve = s => scenes[s.index].differences.forEach(d => entry(s, d));
const repeat = (n, fn) => { for (let i = 0; i < n; ++i) fn(i); };
const first = scenes[0].differences;
const settings = [['Keeper',300,10,150], ['Relaxed',0,0,150], ['Comet Rush',180,20,300]];
function storage(initial = null) {
  const data = new Map([['mothlight.v1',initial]]);
  return {
    getItem(key) { return data.get(key) ?? null; },
    setItem(key,value) { data.set(key,String(value)); }
  };
}

test('Eight ordered charts, 64 distinct labelled shifts and nine kinds of mutation', () => {
  assert.deepEqual(scenes.map(s => s.name), names);
  assert.equal(new Set(scenes.map(s => s.log)).size, 8);
  assert.equal(allDiffs.length, 64);
  assert.equal(new Set(allDiffs.map(d => d.id)).size, 64);
  assert.deepEqual([...new Set(allDiffs.map(d => d.kind))].sort(), kinds);
});

for (const [i, scene] of scenes.entries()) {
  const ds = scene.differences, left = build(i), right = build(i,true);
  const chart = scene.name;
  test(chart + ' • exactly eight disjoint and well-spaced targets', () => {
    assert.equal(ds.length,8);
    assert.equal(new Set(ds.map(d => d.kind)).size,8);
    assert.match(scene.log,/\.$/);
    for (const [j,d] of ds.entries()) for (const other of ds.slice(j+1)) {
      const distance = Math.hypot(d.x-other.x,d.y-other.y);
      assert.ok(distance >= 70, d.label + ' near ' + other.label);
      assert.ok(distance > d.r+other.r+2, 'no ambiguous rims');
    }
  });
  test(chart + ' • 16-unit lattice and offset lattice agree with independent Euclidean oracle', () => {
    for(let y=0;y<=480;y+=8) for(let x=0;x<=640;x+=8) {
      const expected = ds.find(d => Math.hypot(x-d.x,y-d.y) <= d.r);
      assert.equal(hit(ds,x,y), expected, chart+' at '+x+','+y);
    }
  });
  test(chart + ' • deterministic, complete SVG with local references and varied props', () => {
    for (const [side,svg] of [[false,left],[true,right]]) {
      assert.equal(build(i,side),svg);
      assert.match(svg,/^<svg viewBox="0 0 640 480"/);
      assert.ok(svg.endsWith('</svg>'));
      assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<image|<foreignObject/);
      for(const tag of ['g','svg','pattern','text','defs']) {
        assert.equal((svg.match(new RegExp('<'+tag+'[ >]','g'))||[]).length,
          (svg.match(new RegExp('</'+tag+'>','g'))||[]).length);
      }
      assert.ok((svg.match(/<(path|circle|ellipse|rect) /g)||[]).length >= 150);
      for (const tag of ['linearGradient','radialGradient','pattern','text']) assert.ok(svg.includes('<'+tag+' '));
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
      assert.equal(new Set(ids).size,ids.length);
      for (const [,id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id),id);
    }
    assert.notEqual(left,right);
    assert.equal(build(i,[]),left);
    assert.equal(build(i,['unrelated']),left);
    assert.equal(build(i,ds.map(d => d.id).reverse()),right);
    for(const prefix of ['left_','right_','magnifier_']) {
      const svg=build(i,true,prefix);
      assert.equal(svg.replaceAll(prefix,''), right);
      for (const [,id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(id.startsWith(prefix));
    }
  });
  for (const d of ds) {
    const title = d.id+' '+d.label;
    test(title+' • contained with margin, finite and labelled', () => {
      for (const v of [d.x,d.y,d.r]) assert.ok(Number.isFinite(v));
      assert.ok(d.r >= 26 && d.r <= 44);
      assert.ok(Math.min(d.x,640-d.x,d.y,480-d.y)-d.r >= 6);
      assert.ok(d.label.trim().length >= 4);
      assert.equal(typeof d.apply,'function');
    });
    test(title+' • centre hit is invariant under list permutation', () => {
      assert.equal(hit(ds,d.x,d.y),d);
      assert.equal(hit(ds.slice().reverse(),d.x,d.y),d);
      assert.equal(hit(ds.filter(other=>other!==d),d.x,d.y),undefined);
    });
    test(title+' • r−1, exact rim and fractional interior in 32 directions', () => {
      repeat(32,j=>{
        const a=j*Math.PI/16;
        for(const r of [1,d.r/2,d.r-1,d.r-1e-5,d.r]) {
          assert.equal(hit(ds,d.x+r*Math.cos(a),d.y+r*Math.sin(a)),d);
        }
      });
    });
    test(title+' • r+2 and fractional exterior miss in 32 directions', () => {
      repeat(32,j=>{
        const a=j*Math.PI/16;
        for (const r of [d.r+1e-5,d.r+1,d.r+2]) {
          assert.equal(hit(ds,d.x+r*Math.cos(a),d.y+r*Math.sin(a)),undefined);
        }
      });
    });
    test(title+' • mutation is independent, reversible and not applied twice', () => {
      const alone=build(i,[d.id]),without=build(i,ds.filter(o=>o!==d).map(o=>o.id));
      assert.notEqual(alone,left);
      assert.notEqual(alone,right);
      assert.notEqual(without,left);
      assert.notEqual(without,right);
      assert.equal(build(i,[d.id,d.id]),alone);
      assert.equal(build(i),left);
    });
    test(title+' • marks once, repeats from any angle are free', () => {
      const s=start(i);
      assert.equal(entry(s,d),'found');
      assert.deepEqual(s.found,[d.id]);
      const afterFirst=structuredClone(s);
      repeat(8,j=>{
        const a=j*Math.PI/4;
        assert.equal(mark(s,ds,d.x+Math.cos(a)*d.r,d.y+Math.sin(a)*d.r),'repeat');
        assert.deepEqual(s,afterFirst);
      });
    });
    test(title+' • only target left, hint cannot solve it or charge twice', () => {
      const s=start(i);
      ds.filter(o=>o!==d).forEach(o=>entry(s,o));
      assert.equal(s.phase,'playing');
      assert.equal(hint(s,ds),d);
      assert.equal(s.found.length,7);
      assert.equal(hint(s,ds),null);
      assert.equal(s.hints,1);
      assert.equal(s.hintId,d.id);
      assert.equal(entry(s,d),'found');
      assert.equal(s.hintId,null);
      assert.equal(s.phase,'complete');
      assert.equal(s.score,1950);
      assert.equal(s.stars,2);
    });
  }

  for(const [mode,limit,penalty,cost] of settings) {
    test(chart+' • '+mode+' exact score for an uninterrupted sweep in reverse order', () => {
      const s=start(i,mode,true);
      assert.equal(s.time,limit);
      assert.equal(s.patrol,true);
      for(const [j,d] of ds.slice().reverse().entries()) {
        tick(s,1.25);
        const before=s.score;
        assert.equal(entry(s,d),'found');
        assert.equal(s.streak,j+1);
        assert.equal(s.bonus,25*j*(j+1)/2);
        assert.equal(s.score-before,100+25*j+(j===7&&limit?2*(limit-10):0));
        assert.equal(s.phase,j===7?'complete':'playing');
      }
      assert.equal(s.stars,3);
      assert.equal(s.mistakes,0);
      assert.equal(s.score,1500+2*Math.max(0,limit-10));
      const ended=structuredClone(s);
      pause(s);tick(s,1e6);move(s,28,48,true);
      assert.equal(hint(s,ds),null);
      assert.equal(entry(s,ds[0]),'inactive');
      assert.equal(mark(s,ds,0,0),'inactive');
      assert.deepEqual(s,ended);
    });
    test(chart+' • '+mode+' streak reset, cost and penalty compose correctly', () => {
      const s=start(i,mode);
      ds.slice(0,3).forEach(d=>entry(s,d));
      assert.equal(s.score,375);
      tick(s,3.4);
      const pick=hint(s,ds);
      assert.ok(!s.found.includes(pick.id));
      assert.equal(s.score,375-cost);
      assert.equal(s.streak,3);
      assert.equal(mark(s,ds,0,0),'miss');
      assert.equal(s.streak,0);
      assert.equal(s.score,375-cost);
      assert.equal(s.mistakes,1);
      assert.equal(s.time,limit?limit-3.4-penalty:0);
      assert.equal(s.elapsed,3.4);
      assert.equal(entry(s,ds[1]),'repeat');
      assert.equal(s.streak,0);
      ds.slice(3).forEach(d=>entry(s,d));
      assert.equal(s.score,375-cost+750+Math.max(0,limit-4-penalty)*2);
      assert.equal(s.phase,'complete');
      assert.equal(s.stars,2);
    });
    test(chart+' • '+mode+' pause freezes hints, marks, cursor and both clocks', () => {
      const s=start(i,mode);
      entry(s,ds[1]);hint(s,ds);tick(s,.65);pause(s);
      assert.equal(s.phase,'paused');
      const before=structuredClone(s);
      tick(s,10000);move(s,-4,3,true);
      assert.equal(hint(s,ds),null);
      assert.equal(entry(s,ds[2]),'inactive');
      assert.equal(mark(s,ds,5,5),'inactive');
      assert.deepEqual(s,before);
      pause(s);tick(s,1.849);
      assert.ok(s.hintId);
      tick(s,.001);
      assert.equal(s.hintId,null);
      assert.equal(s.hintTime,0);
      assert.equal(s.phase,'playing');
    });
    test(chart+' • '+mode+' three paid, distinct hints with no automatic marks', () => {
      const s=start(i,mode);
      const seen=new Set();
      repeat(3,j=>{
        const target=hint(s,ds);
        assert.ok(ds.includes(target));
        seen.add(target.id);
        assert.equal(s.hintTime,2.5);
        assert.equal(s.score,0);
        assert.equal(hint(s,ds),null);
        tick(s,2.5);
        assert.equal(s.hintId,null);
      });
      assert.equal(seen.size,3);
      assert.deepEqual(s.found,[]);
      assert.equal(s.hints,3);
      assert.equal(hint(s,ds),null);
      solve(s);
      assert.equal(s.stars,1);
      assert.equal(s.score,1500-3*cost+2*Math.max(0,limit-8));
    });
  }
}

for(const [mode,limit,penalty] of settings) {
  for (const dt of [.01,.1,.125,1,7.5,60,100000]) {
    test(mode+' • clock partition '+dt+' seconds, no drift past deadline', () => {
      const s=start(0,mode);
      const n=Math.ceil((limit||300)/dt);
      repeat(n,()=>tick(s,dt));
      assert.equal(s.phase,limit?'failed':'playing');
      assert.equal(s.time,0);
      assert.ok(Math.abs(s.elapsed-(limit||n*dt))<1e-6);
      if (limit) {
        const ended=structuredClone(s);
        solve(s);tick(s,500);pause(s);move(s,50,60,true);
        assert.equal(hint(s,first),null);
        assert.deepEqual(s,ended);
      } else {
        solve(s);
        assert.equal(s.phase,'complete');
        assert.equal(s.clockBonus,0);
      }
    });
  }
  test(mode+' • repeated penalties terminate precisely at zero',()=>{
    const s=start(0,mode);
    const count=limit?limit/penalty:100;
    repeat(count,j=>{
      assert.equal(s.phase,'playing');
      assert.equal(mark(s,first,640,480),'miss');
      assert.equal(s.mistakes,j+1);
      assert.equal(s.time,limit-(j+1)*penalty);
    });
    assert.equal(s.phase,limit?'failed':'playing');
    assert.equal(s.elapsed,0);
  });
  test(mode+' • a miss a fraction of a second before expiry',()=>{
    const s=start(0,mode);
    tick(s,limit?limit-.25:1e5);
    first.slice(0,7).forEach(d=>entry(s,d));
    assert.equal(s.phase,'playing');
    mark(s,first,0,0);
    assert.equal(s.streak,0);
    assert.equal(s.time,0);
    assert.equal(entry(s,first[7]),limit?'inactive':'found');
    assert.equal(s.phase,limit?'failed':'complete');
  });
  for(const [misses,hints,late,stars] of [
    [0,0,false,3],[0,0,true,2],[1,0,false,2],[2,1,false,2],[2,1,true,1],
    [0,2,false,2],[0,2,true,1],[5,0,false,1],[0,3,false,1],[100,3,true,1]
  ]) {
    test(mode+' • rating '+stars+' with '+misses+' misses, '+hints+' hints, late='+late,()=>{
      const s=start(0,mode);
      tick(s,(limit?limit-limit/3:240)+(late?.001:0));
      s.mistakes=misses;s.hints=hints;
      assert.equal(M.rating(s),stars);
    });
  }
}

test('Invalid coordinates and non-finite times cannot cause hits or corrupt the clock',()=>{
  const s=start(),copy=structuredClone(s);
  for (const v of [NaN,Infinity,-Infinity,undefined,null,'116',false,{},[]]) {
    assert.equal(hit(first,v,111),undefined);
    assert.equal(hit(first,116,v),undefined);
    tick(s,v); move(s,v,v);
  }
  tick(s,-1);tick(s,0);
  assert.deepEqual(s,copy);
});
test('Avoid rounding down a whole second when awarding time points',()=>{
  const s=start();
  repeat(100,()=>tick(s,.1));
  solve(s);
  assert.equal(s.clockBonus,580);
});
test('Independent starts share neither found IDs nor cursor objects',()=>{
  const a=start(),b=start();
  assert.notEqual(a.cursor,b.cursor);
  assert.notEqual(a.found,b.found);
  move(a,-50,19,true);entry(a,first[0]);hint(a,first);tick(a,1);pause(a);
  assert.deepEqual(b,start());
  assert.deepEqual(b.cursor,{x:320,y:240,side:0});
});
for(const [dx,dy] of [[1,1],[-1,1],[1,-1],[-1,-1],[0,1],[0,-1],[-1,0],[1,0]]) {
  test('Cursor clamps and round-trips panels along '+dx+','+dy,()=>{
    const s=start();
    repeat(100,j=>{
      move(s,dx*12,dy*12,true);
      assert.equal(s.cursor.x,Math.min(640,Math.max(0,320+12*dx*(j+1))));
      assert.equal(s.cursor.y,Math.min(480,Math.max(0,240+12*dy*(j+1))));
      assert.equal(s.cursor.side,(j+1)%2);
    });
    const prev={...s.cursor};
    move(s,dx*1e9,dy*1e9);assert.deepEqual(s.cursor,prev);
    move(s,0,0,true);move(s,0,0,true);assert.deepEqual(s.cursor,prev);
  });
}

test('A full run unlocks exactly one subsequent chart per clear and survives a reload after each',()=>{
  const store=storage();
  let profile=read(store);
  profile.mode='Comet Rush';profile.muted=true;profile.pad=true;
  assert.deepEqual(totals(profile.best),{score:0,stars:0,rank:'Apprentice'});
  for (let i=0;i<8;i++) {
    for(let j=0;j<8;j++)assert.equal(unlocked(profile,j),j<=i);
    const s=start(i,profile.mode,true);
    solve(s);record(profile,s);
    assert.equal(save(store,profile),true);
    const restored=read(store);
    assert.deepEqual(restored,profile);
    assert.notEqual(restored.best,profile.best);
    profile=restored;
    assert.equal(totals(profile.best).score,(i+1)*1860);
  }
  for(const i of [-1,.5,8,9,NaN,null,undefined,'0'])assert.equal(unlocked(profile,i),false);
  assert.deepEqual(totals(profile.best),{score:14880,stars:24,rank:'Grand Keeper'});
});
test('Highest stars and highest points are retained independently through replays',()=>{
  const p=read(storage());
  const a=start(0,'Relaxed');solve(a);record(p,a);
  const b=start();hint(b,first);solve(b);record(p,b);
  assert.deepEqual(p.best[0],{score:1950,stars:3});
  const c=start();tick(c,300);record(p,c);
  record(p,start());record(p,a);
  assert.deepEqual(p.best[0],{score:1950,stars:3});
  assert.equal(unlocked(p,2),false);
});
test('Rush floors a costly clear at zero, keeps the unlock and allows improvement',()=>{
  const s=start(0,'Comet Rush');
  repeat(3,()=>{hint(s,first);tick(s,2.5);});
  tick(s,32);
  first.forEach((d,i)=>{ if(i)mark(s,first,0,0);entry(s,d); });
  assert.equal(s.phase,'complete');
  assert.equal(s.score,0);
  const p=read(),store=storage();record(p,s);save(store,p);
  assert.deepEqual(read(store),p);
  assert.equal(p.best[0].score,0);
  assert.ok(unlocked(p,1));
  const clean=start();solve(clean);record(p,clean);
  assert.equal(p.best[0].score,2100);
});
for(const [stars,rank] of [[0,'Apprentice'],[9,'Apprentice'],[10,'Night Keeper'],[15,'Night Keeper'],
  [16,'Star Cartographer'],[21,'Star Cartographer'],[22,'Grand Keeper'],[24,'Grand Keeper']]) {
  test('Finale rank at '+stars+' stars',()=>{
    assert.equal(totals(Array.from({length:8},(_,i)=>({stars:Math.min(3,Math.max(0,stars-i*3)),score:i}))).rank,rank);
  });
}
for(const raw of [null,'','null','false','undefined','{bad json','[]','123','"garbage"',
  '{"mode":"__proto__"}','{"mode":["Keeper"]}','{"mode":"toString"}','{"mode":{"toString":4}}',
  '{"best":[null,5,{},false,{"stars":1.4}],"muted":"false","pad":1}']) {
  test('Profile recovers invalid input '+JSON.stringify(raw),()=>{
    const p=read(storage(raw));
    assert.deepEqual(p,read());
    assert.equal(p.best.length,8);
    assert.equal(p.mode,'Keeper');
    assert.equal(unlocked(p,0),true);
    assert.equal(unlocked(p,1),false);
  });
}
test('Ill-formed records cannot bypass a gap in chart progress',()=>{
  const p=read(storage('{"best":[{},{"score":90000,"stars":42},{"score":"100","stars":2}]}'));
  assert.deepEqual(p.best[1],{score:0,stars:0});
  assert.equal(p.best[2].score,0);
  assert.equal(unlocked(p,2),false);
});
test('Blocked storage and exhausted quota leave in-memory play available',()=>{
  const blocked={getItem(){throw Error('private');},setItem(){throw Error('quota');}};
  const p=read(blocked);assert.deepEqual(p,read());
  const s=start();solve(s);record(p,s);
  assert.equal(save(blocked,p),false);
  assert.equal(save(undefined,p),false);
  assert.equal(unlocked(p,1),true);
});

// Mix free clicks with hits, repeats and near misses. Compute the outcome from
// the coordinates independently so a broken hit test cannot validate itself.
function randomStream(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 2**32);
}
for (const [index,{name,differences:ds}] of scenes.entries()) {
  for (const [mode,limit,penalty,cost] of settings) {
    test(name+' • '+mode+' seeded clicks preserve finds, streak and score',()=>{
      const outcomes = new Set();
      repeat(12,run=>{
        const seed = 0x4d4f5448 + 100*index + run;
        const rand = randomStream(seed);
        const s = start(index,mode);
        const seen = new Set();
        let streak=0, earned=0, misses=0;
        for (let n=0;n<80 && s.phase==='playing';n++) {
          const note = 'seed '+seed+' step '+n;
          tick(s,rand()*1.25);
          if (s.phase!=='playing') break;
          if (rand()<.25) hint(s,ds);
          assert.equal(s.streak,streak,note);
          assert.ok(s.score>=0,note);
          const target=ds[Math.floor(rand()*ds.length)];
          const angle=rand()*Math.PI*2, radius=rand()*1.15*target.r;
          const [x,y]=rand()<.4 ? [rand()*640,rand()*480]
            : [target.x+radius*Math.cos(angle),target.y+radius*Math.sin(angle)];
          const hitAt=ds.find(d=>Math.hypot(x-d.x,y-d.y)<=d.r);
          const expected=!hitAt?'miss':seen.has(hitAt.id)?'repeat':'found';
          const count=s.found.length, time=s.time;
          assert.equal(mark(s,ds,x,y),expected,note);
          outcomes.add(expected);
          if (expected==='miss') { streak=0; misses++; }
          if (expected==='found') {
            seen.add(hitAt.id);
            earned+=100+25*streak++;
          }
          assert.ok(s.found.length>=count && s.found.length<=8,note);
          assert.deepEqual(s.found,[...seen],note);
          assert.equal(s.streak,streak,note);
          assert.equal(s.mistakes,misses,note);
          assert.equal(s.time,expected==='miss'?Math.max(0,time-penalty):time,note);
          const clockBonus=seen.size===8?2*Math.floor(s.time):0;
          assert.equal(s.score,Math.max(0,earned+clockBonus-cost*s.hints),note);
          assert.equal(s.phase,seen.size===8?'complete':limit&&!s.time?'failed':'playing',note);
        }
      });
      assert.deepEqual(outcomes,new Set(['found','miss','repeat']));
    });
  }

  for(const patrol of [false,true]) {
    test(name+' • restart '+(patrol?'paused patrol':'active chart')+' discards all transient state',()=>{
      const [mode,limit]=settings[(index+Number(patrol))%settings.length];
      const before=start(index,mode,patrol);
      entry(before,ds[0]);entry(before,ds[1]);mark(before,ds,0,0);entry(before,ds[3]);
      move(before,500,-50,true);toggleLens(before);hint(before,ds);tick(before,1.25);
      if (patrol) pause(before);
      const s=restart(before);
      assert.deepEqual(s,{
        index,mode,patrol,phase:'playing',found:[],streak:0,bonus:0,mistakes:0,
        hints:0,hintId:null,hintTime:0,elapsed:0,time:limit,clockBonus:0,score:0,stars:0,
        cursor:{x:320,y:240,side:0},magnifying:false
      });
      assert.notEqual(s.cursor,before.cursor);
      assert.notEqual(s.found,before.found);
      assert.equal(entry(s,ds[0]),'found');
      assert.equal(s.score,100);
    });
  }
}

for (const [mode,limit,penalty,cost] of settings) {
  // Exercise every payable hint count, before and after earning points,
  // against every possible number of misses through the fatal penalty.
  for(const finds of [0,5]) for(const hints of [0,1,2,3]) {
    test(mode+' • '+hints+' hints after '+finds+' finds across the penalty range',()=>{
      const maxMisses=limit?limit/penalty:40;
      for(let misses=0;misses<=maxMisses;misses++) {
        const s=start(0,mode);
        first.slice(0,finds).forEach(d=>entry(s,d));
        const base=finds===5?750:0;
        repeat(hints,i=>{
          assert.ok(hint(s,first));
          assert.equal(s.score,Math.max(0,base-(i+1)*cost));
          assert.equal(hint(s,first),null);
          tick(s,2.5);
        });
        if(hints===3) assert.equal(hint(s,first),null);
        assert.equal(s.hints,hints);
        assert.equal(s.time,Math.max(0,limit-2.5*hints));
        assert.equal(s.streak,finds);
        repeat(misses,()=>assert.equal(mark(s,first,0,0),'miss'));
        const time=Math.max(0,limit-hints*2.5-misses*penalty);
        assert.equal(s.time,time);
        assert.equal(s.elapsed,hints*2.5);
        assert.equal(s.mistakes,misses);
        assert.equal(s.score,Math.max(0,base-cost*hints));
        assert.equal(s.streak,misses?0:finds);
        solve(s);
        if(limit && !time) {
          assert.equal(s.phase,'failed');
          assert.equal(s.found.length,finds);
          assert.equal(s.stars,0);
        } else {
          assert.equal(s.phase,'complete');
          // Five finds followed by a break and three more earn 750 + 375.
          const gross=finds && misses?1125:1500;
          assert.equal(s.score,gross+2*Math.floor(time)-cost*hints);
        }
      }
    });
  }

  for(const side of [0,1]) for(const withHint of [false,true]) {
    test(mode+' • paused lens on panel '+side+(withHint?' with hint':' without hint'),()=>{
      const s=start(0,mode);
      move(s,-200,120,!!side);toggleLens(s);
      if(withHint) assert.ok(hint(s,first));
      tick(s,.75);pause(s);
      assert.equal(s.magnifying,true);
      assert.equal(s.phase,'paused');
      const frozen=structuredClone(s);
      tick(s,900);move(s,900,900,true);toggleLens(s);
      assert.equal(hint(s,first),null);
      assert.equal(entry(s,first[0]),'inactive');
      assert.deepEqual(s,frozen);
      pause(s);
      assert.equal(s.magnifying,true);
      assert.deepEqual(s.cursor,{x:120,y:360,side});
      tick(s,1.749);
      assert.equal(!!s.hintId,withHint);
      tick(s,.001);
      assert.equal(s.hintId,null);
      assert.equal(s.hints,Number(withHint));
      toggleLens(s);
      assert.equal(s.magnifying,false);
    });
  }

  if(limit) for(const misses of [0,1,limit/penalty-1]) {
    for(const delta of [-.001,0,.001]) {
      test(mode+' • final mark at deadline '+delta+'s after '+misses+' penalties',()=>{
        const s=start(0,mode);
        repeat(misses,()=>mark(s,first,0,0));
        first.slice(0,7).forEach(d=>entry(s,d));
        const budget=limit-misses*penalty;
        tick(s,budget-2.5);
        assert.equal(hint(s,first),first[7]);
        tick(s,2.5+delta);
        assert.equal(s.phase,delta<0?'playing':'failed');
        assert.equal(!!s.hintId,delta<0);
        assert.ok(Math.abs(s.elapsed-(budget+Math.min(0,delta)))<1e-9);
        assert.equal(entry(s,first[7]),delta<0?'found':'inactive');
        assert.equal(s.phase,delta<0?'complete':'failed');
        assert.equal(s.clockBonus,0);
        const ended=structuredClone(s);
        tick(s,1);toggleLens(s);pause(s);
        assert.deepEqual(s,ended);
      });
    }
  }
}

for(const side of [0,1]) for(const step of [4,12]) {
  for(const [edge,dx,dy,x,y] of [
    ['left',-1,0,0,240],['right',1,0,640,240],['top',0,-1,320,0],['bottom',0,1,320,480]
  ]) {
    test('Panel '+side+' • '+step+'-unit steps stop at '+edge+' and reverse immediately',()=>{
      const s=start();
      if(side) move(s,0,0,true);
      repeat(100,()=>move(s,dx*step,dy*step));
      assert.deepEqual(s.cursor,{x,y,side});
      move(s,-dx*step,-dy*step);
      assert.deepEqual(s.cursor,{x:x-dx*step,y:y-dy*step,side});
      move(s,dx*step,dy*step,true);
      assert.deepEqual(s.cursor,{x,y,side:1-side});
    });
  }
}

test('Classic offline scripts expose one shared window namespace with no module globals',()=>{
  const ctx={window:{}};
  for (const file of ['logic','scenes'])runInNewContext(contents('game/src/'+file+'.js'),ctx);
  assert.equal(ctx.window.Mothlight.scenes.length,8);
  assert.equal(ctx.window.Mothlight.start().phase,'playing');
  assert.equal(ctx.window.Mothlight.build(7,true),build(7,true));
  assert.deepEqual(Object.keys(ctx),['window']);
});
test('Static entry has an inline favicon, classic dependency order, motion and announcement support',()=>{
  const html=contents('game/index.html');
  assert.deepEqual([...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),
    ['./src/logic.js','./src/scenes.js','./src/main.js']);
  assert.match(html,/rel="icon" href="data:image\/svg\+xml,/);
  assert.match(html,/aria-live="polite"/);
  assert.match(html,/prefers-reduced-motion:reduce/);
  assert.match(html,/:focus-visible/);
  assert.doesNotMatch(html,/type=['"]module/);
});
test('All game sources are offline, self-contained and within the source budget',()=>{
  const files=readdirSync(new URL('../game/',import.meta.url),{recursive:true,withFileTypes:true}).filter(f=>f.isFile());
  assert.equal(files.length,4);
  let bytes=0;
  for(const file of files){
    const src=readFileSync(file.parentPath+'/'+file.name,'utf8');
    bytes+=Buffer.byteLength(src);
    assert.doesNotMatch(src,/(?:https?|wss?|ftp):\/\/|@import\b|\b(?:import|export)\s+|\bfetch\s*\(|XMLHttpRequest|WebSocket|new Audio\(/i);
    assert.doesNotMatch(src,/\bTODO\b|\bFIXME\b/);
  }
  assert.ok(bytes<130000,'game size '+bytes);
});
test('Manifest covers every required deterministic state once',()=>{
  assert.deepEqual(JSON.parse(contents('shots.json')),['?shot=cover',...names.map((_,i)=>'?shot=play'+(i+1)),'?shot=complete']);
});

// Supplement the portable Node tests with actual RGBA comparisons on Linux
// where the system SVG renderer is available. No files or image fixtures.
const rasterizer = `
import ctypes as c, sys
try:
    lib = c.CDLL('librsvg-2.so.2')
except OSError:
    sys.exit(77)
pointer = c.c_void_p
lib.rsvg_handle_new_from_data.restype = pointer
lib.rsvg_handle_get_pixbuf.restype = pointer
lib.gdk_pixbuf_get_pixels.restype = pointer
for _ in range(10):
    line = sys.stdin.buffer.readline()
    handle = pointer(lib.rsvg_handle_new_from_data(line, len(line), None))
    assert handle.value
    pixbuf = pointer(lib.rsvg_handle_get_pixbuf(handle))
    assert pixbuf.value
    assert lib.gdk_pixbuf_get_width(pixbuf) == 640
    assert lib.gdk_pixbuf_get_height(pixbuf) == 480
    assert lib.gdk_pixbuf_get_rowstride(pixbuf) == 2560
    sys.stdout.buffer.write(c.string_at(lib.gdk_pixbuf_get_pixels(pixbuf), 640*480*4))
    lib.g_object_unref(pixbuf)
    lib.g_object_unref(handle)
`;
for(const [i,scene] of scenes.entries()) {
  test(scene.name+' • every changed pixel belongs to exactly one clickable shift', t=>{
    const ds=scene.differences;
    const images=[false,true,...ds.map(d=>[d.id])].map(side=>build(i,side)
      .replace('<svg ','<svg width="640" height="480" ').replaceAll('\n',''));
    const bytes=640*480*4;
    const result=spawnSync('python3',['-c',rasterizer],{
      input:images.join('\n')+'\n',maxBuffer:bytes*11,timeout:20000
    });
    if(result.status===77||result.error?.code==='ENOENT') {
      t.skip('Optional pixel comparison needs Python 3 and system librsvg');
      return;
    }
    assert.equal(result.status,0,result.error?.message||result.stderr.toString());
    const raw=result.stdout;
    assert.equal(raw.length,bytes*10);
    const pixels=new Uint32Array(raw.buffer,raw.byteOffset,raw.length/4);
    const count=640*480;
    const seen=new Uint8Array(count);
    for(const [j,d] of ds.entries()){
      const offset=(j+2)*count;
      let changed=0,contrast=0;
      for(let k=0;k<count;k++){
        if(pixels[k]===pixels[offset+k])continue;
        const x=k%640+.5,y=Math.floor(k/640)+.5;
        assert.equal(hit(ds,x,y),d,d.id+' out of bounds at '+x+','+y);
        assert.equal(seen[k],0,'overlapping pixel at '+x+','+y);
        seen[k]=1;
        assert.equal(pixels[k+count],pixels[k+offset],d.id+' differs in composed image');
        changed++;
        const a=k*4,b=(offset+k)*4;
        if (Math.max(...[0,1,2].map(c=>Math.abs(raw[a+c]-raw[b+c])))>=40)contrast++;
      }
      assert.ok(changed>=40,d.label+' changed only '+changed+' pixels');
      assert.ok(contrast>=15,d.label+' has too little contrast');
    }
    for(let k=0;k<count;k++) {
      if(pixels[k]!==pixels[k+count])assert.equal(seen[k],1,'unexplained change at pixel '+k);
    }
  });
}
