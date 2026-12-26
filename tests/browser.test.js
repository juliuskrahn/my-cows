'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const serve = require('./server');
require('../src/engine');
const out = path.resolve(__dirname, '../test-results');
const day = '2026-12-25';
const profiles = {
  desktop: [1440,900,1],
  mobile: [390,844,3],
  compact: [320,568,2],
  tablet: [768,1024,2],
};
const report = { errors:[], warnings:[], passed:[], performance:{} };
const seconds = s => Math.round(s * 1000);

async function open(browser, name, url, timed) {
  const [width,height,deviceScaleFactor] = profiles[name];
  const touch = name !== 'desktop';
  const page = await browser.newPage({viewport:{width,height},deviceScaleFactor,
    isMobile:touch, hasTouch:touch, reducedMotion:'reduce', timezoneId:'UTC'});
  const fail = msg => report.errors.push(name+' '+msg);
  page.setDefaultTimeout(8000);
  page.on('pageerror', e=>fail(e.stack));
  page.on('console', m=>{
    if(m.type()==='error') fail(m.text());
    if(m.type()==='warning') report.warnings.push(name+' '+m.text());
  });
  page.on('requestfailed', r=>fail(r.url()+' '+r.failure().errorText));
  page.on('response', r=>{if(r.status()>=400) fail(r.url()+' '+r.status());});
  if(timed) {
    await page.clock.install({time:new Date(day+'T11:59:00Z')});
    await page.clock.pauseAt(new Date(day+'T12:00:00Z'));
  }
  assert.equal((await page.goto(url)).status(),200);
  assert.match(await page.title(),/My Cows!/);
  const point = (x,y)=>touch?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  const press = async selector=>{
    const loc=typeof selector==='string'?page.locator(selector):selector;
    const rect=await loc.boundingBox();
    assert.ok(rect,'Expected visible '+loc);
    await point(rect.x+rect.width/2,rect.y+rect.height/2);
  };
  const shot = async label=>{
    await page.screenshot({path:path.join(out,name+'-'+label+'.png'),scale:'css'});
    const issues=await page.evaluate(()=>{
      const game=document.querySelector('#game').getBoundingClientRect();
      const errors=[];
      for(const heading of document.querySelectorAll('.card h2')) {
        const bounds=heading.getBoundingClientRect();
        const control=heading.parentElement.nextElementSibling.getBoundingClientRect();
        if(bounds.height>parseFloat(getComputedStyle(heading).lineHeight)+1 || bounds.right>control.left-3)
          errors.push('Wrapped or crowded level name: '+heading.textContent);
      }
      if(game.top < -1 || game.left < -1 || game.bottom>innerHeight+1 || game.right>innerWidth+1)
        errors.push('Game exceeds viewport');
      for(const el of document.querySelectorAll('button,.card,.rule,.pill,.total,#feedback')) {
        const b=el.getBoundingClientRect();
        if(!b.width) continue;
        if(el.matches('button') && (b.width<43.9 || b.height<43.9))
          errors.push('Small target: '+el.outerHTML.slice(0,90));
        if(el.id==='speeds' && b.top<game.top+game.height*572/640)
          errors.push('Speed control crosses interaction boundary');
        if(el.id==='ledger' && b.bottom>game.top+game.height*88/640)
          errors.push('Ledger crosses interaction boundary');
        if(b.left<game.left-1 || b.right>game.right+1 || b.top<game.top-1 || b.bottom>game.bottom+1)
          errors.push('Clipping: '+el.outerHTML.slice(0,90));
        if(el.matches('button') && !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
          errors.push('Obstructed button: '+el.outerHTML.slice(0,90));
      }
      return errors;
    });
    assert.deepEqual(issues,[],label+' '+issues.join(', '));
  };
  return {page,touch,point,press,shot};
}

async function play(browser,name,url) {
  const {page,point,press,shot,touch}=await open(browser,name,url,true);
  const text=selector=>page.locator(selector).textContent();
  const advance=ms=>page.clock.fastForward(ms);
  const key=k=>page.keyboard.press(k);
  try {
    await shot('tutorial');
    await press('#dismiss');
    await shot('overview');
    assert.equal(await page.locator('.locked').count(),2);
    assert.equal(await page.locator('.retry').count(),0);
    assert.ok((await page.locator('.card small').allTextContents()).every(t=>t.includes('2 min')));
    await press('#help');
    await press('#dismiss');
    let total=0;
    const levels=name==='tablet'?1:3;
    for(let level=0;level<levels;level++){
      assert.equal(await page.locator('.done').count(),level);
      await press('#start');
      assert.equal(await text('#clock'),'2:00');
      assert.equal(await text('#active'),'0');
      assert.equal(await text('#bank'),'0');
      const box=await page.locator('#world').boundingBox();
      const tap=(x,y)=>point(box.x+x*box.width/360,box.y+y*box.height/640);
      assert.ok(Math.abs(box.width/box.height-9/16)<.001);
      let active=0, bank=0, elapsed=0, herd=0, missed=false;
      if(!level){
        await shot('drive');
        await tap(180,490);
        await press('[data-speed="0"]');
        await advance(1000);
        if(touch) await press('[data-speed="2"]'); else await key('3');
        await advance(500);
        assert.equal(await text('#notice'),'Uiuiui!');
        await shot('fast');
        await press('[data-speed="1"]');
        elapsed=1500;
        assert.equal(await page.locator('#speeds [aria-pressed=true]').getAttribute('data-speed'),'1');
        await press('#pause');
        await shot('pause');
        await press('#leave');
        assert.equal(await text('#start'),'Resume');
        await advance(30000);
        await press('#start');
        assert.equal(await text('#clock'),'1:59');
        await press('#pause');
        await advance(45000);
        await page.reload();
        assert.equal(await page.locator('#road').isVisible(),false);
        if(touch) await press('#resume'); else await key('Space');
        assert.equal(await text('#clock'),'1:59');
      }
      const route=Cows.route(day,level);
      let biggest=0;
      for(const e of route) {
        const at=seconds(e.at/64);
        if(at>=120000) break;
        await advance(at-elapsed);
        elapsed=at;
        if(e.type==='herd'){
          if(!level && herd===1) await shot('pond');
          const cows=e.animals.filter(a=>a.kind==='cow');
          assert.ok(cows.length>=6 && cows.length<=Cows.limits[level]);
          const largest=cows.length===Cows.limits[level];
          if(largest && biggest<cows.length) await shot('max-'+cows.length);
          const cow=cows[0];
          // Try the gaps inside maximum herds on phones, and the outermost cow on desktop.
          let dx=cow.x,dy=cow.y;
          if(largest) {
            if(touch) {
              const gaps=[];
              for(let x=-30;x<=30;x+=3) for(let y=-20;y<=20;y+=3){
                if(!cows.some(a=>a.x<x)||!cows.some(a=>a.x>x)||!cows.some(a=>a.y<y)||!cows.some(a=>a.y>y)) continue;
                gaps.push({x,y,d:Math.min(...e.animals.map(a=>Math.hypot(a.x-x,a.y-y)))});
              }
              const gap=gaps.sort((a,b)=>b.d-a.d)[0];
              assert.ok(gap.d>11);
              dx=gap.x;dy=gap.y;
            } else {
              const outer=cows.reduce((a,b)=>a.x>b.x?a:b);
              dx=outer.x+19;dy=outer.y;
            }
          }
          biggest=Math.max(biggest,cows.length);
          await tap(e.x+dx,330+dy);
          const tiles=page.locator('.answers button');
          if(largest && level && e===route.find(v=>v.count===cows.length)) await shot('choices-'+cows.length);
          assert.deepEqual((await tiles.allTextContents()).map(Number),e.options,name+' '+e.id);
          assert.equal(await page.locator('#world').isVisible(),false);
          if(!herd && !level) {
            await shot('question');
            await key('Escape');
            await advance(30000);
            await page.reload();
            assert.deepEqual((await tiles.allTextContents()).map(Number),e.options);
            assert.equal(await page.locator('#world').isVisible(),false);
          }
          await advance(350);
          const wrong=level===0 && herd===1;
          const i=e.options.findIndex(n=>wrong?n!==e.count:n===e.count);
          if(!touch && herd%2===0) await key(String(i+1));
          else await press(tiles.nth(i));
          assert.equal(await page.locator('.answers button:disabled').count(),4);
          if(!wrong) active+=e.count;
          assert.equal(+(await text('.total b')),total+active+bank);
          if(!level && herd===0) await shot('feedback');
          if(wrong) {
            assert.equal(await text('#feedback'),'Oh boy! There were '+e.count+' cows');
            await shot('wrong');
          }
          await advance(950);
          assert.ok(await page.locator('#road').isVisible());
          await tap(e.x+cow.x,330+cow.y);
          assert.ok(await page.locator('#road').isVisible());
          herd++;
        } else if(!level && e.type==='graveyard' && bank>0 && !missed) {
          const until=seconds((e.exit+2)/64);
          await advance(until-elapsed);
          elapsed=until;
          active=0;
          missed=true;
          assert.match(await text('#notice'),/Golly gee!Missed graveyard/);
          await shot('miss');
        } else {
          if(e.type==='barn' && !level) await shot('barn');
          if(e.type==='graveyard' && e===route.find(v=>v.type==='graveyard')) await shot('graveyard-'+level);
          await tap(e.x,330);
          await tap(e.x,330);
          if(e.type==='barn'){bank+=Math.floor(active/2);active=Math.ceil(active/2);}
          if(e.type==='church') active*=2;
        }
        assert.equal(+(await text('#active')),active,e.id);
        assert.equal(+(await text('#bank')),bank,e.id);
        assert.equal(+(await text('#live')),active+bank+total,e.id);
      }
      assert.equal(biggest,Cows.limits[level]);
      if(!level) assert.ok(missed && bank>0);
      await advance(119900-elapsed);
      assert.equal(await text('#clock'),'0:01');
      await advance(100);
      total+=active+bank;
      assert.equal(await page.locator('.done').count(),level+1);
      assert.equal(+(await text('.total b')),total);
      await page.reload();
      assert.equal(+(await text('.total b')),total);
      assert.equal(await page.locator('.retry').count(),level+1);
      const official=()=>page.evaluate(()=>localStorage.getItem('my-cows:daily:v2'));
      const before=await official();
      if(!level) await shot('unlocked');
      await press('#retry'+level);
      assert.equal(await text('#clock'),'2:00');
      assert.ok(await page.locator('#practice').isVisible());
      assert.equal(+(await text('#live')),total);
      const first=route[0];
      // Tap a distractor directly. It should leave the question closed.
      for(const animal of first.animals.filter(a=>a.kind!=='cow')) {
        await tap(first.x+animal.x,202+animal.y);
        assert.ok(await page.locator('#road').isVisible());
      }
      const edge=first.animals.find(a=>a.kind==='cow' && Math.abs(first.x+a.x-180)>140);
      assert.ok(edge);
      const bottomY=level===1?634:607;
      await advance(seconds((bottomY-202-edge.y)/64));
      await press('[data-speed="0"]');
      assert.equal(await page.locator('#speeds [aria-pressed=true]').getAttribute('data-speed'),'0');
      await shot('bottom-'+level);
      await tap(first.x+edge.x,bottomY);
      const retryTiles=page.locator('.answers button');
      assert.deepEqual((await retryTiles.allTextContents()).map(Number),first.options);
      if(!level) {
        await page.reload();
        await shot('practice-question');
        assert.deepEqual((await retryTiles.allTextContents()).map(Number),first.options);
      }
      await advance(400);
      await press(retryTiles.nth(first.options.indexOf(first.count)));
      assert.equal(+(await text('#runScore')),first.count);
      assert.equal(+(await text('.total b')),total);
      await advance(950);
      assert.equal(+(await text('#practiceScore')),first.count);
      assert.equal(+(await text('#live')),total);
      await advance(120000);
      assert.ok(await page.locator('.practiceResult').isVisible());
      assert.equal(+(await text('.total b')),total);
      if(!level) {
        await shot('practice-result');
        await press('#again');
        await press('#pause');
        await shot('practice-pause');
      }
      await press('#leave');
      assert.equal(await official(),before);
      assert.equal(await page.locator('.done').count(),level+1);
      assert.equal(await page.locator('.locked').count(),Math.max(0,1-level));
      assert.equal(await page.locator('#start').count(),level<2?1:0);
      assert.equal(+(await text('.total b')),total);
      await page.reload();
      assert.equal(await page.locator('.retry').count(),level+1);
    }
    if(levels===3) {
      await shot('results');
      assert.equal(await page.locator('#start').count(),0);
      assert.ok(await page.locator('#share').isVisible());
      // Exercise manual copy without invoking the OS share sheet or touching the host clipboard.
      await page.evaluate(()=>{
        Object.defineProperty(navigator,'share',{value:undefined});
        Object.defineProperty(navigator,'clipboard',{value:undefined});
      });
      await press('#share');
      const field=page.locator('textarea');
      assert.ok((await field.inputValue()).includes('Total: '+total+' cows'));
      await shot('copy');
      assert.ok(await field.evaluate(el=>el.scrollHeight<=el.clientHeight+1),'Share text clipped');
      await press('#share');
      assert.equal(await page.locator('.done').count(),3);
      assert.equal(await field.count(),0);
    }
    console.log(name,levels,'drive(s), score',total);
  } catch(e) {
    await page.screenshot({path:path.join(out,name+'-failure.png'),scale:'css'}).catch(()=>{});
    throw e;
  } finally {await page.context().close();}
}

// Verify actual audio rendering with Chrome's Web Audio engine. The context
// clock is independent from the virtual gameplay clock used by Playwright.
async function mediaControls(browser,url) {
  const {page,press,shot}=await open(browser,'compact',url,true);
  try {
    await page.addInitScript(()=>{
      const Original=window.AudioContext;
      window.AudioContext=class extends Original {
        constructor(){super();window.soundContext=this;}
      };
    });
    await page.reload();
    await press('#dismiss');
    await press('#sound');
    await page.reload();
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'false');
    await shot('muted');
    await press('#start');
    assert.ok(await page.evaluate(()=>!window.soundContext));
    await page.keyboard.press('m');
    const waitFor=state=>page.waitForFunction(s=>window.soundContext?.state===s,state,{polling:100});
    await waitFor('running');
    await press('#pause');
    await waitFor('suspended');
    await press('#resume');
    await waitFor('running');
    await page.clock.fastForward(120000);
    await waitFor('closed');
    const levels=await page.evaluate(async()=>{
      const results={};
      for(const name of ['moo','church','grave','barn','idle','mix']) {
        const rate=24000;
        const ctx=new OfflineAudioContext(1,5*rate,rate);
        const voices=alpineVoices(ctx);
        if(name==='mix') ['moo','church','grave','barn'].forEach(cue=>voices.effects[cue](0));
        else if(name!=='idle') voices.effects[name](0);
        const samples=(await ctx.startRendering()).getChannelData(0);
        let peak=0,power=0;
        for(const v of samples) {peak=Math.max(peak,Math.abs(v));power+=v*v;}
        results[name]={peak,rms:Math.sqrt(power/samples.length)};
      }
      return results;
    });
    assert.equal(levels.idle.peak,0);
    for(const cue of ['moo','church','grave','barn','mix']) {
      const level=levels[cue];
      assert.ok(level.peak>.01 && level.peak<1 && level.rms>.001,cue);
    }
    report.audio=levels;
    console.log('Audio rendering, mute and playback controls passed.');
  } finally {await page.context().close();}
}

async function measure(browser,name,url) {
  const {page,press}=await open(browser,name,url,false);
  try {
    await press('#dismiss');
    await press('#start');
    await press('[data-speed="2"]');
    const times=await page.evaluate(()=>new Promise((resolve,reject)=>{
      const samples=[];
      let start,last;
      const timer=setTimeout(()=>reject(Error('Animation stalled')),15000);
      function sample(t) {
        if(last!==undefined) samples.push(t-last);
        else start=t;
        last=t;
        if(t-start<8000) requestAnimationFrame(sample);
        else {clearTimeout(timer);resolve(samples);}
      }
      requestAnimationFrame(sample);
    }));
    const elapsed=times.reduce((a,b)=>a+b,0);
    times.sort((a,b)=>a-b);
    const round=n=>+n.toFixed(1);
    const stats={frames:times.length,fps:round(times.length*1000/elapsed),
      p95ms:round(times[Math.floor(times.length*.95)]),worstMs:round(times.at(-1)),
      over50ms:times.filter(t=>t>50).length};
    report.performance[name]=stats;
    console.log(name,stats);
    assert.ok(stats.fps>=20 && stats.p95ms<=100,'Severe rendering slowdown on '+name);
    assert.ok((await page.locator('#clock').textContent()).startsWith('1:5'));
  } finally {await page.context().close();}
}

async function main(){
  fs.mkdirSync(out,{recursive:true});
  const server=await serve();
  let browser;
  try {
    const channel=process.env.COWS_BROWSER || 'chrome';
    browser=await chromium.launch(channel==='chromium'?{}:{channel});
    report.browser=browser.version();
    console.log(channel,report.browser,server.url);
    if(process.argv.includes('audio')) {
      await mediaControls(browser,server.url);
      assert.deepEqual(report.errors,[]);
      return;
    }
    for(const name of Object.keys(profiles)) {
      if(process.argv.length>2 && !process.argv.includes(name)) continue;
      await play(browser,name,server.url);
      report.passed.push(name);
    }
    if(!report.passed.length) throw Error('No matching profiles');
    if(report.passed.includes('compact')) await mediaControls(browser,server.url);
    for(const name of ['desktop','mobile']) if(report.passed.includes(name)) await measure(browser,name,server.url);
    assert.deepEqual(report.errors,[]);
    console.log('Browser checks passed.',report.warnings.length,'warnings');
  } catch(e) {
    report.failure=e.stack;
    throw e;
  } finally {
    fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
    await browser?.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
