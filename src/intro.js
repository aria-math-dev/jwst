// First-visit intro: scattered dots gather into the name, with parts of Webb drifting in at the sides.
{
const KEY='webb-intro-seen',LEN=5200,GOLD='#ffd978',EDGE='#9fc2ff',TAU=Math.PI*2;
const clamp=x=>x<0?0:x>1?1:x,smooth=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)},rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const show=()=>{
if(document.getElementById('intro'))return;
const box=document.createElement('div');box.id='intro';box.setAttribute('role','dialog');box.setAttribute('aria-label','Webb, Refuelled. Introduction.');
box.style.cssText='position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 45%,#0b1730,#03070f 70%);transition:opacity .6s';
box.innerHTML='<canvas aria-hidden="true" style="display:block;width:100%;height:100%"></canvas><button type="button" style="position:absolute;right:18px;bottom:18px;background:none;color:#dfe9f6;border:1px solid #ffffff55;border-radius:99px;padding:9px 20px;font:600 14px sans-serif;cursor:pointer">Skip</button>';
document.body.appendChild(box);
const root=document.documentElement,before=root.style.overflow;root.style.overflow='hidden';
const cv=box.firstChild,c=cv.getContext('2d');let W,H,dots=[],start=0,done=false;
const line=(pts,col=EDGE,w=1.5,close,fill)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=col;c.lineWidth=w;c.stroke()};
const hex=r=>[0,1,2,3,4,5].map(i=>[r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)]);
// each part is drawn around (0,0), about 120 wide
const PARTS=[
['mirror segment',.13,.2,()=>{line(hex(46),GOLD,2,1,'#ffd97833');line(hex(32),'#ffd97877',1,1)}],
['sunshield',.15,.52,()=>{for(let i=0;i<5;i++)line([[-62,i*9-18],[0,i*9-34],[62,i*9-18],[0,i*9-2]],`hsl(${270-i*14},70%,${72-i*4}%)`,1.5,1,'#b98ae022')}],
['solar panel',.12,.83,()=>{for(let i=0;i<5;i++)line([[-55+i*22,-26],[-35+i*22,-26],[-35+i*22,26],[-55+i*22,26]],EDGE,1.5,1,'#2b5cb066')}],
['secondary mirror',.86,.18,()=>{line([[-42,38],[0,-30],[42,38]]);line([[0,-30],[0,40]]);c.save();c.translate(0,-34);line(hex(13),GOLD,2,1,'#ffd97855');c.restore()}],
['antenna',.86,.5,()=>{c.beginPath();c.arc(0,-8,38,.15*Math.PI,.85*Math.PI);c.closePath();c.fillStyle='#9fc2ff22';c.fill();c.strokeStyle=EDGE;c.stroke();line([[0,6],[0,-36]]);line([[-14,44],[0,30],[14,44]])}],
['thruster',.87,.81,()=>{line([[-22,-34],[22,-34],[22,-6],[-22,-6]],EDGE,1.5,1,'#ffffff18');line([[-14,-6],[14,-6],[32,30],[-32,30]],EDGE,1.5,1,'#ff9b6b22');for(let i=-1;i<2;i++)line([[i*12,36],[i*20,56]],'#ff9b6b',2)}]];
const place=()=>{
const dpr=Math.min(devicePixelRatio||1,2);W=box.clientWidth;H=box.clientHeight;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0);
// draw the words off screen, then keep one dot for every grid square they cover
const o=document.createElement('canvas'),x=o.getContext('2d'),w=Math.min(W*(W<700?.86:.5),620),h=w*.42;o.width=w;o.height=h;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';
const fit=(s,y,max)=>{let f=h;do{x.font=`800 ${f}px Arial,sans-serif`;f-=2}while(x.measureText(s).width>max&&f>8);x.fillText(s,w/2,y)};
fit('WEBB',h*.34,w*.7);fit('REFUELLED',h*.8,w*.98);
const d=x.getImageData(0,0,o.width,o.height).data,step=Math.max(4,Math.round(w/95));dots=[];
for(let py=step/2;py<o.height;py+=step)for(let px=step/2;px<o.width;px+=step)if(d[((py|0)*o.width+(px|0))*4+3]>128){const i=dots.length;dots.push([W/2-w/2+px,H*.54-h/2+py,rnd(i)*W,rnd(i+999)*H,rnd(i+5)*.25,step*.36])}
};
const draw=t=>{
c.clearRect(0,0,W,H);
for(let i=0;i<120;i++){c.globalAlpha=.25+.35*Math.abs(Math.sin(t*3+i));c.fillStyle='#fff';c.fillRect(rnd(i+3)*W,rnd(i+300)*H,1.5,1.5)}
c.globalAlpha=1;
dots.forEach(([x,y,sx,sy,lag,r])=>{const p=smooth(t,.08+lag,.5+lag);c.globalAlpha=.25+.75*p;c.fillStyle=p>.97?GOLD:'#cfe0ff';c.beginPath();c.arc(sx+(x-sx)*p,sy+(y-sy)*p,r,0,TAU);c.fill()});
// small mirror above the name, one hexagon at a time
const top=H*.54-Math.min(W*(W<700?.86:.5),620)*.21-62,R=Math.max(7,Math.min(12,W/55));let n=0;
for(let q=-2;q<3;q++)for(let r=-2;r<3;r++){const ring=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));if(!ring||ring>2)continue;const a=smooth(t,.3+n*.018,.4+n*.018);n++;c.globalAlpha=a;c.save();c.translate(W/2+1.5*q*R,top+Math.sqrt(3)*(r+q/2)*R-(1-a)*30);line(hex(R*.92),GOLD,1,1,'#ffd978aa');c.restore()}
const narrow=W<700,size=narrow?.55:Math.min(1.15,W/1200);
PARTS.forEach(([name,px,py,art],i)=>{const a=smooth(t,.12+i*.06,.42+i*.06),left=px<.5;
// on a phone the parts sit in two rows, above and below the name
const x=narrow?W*(.18+.32*(i%3)):W*px,y=narrow?(left?H*.14:H*.82):H*py,fromX=narrow?0:(left?-1:1)*160*(1-a),fromY=narrow?(left?-1:1)*90*(1-a):0;
c.save();c.globalAlpha=a*.9;c.translate(x+fromX,y+fromY+Math.sin(t*6+i*2)*5);c.scale(size,size);c.rotate(Math.sin(t*3+i)*.07);art();c.restore();
c.globalAlpha=a*.8;c.fillStyle=EDGE;c.font=`${narrow?11:13}px sans-serif`;c.textAlign='center';c.fillText(name,x+fromX,y+fromY+62*size+14)});
c.globalAlpha=smooth(t,.68,.82);c.fillStyle='#dfe9f6';c.textAlign='center';c.font=`${Math.max(13,Math.min(18,W/26))}px sans-serif`;
c.fillText('Could we refuel the Webb telescope?',W/2,H*.54+Math.min(W*(W<700?.86:.5),620)*.21+38);c.globalAlpha=1;
};
const close=()=>{if(done)return;done=true;root.style.overflow=before;box.style.opacity=0;box.style.pointerEvents='none';removeEventListener('keydown',key);removeEventListener('resize',place);setTimeout(()=>box.remove(),650);try{localStorage.setItem(KEY,'1')}catch{}};
const key=e=>{if(e.key==='Escape')close()};
const tick=now=>{if(done)return;start=start||now;const t=(now-start)/LEN;draw(Math.min(t,1));if(t>1.12)close();else requestAnimationFrame(tick)};
box.lastChild.onclick=close;addEventListener('keydown',key);addEventListener('resize',place);
place();box.lastChild.focus({preventScroll:true});requestAnimationFrame(tick);
};
let seen=false;try{seen=!!localStorage.getItem(KEY)}catch{}
// not for repeat visits, direct links to a lesson, or people who asked for less motion
if(!seen&&(!location.hash||location.hash==='#top')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)show();
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#replay')){e.preventDefault();show()}});
}
