'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const serve=require('./server');
const fs=require('node:fs');

async function main(){
  const browser=await chromium.launch({channel:process.env.COWS_BROWSER||'chrome'});
  const server=await serve();
  fs.mkdirSync('test-results',{recursive:true});
  try {
    const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:480}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(server.url);
    async function check(label){
      const bounds=await page.evaluate(()=>{
        const box=s=>document.querySelector(s).getBoundingClientRect();
        const b=box('#dismiss'),g=box('.guide');
        return {
          visible:b.height>=44 && b.top>=g.bottom && b.bottom<=innerHeight &&
            b.left>=0 && b.right<=innerWidth && g.height>44,
          target:document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.id,
          overflow:document.querySelector('.guide').scrollHeight-g.height,
          x:b.x+b.width/2,y:b.y+b.height/2
        };
      });
      assert.ok(bounds.visible,label+JSON.stringify(bounds));
      assert.equal(bounds.target,'dismiss');
      return bounds;
    }
    for(const [width,height] of [[320,480],[280,500],[320,568],[375,500],[568,320],[390,844],[1440,900]]){
      await page.setViewportSize({width,height});
      const label=width+'x'+height;
      const b=await check(label);
      console.log(label,'overflow',Math.round(b.overflow));
      await page.screenshot({path:'test-results/guide-'+label+'.png',scale:'css'});
      await page.touchscreen.tap(b.x,b.y);
      await page.locator('#start').waitFor();
      await page.tap('#help');
    }
    await page.setViewportSize({width:320,height:460});
    await page.addStyleTag({content:'.rule{font-size:20px}.rule strong{font-size:22px}'});
    const b=await check('large text');
    assert.ok(b.overflow>0);
    const touch=await page.context().newCDPSession(page);
    const swipe=(type,y)=>touch.send('Input.dispatchTouchEvent',{
      type,touchPoints:y?[{x:160,y}]:[]
    });
    await swipe('touchStart',365);
    for(let y=340;y>=140;y-=20) await swipe('touchMove',y);
    await swipe('touchEnd');
    await page.waitForFunction(()=>document.querySelector('.guide').scrollTop>0);
    await page.locator('.rule:last-child').scrollIntoViewIfNeeded();
    await check('scrolled');
    assert.ok(await page.evaluate(()=>document.querySelector('.rule:last-child').getBoundingClientRect().bottom<=document.querySelector('.guide').getBoundingClientRect().bottom+1));
    await page.touchscreen.tap(b.x,b.y);
    await page.tap('#start');
    await page.locator('#world').waitFor();
    assert.deepEqual(errors,[]);
  } finally {await browser.close();server.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
