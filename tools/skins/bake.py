"""Paints the skin of one body plan. bake.py PLAN Kind "what it is, in words" [seed] [strength]
1 draws the game's own body from the side, twice: whole, and without its legs (for the flank the thigh hides)
2 has the picture model (Z-Image Turbo, port 8288) paint skin over each drawing, lightly enough that the outline stays
3 lays the painted pictures back onto the body's flat layout -> game/skins/p-PLAN.webp (red: grey detail, green: height of the bumps)"""
import sys,json,base64,io,pathlib,numpy as np,cv2
from PIL import Image
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from shot import Game
import tiles
SKINS={'scale':'Its skin is like that of a big monitor lizard or an ostrich leg: thousands of tiny plain rounded scales of one even size, side by side, with fine wrinkles running through them.',
'croc':'Its skin is like a crocodile\'s: rows of raised horny scales and scutes, smaller rounded scales between them and on the legs, deep creases.',
'hide':'Its skin is bare thick hide like an elephant\'s or a rhinoceros\'s: a dense net of wrinkles, cracks and leathery folds, no hair and no scales.',
'fur':'It is covered all over in short dense coarse fur, like an otter or a badger, the hairs lying back along the body.',
'slick':'Its skin is smooth, wet and slightly slimy like a giant salamander\'s, with small warts, pores and soft wrinkles, no scales.',
'fish':'Its body is covered in neat rows of small overlapping fish scales, each one distinct.'}
COLOUR={'fur':'Every hair is the same plain dull grey-brown.','hide':'The same plain dull grey all over.','slick':'The same plain dull grey-olive all over.'}
# body plan: the kind that is drawn, what it is in words, and which skin it wears (the same choice the game makes in hideOf)
PLANS={'thero':('Coelophysis','Coelophysis, a slim two-legged early meat-eating dinosaur','scale'),'sauro':('Plateosaurus','Plateosaurus, a long-necked early dinosaur','scale'),'saurq':('Riojasaurus','Riojasaurus, a heavy four-legged long-necked early sauropod dinosaur','scale'),
'raui':('Postosuchus','Postosuchus, a big land-living relative of crocodiles that walked on upright legs','croc'),'rauiq':('Fasolasuchus','Fasolasuchus, a huge land-living relative of crocodiles that walked on four upright legs','croc'),'popo':('Poposaurus','Poposaurus, a two-legged land-living relative of crocodiles','scale'),
'aeto':('Desmatosuchus','Desmatosuchus, an aetosaur: a low, wide plant-eating relative of crocodiles armoured with bony plates','croc'),'cursor':('Hesperosuchus','Hesperosuchus, a small slender long-legged running relative of crocodiles','scale'),'lizard':('Trilophosaurus','Trilophosaurus, a lizard-like reptile','scale'),
'phyto':('Machaeroprosopus','phytosaur, a crocodile-like river reptile with a long narrow snout','croc'),'drep':('Drepanosaurus','Drepanosaurus, a small chameleon-like climbing reptile','scale'),'turtle':('Proganochelys','Proganochelys, an early turtle with a domed shell','croc'),'glider':('Kuehneosaurus','Kuehneosaurus, a small gliding lizard-like reptile','scale'),
'ptero':('Eudimorphodon','Eudimorphodon, a small early pterosaur, standing with folded wings','fur'),'dicyno':('Placerias','Placerias, a dicynodont: a hippo-sized beaked and tusked plant-eater','hide'),'cyno':('Scalenodontoides','cynodont, a stocky badger-like relative of the first mammals','fur'),
'amph':('Metoposaurus','Metoposaurus, a giant flat-headed salamander-like amphibian','slick'),'ichthy':('Shonisaurus','Shonisaurus, an ichthyosaur: a whale-sized dolphin-shaped sea reptile','slick'),'plesio':('Rhaeticosaurus','small plesiosaur, a long-necked sea reptile with four flippers','slick'),'placod':('Psephoderma','Psephoderma, a placodont: a turtle-like armoured sea reptile','slick'),'fish':('Birgeria','Birgeria, a large predatory ray-finned fish','fish')}
KIND={k:v[2] for k,v in PLANS.items()}
R=pathlib.Path(__file__).resolve().parent.parent;W=R/'work'/'bake';W.mkdir(parents=True,exist_ok=True)
JS=r'''async([name,PW,PH])=>{const P=window.P,T=P.T,R=P.R,row=P.BIG.find(r=>r[0]===name),pl=P.planOf(row),g=P.bodyGeo(row,0),src=P.hideOf(row,pl);
 for(let i=0;i<60&&src.map.isDataTexture;i++)await new Promise(r=>setTimeout(r,100));
 const m=src.clone();m.clippingPlanes=null;m.onBeforeCompile=src.onBeforeCompile;m.vertexColors=false;m.color.set('#8b8f74');   // one plain colour, so the model isn't led into spots and stripes; no paintU: the drawing is of the plain skin
 const legB=new Set(pl.legs.flatMap(l=>l.ix)),si=g.attributes.skinIndex,ix=g.index.array,body=[];for(let i=0;i<ix.length;i+=3)if(!legB.has(si.getX(ix[i])))body.push(ix[i],ix[i+1],ix[i+2]);
 const g2=g.clone();g2.setIndex(body);g.computeBoundingBox();const B=g.boundingBox,cx=(B.min.x+B.max.x)/2,cy=(B.min.y+B.max.y)/2,sc=Math.max((B.max.x-B.min.x)/PW,(B.max.y-B.min.y)/PH)*1.06,hw=sc*PW/2,hh=sc*PH/2;
 const cam=new T.OrthographicCamera(-hw,hw,hh,-hh,.01,50);cam.position.set(cx,cy,10);cam.lookAt(cx,cy,0);
 R.setAnimationLoop(null);R.setPixelRatio(1);R.setSize(PW,PH,false);R.toneMappingExposure=1.15;const out=[];
 for(const G of[g,g2]){const s=new T.Scene;s.background=new T.Color('#8f9a8c');s.environment=P.S.environment;s.environmentIntensity=1.1;s.add(new T.Mesh(G,m),new T.HemisphereLight('#f0f0f0','#c8c0b0',2.6));const k=new T.DirectionalLight('#fff',1.2);k.position.set(cx+2,cy+6,10);k.target.position.set(cx,cy,0);s.add(k,k.target);R.setViewport(0,0,PW,PH);R.render(s,cam);out.push(R.domElement.toDataURL('image/png'))}
 const A=n=>Array.from(g.attributes[n].array,v=>+v.toFixed(5));
 return{pics:out,pos:A('position'),nor:A('normal'),pu:A('pu'),ix:Array.from(ix),legs:[...legB],si:Array.from(si.array),view:[cx-hw,cy+hh,sc]}}'''
def raster(tri2,attr,size):
  """tri2: n,3,2 corners in pixels; attr: n,3,k values at the corners -> size[1],size[0],k picture of values, and which triangle"""
  Wd,Ht=size;out=np.full((Ht,Wd,attr.shape[2]),np.nan,np.float32);zb=np.full((Ht,Wd),-1e9,np.float32)
  for t in range(len(tri2)):
    (x0,y0),(x1,y1),(x2,y2)=tri2[t];a=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
    if abs(a)<1e-9:continue
    xa=max(0,int(np.floor(min(x0,x1,x2))));xb=min(Wd-1,int(np.ceil(max(x0,x1,x2))));ya=max(0,int(np.floor(min(y0,y1,y2))));yb=min(Ht-1,int(np.ceil(max(y0,y1,y2))))
    if xb<xa or yb<ya:continue
    X,Y=np.meshgrid(np.arange(xa,xb+1)+.5,np.arange(ya,yb+1)+.5);w1=((X-x0)*(y2-y0)-(x2-x0)*(Y-y0))/a;w2=((x1-x0)*(Y-y0)-(X-x0)*(y1-y0))/a;w0=1-w1-w2;e=-.02;ok=(w0>=e)&(w1>=e)&(w2>=e)
    if not ok.any():continue
    v=w0[...,None]*attr[t,0]+w1[...,None]*attr[t,1]+w2[...,None]*attr[t,2];z=v[...,0];o=out[ya:yb+1,xa:xb+1];zz=zb[ya:yb+1,xa:xb+1];ok&=z>zz;o[ok]=v[ok];zz[ok]=z[ok]
  return out
def detail(pic,mask,s):
  """grey detail of a painted picture with the slow light and dark taken out; 1 is plain"""
  g=cv2.cvtColor(pic,cv2.COLOR_BGR2GRAY).astype(np.float32)/255+.02;m=mask.astype(np.float32);lo=cv2.GaussianBlur(g*m,(0,0),s)/np.maximum(cv2.GaussianBlur(m,(0,0),s),1e-3);return g/np.maximum(lo,.02)
def finer(pic,text,seed,strength=.3,t=1024,step=704):
  """twice the size, then painted again a square at a time, so there are real scales and creases where the first pass had room only for blobs"""
  big=pic.resize((pic.size[0]*2,pic.size[1]*2),Image.LANCZOS);a=np.asarray(big).astype(np.float32);bg=a[:8,:8].reshape(-1,3).mean(0);acc=np.zeros_like(a);wt=np.zeros(a.shape[:2],np.float32)
  r=np.minimum(np.arange(t)+1,t-np.arange(t))/(t-step);f=np.clip(np.minimum.outer(r,r),0,1).astype(np.float32);full=Image.new('L',(t,t),255)
  for y in range(0,a.shape[0]-t+1,step if a.shape[0]>t else 1):
    for x in list(range(0,a.shape[1]-t,step))+[a.shape[1]-t]:
      c=a[y:y+t,x:x+t]
      if (np.abs(c-bg).sum(2)>40).mean()<.02:continue
      q=np.asarray(tiles.redo(text,Image.fromarray(c.astype(np.uint8)),full,seed,denoise=strength,steps=8)).astype(np.float32);acc[y:y+t,x:x+t]+=q*f[...,None];wt[y:y+t,x:x+t]+=f
  out=np.where(wt[...,None]>0,acc/np.maximum(wt,1e-6)[...,None],a);return Image.fromarray(out.astype(np.uint8))
RAW={'scale':'scale-2.png','croc':'croc-0.png','hide':'hide-1.png','fur':'fur-0.png','slick':'slick-1.png','fish':'fish-0.png'}
def grained(pic,kind,size=300,amp=1.1):
  """lays the fine grain of the skin over the plain drawing first. Given a smooth body the model invents blobs and rings; given scales it turns them into a proper hide"""
  im=np.asarray(pic).astype(np.float32);g=cv2.imread(str(R/'work'/'tiles'/RAW[kind]),0).astype(np.float32)/255;g=cv2.resize(g,(size,size),interpolation=cv2.INTER_AREA);g=g/cv2.GaussianBlur(g,(0,0),size/18)
  g=np.tile(g,(im.shape[0]//size+1,im.shape[1]//size+1))[:im.shape[0],:im.shape[1]];bg=im[:8,:8].reshape(-1,3).mean(0);m=(np.abs(im-bg).sum(2)>25)[...,None]
  return Image.fromarray(np.where(m,np.clip(im*(1+(g[...,None]-1)*amp),0,255),im).astype(np.uint8))
def bake(plan,kind,words,seed=5,strength=.5,PW=2048,PH=1024,S=1024,only=False):
  SKIN=SKINS[KIND.get(plan,'scale')];COL=COLOUR.get(KIND.get(plan,'scale'),'Every scale is the same plain dull grey-olive colour as its neighbours.')
  with Game(str(R/'game'),px=64) as G:d=G.g.evaluate(JS,[kind,PW,PH])
  pics=[Image.open(io.BytesIO(base64.b64decode(p.split(',')[1]))).convert('RGB') for p in d['pics']]
  T=(f'Photorealistic wildlife photograph of a living {words}, exact side view, sharp focus. {SKIN} '
     'Natural folds and creases of skin at the neck, shoulders, elbows, knees and under the belly, muscles showing faintly under the skin, mouth closed, small natural eye, nostril. '
     '{COL} Flat even lighting, no shadows, plain grey-green background.')
  full=Image.new('L',pics[0].size,255);painted=[]
  import os
  for i,p in enumerate(pics):
    if os.environ.get('REUSE'):painted.append(cv2.imread(str(W/f'{plan}-paint{i}.png')));continue
    p.save(W/f'{plan}-draw{i}.png');q=tiles.redo(T if i==0 else T.replace('living','living legless resting'),grained(p,KIND.get(plan,'scale')),full,seed,denoise=strength,steps=10);q=finer(q,f'Close-up wildlife photograph of part of a living {words}, sharp focus. {SKIN} {COL} Flat even lighting, no shadows, plain grey-green background.',seed);q.save(W/f'{plan}-paint{i}.png');painted.append(cv2.cvtColor(np.asarray(q),cv2.COLOR_RGB2BGR))
  if only:return
  pos=np.array(d['pos'],np.float32).reshape(-1,3);nor=np.array(d['nor'],np.float32).reshape(-1,3);pu=np.array(d['pu'],np.float32).reshape(-1,2);ix=np.array(d['ix']).reshape(-1,3);legs=set(d['legs']);b0=np.array(d['si']).reshape(-1,4)[:,0]
  x0,y0,sc=d['view'];sc/=2;PW*=2;PH*=2;isleg=np.isin(b0,list(legs));right=isleg&(pu[:,0]>.5);mp=pos.copy();mn=nor.copy();mp[right,2]*=-1;mn[right,2]*=-1   # the far legs are painted as mirror images of the near ones
  px=np.stack([(pos[:,0]-x0)/sc,(y0-pos[:,1])/sc],1)
  # what the camera sees at each pixel: depth and whether it is a leg
  seen=raster(px[ix],np.stack([pos[:,2],isleg.astype(np.float32)],1)[ix],(PW,PH));sz=seen[...,0];sleg=np.nan_to_num(seen[...,1])>.5;mask=~np.isnan(sz)
  # each point of the flat layout: where it is on the body. Body triangles on the far side are left out, as the layout is folded
  tl=isleg[ix[:,0]];keep=tl|(pos[ix,2].mean(1)>=-1e-4);uvp=np.stack([pu[:,0]*S,(1-pu[:,1])*S],1);at=np.concatenate([np.ones((len(pos),1),np.float32),mp,mn,isleg[:,None].astype(np.float32)],1)
  lay=raster(uvp[ix[keep]],at[ix[keep]],(S,S));have=~np.isnan(lay[...,0]);lay=np.nan_to_num(lay);X=((lay[...,1]-x0)/sc).astype(np.float32);Y=((y0-lay[...,2])/sc).astype(np.float32);leg=lay[...,7]>.5;nz=lay[...,6]
  s=PW/100;D=[detail(painted[0],mask,s),detail(painted[1],mask,s)];Hh=[detail(painted[0],mask,PW/500),detail(painted[1],mask,PW/500)];smp=lambda a:cv2.remap(a.astype(np.float32),X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
  d0,d1=smp(D[0]),smp(D[1]);vis_leg=smp(sleg.astype(np.float32));inside=smp(cv2.erode(mask.astype(np.uint8),np.ones((5,5),np.uint8)))>.99
  h0,h1=smp(Hh[0]),smp(Hh[1]);hgt=np.where(leg,h0,h0*(1-vis_leg)+h1*vis_leg);det=np.where(leg,d0,d0*(1-vis_leg)+d1*vis_leg)            # a leg takes the whole animal's picture; the body takes the legless one wherever a leg is in the way
  w=np.clip((np.abs(nz)-.12)/.3,0,1);w=w*w*(3-2*w);w*=have&inside&np.where(leg,vis_leg>.5,True)   # skin seen edge-on is smeared, so it fades to plain
  det=1+(np.clip(det,.72,1.3)-1)*w;red=np.clip(.66*det**.9,0,1);h=1+(np.clip(cv2.GaussianBlur(hgt,(0,0),.7),.7,1.3)-1)*w;grn=np.clip(.5+(h-1)*1.25,0,1)
  out=np.stack([np.full_like(red,.5),grn,red],-1);cv2.imwrite(str(R/'game'/'skins'/f'p-{plan}.webp'),(out*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82]);cv2.imwrite(str(W/f'{plan}-layout.png'),(red*255).astype(np.uint8))
  print(plan,'painted',(R/'game'/'skins'/f'p-{plan}.webp').stat().st_size//1024,'KB, covered',round(float((w>.5).mean()),2))
if __name__=='__main__':
  for plan in sys.argv[1:] or PLANS:
    try:bake(plan,PLANS[plan][0],PLANS[plan][1],11,.45)
    except Exception as e:import traceback;traceback.print_exc();print(plan,'FAILED',e,flush=True)
