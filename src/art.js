'use strict';
// A small vector atlas. Coordinates are relative to each sprite's centre.
// The same paths supply the illustrated field guide and the scrolling canvas.
globalThis.Art=(()=>{
  const ink='#213f32', pine='#164334', moss='#487343', milk='#ffedbf',
    gold='#eba83b', rust='#ad4426', cocoa='#623c27', wood='#8b5633';
  const atlas={};
  let shapes;
  function sprite(name) { shapes=atlas[name]=[]; }
  function path(fill,d,stroke,width=1) { shapes.push({fill,d,stroke,width}); }
  function line(color,d,w=1) { path(null,d,color,w); }
  function box(fill,x,y,w,h,stroke) {path(fill,`M${x} ${y}h${w}v${h}h${-w}Z`,stroke);}
  function oval(fill,x,y,w,h,stroke) {
    path(fill,`M${x-w} ${y}a${w} ${h} 0 1 0 ${2*w} 0a${w} ${h} 0 1 0 ${-2*w} 0`,stroke,.65);
  }
  for(const [name,coat] of [['cow',rust],['friesian','#34382e']]){
    sprite(name);
    line(cocoa,'M-9 -4 Q-14 -3 -12 4 M-12 3l-1 2',1.2);
    path('#d99e61','M-10 1l2 8h2l1-6 2 4h1V0M2 3l1 6h2l1-6 2 4h2L8 0Z',cocoa,.6);
    path(milk,'M-11 -1Q-12 -7 -6 -7L4 -6Q10 -6 9 2Q7 7 3 5H-5Q-11 5 -11 -1Z',cocoa,.8);
    path(coat,'M-10 -2Q-10 -7 -5 -6Q-2 -6 -4 -3T-6 3Q-10 2 -10 -2M-2 -5Q2 -7 5 -4Q4 -1 1 -1T-2 -5M-2 5Q-2 1 1 2L5 5Z');
    path(coat,'M6 3Q0 3 2 0L6 0M11 1Q16 -2 14 2L11 4Z',cocoa,.7);
    line(milk,'M7 1L4 -2 M11 1L12 -2',1.4);
    path(milk,'M5 2Q8 -2 12 2L13 8Q11 12 7 9Z',cocoa,.65);
    path(coat,'M6 2L9 1Q8 5 6 5Z');
    oval('#e59970',10.4,8.5,2.7,1.8);
    for(const x of [7,11.6]) oval(ink,x,4.6,.65,.82);
    for(const x of [9.4,11.5]) oval(cocoa,x,8.5,.4,.6);
  }
  sprite('sheep');
  line(cocoa,'M-8 2l1 7M-4 3l1 4M3 3v6M7 2l1 5',1.8);
  path('#fff3cf','M-11 0Q-15 -4 -10 -5Q-9 -10 -4 -7Q0 -11 4 -7Q10 -8 10 -3Q14 2 9 4Q7 8 3 6Q-1 9 -5 6Q-12 8 -11 0Z','#89654a',.9);
  line('#dcb381','M-9 -1q1 -4 5 -2M-3 3q2 -4 5 -1M2 -5q2 3 4 1',1.1);
  path('#564638','M7 0Q1 -2 2 2L6 3M11 0Q16 -3 15 1L12 3Z',cocoa,.8);
  oval('#554438',9,4,4,5);
  oval('#fff1cd',8,-.4,4,2,cocoa);
  for(const x of [7.6,11]) oval(milk,x,3.4,.65,.82);
  oval('#ad8560',10,7,2.1,1.2);
  sprite('goat');
  line('#493c2e','M-9 -1l-4 -5M-8 1l-1 8M-5 1l1 6M4 1l1 8M7 1l1 6',1.8);
  path('#856047','M-10 2L-10 -4Q-7 -7 1 -4L5 -5L7 -7L12 -5L14 -1L11 1L9 5L8 0L5 4L-6 4Z','#413529',1);
  path('#493d33','M-9 -4L0 -4L6 -6L4 -1L-2 0ZM6 -4L12 -5L14 -1L11 1Z');
  line('#4f3929','M7 -6Q6 -12 0 -11M10 -6Q10 -12 5 -12',2.4);
  line('#f4d396','M7 -6Q6 -12 0 -11M10 -6Q10 -12 5 -12',1.15);
  line('#edc787','M6 -5L2 -7M-8 3L-2 3',1.5);
  oval(milk,10,-3,.8,.8);
  sprite('fir');
  box(cocoa,-1.5,8,3,10);
  path(pine,'M0 -19Q2 -12 6 -10L3 -10Q6 -5 9 -4L5 -4Q7 1 11 2L6 2Q9 7 13 8L8 9L14 14Q8 16 4 13L5 16L0 14L-5 17L-4 14Q-9 16 -14 14L-8 9L-13 9L-6 2L-10 3L-5 -4L-8 -3L-3 -10L-6 -10Z');
  path('#376442','M0 -15L-1 -5L-5 -4ZM-1 -3L-2 3L-7 5ZM-2 6L-3 12L-11 13ZM1 1L7 6L3 6ZM1 8L7 12L2 11Z');
  sprite('festiveFir');
  shapes.push(...atlas.fir);
  path('#b3d4d7','M0 -20L-6 -10L0 -12L5 -9ZM-5 -5L-10 0L-3 -1L0 -3L8 -2L5 -6ZM-8 5L-13 9L-4 9L0 6L6 9L12 8L7 4Z');
  path('#fff8e4','M0 -20L-5 -12L0 -14L4 -11ZM-3 -8L-9 -2L-3 -4L0 -5L7 -3L3 -8ZM-4 1L-12 7L-5 6L0 4L9 6L5 2Z');
  line('#f4b543','M-6 -6Q0 -1 6 -6M-9 2Q0 9 9 2M-11 10Q0 16 11 10',1.25);
  for(const [x,y] of [[-4,-4],[4,-4],[0,6],[-8,4],[8,4],[-6,13],[6,13]]) {
    oval('#dc3921',x,y,1.95,1.95,'#8e3023');
    oval('#fff1aa',x-.5,y-.5,.75,.75);
  }
  path('#ffcd45','M0 -25L1.7 -21L6 -21L2.5 -18L4 -14L0 -16L-4 -14L-2.5 -18L-6 -21L-1.7 -21Z','#985421',.8);
  sprite('pond');
  const shore='M-42 2Q-45 -15 -25 -19Q-13 -32 10 -24C23 -22 18 -15 32 -14C49 -12 47 10 34 15Q29 28 7 24Q-6 31 -21 21Q-40 20 -42 2Z';
  path('#71bdb3',shore,'#839442',8);
  line('#edcf87',shore,3.8);
  path('#36879a','M-37 1Q-31 -14 -21 -13Q-7 -26 9 -17Q24 -7 33 -8C47 4 25 22 9 17Q-5 26 -20 15Q-39 14 -37 1Z');
  line('#a2dcd0','M-25 -8h10M-18 -11h4M7 14h12M21 12h4M27 -4h5M-31 6h6',1.3);
  for(const [x,y] of [[-34,14],[-29,17],[29,-15],[35,-13]]) {
    line(pine,`M${x} ${y}l-1 -10m1 10l5 -7m-5 7l-6 -5`,1.5);
    line(cocoa,`M${x-1} ${y-8}l-1 -5`,2.5);
  }
  for(const [x,y] of [[-19,4],[-6,9],[1,-1]]) {
    line('#d0ede0',`M${x-7} ${y+4}q6 2 11 0`,1);
    oval('#fac445',x,y,4.4,3.2,cocoa);
    oval('#ffe27b',x+2.6,y-2.6,2.8,2.8,cocoa);
    oval(ink,x+3.3,y-3.1,.7,.7);
    oval('#ff842b',x+6,y-1.8,1.7,.85);
  }
  line('#c4f1de','M4 -2Q13 1 24 -2M7 1h8',1.1);
  path('#fff3c9','M4 -9L10 -7Q19 -14 24 -7Q22 1 9 -4Z',cocoa,.8);
  oval('#7a4930',20,-6,4,3.4);
  oval('#786b4f',13,-6.8,4.7,2.2);
  oval(milk,21,-9,3,1.9);
  oval('#0a543e',21,-12,4,4,ink);
  oval(milk,22,-13,.8,.8);
  oval('#ffb32f',26,-11,2.8,1.3);
  sprite('bush');
  path('#275336','M-11 5Q-15 -1 -9 0Q-11 -9 -4 -5Q-2 -11 2 -5Q10 -9 8 -1Q14 -2 11 4Q6 9 -2 6Q-7 8 -11 5Z');
  for(const [x,y] of [[-8,3],[-6,-2],[-1,-5],[0,2],[5,-2],[8,3]]) oval('#658337',x,y,1.4,2);
  sprite('blossom');
  line(cocoa,'M0 16L0 -5M0 7Q-4 0 -12 -3M0 6L10 -6M0 -2L-6 -10',2.4);
  for(const [x,y] of [[-10,-3],[-7,-9],[-2,-12],[4,-10],[10,-6],[8,0],[1,-4],[-5,0]]) {
    oval('#f5ca91',x,y,4.5,4.7,wood);
    oval('#fff1cd',x-1,y-1,3.8,3.6);
    oval('#e7a26f',x,y,1,1);
  }
  for(const [n,color] of [['daisy',milk],['crocus','#b993c2'],['buttercup','#ffcd38']]){
    sprite(n);
    path(moss,'M0 6Q-7 4 -7 -1Q-2 0 0 6Q1 -1 7 -2Q5 4 0 6');
    line('#466438','M0 5L-4 -1M0 5L0 -5M0 5L4 -2',1.1);
    for(const [x,y] of [[-4,-2],[0,-5],[4,-3]]) {
      oval(color,x,y,1.9,2.3); oval(gold,x,y+.6,.65,.8);
    }
  }
  sprite('rock');
  path('#81796a','M-13 4L-8 -5L1 -8L9 -4L13 5L5 8L-5 7Z');
  path('#b8ab90','M-13 4L-8 -5L1 -8L9 -4L4 0L-1 -1L-5 6Z');
  path('#dfcba6','M-11 1L-8 -5L1 -8L-3 -4Z');
  sprite('snow');
  path('#fff0d4','M-24 3Q-18 -4 -8 -4Q-6 -11 10 -7Q19 -7 14 -2Q28 -2 25 3Q17 8 4 4Q-16 10 -24 3');
  path('#ddd4bc','M-14 3L-4 1L-6 4ZM5 1L13 -3L11 1Z');
  sprite('crag');
  path('#516266','M-24 6L-16 -7L-6 -11L3 -15L16 -9L22 1L17 11L8 10L0 15L-14 12Z');
  path('#8b9791','M-24 6L-15 -6L3 -14L13 -7L3 0L-3 10L-6 4L-15 9Z');
  path('#bcc2b4','M-19 3L-14 -6L4 -14L-5 -3L-10 -4Z');
  path('#687d80','M14 -8L21 1L16 8L10 6L2 12L5 1Z');
  path('#f9efda','M-18 -1L-13 -8L3 -16L15 -9L10 -9L4 -6L2 -9L-4 -4L-6 -6Z');
  path('#b5d3d5','M3 -16L16 -9L12 -4L9 -8L4 -6L6 -10Z');
  sprite('fence');
  line(cocoa,'M-24 -6L0 1L24 4M-24 -2L0 5L24 8',2);
  line('#c38c4e','M-24 -7L0 0L24 3',1.6);
  for(let i=0;i<4;i++) box(wood,-25+16*i,-11+i*3.5,3,13,cocoa);
  function wall() {
    for(let i=0;i<6;i++) {
      const y=11+Math.round(2*Math.sin(i*.7));
      box('#978d77',i*8-24,y,8,5,'#615f4e');
      box('#d7c7a6',i*8-24,y,7,2);
    }
  }
  sprite('wall'); wall();
  sprite('graveyard');
  for(const [x,y] of [[-19,4],[-8,-5],[3,1],[14,-9],[21,5]]) {
    path('#f7deb0',`M${x-4} ${y}v-9a4 4 0 0 1 8 0v9Z`,'#846747',.85);
    line('#594835',`M${x} ${y-10}v6m-2 -4h4`,1.25);
  }
  wall();
  sprite('barn');
  box('#9c5d31',-18,8,36,23,cocoa);
  for(let x=-16;x<18;x+=4) line(cocoa,`M${x} 12V31`);
  box('#e0b27a',-12,16,24,15,cocoa);
  line(cocoa,'M0 16V31M-12 22H12M-12 27H12');
  path('#cd6236','M-21 -23L0 -33L21 -23V21L0 13L-21 21Z',cocoa,1.5);
  path('#9a3e24','M0 -32L20 -22V19L0 12Z');
  for(let y=-26;y<13;y+=5) line('#87391f',`M-20 ${y+9}l20 -9l20 9`,.8);
  for(let x=-15;x<=15;x+=5) line('#8d4023',`M${x} ${-32+Math.abs(x)*.45}v44`,.65);
  box('#85361e',-8,-10,16,16);
  line('#fff0c8','M-8 -10H8V6H-8ZM-8 -10L8 6M-8 6L8 -10',2);
  sprite('church');
  box('#ffe3ae',-19,9,38,18,cocoa);
  path('#b95131','M-23 13L-16 -2H12L20 13Z',cocoa);
  box(milk,3,-11,14,39,cocoa);
  box('#e4b575',14,-11,3,38);
  path('#b84623','M0 -10L10 -31L20 -10Z',cocoa);
  path('#ee9858','M2 -11L10 -28L8 -11Z');
  line(ink,'M10 -35V-28M7 -33H13',1.5);
  path(cocoa,'M7 28V20Q10 14 13 20V28M8 -1V-5Q10 -9 12 -5V-1M-15 24V17Q-13 14 -11 17V24M-6 24V17Q-4 14 -2 17V24');
  sprite('house');
  box('#ffe0a2',-18,0,36,17,cocoa);
  box('#ac7945',4,6,6,11,cocoa);
  for(const x of [-14,-6,12]){
    box(pine,x,6,4,5); box(rust,x-1,11,6,1.6);
    line(milk,`M${x+2} 6v5`,.7);
  }
  path('#bc8148','M-21 4L-15 -13H16L21 4Z',cocoa,1.5);
  line(wood,'M-16 -9H16 M-18 -5H18 M-19 -1H19 M0 -13V3 M-9 -13L-12 3 M8 -13L10 3');
  box('#ffe2a8',7,-17,5,9,cocoa);
  box(cocoa,6,-18,7,2);
  sprite('car');
  path('#a73920','M-9 -12Q-9 -18 -4 -18H4Q9 -18 9 -12L10 12Q10 18 5 18H-5Q-10 18 -10 12Z',cocoa,1.3);
  path('#d55127','M-8 -12Q0 -18 8 -12V13Q0 16 -8 13Z');
  path('#294c42','M-7 -5Q0 -9 7 -5L6 0H-6ZM-6 8H6L7 12H-7Z',milk,.8);
  line('#ffcf89','M-8 -10V12M8 -10V12M-7 16Q0 18 7 16M-6 -16H6',1.2);
  line('#98422a','M-4 -13H4M-4 -11H4M-4 -9H4');
  box('#f37b38',-6,1,12,6);
  for(const x of [-6,6]) {oval(milk,x,-14,1.3,1.5);oval('#ffab42',x,14,1.3,1);}
  line(ink,'M-11 -4H-9M9 -4H11',2);

  const symbols={
    cup:'M5 2H19V5H23Q23 14 17 14Q16 16 13 17V20H18V23H6V20H11V17Q8 16 7 14Q1 14 1 5H5ZM5 7H3Q3 11 6 12ZM19 7H21Q21 11 18 12Z',
    pause:'M5 3H10V21H5ZM14 3H19V21H14Z',
    lock:'M4 10H6V7A6 6 0 0 1 18 7V10H20V22H4ZM9 10H15V7A3 3 0 0 0 9 7ZM11 14V18H13V14Z',
    cow:'M1 16L2 8Q3 5 7 6H16L18 3L19 6H21L22 3V7L24 11L22 13L19 12L16 15L17 21H15L13 15H8L6 21H4L5 14L4 9L2 17Z'
  };
  function speedIcon(type) {
    // The same little coupe at a crawl, at cruising speed and in a skid.
    const fast=type==='fast',slow=type==='slow';
    const trails=slow?'M4 13h2':fast?
      'M1 7h6M3 11h3M3 21q4 -5 9 -2t8 -2M18 22q4 0 7 -3M30 2l-1 3M35 5l-3 2':
      'M1 10h6M4 14h3M5 6h5';
    return '<svg aria-hidden="true" viewBox="0 0 38 24" fill="currentColor">'+
      '<path stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none" d="'+trails+'"/>'+
      '<g transform="'+(fast?'rotate(-19 20 11) translate(0 -3)':slow?'translate(0 1)':'translate(0 0)')+'">'+
      '<path fill-rule="evenodd" d="M9 16V10Q9 8 12 8L15 4H24L29 9L34 10Q36 11 36 16H33A4 4 0 0 0 25 16H19A4 4 0 0 0 11 16ZM14 9H19V6H16ZM21 9H26L23 6H21Z"/>'+
      '<circle cx="15" cy="16" r="2.9"/><circle cx="29" cy="16" r="2.9"/></g></svg>';
  }
  function icon(type) {
    if(['slow','normal','fast'].includes(type)) return speedIcon(type);
    if(!symbols[type]) return picture(type);
    return '<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="'+symbols[type]+'"/></svg>';
  }
  function picture(type) {
    const radius=({cow:15,graveyard:27,barn:35,church:36,car:21})[type]||23;
    return `<svg aria-hidden="true" viewBox="${-radius} ${-radius} ${2*radius} ${2*radius}" stroke-linejoin="round" stroke-linecap="round">`+
      atlas[type].map(s=>`<path d="${s.d}" fill="${s.fill||'none'}" stroke="${s.stroke||'none'}" stroke-width="${s.width}"/>`).join('')+'</svg>';
  }
  function draw(c,type,x,y,scale=1,a={}) {
    c.save();
    c.translate(x,y);
    c.scale(a.flip?-scale:scale,scale);
    if(a.angle) c.rotate(a.angle);
    c.lineCap=c.lineJoin='round';
    for(const s of atlas[type==='cow'&&a.dark?'friesian':type]) {
      s.shape??=new Path2D(s.d);
      if(s.fill) { c.fillStyle=s.fill; c.fill(s.shape); }
      if(s.stroke) { c.lineWidth=s.width; c.strokeStyle=s.stroke; c.stroke(s.shape); }
    }
    c.restore();
  }
  return {draw,icon,picture};
})();
