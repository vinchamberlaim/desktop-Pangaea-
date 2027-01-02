"""walk.py Name out.png : four moments of one living animal of that kind in the game, moving, seen close from the side"""
import sys,io,base64,pathlib;sys.path.insert(0,str(pathlib.Path(__file__).parent))
from shot import Game
from PIL import Image
R=pathlib.Path(__file__).resolve().parent.parent
JS=r'''async([name,px,n])=>{const P=window.P,T=P.T,R=P.R,b=P.beasts.find(b=>b.row[0]===name&&b.root.parent)||P.beasts.find(b=>b.row[0]===name&&!b.dead);if(!b)return[];b.away=false;b.root.visible=b.mesh.visible=true;
 const src=b.mesh.material;for(let i=0;i<80&&(src.map.isDataTexture||src.paintU.value.isDataTexture);i++)await new Promise(r=>setTimeout(r,100));
 R.setAnimationLoop(null);b.mesh.geometry=P.bodyGeo(b.row,0,b.vr);b.lod=0;const was=b.root.parent,m0=src.clippingPlanes;src.clippingPlanes=null;src.needsUpdate=true;const out=[];
 const s=new T.Scene;s.background=new T.Color('#8f9a8c');s.environment=P.S.environment;s.environmentIntensity=.8;s.add(new T.HemisphereLight('#e6ecf0','#6a5d4a',1.7));const k=new T.DirectionalLight('#fff0d8',3);s.add(k,k.target);
 const cam=new T.PerspectiveCamera(22,1,.001,100);R.setPixelRatio(1);R.setSize(px,px,false);R.toneMappingExposure=1.15;
 for(let i=0;i<n;i++){for(let j=0;j<14;j++)P.quick(.035);s.add(b.root);b.root.updateWorldMatrix(true,true);const box=new T.Box3().setFromObject(b.root),c=box.getCenter(new T.Vector3),z=box.getSize(new T.Vector3),d=Math.max(z.x,z.y,z.z)*1.9,a=b.root.rotation.y+1.1;
  cam.position.set(c.x+Math.sin(a)*d,c.y+d*.12,c.z+Math.cos(a)*d);cam.lookAt(c);k.position.set(c.x+d,c.y+d,c.z+d);k.target.position.copy(c);R.setViewport(0,0,px,px);R.render(s,cam);out.push(R.domElement.toDataURL('image/jpeg',.9));if(was)was.add(b.root);else s.remove(b.root)}
 return out}'''
def walk(name,to,px=768,n=4):
  with Game(str(R/'game')) as g:
    a=[Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))) for d in g.g.evaluate(JS,[name,px,n])]
    if not a:print('none of',name,'alive here');return
    c=Image.new('RGB',(px*len(a),px));[c.paste(x,(i*px,0)) for i,x in enumerate(a)];c.save(to);print(g.said[-3:])
if __name__=='__main__':walk(sys.argv[1],sys.argv[2])
