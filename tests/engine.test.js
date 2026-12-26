'use strict';
const assert=require('node:assert/strict');
require('../src/engine.js');
const G=globalThis.Cows;
const day='2026-12-25';
let shortest=Infinity, maxScore=0, stats=[];
assert.equal(G.duration,120e6);
assert.deepEqual(G.limits,[10,15,20]);
for(let level=0;level<3;level++) {
  const sums={herd:0,church:0,graveyard:0,barn:0};
  for(let d=0;d<366;d++) {
    const date=new Date(Date.UTC(2026,0,d+1)).toISOString().slice(0,10);
    const route=G.route(date,level);
    assert.deepEqual(route,G.route(date,level));
    const counts=route.filter(e=>e.type==='herd').map(e=>e.count);
    const n=G.limits[level]-5;
    for(let i=0;i<counts.length;i+=n) {
      const group=counts.slice(i,i+n);
      assert.equal(new Set(group).size,group.length);
    }
    assert.ok(counts.every((v,i)=>v>=6 && v<=G.limits[level] && v!==counts[i-1]));
    const barns=route.filter(e=>e.type==='barn');
    assert.ok(barns.length>=1 && barns.length<=2 && barns[0].exit<120*48);
    if(barns.length===2) assert.ok(barns[1].at-barns[0].at>=40*64);
    let upper=0;
    for(const [i,e] of route.entries()) {
      if(e.enter<120*64) sums[e.type]++;
      const visible=e.type==='herd'?G.bottom-G.top-2*e.cowHalf:e.exit-e.enter;
      shortest=Math.min(shortest,visible/96);
      assert.ok(visible>=96*3.3);
      for(const other of route.slice(0,i)){
        if((other.x<180)===(e.x<180)) assert.ok(e.at-other.at>e.half+other.half+50);
      }
      if(e.type!=='herd'){
        if(e.type==='church') upper*=2;
        for(const b of barns) if(b!==e) assert.ok(Math.abs(b.at-e.at)>=9*64);
        continue;
      }
      upper+=e.count;
      assert.equal(e.animals.filter(a=>a.kind==='cow').length,e.count);
      assert.equal(new Set(e.options).size,4);
      assert.ok(e.options.includes(e.count) && Math.min(...e.options)<e.count && Math.max(...e.options)>e.count);
      const wide=level>0 && e.count>=12;
      assert.ok(e.options.every(n=>n>0 && Math.abs(e.count-n)<=(wide?3:2)));
      const span=Math.max(...e.options)-Math.min(...e.options);
      assert.ok(wide ? span>=5 && span<=6 : span>=3 && span<=4);
      const s=G.start(date,level);
      s.travel=e.enter*1e6;
      for(const a of e.animals) {
        assert.ok(Math.abs(a.x)<=54 && Math.abs(a.y)<=e.half-15);
        const h=G.hit(s,route,e.x+a.x,G.yOf(s,e)+a.y);
        assert.equal(h,a.kind==='cow'?e:undefined);
        if(a.kind==='cow') {
          // Each cow remains tappable late, even with its neighbours off screen.
          s.travel=(e.at+636-330-a.y)*1e6;
          assert.equal(G.hit(s,route,e.x+a.x,636),e);
          s.travel=e.enter*1e6;
        }
      }
      s.travel=e.exit*1e6;
      assert.equal(G.eligible(s,e),false);
    }
    maxScore=Math.max(maxScore,upper);
  }
  stats.push(Object.fromEntries(Object.entries(sums).map(([k,v])=>[k,(v/366).toFixed(2)])));
}
console.table(stats);
console.log({shortest,maxScore});
assert.ok(Number.isSafeInteger(maxScore*3));
const s=G.start(day,0), items=G.route(day,0);
const first=items[0];
assert.ok(G.eligible(s,first));
G.activate(s,first);
const frozen=JSON.stringify(s);
G.advance(s,items,100000000);
assert.equal(JSON.stringify(s),frozen);
const restored=JSON.parse(frozen);
G.answer(restored,first.options.indexOf(first.count));
G.answer(restored,first.options.indexOf(first.count));
assert.equal(restored.active,first.count);
restored.mode='drive';
G.activate(restored,first);
assert.equal(restored.mode,'drive');
G.answer(s,first.options.findIndex(x=>x!==first.count));
assert.equal(s.active,0);
s.mode='drive';
s.active=101;
function near(type,id=type) {return {type,id,enter:0,exit:64};}
G.activate(s,near('barn'));
G.activate(s,near('barn'));
assert.deepEqual([s.active,s.bank],[51,50]);
G.activate(s,near('church'));
G.activate(s,near('church'));
assert.deepEqual([s.active,s.bank],[102,50]);
const graves=[near('graveyard','a'),near('graveyard','b'),near('graveyard','c')];
G.advance(s,graves,999999);
assert.equal(s.active,102);
G.activate(s,graves[0]);
assert.equal(G.advance(s,graves,1).length,2);
assert.equal(G.score(s),50);
assert.equal(G.eligible(s,graves[1]),false);
s.active=9;
G.advance(s,graves,1);
assert.equal(s.active,9);
for(const speed of [0,1,2]) {
  const a=G.start(day,0), b=G.start(day,0);
  a.speed=b.speed=speed;
  a.mode='pause';
  G.advance(a,items,1e9);
  assert.equal(a.time,0);
  a.mode='drive';
  G.advance(a,items,1e9);
  while(b.mode==='drive') G.advance(b,items,16667);
  assert.deepEqual(a,b);
  assert.equal(a.time,120e6);
  assert.equal(G.distance(a),120*G.rates[speed]);
}
const end=G.start(day,2);
end.active=55;
const exact={...near('graveyard','at-finish'),exit:120*64};
const ahead={...near('graveyard','past-finish'),exit:120*64+1};
G.advance(end,[exact,ahead],G.duration+100);
assert.equal(end.active,0);
assert.equal(end.missed,1);
assert.ok(!end.used[ahead.id]);
const poor=G.start(day,0);
poor.active=1;
G.activate(poor,near('barn'));
poor.active=8;
G.activate(poor,near('barn'));
assert.equal(poor.bank,0);
assert.equal(G.hit(poor,items,180,490),undefined);
const mixed=G.start(day,1);
for(const speed of [0,1,2]) {
  mixed.speed=speed;
  G.advance(mixed,[],40000000);
}
assert.equal(mixed.time,G.duration);
assert.equal(G.distance(mixed),40*(48+64+96));
console.log('Engine checks passed.');
