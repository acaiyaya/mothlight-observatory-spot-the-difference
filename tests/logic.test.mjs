import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import M from '../game/src/logic.js';
import art from '../game/src/scenes.js';

const { scenes, build } = art;
const { start, hit, hint, mark, tick, pause, move, read, save, record, totals, unlocked } = M;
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
        assert.equal(s.score,-(j+1)*cost);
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
test('Rush can finish in debt without losing a clear, then improve it',()=>{
  const s=start(0,'Comet Rush');
  repeat(3,()=>{hint(s,first);tick(s,2.5);});
  tick(s,32);
  first.forEach((d,i)=>{ if(i)mark(s,first,0,0);entry(s,d); });
  assert.equal(s.phase,'complete');
  assert.equal(s.score,-100);
  const p=read(),store=storage();record(p,s);save(store,p);
  assert.deepEqual(read(store),p);
  assert.equal(p.best[0].score,-100);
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
  assert.deepEqual(p.best[1],{score:2100,stars:3});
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
