"""Turns raw skin pictures into the game's repeating files. fit.py kind=variant ... -> out/skins/KIND.webp (grey detail, tinted by the animal's own colours) and KIND-n.webp (bumps)"""
import sys,pathlib,numpy as np,cv2
R=pathlib.Path(__file__).resolve().parent.parent;IN=R/'work'/'tiles';OUT=R/'out'/'skins';OUT.mkdir(parents=True,exist_ok=True)
def flat(g,s=48):
  """takes out slow changes of light and shade, keeps the detail; g is 0..1"""
  lo=cv2.GaussianBlur(g,(0,0),s,borderType=cv2.BORDER_REFLECT);d=g/np.maximum(lo,.02);sd=cv2.GaussianBlur((d-1)**2,(0,0),s*1.5)**.5;return (d-1)/np.maximum(sd,1e-3)*np.median(sd)
def cutjoin(a,o):
  """makes the left and right edges meet: the last o columns are laid over the first o, joined along the path where the two differ least"""
  H,W=a.shape[:2];L=a[:,:o];Rr=a[:,W-o:];d=(L-Rr)**2;d=cv2.GaussianBlur(d,(0,0),1.5)+1e-6;c=d.copy()
  for y in range(1,H):
    p=c[y-1];c[y]+=np.minimum(p,np.minimum(np.roll(p,1),np.roll(p,-1)))*1;c[y,0]=d[y,0]+min(p[0],p[1]);c[y,-1]=d[y,-1]+min(p[-1],p[-2])
  # the path has to end where it began, so the top and bottom edges can be joined afterwards without a step
  x=int(np.argmin(c[-1]));path=[x]
  for y in range(H-1,0,-1):
    lo=max(0,x-1);x=lo+int(np.argmin(c[y-1,lo:x+2]));path.append(x)
  path=np.array(path[::-1]);xs=np.arange(o)[None,:];m=np.clip((xs-path[:,None])/3+.5,0,1)  # 0 left of the cut: take the far edge
  out=a[:,:W-o].copy();out[:,:o]=Rr*(1-m)+L*m;return out
def seamless(g,o):
  a=cutjoin(g,o);return cutjoin(a.T.copy(),o).T.copy()
def normal(h,k):
  gx=(np.roll(h,1,1)-np.roll(h,-1,1))*k;gy=(np.roll(h,1,0)-np.roll(h,-1,0))*k;l=1/np.sqrt(gx*gx+gy*gy+1);return np.stack([(l*.5+.5),(-gy*l*.5+.5),(gx*l*.5+.5)],-1)  # BGR for cv2
def make(kind,src,size=512,amp=.16,k=2.2,turn=0,zoom=1.0):
  g=cv2.imread(str(IN/src),cv2.IMREAD_GRAYSCALE).astype(np.float32)/255
  if turn:g=np.rot90(g,turn).copy()
  if zoom!=1:n=int(1024/zoom)//2*2;g=g[:n,:n]
  f=flat(g);f=seamless(f,g.shape[0]//8);f=cv2.resize(f,(size,size),interpolation=cv2.INTER_AREA);f=f/ (f.std()+1e-6)
  det=np.clip(.66+amp*np.clip(f,-3,2.2),0,1);cv2.imwrite(str(OUT/f'{kind}.webp'),(det*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78])
  h=cv2.GaussianBlur(np.pad(f,8,mode='wrap'),(0,0),.8)[8:-8,8:-8];cv2.imwrite(str(OUT/f'{kind}-n.webp'),(normal(h,k*.25)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
  return det
if __name__=='__main__':
  sheet=[]
  for a in sys.argv[1:]:
    kind,src=a.split('=');d=make(kind,src);sheet.append(np.tile(d,(2,2)))
    print(kind,[(p.name,p.stat().st_size//1024) for p in sorted(OUT.glob(kind+'*'))])
  cv2.imwrite(str(R/'work'/'fit-sheet.jpg'),(np.hstack(sheet)*255).astype(np.uint8))
