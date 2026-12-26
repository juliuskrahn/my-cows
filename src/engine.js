'use strict';
globalThis.Cows = (() => {
  const version = 'v2';
  const limits = [10,15,20];
  const levels = ['Meadow Meander', 'Alpine Adventure', 'Mountain Madness'];
  const duration = 120000000; // integer microseconds
  const rates = [48, 64, 96];
  const top = 88, bottom = 572, middle = 330;

  // FNV-1a on UTF-16 code units, followed by Mulberry32.
  function random(key) {
    let a = 2166136261;
    for (let i = 0; i < key.length; ++i) a = Math.imul(a ^ key.charCodeAt(i), 16777619);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, r) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  function choices(n, id) {
    const r = random(id + ':answers');
    // Only the two upper levels can reach 12. Keep one plausible near miss
    // and spread the two outer choices across five or six counts.
    if(n>=12) {
      const sign=r()<.5?1:-1;
      const far=r()<.5?2:3;
      const near=shuffle([-2,-1,1,2].filter(v=>v!==far),r)[0];
      return shuffle([n,n-3*sign,n+far*sign,n+near*sign],r);
    }
    const others = shuffle([n-2,n-1,n+1,n+2].filter(x => x > 0), r);
    return shuffle([n, ...others.slice(0,3)], r);
  }

  // Fill pockets between existing animals without changing any v2 cow,
  // question, encounter ID or spacing on a saved route.
  function mixFlock(id,level,animals,count,cowHalf) {
    const r=random(id+':flock');
    const target=[1,2,3][level]+Math.floor(r()*(2+level));
    const kind=r()<.5?'goat':'sheep';
    const cows=animals.slice(0,count);
    for(let i=0;i<target;i++) {
      let best, highest=-Infinity;
      for(let j=0;j<90;j++) {
        const x=Math.round(r()*98-49), y=Math.round((r()*2-1)*(cowHalf-16));
        if(animals.some(a=>(a.x-x)**2+(a.y-y)**2<21**2)) continue;
        // Prefer positions surrounded by cows over empty edges.
        let score=0, left=false, right=false;
        for(const a of cows) {
          const d2=(a.x-x)**2+(a.y-y)**2;
          if(d2<44**2) {
            score+=1-d2/4000;
            if(a.x<x) left=true; else right=true;
          }
        }
        if(score===0) continue;
        if(left && right) score+=1;
        if(score>highest) {best={x,y};highest=score;}
      }
      if(!best) break;
      animals.push({...best,kind:i%2?(kind==='goat'?'sheep':'goat'):kind,
        angle:(r()-.5)*1.6,flip:r()<.5});
    }
  }

  function herd(id, level, count) {
    const r=random(id+':layout');
    const size = count + Math.floor(r() * [1.32,3,5][level]);
    const height = 40 + size * 4;
    const animals = [];
    // Dart throwing with a deterministic staggered fallback for crowded flocks.
    for (let i=0; i<size; i++) {
      let x, y, tries = 0;
      do {
        x = Math.round(r()*107 - 53.5);
        y = Math.round((r()-.5)*height);
        tries++;
      } while (tries < 250 && animals.some(p => Math.hypot(p.x-x,p.y-y) < 20.5));
      if (tries === 250) {
        const slots = shuffle(Array.from({length: 5*(Math.floor(height/22)+1)}, (_,k) => k), r);
        for (let j=0; j<size; j++) {
          const k = slots[j];
          animals[j] = {x:(k%5-2)*23 + Math.floor(k/5)%2*6, y:Math.floor(k/5)*22-Math.floor(height/2)};
        }
        break;
      }
      animals.push({x,y});
    }
    const cows=animals.slice(0,count);
    const offset = (Math.min(...cows.map(p=>p.y))+Math.max(...cows.map(p=>p.y)))/2;
    const dark = r();
    animals.forEach((p,i) => {
      p.y -= offset;
      p.kind = i<count ? 'cow' : r()<.5 ? 'goat' : 'sheep';
      p.dark = r()<dark;
      p.angle = (r()-.5)*1.6;
      p.flip = r()<.5;
      p.bush = i<count && r() < [.035,.095,.16][level];
    });
    // Only the countable animals determine when the question can open.
    // The full group footprint still reserves scenery and spacing.
    const half = Math.max(...animals.map(p=>Math.abs(p.y))) + 15;
    const cowHalf = Math.max(...cows.map(p=>Math.abs(p.y))) + 15;
    mixFlock(id,level,animals,count,cowHalf);
    return {count,animals,half,cowHalf,options:choices(count,id)};
  }

  function route(date, level) {
    const seed = 'my-cows:'+version+':'+date+':level-'+(level+1);
    const r=random(seed), counts=random(seed+':counts');
    const items=[], bag=[];
    let lastCount;
    function nextCount() {
      if(!bag.length) {
        for(let n=6;n<=limits[level];n++) bag.push(n);
        shuffle(bag,counts);
        if(bag.at(-1)===lastCount) [bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];
      }
      return lastCount=bag.pop();
    }
    const barnTimes=[49+Math.floor(r()*26)];
    if(r()<.28) barnTimes.push(135+Math.floor(r()*31));
    function place(type, at, side) {
      const id=seed+':'+items.length;
      const data=type==='herd'?herd(id,level,nextCount()):{half:type==='graveyard'?24:36};
      const x=(side?280:80)+(type==='herd'?0:Math.round((r()-.5)*68));
      const edge=data.cowHalf??data.half;
      // Herds leave when the trailing cow clears the canvas. Landmarks
      // still resolve above the speed selector, including missed graves.
      const exit=at-middle+(type==='herd'?640+edge:bottom-edge);
      items.push({id,type,x,at,...data,enter:at+top+edge-middle,exit});
    }
    for(const t of barnTimes) place('barn',t*rates[1],r()<.5);

    // Pack each verge separately. The road always separates close pairs.
    // A conservative footprint for the largest group keeps tap regions apart.
    const gaps=[5.1,4,3.25];
    const maxAt=duration/1e6*rates[2]+middle-top;
    let at=2*rates[1], side=r()<.5, deck=[];
    while(at<=maxAt) {
      if(!deck.length) {
        deck=shuffle(['herd','herd','graveyard','church'],r);
        if(at===2*rates[1]) deck.push('herd');
        else deck.splice(Math.floor(r()*5),0,'herd');
      }
      let type=deck.pop();
      if(barnTimes.some(t=>Math.abs(t*rates[1]-at)<9*rates[1])) type='herd';
      const reserve=type==='herd'?100:36;
      const free=right=>items.every(e=>(e.x>180)!==right ||
        Math.abs(at-e.at)>e.half+reserve+54);
      if(!free(side)) side=!side;
      if(free(side)) {
        place(type,at,side);
        if(r()<.73) side=!side;
      }
      at+=Math.round(gaps[level]*rates[1]*(.59+.82*r()));
    }
    return items.sort((a,b)=>a.at-b.at);
  }

  function start(date,level) {
    return {version,date,level,mode:'drive',time:0,travel:0,speed:1,active:0,bank:0,
      used:{},pending:null,correct:0,answered:0,spotted:0,missed:0};
  }
  const distance = s=>s.travel/1e6;
  const score = s=>s.active+s.bank;
  const yOf = (s,e)=>middle+distance(s)-e.at;
  const eligible = (s,e)=>s.mode==='drive' && !s.used[e.id] && distance(s)>=e.enter && distance(s)<e.exit;
  function advance(s,items,elapsed) {
    if (s.mode!=='drive') return [];
    const dt = Math.min(duration-s.time, Math.max(0, Math.round(elapsed)));
    s.time += dt;
    s.travel += dt*rates[s.speed];
    const missed = [];
    for (const e of items) {
      if (e.type==='graveyard' && !s.used[e.id] && distance(s)>=e.exit) {
        s.used[e.id]='miss';
        s.missed++;
        missed.push({e,lost:s.active});
        s.active=0;
      }
    }
    if (s.time===duration) s.mode='done';
    return missed;
  }
  function hit(s,items,x,y) {
    if (y<top || y>=640 || x<0 || x>=360) return;
    for (const e of items) {
      if (!eligible(s,e)) continue;
      const dx=x-e.x, dy=y-yOf(s,e);
      if (e.type!=='herd') {
        if(y>bottom) continue;
        if (Math.abs(dx)<=(e.type==='graveyard'?31:25) && Math.abs(dy)<=e.half) return e;
      } else {
        // A 50-unit target remains finger-sized on a 320px phone. Accept
        // gaps inside the herd too, but never a direct tap on a distractor.
        if(Math.abs(dx)>80 || Math.abs(dy)>e.half+12) continue;
        let close=false, distractor=false;
        let left=Infinity, right=-Infinity, upper=Infinity, lower=-Infinity;
        for(const a of e.animals) {
          const d2=(dx-a.x)**2+(dy-a.y)**2;
          if(a.kind!=='cow') {
            if(d2<=10**2) distractor=true;
            continue;
          }
          if(d2<=25**2) close=true;
          left=Math.min(left,a.x); right=Math.max(right,a.x);
          upper=Math.min(upper,a.y); lower=Math.max(lower,a.y);
        }
        if(!distractor && (close || (dx>=left && dx<=right && dy>=upper && dy<=lower))) return e;
      }
    }
  }
  function activate(s,e) {
    if (!e || !eligible(s,e)) return;
    s.used[e.id]='tap';
    switch(e.type) {
      case 'herd':
        s.mode='question';
        s.pending={id:e.id,options:e.options,count:e.count};
        return;
      case 'church': s.active*=2; return 'Married! ×2';
      case 'graveyard': s.spotted++; return 'Safe!';
      case 'barn': {
        const saved=Math.floor(s.active/2);
        s.bank+=saved;
        s.active-=saved;
        return '+'+saved+' banked';
      }
    }
  }
  function answer(s,index) {
    if (s.mode!=='question' || !Number.isInteger(index) || index<0 || index>3) return;
    const {options,count}=s.pending;
    const right=options[index]===count;
    s.answered++;
    if (right) { s.active+=count; s.correct++; }
    s.pending=null;
    s.mode='feedback';
    return {right,count};
  }
  return {version,levels,limits,random,route,start,advance,hit,activate,answer,eligible,distance,yOf,score,duration,rates,top,bottom};
})();
