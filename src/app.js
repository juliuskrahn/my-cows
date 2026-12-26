'use strict';
(() => {
  const G=Cows, $=id=>document.getElementById(id);
  const road=$('road'), panel=$('panel'), canvas=$('world');
  const speeds=[...document.querySelectorAll('[data-speed]')];
  const sound=GameAudio($('sound'));
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML=Art.icon(el.dataset.icon);
  let state, items, render, last, frame, noticeTimer, inputAfter=0;
  const now=()=>Math.round(performance.now()*1000);
  const total=()=>Daily.sum(state.date)+(state.practice?0:G.score(state));
  let shownDate, checkpoint=0;
  function conflict() {
    sound.stop();
    state=null;
    cover('<h1>Drive open elsewhere</h1><p>Reload to use the latest saved progress.</p><button id="refresh" class="primary">Reload</button>');
    $('refresh').onclick=()=>location.reload();
  }
  function save() {
    Daily.record(state);
    checkpoint=state.time;
    if(Daily.stale) conflict();
  }
  function finish() {
    sound.stop();
    const {date,level,practice}=state;
    save();
    if(Daily.stale) return;
    if(!practice) return overview(date,level);
    const score=G.score(state);
    cover(banner()+'<h1 class="practiceEnd">Practice complete</h1><p class="practiceResult">'+
      score+' '+(score===1?'cow':'cows')+'</p><p>Your daily score is unchanged.</p>'+
      (date===Daily.today()?'<button id="again" class="primary">Retry</button>':'')+
      '<button id="leave" class="back">Back to drives</button>');
    state=null;
    if($('again')) $('again').onclick=()=>retry(date,level);
    $('leave').onclick=()=>overview();
  }
  function retry(date,level) {
    const next=Daily.retry(date,level);
    if(next) launch(next);
    else overview();
  }
  const masthead=()=>'<div class="hero"></div><h1 class="logo">My Cows!</h1>';
  function tutorial(date) {
    const rules=[
      ['cow','Count before you tap','Tap the herd, then pick its size. Skip sheep and goats.'],
      ['church','Marry your cows','Tap a church. Active cows double.'],
      ['graveyard','Spot every graveyard','Miss one and you lose all active cows.'],
      ['barn','Save half in a barn','Tap the white X barn. Banked cows stay safe.'],
      ['car','Choose your speed','Go slow for more time to count or fast to reach more herds.']
    ];
    cover('<div class="tutorial"><header>'+masthead()+'</header>'+
      '<div class="guide" tabindex="0" role="region" aria-label="How to play"><div class="guideTop"><h2>How to play</h2>'+Art.icon('cup')+' Daily total <b>'+Daily.sum(date)+'</b></div>'+
      rules.map(([sprite,title,body])=>'<div class="rule">'+Art.picture(sprite)+'<div><strong>'+title+'</strong>'+body+'</div></div>').join('')+
      '</div><footer><button class="primary" id="dismiss">'+(Daily.seen?'Back to drives':'Let’s go!')+'</button></footer></div>');
    $('dismiss').onclick=()=>{Daily.dismiss();overview();};
  }
  function overview(date=Daily.attempt?.date??Daily.today(),highlight=-1) {
    sound.stop();
    state=null;
    shownDate=date;
    const scores=Daily.scores(date);
    const old=date!==Daily.today() && !Daily.attempt;
    const label=new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
    const cards=G.levels.map((title,i)=>{
      const done=i<scores.length, open=!old&&i===scores.length;
      const detail=done?'<b class="result" aria-label="'+scores[i].score+' cows">'+Art.icon('cow')+scores[i].score+'</b>':
        '<small>'+['Easy','Medium','Hard'][i]+' &nbsp;·&nbsp; '+G.duration/60e6+' min</small>';
      const control=done?(old||Daily.attempt?'':'<button id="retry'+i+'" class="retry" aria-label="Retry '+title+' for practice"><span>Retry</span></button>'):
        open?'<button id="start" class="primary">'+(Daily.attempt?'Resume':'Start')+'</button>':
        '<span class="lock" aria-label="Locked">'+Art.icon('lock')+'</span>';
      return '<div class="card '+(open?'open':done?'done':'locked')+(highlight===i?' fresh':'')+'">'+
        '<span class="number">'+(done?'✓':'0'+(i+1))+'</span><div><h2>'+title+'</h2>'+
        detail+'</div>'+control+'</div>';
    }).join('');
    cover(masthead()+'<button id="help" aria-label="How to play" title="How to play">?</button>'+
      '<div class="date">'+label+' · UTC</div><div class="total">'+Art.icon('cup')+' Daily total <b>'+Daily.sum(date)+'</b></div>'+
      '<div class="cards">'+cards+'</div><div class="foot">'+
      (old?'<button class="primary" id="today">Today’s drives</button>':
       scores.length===3?'<button class="primary" id="share">Share results</button><div id="copy" role="status"></div>':
       Daily.offline?'Saving unavailable in this browser':
       Daily.attempt?'Resume your saved drive':Daily.previous?'New 2-minute drives · Old saves kept separately':'First score counts · Retry for practice')+'</div>');
    $('help').onclick=()=>tutorial(date);
    if(!old && !Daily.attempt) scores.forEach((_,i)=>$('retry'+i).onclick=()=>retry(date,i));
    if(old) $('today').onclick=()=>overview();
    else if(scores.length<3) $('start').onclick=()=>{
      const next=Daily.begin(date);
      if(!next) return overview();
      launch(next);
      if(state?.mode==='pause' && !document.hidden) drive();
    };
    else $('share').onclick=async()=>{
      const message=await Daily.share(date);
      if(!$('copy')) return;
      if(message.includes('\n')) {
        const field=document.createElement('textarea');
        field.value=message;
        field.readOnly=true;
        field.setAttribute('aria-label','Copy your results');
        panel.querySelector('.cards').replaceChildren(field);
        $('share').textContent='Back to scores';
        $('share').onclick=()=>overview(date);
        $('copy').textContent='Select and copy the text above.';
        field.focus();
        field.select();
      } else $('copy').textContent=message;
    };
  }
  function launch(s) {
    state=s;
    clearTimeout(noticeTimer);
    $('notice').textContent='';
    $('practice').hidden=!s.practice;
    items=G.route(s.date,s.level);
    render=createWorld(canvas,items,s);
    if (s.pending) question();
    else if(s.mode==='drive' && !s.time) drive();
    else paused();
  }
  function hud() {
    const secs=Math.ceil((G.duration-state.time)/1e6);
    if(state.practice && $('practiceScore').textContent!==String(G.score(state))) $('practiceScore').textContent=G.score(state);
    for(const [id,value] of Object.entries({active:state.active,bank:state.bank,live:total(),
      clock:Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')})){
      if($(id).textContent!==String(value)) $(id).textContent=value;
    }
  }
  function notice(message,shout='') {
    clearTimeout(noticeTimer);
    $('notice').innerHTML=shout?'<strong>'+shout+'</strong>'+(message?'<small>'+message+'</small>':''):message;
    if(state.practice) $('practice').hidden=true;
    noticeTimer=setTimeout(()=>{
      $('notice').textContent='';
      if(state?.practice) $('practice').hidden=false;
    },1150);
  }
  function tick() {
    if(state?.mode!=='drive') return false;
    const t=now();
    const misses=G.advance(state,items,t-last);
    last=t;
    if(state.mode==='done') { finish(); return false; }
    if(state.time-checkpoint>=1000000) save();
    if(!state) return false;
    if(misses.length) {
      sound.play('grave');
      notice('Missed graveyard −'+misses[0].lost,'Golly gee!');
      save();
    }
    hud();
    return true;
  }
  function animate() {
    if (!tick()) return;
    render();
    frame=requestAnimationFrame(animate);
  }
  function selectSpeed() {
    speeds.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.speed)));
  }
  function drive() {
    state.mode='drive';
    if(document.hidden) { paused(); return; }
    sound.start();
    panel.hidden=true;
    panel.replaceChildren();
    road.hidden=false;
    selectSpeed();
    save();
    if(!state) return;
    cancelAnimationFrame(frame);
    hud();
    render();
    last=now();
    frame=requestAnimationFrame(animate);
  }
  function cover(html) {
    cancelAnimationFrame(frame);
    road.hidden=true;
    panel.innerHTML=html;
    panel.hidden=false;
  }
  function banner() {
    return '<div class="hero"></div><div class="total">'+Art.icon('cup')+' Daily total <b>'+total()+'</b>'+
      (state.practice && state.mode!=='done'?'<span class="practiceTag">Practice · <strong id="runScore">'+G.score(state)+'</strong></span>':'')+'</div>';
  }
  function paused() {
    sound.pause();
    state.mode='pause';
    cover(banner()+'<h1 class="paused">Paused</h1><p>'+G.levels[state.level]+'</p><button class="primary" id="resume">Resume</button>'+
      '<button class="back" id="leave">'+(state.practice?'Home · End practice':'Home')+'</button>');
    $('leave').onclick=()=>{
      if(state.practice) Daily.clearPractice();
      overview();
    };
    $('resume').onclick=drive;
    save();
  }
  function toggle() {
    if(state?.mode==='pause') drive();
    else if(tick()) paused();
  }
  function question() {
    cover(banner()+'<h1>How many cows did you spot?</h1><div class="answers">'+
      state.pending.options.map(n=>'<button>'+n+'</button>').join('')+'</div><div id="feedback" role="status"></div>');
    panel.querySelectorAll('.answers button').forEach((b,i)=>b.onclick=()=>submit(i));
    inputAfter=now()+260000;
    save();
  }
  function submit(i) {
    if(now()<inputAfter) return;
    const result=G.answer(state,i);
    if(!result) return;
    sound.start();
    if(result.right) sound.play('moo');
    panel.querySelectorAll('button').forEach((b,j)=>{
      b.disabled=true;
      if(j===i) b.className=result.right?'correct':'wrong';
    });
    $('feedback').innerHTML=result.right?'Correct! +'+result.count+' cows':
      '<strong>Oh boy!</strong> There were '+result.count+' cows';
    panel.querySelector('.total b').textContent=total();
    if(state.practice) $('runScore').textContent=G.score(state);
    save();
    setTimeout(()=>{if(state?.mode==='feedback') drive();},950);
  }
  function speed(i) {
    if(!tick()) return;
    if(i===2 && state.speed!==2) notice('','Uiuiui!');
    state.speed=i;
    selectSpeed();
    save();
  }
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0 || !tick()) return;
    const box=canvas.getBoundingClientRect();
    const e=G.hit(state,items,(event.clientX-box.left)*360/box.width,(event.clientY-box.top)*640/box.height);
    if(!e) return;
    const message=G.activate(state,e);
    if(e.type==='church'||e.type==='barn') sound.play(e.type);
    if(state.pending) question();
    else { notice(message); hud(); save(); }
  });
  speeds.forEach((b,i)=>b.onclick=()=>speed(i));
  $('pause').onclick=toggle;
  window.addEventListener('keydown',e=>{
    if(e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.key.toLowerCase()==='m' && !e.repeat) { sound.toggle(); return; }
    if(e.target===$('sound') && e.code==='Space') return;
    if(!state) return;
    if(state.mode==='question' && e.code==='Space') return;
    if(e.code==='Space'||e.key==='Escape') {
      e.preventDefault();
      if(!e.repeat) toggle();
    } else if(!e.repeat && /^[1-4]$/.test(e.key)) {
      if(state.mode==='question') submit(Number(e.key)-1);
      else if(e.key!=='4') speed(Number(e.key)-1);
    }
  });
  function hide() {
    sound.pause();
    if(tick()) paused();
    else if(state?.mode==='feedback') paused();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) hide();
    else if(state?.mode==='question') sound.start();
  });
  window.addEventListener('pagehide',hide);
  window.addEventListener('storage',e=>{if(e.key===Daily.key) conflict();});
  setInterval(()=>{
    if(!state && !Daily.attempt && shownDate && shownDate!==Daily.today() && ($('start') || $('share'))) overview();
  },1000);
  const saved=Daily.attempt || Daily.restorePractice();
  if(saved && saved.version!==G.version) {
    cover('<h1>Earlier route version</h1><p>This drive needs the version it started on. Your save is unchanged.</p>');
  } else if(saved) {
    if(!saved.pending) saved.mode='pause';
    launch(saved);
  } else if(!Daily.seen) tutorial(Daily.today());
  else overview();
})();
