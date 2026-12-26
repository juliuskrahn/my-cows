'use strict';
// Bake short strips of the spatial route once. A frame only composites the
// strips, the car and feedback. Redraw neighbouring props across strip seams.
globalThis.createWorld=(canvas,items,state)=>{
  const c=canvas.getContext('2d');
  const scale=canvas.width/360, height=320, cache=new Map();
  const seed=state.date+':scenery:'+state.level;
  c.setTransform(scale,0,0,scale,0,0);
  const props=[];
  const horizon=-(Cows.duration/1e6*Cows.rates[2]+480);
  const r=Cows.random(seed);
  const winter=state.level===2;
  const ponds=[];
  const crowded=(x,y,pad)=>items.some(e=>{
    if(Math.abs(y-(330-e.at))>e.half+pad) return false;
    return e.animals?e.animals.some(a=>Math.hypot(x-e.x-a.x,y-(330-e.at)-a.y)<15+pad):Math.abs(x-e.x)<28+pad;
  });
  const put=(type,x,y,size=1,a={},z=0)=>props.push({type,x,y,size:size*.84,a,depth:y+z});
  for(const e of items) {
    const y=330-e.at;
    if(e.animals) {
      for(const a of e.animals) {
        put(a.kind,e.x+a.x,y+a.y,1,a);
        if(a.bush) put('bush',e.x+a.x+(a.flip?7:-7),y+a.y+8,.69,{},3);
      }
    } else {
      const size=e.type==='barn'?1:e.type==='graveyard'?[.58,.525,.475][state.level]:1-.055*state.level;
      put(e.type,e.x,y,size);
      if(e.type==='graveyard') {
        const cover=Cows.random(e.id+':cover');
        const dir=cover()<.5?1:-1;
        // Frame the headstones unevenly and screen the low wall.
        put('fir',e.x+dir*12,y-11,1.05+cover()*.4);
        put('bush',e.x-dir*12,y-5,1.15);
        put(cover()<.5?'rock':'bush',e.x+dir*13,y+4,.85);
        put('bush',e.x-dir*(13-state.level),y+7,.9+.07*state.level);
        if(state.level) put('fir',e.x-dir*12,y+10,.78+.07*state.level);
      } else if(e.type==='church') {
        put('bush',e.x-20,y+11,.92);
        put('fir',e.x+20,y+13,.7+.12*state.level);
        if(state.level>0) put('fir',e.x-20,y+16,.7+.1*state.level);
      }
    }
  }
  // Meandering side streams retreat to the edge around encounters.
  function water(y,side) {
    const t=y+side*800+state.level*90;
    let x=25+54*Math.sin(t/165)+24*Math.cos(t/45)+10*Math.sin(t/23);
    for(const e of items) {
      if((e.x>180)!==!!side) continue;
      const gap=Math.abs(y-(330-e.at))-e.half;
      if(gap<180) {
        const limit=e.animals?-18:Math.min(e.x,360-e.x)-46;
        const u=Math.max(0,gap/180);
        x+=Math.min(0,limit-x)*(1-u*u*(3-2*u));
      }
    }
    return side?360-x:x;
  }
  // Reserve clearings before placing trees. The pond stream is independent
  // of both the encounter layout and the rest of the decoration.
  if(state.level===0) {
    const pond=Cows.random(seed+':ponds');
    for(let at=360+pond()*480;at<-horizon;at+=1620+pond()*750) {
      for(let j=0;j<48;j++) {
        const side=pond()<.5?0:1, x=side*192+51+pond()*64;
        const y=330-at-pond()*360;
        if(crowded(x,y,49) || [-28,0,28].some(d=>Math.abs(water(y+d,side)-x)<54)) continue;
        ponds.push({x,y});
        put('pond',x,y,1,{flip:side===1});
        break;
      }
    }
  }
  const nearPond=(x,y,pad)=>ponds.some(p=>Math.abs(x-p.x)<41+pad && Math.abs(y-p.y)<26+pad);
  // All terrain is in world coordinates, so the contours join across strips.
  // Narrow the mountain shoulders around grazing clearings.
  function shoulder(y,side) {
    const t=y+side*571;
    let reach=(state.level===1?26:64)+20*Math.sin(t/119)+16*Math.cos(t/48)
      +8*Math.sin(t/17)+6*Math.cos(t/6);
    for(const e of items) {
      if((e.x>180)!==Boolean(side)) continue;
      const gap=Math.abs(y-(330-e.at))-e.half;
      if(gap>140) continue;
      const edge=e.animals?9:Math.min(e.x,360-e.x)-25;
      reach=Math.min(reach,edge+Math.max(0,gap)*.77);
    }
    return reach;
  }
  function mountains(g,origin,side) {
    const high=state.level===2;
    const xs=[];
    for(let y=origin-16;y<=origin+height+16;y+=16) xs.push([y,shoulder(y,side)]);
    const border=side?365:-5;
    function band(color,inset,wave) {
      let d='M'+border+' '+(origin-16);
      for(const [y,x] of xs) {
        const width=x-inset+wave*Math.sin(y/17+inset);
        d+='L'+(side?360-width:width)+' '+y;
      }
      g.fillStyle=color;
      g.fill(new Path2D(d+'L'+border+' '+(origin+height+16)+'Z'));
    }
    band(high?'#697c66':'#507044',-10,4);
    band('#596b69',0,2);
    band(high?'#83969a':'#879088',6,6);
    band('#b4bdb4',13,8);
    band('#b2ced0',high?20:27,10);
    band('#fff2d9',high?24:33,12);
  }
  const trim=Cows.random(seed+':trees');
  for(let side=0;side<=1;side++){
    let lastStar=-Infinity;
    for(let y=horizon;y<790;y+=27) {
      for(let col=0;col<6;col++){
        const x=(side?205:0)+col*26+r()*19;
        const v=y+r()*21;
        if(Math.abs(water(v,side)-x)<16 || crowded(x,v,18) || nearPond(x,v,18)) continue;
        const forest=Math.sin(v/148+3*side)+[0,1.55,.18][state.level];
        const slope=state.level?shoulder(v,side)-Math.min(x,360-x):-100;
        const high=state.level?slope>-16:Math.min(x,360-x)<55 && Math.cos(v/250+side*5)>.74;
        const p=r();
        let kind=p<.28+forest*.13?'fir':p<.42?'bush':p<.49?'blossom':p<.53?'rock':
          p<.58?'buttercup':p<.67?'daisy':p<.71?'crocus':null;
        if(high && r()<.44) kind=r()<.55?'rock':'snow';
        if(state.level && high) {
          kind=slope>20 ? (r()<.32?'crag':null) : r()<.42?'crag':r()<.6?'rock':'fir';
          if(kind==='crag' && (crowded(x,v,33)||Math.abs(water(v,side)-x)<34)) continue;
        } else if(state.level===2 && !['fir','bush'].includes(kind)) {
          kind=p<.55?'rock':p<.69?'snow':p<.77?'crocus':null;
        }
        if(kind==='snow' && (Math.abs(water(v,side)-x)<54 || crowded(x,v,32))) kind='rock';
        if(kind==='rock' && Math.abs(water(v,side)-x)<23) continue;
        if(!kind) continue;
        const size=(high?1.03:.7)+r()*.48;
        if(winter && kind==='fir' && x>19 && x<341 && v-lastStar>380 && trim()<.3 && !crowded(x,v,26)) {
          kind='festiveFir';
          lastStar=v;
        }
        put(kind,x,v,kind==='festiveFir'?1.5:size,{flip:r()<.5});
      }
    }
    for(let y=horizon+100;y<710;y+=95+r()*90) {
      const x=(side?213:31)+r()*90;
      if(crowded(x,y,38)||Math.abs(water(y,side)-x)<38||nearPond(x,y,40)) continue;
      if(state.level && Math.min(x,360-x)<shoulder(y,side)+22) continue;
      const type=r()<[.34,.4,.12][state.level]?'house':r()<.5?'wall':'fence';
      put(type,x,y,1,{},20);
      if(type==='house') put(state.level?'fir':'blossom',x+23,y+5,.9,{},23);
    }
  }
  props.sort((a,b)=>a.depth-b.depth);
  function strip(index) {
    if(cache.has(index)) return cache.get(index);
    const tile=document.createElement('canvas');
    tile.width=360*scale;
    tile.height=height*scale;
    const g=tile.getContext('2d'), origin=index*height;
    g.setTransform(scale,0,0,scale,0,-origin*scale);
    g.lineJoin='round';
    const local=Cows.random(seed+':'+index);
    const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
    const stroke=(color,d,width)=>{
      g.lineWidth=width; g.strokeStyle=color; g.stroke(new Path2D(d));
    };
    rect(['#abb64e','#88a453','#8fa577'][state.level],0,origin,360,height);
    for(let side=0;side<2;side++) {
      let creek='',ridge='';
      for(let y=origin-24;y<=origin+height+24;y+=8) {
        const cmd=creek?'L':'M';
        creek+=cmd+water(y,side)+' '+y;
        const x=35*Math.sin(y/133+side*3)+23*Math.cos(y/52)+state.level*13;
        ridge+=cmd+(side?360-x:x)+' '+y;
      }
      stroke('#304b2825',ridge,94);
      stroke('#d5c57170',ridge,51);
      stroke('#efe0987a',ridge,1);
      if(state.level) mountains(g,origin,side);
      stroke('#dccc89',creek,15);
      stroke(state.level?'#509ba4':'#558e99',creek,11);
      g.setLineDash([5,8]);
      g.lineDashOffset=(origin%13);
      stroke('#ddf2d4',creek,.8);
      g.setLineDash([]);
    }
    for(let i=0;i<1150;i++){
      const x=local()*360,y=origin+local()*height;
      rect(i%2?'#f7dd8159':'#42673c3b',x,y,1+local()*2,.8);
      if(i%5===0) rect('#44613144',x+1,y-2,1,2.4);
    }
    rect('#efce93',166,origin,28,height);
    rect('#967e69',168,origin,24,height);
    rect('#a38c77',171,origin,18,height);
    for(let y=origin+6;y<origin+height;y+=32) rect('#ffebbe',179,y,2,14);
    for(const p of props) {
      if(p.y<origin-52 || p.y>origin+height+52) continue;
      const {x,y,size,type,a}=p;
      if(!['daisy','crocus','buttercup','snow','pond'].includes(type)) {
        const w=['church','house','barn'].includes(type)?22:11;
        const dy=type==='wall'?15:w===22?17:6;
        g.fillStyle='#2138144a';
        g.beginPath();
        g.ellipse(x+2*size,y+dy*size,w*size,w*.51*size,0,0,Math.PI*2);
        g.fill();
      }
      Art.draw(g,type,x,y,size,a);
    }
    cache.set(index,tile);
    return tile;
  }
  return ()=>{
    const offset=Math.round(Cows.distance(state)*scale)/scale;
    const start=Math.floor(-offset/height);
    for(let i=start;i<=start+2;i++) c.drawImage(strip(i),0,offset+i*height,360,height);
    for(const i of cache.keys()) if(i<start-1||i>start+2) cache.delete(i);
    // Warm the next strip away from the seam.
    if(!cache.has(start-1)) strip(start-1);
    c.fillStyle='#47362866';
    c.fillRect(173,479,17,30);
    Art.draw(c,'car',180,490,.84);
  };
};
