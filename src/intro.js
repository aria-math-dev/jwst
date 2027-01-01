// First-visit intro: scattered dots gather into the name, with parts of Webb drifting in at the sides.
{
const KEY='webb-intro-seen',LEN=5200,GOLD='#ffd978',EDGE='#9fc2ff',TAU=Math.PI*2;
const clamp=x=>x<0?0:x>1?1:x,smooth=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)},rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const show=()=>{
if(document.getElementById('intro'))return;
const box=document.createElement('div');box.id='intro';box.setAttribute('role','dialog');box.setAttribute('aria-label','Webb, Refuelled. Introduction.');
box.style.cssText='position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 45%,#0b1730,#03070f 70%);transition:opacity .6s';
box.innerHTML='<canvas aria-hidden="true" style="display:block;width:100%;height:100%"></canvas><button type="button" style="position:absolute;right:18px;bottom:18px;background:none;color:#dfe9f6;border:1px solid #ffffff55;border-radius:99px;padding:9px 20px;font:600 14px sans-serif;cursor:pointer">Skip</button>';
box.tabIndex=-1;box.style.outline='none';document.body.appendChild(box);
const root=document.documentElement,before=root.style.overflow;root.style.overflow='hidden';
const cv=box.firstChild,c=cv.getContext('2d');let W,H,dots=[],start=0,done=false;
const line=(pts,col=EDGE,w=1.5,close,fill)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}};
const hex=r=>[0,1,2,3,4,5].map(i=>[r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)]);
const grad=(x0,y0,x1,y1,...stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g};
const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const GOLDFILL=r=>grad(-r,-r,r,r,'#fff0bd','#e0ae45','#a8741f','#f4d47e');
// each part is drawn around (0,0), about 130 wide; s is the time in seconds
const PARTS=[
['mirror segment',.13,.2,s=>{line(hex(54),'#6d5420',3,1,'#2a2413');line(hex(47),'#fff3c4',1.5,1,GOLDFILL(47));
c.save();line(hex(47),null,0,1);c.clip();const x=-110+(s*70)%260;line([[x,-60],[x+18,-60],[x-22,60],[x-40,60]],null,0,1,'#ffffff66');c.restore();
[0,2,4].forEach(i=>dot(...hex(30)[i],2.5,'#5a4314'))}],
['sunshield',.15,.52,s=>{for(let i=4;i>=0;i--){const y=i*10-20+Math.sin(s*2+i*.7)*1.5,w=72-(4-i)*3;line([[-w,y],[-18,y-20],[34,y-16],[w,y+2],[14,y+19],[-36,y+14]],'#f1dcff',1,1,grad(-w,y-20,w,y+20,`hsl(${286-i*12},62%,${78-i*5}%)`,`hsl(${262-i*10},50%,${44-i*3}%)`))}}],
['solar panel',.12,.83,s=>{line([[0,-40],[0,40]],'#c9d6ee',4);for(let k=0;k<5;k++){const x=-66+k*27;line([[x,-30],[x+24,-30],[x+24,30],[x,30]],'#cfe0ff',1.2,1,grad(x,-30,x+24,30,'#4f86e0','#17336b'));for(let j=1;j<4;j++)line([[x,-30+j*15],[x+24,-30+j*15]],'#a9c4ff66',1);line([[x+12,-30],[x+12,30]],'#a9c4ff66',1)}
const g=(s*.6)%1;c.globalAlpha*=1-g;dot(-66+g*132,-30+g*60,4,'#fff')}],
['secondary mirror',.86,.18,s=>{[[-48,48],[0,52],[48,48]].forEach(p=>line([p,[0,-34]],'#aebbd6',3.5));line([[-52,48],[52,48]],'#7888a8',5);
c.save();c.translate(0,-36);line(hex(19),'#fff3c4',1.5,1,GOLDFILL(19));c.restore();
for(let i=0;i<3;i++){const g=(s*.9+i/3)%1;dot((i-1)*46*(1-g),44-78*g,2.5,'#ffe9a8')}}],
['antenna',.86,.5,s=>{line([[-16,48],[0,22],[16,48]],'#aebbd6',3);line([[0,22],[0,8]],'#aebbd6',4);
c.save();c.translate(0,2);c.rotate(-.45);c.beginPath();c.ellipse(0,0,44,19,0,0,Math.PI);c.fillStyle=grad(-44,0,44,19,'#eef4ff','#7f93bd');c.fill();c.beginPath();c.ellipse(0,0,44,9,0,0,TAU);c.fillStyle='#31456e';c.fill();c.strokeStyle='#dfe9ff';c.lineWidth=1.5;c.stroke();line([[0,2],[0,-30]],'#dfe9ff',2);dot(0,-32,4,GOLD);
for(let i=0;i<3;i++){const g=(s*.8+i/3)%1;c.beginPath();c.arc(0,-32,8+g*30,1.2*Math.PI,1.8*Math.PI);c.strokeStyle=`rgba(159,194,255,${1-g})`;c.stroke()}c.restore()}],
['thruster',.87,.81,s=>{line([[-26,-46],[26,-46],[26,-16],[-26,-16]],'#dfe9ff',1.5,1,grad(-26,0,26,0,'#6d7fa6','#e6edfb','#5b6c93'));line([[-12,-16],[12,-16],[30,18],[-30,18]],'#ffd0bd',1.5,1,grad(-30,0,30,0,'#7a3b2a','#e59a72','#6a3022'));
const f=26+7*Math.sin(s*31)+4*Math.sin(s*47);[[26,f+16,'#ff7a3d88'],[17,f+4,'#ffb347cc'],[8,f-9,'#fff3c4']].forEach(([w,l,col])=>line([[-w,19],[w,19],[0,19+l]],null,0,1,col))}]];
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
dots.forEach(([x,y,sx,sy,lag,r])=>{const p=smooth(t,.08+lag,.5+lag);c.globalAlpha=.25+.75*p;const shine=Math.max(0,1-Math.abs(x+(y-H*.54)*.6-(W*.18+W*.64*clamp((t-.68)/.24)))/34);c.fillStyle=p<=.97?'#cfe0ff':shine>.45&&t<.93?'#fff':GOLD;c.beginPath();c.arc(sx+(x-sx)*p,sy+(y-sy)*p,r*(1+.35*shine*(t>.68&&t<.93)),0,TAU);c.fill()});
// small mirror above the name, one hexagon at a time
const top=H*.54-Math.min(W*(W<700?.86:.5),620)*.21-62,R=Math.max(7,Math.min(12,W/55));let n=0;
for(let q=-2;q<3;q++)for(let r=-2;r<3;r++){const ring=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));if(!ring||ring>2)continue;const a=smooth(t,.3+n*.018,.4+n*.018);n++;c.globalAlpha=a;c.save();c.translate(W/2+1.5*q*R,top+Math.sqrt(3)*(r+q/2)*R-(1-a)*30);line(hex(R*.92),GOLD,1,1,'#ffd978aa');c.restore()}
const narrow=W<700,size=narrow?Math.min(.72,H/1100):Math.min(1.3,W/1050,H/560);
PARTS.forEach(([name,px,py,art],i)=>{const a=smooth(t,.1+i*.055,.38+i*.055),left=px<.5;
// on a phone the parts sit in two rows, above and below the name
const x=narrow?W*(.18+.32*(i%3)):W*px,y=narrow?(left?H*.14:H*.81):H*py,X=x+(narrow?0:(left?-1:1)*180*(1-a)),Y=y+(narrow?(left?-1:1)*100*(1-a):0)+Math.sin(t*6+i*2)*5;
const halo=c.createRadialGradient(X,Y,0,X,Y,100*size);halo.addColorStop(0,'#3d6fd055');halo.addColorStop(1,'#3d6fd000');c.globalAlpha=a;dot(X,Y,100*size,halo);
c.save();c.translate(X,Y);c.scale(size,size);c.rotate(Math.sin(t*3+i)*.06);art(t*LEN/1000);c.restore();
c.globalAlpha=a;c.fillStyle='#d6e4ff';c.font=`600 ${narrow?12:15}px sans-serif`;c.textAlign='center';c.fillText(name,X,Y+66*size+14)});
c.globalAlpha=smooth(t,.68,.82);c.fillStyle='#dfe9f6';c.textAlign='center';c.font=`${Math.max(13,Math.min(18,W/26))}px sans-serif`;
c.fillText('Could we refuel the Webb telescope?',W/2,H*.54+Math.min(W*(W<700?.86:.5),620)*.21+38);c.globalAlpha=1;
};
const close=()=>{if(done)return;done=true;root.style.overflow=before;box.style.opacity=0;box.style.pointerEvents='none';removeEventListener('keydown',key);removeEventListener('resize',place);setTimeout(()=>box.remove(),650);try{localStorage.setItem(KEY,'1')}catch{}};
const key=e=>{if(e.key==='Escape')close()};
const tick=now=>{if(done)return;start=start||now;const t=(now-start)/LEN;draw(Math.min(t,1));if(t>1.12)close();else requestAnimationFrame(tick)};
box.lastChild.onclick=close;addEventListener('keydown',key);addEventListener('resize',place);
place();box.focus({preventScroll:true});requestAnimationFrame(tick);
};
let seen=false;try{seen=!!localStorage.getItem(KEY)}catch{}
// not for repeat visits, direct links to a lesson, or people who asked for less motion
if(!seen&&(!location.hash||location.hash==='#top')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)show();
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#replay')){e.preventDefault();show()}});
}
