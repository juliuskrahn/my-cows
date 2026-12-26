'use strict';
// A virtual clock and minimal DOM for exercising the real event handlers without a browser.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const storage=new Map();
const sounds=[];
let playing=false;
const keys={};
let time=0,frame,timeout,day='2026-12-25',onInterval,ratio=1;
const context=new Proxy({},{get:(obj,key)=>obj[key]||(()=>{})});
class Element {
  set textContent(v){this.text=String(v);}
  get textContent(){return this.text||'';}
  constructor() {this.dataset={}; this.hidden=false;this.style={};this.classList={add(){}};}
  set innerHTML(html) {
    this.html=html;
    this.buttons=Array.from(html.matchAll(/<button[^>]*>([^<]*)/g),m=>Object.assign(new Element(),{textContent:m[1]}));
    for (const [,id] of html.matchAll(/id="(\w+)"/g)) keys[id]=new Element();
  }
  get innerHTML(){return this.html||'';}
  setAttribute(k,v) {this[k]=v;}
  addEventListener(k,v) {this[k]=v;}
  get width(){return this.w||720;}
  set width(v){this.w=v;}
  getContext(){return context;}
  getBoundingClientRect(){return {left:50,top:14,width:360*ratio,height:640*ratio};}
  replaceChildren(){this.innerHTML='';}
  querySelectorAll(){return this.buttons||[];}
  querySelector(){return new Element();}
  focus(){}
}
const speeds=[new Element(),new Element(),new Element()];
function boot() {
  frame=null;
  for(const name of Object.keys(keys)) delete keys[name];
  const document=Object.assign(new Element(),{
    getElementById:id=>keys[id]??=new Element(),createElement:()=>new Element(),
    querySelectorAll:q=>q==='[data-speed]'?speeds:[]
  });
  const app=vm.createContext({
    createCowsPlayer:()=>({
      start(){playing=true;},
      pause(){playing=false;},
      stop(){playing=false;},
      play(name){assert.ok(playing);sounds.push(name);}
    }),
    document,window:new Element(),console,navigator:{},Date:class extends Date{
      constructor(...a){super(...(a.length?a:[day+'T02:00:00Z']));}
    },
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    performance:{now:()=>time},requestAnimationFrame:f=>(frame=f,1),cancelAnimationFrame:()=>frame=null,
    setTimeout:(f,t)=>{if(t===950) timeout=f;},clearTimeout(){},setInterval(f){onInterval=f;},
    Path2D:class {}, Art:{icon:x=>x,draw(){}}
  });
  for (const file of ['engine','art','world','daily','audio','app']) vm.runInContext(fs.readFileSync(__dirname+'/../src/'+file+'.js','utf8'),app);
  return app;
}
function step(ms) {time+=ms;frame?.();}
function key(k) {app.window.keydown({key:k,code:k===' '?'Space':'',preventDefault(){}});}
function tap(x,y) {keys.world.pointerdown({button:0,isPrimary:true,clientX:50+x*ratio,clientY:14+y*ratio});}
// Three-minute saves must never be treated as two-minute routes.
const oldBook=JSON.stringify({seen:true,days:{},attempt:{version:'v1',time:170000000}});
storage.set('my-cows:daily',oldBook);
const migrated=boot();
assert.match(keys.panel.innerHTML,/Old saves kept separately/);
keys.start.onclick();
assert.equal(keys.clock.textContent,'2:00');
assert.equal(storage.get('my-cows:daily'),oldBook);
assert.equal(migrated.Daily.attempt.version,'v2');
storage.clear();
ratio=320/360;
let app=boot();
assert.match(keys.panel.innerHTML,/How to play/);
keys.dismiss.onclick();
assert.equal(keys.panel.innerHTML.match(/class="lock"/g).length,2);
keys.start.onclick();
const first=app.Cows.route('2026-12-25',0)[0], cow=first.animals[0];
assert.ok(playing);
keys.sound.onclick();
assert.ok(!playing);
key('m');
assert.ok(playing);
assert.equal(keys.clock.textContent,'2:00');
key('3');
assert.equal(speeds[2]['aria-pressed'],'true');
key(' ');
assert.ok(!playing);
step(60000);
assert.ok(keys.road.hidden && keys.panel.innerHTML.includes('Paused'));
key('Escape');
assert.ok(playing);
tap(first.x+cow.x,202+cow.y);
assert.ok(keys.road.hidden && keys.panel.innerHTML.includes('How many'));
key('Escape');
const original=keys.panel.innerHTML;
app=boot();
assert.equal(keys.panel.innerHTML,original);
assert.ok(keys.road.hidden);
step(60000);
assert.ok(keys.road.hidden);
key(String(first.options.indexOf(first.count)+1));
key('1');
assert.deepEqual(sounds,['moo']);
timeout();
assert.equal(keys.active.textContent,String(first.count));
assert.equal(keys.clock.textContent,'2:00');
step(2000);
app.document.hidden=true;
app.document.visibilitychange();
assert.ok(!playing);
step(90000);
assert.equal(keys.clock.textContent,'1:58');
assert.ok(keys.road.hidden);
app.document.hidden=false;
app=boot();
assert.ok(keys.road.hidden && keys.panel.innerHTML.includes('Paused'));
keys.resume.onclick();
assert.equal(keys.clock.textContent,'1:58');
step(118000);
assert.ok(!playing);
assert.equal(keys.panel.innerHTML.match(/class="lock"/g).length,1);
assert.equal(app.Daily.scores(day).length,1);
// Play out the next two drives, clicking all objects in order.
for (const level of [1,2]) {
  ratio=(level===1?430:520)/360;
  app=boot();
  keys.start.onclick();
  assert.equal(keys.active.textContent,'0');
  assert.equal(keys.bank.textContent,'0');
  const route=app.Cows.route(day,level);
  sounds.length=0;
  const expected=[];
  let balance=0,bank=0;
  for(const e of route) {
    if(e.at>120*64) break;
    const s=app.Daily.attempt;
    step((e.at-app.Cows.distance(s))*1000/64);
    if(e.type==='herd'){
      const a=e.animals[0];
      tap(e.x+a.x,330+a.y);
      assert.ok(keys.road.hidden);
      step(10900);
      keys.panel.buttons[e.options.indexOf(e.count)].onclick();
      expected.push('moo');
      timeout();
      balance+=e.count;
    } else {
      tap(e.x,330);
      tap(e.x,330);
      if(e.type==='church'||e.type==='barn') expected.push(e.type);
      if(e.type==='church') balance*=2;
      if(e.type==='barn') { bank+=Math.floor(balance/2); balance=Math.ceil(balance/2); }
    }
    assert.equal(+keys.active.textContent,balance);
    assert.equal(+keys.bank.textContent,bank);
    assert.equal(+keys.live.textContent,balance+bank+app.Daily.sum(day));
    assert.deepEqual(sounds,expected);
  }
  step(120000);
  assert.equal(app.Daily.scores(day)[level].score,balance+bank);
}
app=boot();
assert.match(keys.panel.innerHTML,/Share results/);
assert.equal(app.Daily.scores(day).length,3);
assert.equal(app.Daily.begin(day),undefined);
const text=app.Daily.shareText(day);
assert.ok(text.includes(day) && text.includes('Total: '+app.Daily.sum(day)));
console.log(text);
const finished=app,finishedDay=day;
async function testShare() {
  let sent;
  finished.navigator.share=async data=>{sent=data.text;};
  await finished.Daily.share(finishedDay);
  assert.equal(sent,text);
  delete finished.navigator.share;
  let copied;
  finished.navigator.clipboard={writeText:async t=>{copied=t;}};
  await finished.Daily.share(finishedDay);
  assert.equal(copied,text);
  delete finished.navigator.clipboard;
  assert.equal(await finished.Daily.share(finishedDay),text);
  console.log('Mock share, clipboard and manual fallback passed.');
}
testShare().catch(e=>{console.error(e);process.exitCode=1;});
day='2026-12-26';
onInterval();
assert.match(keys.panel.innerHTML,/26 December/);
app=boot();
keys.start.onclick();
sounds.length=0;
step(92000);
assert.ok(sounds.includes('grave'));
day='2026-12-27';
step(28000);
assert.equal(app.Daily.scores('2026-12-26').length,1);
assert.equal(app.Daily.scores(day).length,0);
keys.today.onclick();
assert.match(keys.panel.innerHTML,/27 December/);
// Simulate stuttering frames across a long drive, then a different tab writing.
keys.start.onclick();
for(let i=0;i<600;i++) step(100);
assert.equal(keys.clock.textContent,'1:00');
storage.set(app.Daily.key,'{}');
step(1100);
assert.ok(keys.road.hidden);
assert.match(keys.panel.innerHTML,/elsewhere/);
console.log('UI simulation passed.');
