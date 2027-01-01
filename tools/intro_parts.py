# Renders the six telescope parts used by the intro from the NASA model already on the site.
# Usage: python3 tools/intro_parts.py <folder holding three@0.128.0 as node_modules/three>
import asyncio,base64,io,os,sys,threading,functools,http.server
from playwright.async_api import async_playwright
from PIL import Image,ImageEnhance
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THREE_JS=os.path.join(os.path.abspath(sys.argv[1]),'node_modules/three/build/three.min.js')
src=open(ROOT+'/src/space.js').read()
def between(a,b): i=src.index(a);return src[i:src.index(b,i)]
# reuse the site's own unpacker and materials so the parts match its 3D scenes
KIT=(between('const unpack=','const webbParts=')
 +'const kit=(R)=>{const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),aniso=8;'
 +between('const wrap=','// sky:')
 +between("const PINK=",'// open edge of a sheet')
 +between('// open edge of a sheet','const webb=P=>')
 +'return{skins,edges,hem,goldEnv,env,V,foil,sheet}};')
DRAW=r"""
async()=>{
const T=THREE,R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(900,900);R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.physicallyCorrectLights=false;
const K=kit(R),parts=await unpack(await(await fetch('webb.json')).json());
await new Promise(r=>setTimeout(r,2500)); // textures
const pick=(g,m)=>parts.filter(p=>p.g===g&&(!m||p.m===m));
// split one mesh into connected pieces (vertices closer than 1 mm count as the same)
const pieces=geo=>{const p=geo.attributes.position,ix=geo.index.array,id=new Map,rep=new Int32Array(p.count);for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*200)).join();if(!id.has(k))id.set(k,i);rep[i]=id.get(k)}
 const par=new Int32Array(p.count).map((_,i)=>i),f=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};for(let t=0;t<ix.length;t+=3){par[f(rep[ix[t+1]])]=f(rep[ix[t]]);par[f(rep[ix[t+2]])]=f(rep[ix[t]])}
 const by=new Map;for(let t=0;t<ix.length;t+=3){const r=f(rep[ix[t]]);if(!by.has(r))by.set(r,[]);by.get(r).push(ix[t],ix[t+1],ix[t+2])}
 return[...by.values()].map(a=>{const q=new T.BufferGeometry();q.setAttribute('position',geo.attributes.position);q.setAttribute('normal',geo.attributes.normal);q.setIndex(a);const box=new T.Box3;const v=new T.Vector3;for(const i of a)box.expandByPoint(v.fromBufferAttribute(p,i));const s=box.getSize(new T.Vector3);return{geo:q,box,c:box.getCenter(new T.Vector3),s,area:s.x*s.y+s.y*s.z+s.x*s.z}})};
const shot=(meshes,dir)=>{const S=new T.Scene;S.environment=K.goldEnv;
 const sun=new T.DirectionalLight(0xfff6e8,1.7);sun.position.set(3,5,4);const rim=new T.DirectionalLight(0x7fa8ff,.9);rim.position.set(-5,1,-3);S.add(sun,rim,new T.AmbientLight(0x8090b0,.25));
 const g=new T.Group;meshes.forEach(([geo,m])=>g.add(new T.Mesh(geo,m)));S.add(g);
 const box=new T.Box3,v=new T.Vector3;meshes.forEach(([geo])=>{for(const i of geo.index.array)box.expandByPoint(v.fromBufferAttribute(geo.attributes.position,i))});
 const c=box.getCenter(new T.Vector3),r=box.getSize(new T.Vector3).length()/2,C=new T.PerspectiveCamera(18,1,.01,500);
 C.position.copy(c).addScaledVector(new T.Vector3(...dir).normalize(),r/Math.sin(9*Math.PI/180));C.lookAt(c);R.render(S,C);return R.domElement.toDataURL()};
const M=K.skins(),out={};
const mm=p=>[p.geo,M[p.m]||M.film];
// one side wing: three gold hexagons. A contrasty surround gives the flat mirrors their sheen
const wing=pick('wing1'),V=K.V;
const studio=K.env([[V(1,.5,.2).normalize(),6,[1.5,1.25,.9]],[V(1,-.6,.5).normalize(),14,[.5,.4,.3]],[V(.5,.1,1).normalize(),10,[2.2,2,1.6]],[V(0,1,0),1,[.35,.35,.4]],[V(0,-1,0),1,[.12,.1,.1]]]);
const gold=M.mirror.clone();gold.envMap=studio;gold.roughness=.16;
out.mirror=shot(wing.map(p=>[p.geo,p.m==='mirror'?gold:M[p.m]]),[1,.18,.42]);
const films=[];for(const p of pick('film')){const L=+p.m[4];K.edges(p.geo);const mk=(col,side)=>{const m=M.film.clone();m.onBeforeCompile=M.film.onBeforeCompile;m.customProgramCacheKey=M.film.customProgramCacheKey;m.color=new T.Color(col).convertSRGBToLinear();m.side=side;m.vertexColors=true;return m};films.push([p.geo,mk(L<3?'#dcc2ca':'#d3d4da',T.BackSide)],[p.geo,mk('#d3d4da',T.FrontSide)])}
const soft=K.env([[V(0,-1,0),1,[.85,.72,.78]],[V(.6,-.5,.6).normalize(),5,[1.4,1.25,1.3]],[V(-.8,-.3,.3).normalize(),4,[.5,.6,.9]],[V(0,1,0),1,[.5,.5,.55]],[V(.3,.7,-.6).normalize(),8,[1.2,1.2,1.3]]]);
for(const[,m]of films){m.envMap=soft;m.roughness=.34}
out.sunshield=shot(films,[.6,.62,.85]);
const sol=[];for(let k=1;k<6;k++)for(const p of pick('sol'+k)){if(p.m==='cells'){const a=p.geo.attributes.position,u=new Float32Array(a.count*2);for(let i=0;i<a.count;i++)u.set([a.getX(i)*.72,a.getZ(i)*.68],i*2);p.geo.setAttribute('uv',new T.BufferAttribute(u,2))}sol.push(mm(p))}
out.solar=shot(sol,[.35,-1,.55]);
const dish=pick('dish');out.antenna=shot(dish.map(mm),[.4,.3,-1]);
// the struts that hold the secondary mirror. The model has no gold face at their tip, so none is added
const sec=[];for(const g of['sml','smo','smi'])for(const p of pick(g))sec.push(mm(p));
out.struts=shot(sec,[.55,.3,.9]);
// one thruster bell
const noz=pieces(pick('bus','nozzle')[0].geo).sort((a,b)=>b.area-a.area);
const bell=noz.filter(q=>q.c.distanceTo(noz[0].c)<noz[0].s.length()*.6);
out.thruster=shot(bell.map(q=>[q.geo,M.nozzle]),[.9,-.25,.6]);
return{out}}
"""
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
async def main():
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(Quiet,directory=ROOT+'/site'))
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page();pg.on('console',lambda m:m.type=='error' and '404' not in m.text and print('console:',m.text[:200]))
        await pg.goto('http://127.0.0.1:8766/intro/');await pg.add_script_tag(path=THREE_JS);await pg.add_script_tag(content=KIT)
        await pg.evaluate("history.replaceState(0,'','/')")
        res=await pg.evaluate(DRAW)
        for name,url in res['out'].items():
            im=Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
            im=im.crop(im.getchannel('A').point(lambda a:255 if a>8 else 0).getbbox());im.thumbnail((360,360),Image.LANCZOS)
            lift={'solar':1.9,'struts':1.8,'sunshield':1.5}.get(name)  # dark parts vanish on the night background
            if lift:
                a=im.getchannel('A');im=ImageEnhance.Brightness(im.convert('RGB')).enhance(lift).convert('RGBA');im.putalpha(a)
            im.save(f'{ROOT}/site/intro/{name}.webp',quality=90,method=6)
        await b.close()
    srv.shutdown()
asyncio.run(main())
