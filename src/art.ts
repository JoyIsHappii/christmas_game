import { gravity, H, hazardY, SANTA_X, stages, W, wind, type Game } from './game';

const rect = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => {
  c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h);
};
const mod = (x: number, n: number) => ((x % n) + n) % n;
const rand = (n: number) => { const v = Math.sin(n * 132.719 + 18.3) * 43758.5453; return v - Math.floor(v); };
function cross(c: CanvasRenderingContext2D, x: number, y: number, color: string, length = 3) {
  rect(c, x - length, y, length * 2 + 1, 1, color); rect(c, x, y - length, 1, length * 2 + 1, color);
}
function disc(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  for (let i = -r; i <= r; i++) {
    const w = Math.floor(Math.sqrt(r * r - i * i));
    rect(c, x - w, y + i, w * 2 + 1, 1, color);
  }
}
export function sleigh(c: CanvasRenderingContext2D, x: number, y: number, scale = 1, t = 0) {
  c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(scale, scale);
  const r = (x: number, y: number, w: number, h: number, color: string) => rect(c, x, y, w, h, color);
  const gold = '#ffd166', pale = '#fff0ba', red = '#f34b62', shadow = '#a82348', snow = '#f7f3e8', ink = '#241934';
  r(-24, -2, 15, 10, '#7e3859'); r(-22, -5, 11, 12, '#a95570'); r(-19,-7,7,3,shadow);
  r(-22, -8, 6, 6, '#45bfa7'); r(-20,-8,1,6,pale); r(-12,-9,5,7,gold); r(-11,-9,1,7,red);
  r(-8, -1, 13, 10, red); r(-5, -2, 8, 9, shadow); r(-7, 4, 11, 2, ink); r(0, 4, 2, 2, gold);
  r(-8, -12, 12, 10, snow); r(-5, -12, 9, 5, '#ffc196'); r(2, -10, 4, 2, '#ffc196');
  r(1, -11, 1, 1, ink); r(-7,-8,5,5,'#c9d4e4'); r(-3, -7, 7, 5, snow); r(-1,-3,3,2,snow);
  r(-10, -15, 15, 3, snow); r(-9, -19, 11, 4, red); r(-12,-20,8,3,red); r(-14,-19,4,4,snow);
  r(3, 0, 6, 3, red); r(8, 0, 3, 2, snow);
  r(-27, 2, 5, 8, gold); r(-25, 5, 7, 7, shadow); r(-22,8,31,6,red); r(-19,12,26,3,shadow);
  r(7, 5, 5, 7, red); r(10, 3, 4, 7, gold); r(-25, 6, 4, 2, pale); r(-21, 8, 29, 2, gold);
  r(-17, 15, 2, 4, pale); r(4, 14, 2, 5, pale); r(-23,18,35,2,gold); r(-25,16,3,2,gold); r(11,16,4,2,gold);
  r(12, 1, 9, 1, '#c18b77'); r(20, 0, 9, 1, '#c18b77'); r(43, -3, 12, 1, '#c18b77');
  for (let i = 0; i < 2; i++) {
    c.save(); c.translate(26 + i * 24, -2 - i * 3);
    const kick = Math.sin(t * 13 + i * 2) > 0 ? 1 : -1;
    r(-4, -1, 5, 3, '#e5a473'); r(0,-2,13,7,'#b26950'); r(2,-2,9,2,'#e5a473'); r(2,3,11,2,'#885047');
    r(10,-6,5,9,'#cb835b'); r(12,-8,7,5,'#e5a473'); r(16,-5,5,3,'#f3bb87'); r(20,-5,2,2,i ? '#ff4d6d' : ink);
    r(16,-7,1,1,ink); r(11,-9,2,2,'#b26950');
    r(12,-13,1,5,gold); r(10,-14,1,3,gold); r(13,-11,3,1,gold); r(15,-14,1,4,gold); r(17,-13,1,2,gold);
    r(11,-2,2,6,red); r(12,2,2,2,gold);
    r(1,4,2,3,'#a25e4c'); r(1-kick*2,7,3,2,'#d58c60'); r(9,4,2,3,'#a25e4c'); r(9+kick*2,7,4,2,'#d58c60');
    c.restore();
  }
  c.restore();
}
function pine(c: CanvasRenderingContext2D, x: number, y: number, h: number, dark: string, light: string, snow: string, lit = false) {
  rect(c,x-2,y-6,4,9,dark);
  for (let i = 0; i < h; i += 2) {
    const section = i < h * .44 ? 0 : i < h * .71 ? 1 : 2;
    const half = Math.max(1, Math.floor(i * .38 - section * h * .08));
    rect(c,x-half,y-h+i,half*2+1,2,dark);
    rect(c,x-half,y-h+i,Math.ceil(half*.9),1,light);
    if (i % 8 === 2 || i === 0) rect(c,x-half+1,y-h+i,Math.max(1,Math.floor(half*.8)),1,snow);
    if (lit && i>9 && i%6===0) rect(c,x-half+Math.floor(rand(i+x)*half*2),y-h+i,2,2,i%4===0?'#ffce77':'#e67584');
  }
}
function home(c: CanvasRenderingContext2D, x: number, y: number, id: number, level = 0, glow = false, done = false, t = 0) {
  const base = 249, top = y + 10, city = level === 1, width = city ? 42 : 42 + (id % 3) * 6;
  const wall = ['#54334e','#354975','#563952','#28556a','#63404d'][id % 5];
  rect(c,x-width/2,top+11,width,base-top-11,wall);
  rect(c,x+width/2-9,top+10,9,base-top-10,'#242d50');
  if (city) {
    rect(c,x-width/2-2,top,width+4,9,'#242947'); rect(c,x-width/2-4,top-2,width+8,3,'#abcce7');
    for(let yy=top+14; yy<base-8; yy+=10) for(let xx=-14;xx<=12;xx+=10) {
      rect(c,x+xx,yy,5,6,(yy+xx+id)%3===0?'#bd7d9f':'#f2af68');
    }
  } else {
    for (let i = 0; i < 17; i++) {
      const half = Math.round(width * (.21 + i * .022));
      rect(c,x-half,top-5+i,half*2,1,i < 4 || i > 13 ? '#afcee6' : i > 9 ? '#576b97' : '#809cc2');
    }
    rect(c,x-width/2,top+11,width,3,'#242642');
    rect(c,x-3,base-15,7,15,'#292a46'); rect(c,x+1,base-8,1,2,'#efac67');
    for (const off of [-15,8]) {
      rect(c,x+off-1,top+16,10,10,'#342844'); rect(c,x+off,top+17,8,8,'#f4ae62');
      rect(c,x+off,top+17,8,3,'#ffe1a2'); rect(c,x+off+3,top+17,1,8,'#865675');
      rect(c,x+off,top+21,8,1,'#865675');
    }
    for (let i=-width/2+3;i<width/2-2;i+=5) rect(c,x+i,top+12,2,2, ['#ffd166','#ff6680','#77e0bd'][mod(i,3)]);
  }
  rect(c,x-4,y+1,8,12,'#724a62');
  rect(c,x-5,y,10,3,done?'#63e6b5':'#cdddeb');
  if (glow && !done) {
    const half = stages[level].width / 2;
    c.globalAlpha = .18; rect(c,x-half,y-9,half*2,10,'#ffda80'); c.globalAlpha = 1;
    rect(c,x-half,y-1,half*2,2,'#ffdc89');
    const dy = Math.floor(t*5)%4;
    rect(c,x-4,y-10-dy,9,1,'#ffdc89'); rect(c,x-2,y-8-dy,5,1,'#ffdc89'); rect(c,x,y-7-dy,1,1,'#ffdc89');
  }
}
const skies = [
  ['#090f2a','#151e49','#293b66','#26385d','#37557c','#122c47','#294f72'],
  ['#180f31','#2c1747','#56416d','#392855','#59446e','#231c42','#443358'],
  ['#081d31','#14394c','#26575c','#1b3955','#2d6170','#123546','#316477'],
];
export function draw(c: CanvasRenderingContext2D, t: number, g?: Game, compact = false) {
  const level = g?.level ?? 0, cam = g?.camera ?? 0;
  const [a,b,d,far,near,pineDark,pineLight] = skies[level];
  c.imageSmoothingEnabled = false; c.clearRect(0,0,W,H);
  const grad = c.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,a); grad.addColorStop(.54,b); grad.addColorStop(.87,d); grad.addColorStop(1,a);
  c.fillStyle = grad; c.fillRect(0,0,W,H);
  for (let i=0;i<156;i++) {
    const x = mod(rand(i*3+1)*W-cam*.035,W), y=rand(i*3+2)*207;
    const col = ['#41618b','#6885ab','#95a8c9','#c8d4eb'][i%4];
    if (i%18===0) cross(c,x,y,col,i%36===0?3:2);
    else rect(c,x,y,i%15===0?2:1,1,col);
  }
  const mx = 472 - mod(cam*.018,85), my = 63;
  disc(c,mx,my,41,level===2?'#1c4d59':'#242b52');
  disc(c,mx,my,34,level===2?'#29616a':'#34395e');
  disc(c,mx,my,27,'#fae3ac'); disc(c,mx-1,my-2,24,'#ffecc0');
  for (const [dx,dy,w,h] of [[-15,-10,8,3],[-18,-7,5,4],[5,-16,10,3],[9,-13,8,2],[12,4,12,4],[-9,13,9,3],[-4,16,11,3],[4,19,6,2]]) rect(c,mx+dx,my+dy,w,h,'#e8c992');
  for(let i=0;i<7;i++) {
    const cx=mod(45+i*92-cam*.12, W+125)-40, cy=62+(i*37)%103;
    rect(c,cx,cy,48,3,'#27365c'); rect(c,cx-8,cy+3,76,2,'#26355a'); rect(c,cx+11,cy-3,23,3,'#27365c');
  }
  if (level === 2) {
    for(let i=0;i<W;i+=4) {
      const y=90+Math.sin(i*.018+t*.35)*19+i*.037;
      rect(c,i,y,4,13,'#245761'); rect(c,i,y+3,4,5,'#347079');
    }
  }
  for(let layer=0;layer<2;layer++) {
    const step = layer ? 109 : 137;
    const scroll=cam*(layer?.28:.14);
    for(let x=-step;x<W+step;x+=step) {
      const id=x/step+Math.floor(scroll/step);
      const xx=x-mod(scroll,step), peak=(layer?174:143)+Math.floor(rand(id+63+layer*18)*31);
      for(let i=0;i<251-peak;i+=2) {
        const half=Math.round(i*(layer?1.28:1.05));
        rect(c,xx-half,peak+i,half*2+2,2,layer?near:far);
        if (i<18 && !(layer && level===1)) rect(c,xx-half,peak+i,Math.max(3,half+4),2,layer?'#56789c':'#475c84');
      }
    }
  }
  for(let i=0;i<45;i++) {
    const x=mod(i*17-cam*.49,765)-80, y=239+Math.round(rand(i+52)*13), h=14+Math.round(rand(i+11)*35);
    if(level===1 && i%3===0) {
      rect(c,x-5,y-h,12,h,'#29294d'); rect(c,x-3,y-h-3,7,3,'#383158');
      for(let j=5;j<h;j+=7) rect(c,x,y-h+j,2,2,'#9a6583');
    } else pine(c,x,y,h,pineDark,pineLight,near);
  }
  rect(c,0,248,W,28,'#233857');
  for(let i=0;i<30;i++) {
    const x=mod(i*27-cam*.73,W+34)-16;
    rect(c,x,248+i%4,33,2,i%4?'#8aaac9':'#bacfe5'); rect(c,x+5,253+i%5,24,2,'#426389');
    rect(c,x,263+(i*7)%12,8+i%7,1,'#557292');
  }
  if (g) {
    for (const h of g.houses) home(c,h.x-cam,h.y,h.id,level,true,h.done,t);
    for (const h of g.hazards) {
      const x=h.x-cam, y=hazardY(h,t);
      if(h.kind===1) {
        for(let i=-9;i<=9;i++) rect(c,x+i,y-Math.round(Math.abs(i)*(.4+.25*Math.sin(t*15))),2,2,'#e8a4ae');
        rect(c,x+4,y,6,2,'#ffd166');
      } else if(h.kind===0) {
        rect(c,x-14,y,29,6,'#7f84ac'); rect(c,x-11,y-5,21,7,'#939abf'); rect(c,x-5,y-8,11,4,'#aeb6d1');
        rect(c,x-12,y+5,24,3,'#565a86');
      } else {
        for(let i=0;i<8;i++) rect(c,x-24+mod(i*7-t*31,45),y-11+i*3,9+i%4,1,i%2?'#b8e7ed':'#6db4cf');
        cross(c,x,y,'#e8f7f4',5);
      }
    }
    const next = g.houses.find(h=>!h.done && h.x > cam+SANTA_X-15);
    if (next && next.x-cam < W) {
      const height = next.y - (g.y+11);
      if(height>5) {
        const fall=(-21+Math.sqrt(21*21+2*gravity*height))/gravity;
        const vx=stages[level].speed*.48+wind(g);
        const dx=cam+SANTA_X-5+vx*fall + wind(g)*.75*fall*fall - next.x;
        const color=Math.abs(dx)<stages[level].width/2?'#74f5be':'#b9c9df';
        for(let i=1;i<=5;i++) {
          const p=fall*i/6;
          rect(c,SANTA_X-5+(vx-stages[level].speed)*p+wind(g)*.75*p*p,g.y+11+21*p+gravity*.5*p*p,1,1,color);
        }
        if(Math.abs(dx)<stages[level].width/2) {
          rect(c,next.x-cam-13,next.y-3,3,3,color); rect(c,next.x-cam+11,next.y-3,3,3,color);
        }
      }
    }
    for(const p of g.gifts) {
      rect(c,p.x-cam-3,p.y-3,7,7,'#ff5376'); rect(c,p.x-cam-1,p.y-4,2,8,'#ffe098'); rect(c,p.x-cam-3,p.y-1,7,1,'#ffe098');
    }
    if (!g.shield || Math.floor(t*13)%2===0) sleigh(c,SANTA_X,g.y,1,t);
    for(const p of g.sparks) rect(c,p.x-cam,p.y,2,2,p.color);
    for(const l of g.labels) {
      c.font='10px "VT323", monospace'; c.textAlign='center';
      c.fillStyle='#101832'; c.fillText(l.text,Math.round(l.x-cam)+1,Math.round(l.y)+1);
      c.fillStyle=l.color; c.fillText(l.text,Math.round(l.x-cam),Math.round(l.y));
    }
  } else {
    const houses = [[38,210],[83,200],[129,216],[178,206],[229,195],[281,211],[327,203],[375,218],[418,196],[472,206],[525,212]];
    houses.forEach(([x,y],i)=>home(c,x,y,i));
    for(const [x,y,h] of [[13,263,66],[26,271,38],[63,258,33],[110,270,51],[151,260,31],[203,272,48],[254,261,35],[305,271,45],[352,261,39],[400,270,54],[445,263,33],[501,270,55],[550,266,73]]) {
      pine(c,x,y,h,'#102b45','#326078','#7ba6bd',x%3!==0);
    }
    const sx = compact ? 331 : 437, sy = (compact ? 186 : 131)+Math.sin(t*1.6)*2;
    sleigh(c,sx,sy,compact ? 1.12 : 1.48,t);
    for(let i=0;i<13;i++) {
      const xx=sx-38-i*5, yy=sy+13+i*.55+(i%4)*3;
      if(i%4===1) cross(c,xx,yy,'#d8b57d',2);
      else rect(c,xx,yy,i%3===0?2:1,1,'#9e8c84');
    }
  }
  for(let i=0;i<(level===2?154:84);i++) {
    const y=mod(rand(i*7+2)*H+t*(6+i%11),H);
    const x=mod(rand(i*7+1)*W-t*(level===2?31:4+i%7)-cam*.06,W);
    rect(c,x,y,i%9===0?2:1,i%9===0?2:1,['#6886a9','#adc6df','#e0e8f1'][i%3]);
  }
}
