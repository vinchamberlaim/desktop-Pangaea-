"""Draws creatures from the game without opening a window. shot.py GAME_DIR OUT.png Name[,Name] [zoom] [yaw]"""
import base64,glob,os,pathlib,threading,functools,sys,http.server as h
from playwright.sync_api import sync_playwright
class Quiet(h.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
JS=r'''async([names,zoom,yaw,px,part])=>{const P=window.P,T=await import('three').catch(()=>null);const R=P.R,b0=P.beasts[0];const M=b0.mesh.constructor,out=[];
 const T3={Scene:P.S.constructor,V:b0.root.position.constructor};
 for(const n of names){const row=P.BIG.find(r=>r[0]===n);if(!row){out.push(null);continue}
  const src=P.hideOf(row,P.planOf(row)),g=P.bodyGeo(row,0);for(let i=0;i<60&&(src.map.isDataTexture||(window.PAINT!==0&&src.paintU.value.isDataTexture&&P.PAINTED.split(' ').includes(row[1])));i++)await new Promise(r=>setTimeout(r,100));const m=src.clone();m.paintU=src.paintU;m.clippingPlanes=null;m.onBeforeCompile=src.onBeforeCompile;
  const s=new P.S.constructor;s.background=new b0.mesh.material.color.constructor('#8f9a8c');s.environment=P.S.environment;s.environmentIntensity=.8;
  const Mesh=Object.getPrototypeOf(M.prototype).constructor,o=new Mesh(g,m);s.add(o);
  const sun=P.S.children.find(c=>c.isDirectionalLight),key=sun.clone();key.castShadow=false;key.intensity=3;key.color.set('#fff0d8');s.add(key);const hem=P.S.children.find(c=>c.isHemisphereLight);if(hem){const h2=hem.clone();h2.intensity=1.7;s.add(h2)}
  g.computeBoundingBox();const B=g.boundingBox,V=b0.root.position.constructor,mid=B.getCenter(new V),z=B.getSize(new V);
  const c=P.cam.clone();c.fov=22;c.aspect=1;let d=Math.max(z.y,z.x)*.56/Math.tan(11*Math.PI/180)+z.z/2;
  if(part==='head'){const p=g.attributes.position;let bx=-1e9,by=0;for(let i=0;i<p.count;i++)if(p.getX(i)>bx){bx=p.getX(i);by=p.getY(i)}mid.set(bx-z.x*.06,by,0)}
  if(part==='hip'){mid.set(mid.x-z.x*.02,mid.y,0)}
  d/=zoom;c.near=d*.02;c.far=d*6;c.position.set(mid.x+Math.sin(yaw)*d,mid.y+.1*d,mid.z+Math.cos(yaw)*d);c.lookAt(mid);c.updateProjectionMatrix();
  key.position.set(mid.x+d,mid.y+d,mid.z+d);key.target.position.copy(mid);s.add(key.target);
  const ex=R.toneMappingExposure,pr=R.getPixelRatio();R.setAnimationLoop(null);R.setPixelRatio(1);R.setSize(px,px,false);R.toneMappingExposure=1.15;R.setViewport(0,0,px,px);R.render(s,c);out.push(R.domElement.toDataURL('image/png'));R.toneMappingExposure=ex;m.dispose()}
 return out}'''
class Game:
  def __init__(s,root,px=1024):s.root=root;s.px=px
  def __enter__(s):
    s.web=h.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=s.root));threading.Thread(target=s.web.serve_forever,daemon=True).start()
    s.p=sync_playwright().start();x=sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell')))[-1]
    s.b=s.p.chromium.launch(executable_path=x,args=['--use-gl=angle','--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']);s.g=s.b.new_page(viewport=dict(width=s.px,height=s.px),bypass_csp=True);s.said=[]
    s.g.on('console',lambda m:s.said.append(m.text) if m.type in('error','warning') else None);s.g.on('pageerror',lambda e:s.said.append(str(e)))
    s.g.goto(f'http://localhost:{s.web.server_port}/index.html')
    try:s.g.wait_for_function('()=>window.P&&window.P.beasts&&window.P.beasts.length',timeout=90000)
    except Exception:print(s.said[-10:]);raise
    return s
  def shots(s,names,zoom=1,yaw=.45,part=''):return [base64.b64decode(d.split(',')[1]) if d else None for d in s.g.evaluate(JS,[names,zoom,yaw,s.px,part])]
  def __exit__(s,*a):s.b.close();s.p.stop();s.web.shutdown()
if __name__=='__main__':
  root,to,names=sys.argv[1:4];zoom=float(sys.argv[4]) if len(sys.argv)>4 else 1;yaw=float(sys.argv[5]) if len(sys.argv)>5 else .45;part=sys.argv[6] if len(sys.argv)>6 else ''
  with Game(root) as g:
    for n,d in zip(names.split(','),g.shots(names.split(','),zoom,yaw,part)):
      pathlib.Path(to.replace('NAME',n)).write_bytes(d)
    print(g.said[-5:])
