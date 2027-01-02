// Sounds for the two tanker scenes, made in the browser. Space is silent: this is what the tanker's own metal would carry.
// The unfolding scene (site/unfold.html) has its own sounds and shares the same on/off choice.
const SFX=(()=>{let c=null,out,buf,on=true,quiet=0,loops;const read=()=>{try{on=localStorage.getItem('webb-sound')!=='off'}catch{}};read();
const start=()=>{read();show();if(!on)return;if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();out=c.createGain();out.connect(c.createDynamicsCompressor()).connect(c.destination);
buf=c.createBuffer(1,c.sampleRate*3,c.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
const end=(n,type,f,q)=>{const b=c.createBiquadFilter(),g=c.createGain();b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;n.connect(b).connect(g).connect(out);n.start();return g.gain},
noise=(type,f,q)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;return end(s,type,f,q)},tone=(type,f,lp)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;return end(o,'lowpass',lp,.7)};
// each loop: its parts and how loud each one is
loops={motor:[[tone('sawtooth',92,420),.1],[tone('triangle',510,1400),.02],[noise('bandpass',900,3),.05]],flow:[[noise('bandpass',520,.8),.16],[tone('sine',62,200),.12]],hiss:[[noise('bandpass',5200,.6),.09]],burn:[[noise('lowpass',300,.6),.75],[tone('sine',41,120),.2]]}}
if(c.state==='suspended')c.resume()};
// a knock: a falling tone with a short scrape on top
const knock=(f,len,vol,bright)=>{const t=c.currentTime,o=c.createOscillator(),g=c.createGain(),s=c.createBufferSource(),b=c.createBiquadFilter(),h=c.createGain();
o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len);
s.buffer=buf;b.type='bandpass';b.frequency.value=bright;b.Q.value=2;h.gain.setValueAtTime(vol*.8,t);h.gain.exponentialRampToValueAtTime(.001,t+len*.35);s.connect(b).connect(h).connect(out);s.start(t,Math.random()*2);s.stop(t+len)},
jet=vol=>{const t=c.currentTime,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;b.type='bandpass';b.frequency.value=700;b.Q.value=.5;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+.12);g.gain.exponentialRampToValueAtTime(.001,t+.34);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*2);s.stop(t+.36);knock(120,.09,vol*.5,1800)};
const HIT={jet:()=>jet(.22),brake:()=>jet(.4),click:()=>knock(260,.07,.16,2600),snip:()=>knock(420,.05,.16,4200),plug:()=>knock(150,.28,.4,1500),clamp:()=>{knock(95,.6,.6,700);setTimeout(()=>knock(150,.3,.35,1700),90)},touch:()=>knock(62,.9,.55,300),spring:()=>{knock(210,.5,.35,900);setTimeout(()=>knock(70,.7,.4,350),60)},bang:()=>{knock(70,1.1,.6,420);setTimeout(()=>knock(64,1,.45,380),110)}};
const puffs=(a,b,n,s)=>[...Array(n)].map((_,i)=>[a+(b-a)*i/n,s]),all=(s,...t)=>t.map(x=>[x,s]);
// single sounds [time, sound] and loops [from, to, loop, loudness]. Times match make() in tank.js: change both together
const gate=[1,2,3].flatMap(n=>{const at=f=>5+(n+f*.69)/4;return[...puffs(at(.04),at(.25),3,'jet'),...puffs(at(.7),at(.96),4,'brake')]}),
S={dock3:[[...puffs(.05,.25,3,'jet'),...puffs(.34,.6,4,'brake'),[1.04,'jet'],[1.94,'touch'],[2.9,'clamp'],...all('click',3.03,3.28,3.34,3.56,3.62,3.79,3.93,3.98,4.19,5.95,6.86,7.09,7.94,8.395,8.5,8.72,8.78,8.98),...all('snip',3.42,3.48),...all('plug',4.62,6.52,7.3,8.235),[9.03,'spring'],...puffs(9.58,9.86,4,'brake')],
[[2.1,2.88,'motor',.9],[3.68,3.73,'motor',1],[3.82,3.87,'motor',1],[4.28,4.5,'motor',.45],[4.64,5,'hiss',.4],[5.05,5.95,'flow',1],[6.06,6.46,'hiss',1],[6.6,6.76,'motor',.45],[7.13,7.24,'motor',.45],[7.32,7.46,'hiss',.4],[7.48,7.94,'flow',1],[8.03,8.2,'hiss',1],[8.27,8.35,'motor',.45],[8.56,8.59,'motor',.7],[8.62,8.65,'motor',.7]]],
ship3:[[[.03,'bang'],[.43,'spring'],...all('click',1.24,1.48),[1.72,'plug'],[2.35,'plug'],...puffs(4.3,4.6,4,'jet'),...gate],
[[1.02,1.7,'motor',.9],[1.72,2,'motor',.4],[2.02,2.33,'motor',.6],[2.4,2.98,'motor',.5],[3.1,3.36,'burn',1],[3.62,3.66,'burn',.6],[3.8,3.83,'burn',.6]]]};
const hush=()=>{for(const n in loops)for(const[g]of loops[n])g.setTargetAtTime(0,c.currentTime,.05)},bs=[],show=()=>bs.forEach(b=>{b.textContent='Sound: '+(on?'on':'off');b.setAttribute('aria-pressed',on)});
return{start,button:b=>{bs.push(b);show();b.onclick=()=>{on=!on;try{localStorage.setItem('webb-sound',on?'on':'off')}catch{}show();if(on)start();else c&&c.suspend()}},
// the scene moved from time a to b. Jumps and moves backwards stay silent
step:(id,a,b)=>{if(!on||!c||c.state!=='running'||b<=a||b-a>.12)return;const[H,L]=S[id],t=c.currentTime;
for(const[x,s]of H)if(a<x&&x<=b)HIT[s]();
for(const n in loops){const v=Math.max(0,...L.map(([p,q,l,k])=>l===n&&b>=p&&b<q?k:0));for(const[g,k]of loops[n])g.setTargetAtTime(k*v,t,.06)}
clearTimeout(quiet);quiet=setTimeout(hush,160)}}})();
