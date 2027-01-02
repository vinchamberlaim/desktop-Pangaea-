"""Makes the repeating skin pictures with the ComfyUI on port 8288 (Z-Image Turbo). tiles.py [kind ...] -> work/tiles/KIND-N.png (raw) and KIND-N-wrap.png (edges joined)"""
import json,sys,time,io,uuid,pathlib,urllib.request as u,urllib.parse as q
import numpy as np
from PIL import Image,ImageFilter
API='http://127.0.0.1:8288';R=pathlib.Path(__file__).resolve().parent.parent;OUT=R/'work'/'tiles';OUT.mkdir(parents=True,exist_ok=True)
FLAT='Seamless flat texture scan photographed exactly straight on, filling the whole frame edge to edge, the same everywhere, perfectly even shadowless light, no objects, no border, sharp focus: '
KINDS={
'scale':'macro photo of the skin of a large monitor lizard, thousands of very small rounded pebbly scales that sit side by side and do not overlap, all about the same size, fine creases between them',
'croc':'macro photo of the skin on the side of a crocodile, rounded and oval raised scales of slightly different sizes packed closely together, with deep creases between them',
'hide':'dark grey African elephant hide in macro close-up, rough dry cracked leathery surface covered in a dense net of deep crossing wrinkles and small bumps',
'fur':'macro photo of short dense coarse animal fur like an otter or a rat, the hairs all lying in one direction from top to bottom',
'slick':'dark olive-brown toad and giant salamander skin in macro close-up, matte, covered in many small warts, pores and fine wavy wrinkles',
'fish':'macro photo of the side of a large carp, neat rows of overlapping rounded fish scales all the same size'}
def post(p,d):return json.load(u.urlopen(u.Request(API+p,json.dumps(d).encode(),{'Content-Type':'application/json'})))
def upload(im,name):
  b=io.BytesIO();im.save(b,'PNG');bd=uuid.uuid4().hex
  body=(f'--{bd}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode()+b.getvalue()+(f'\r\n--{bd}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{bd}--\r\n').encode()
  return json.load(u.urlopen(u.Request(API+'/upload/image',body,{'Content-Type':'multipart/form-data; boundary='+bd})))['name']
def base(text):return{
'1':{'class_type':'UNETLoader','inputs':{'unet_name':'z_image_turbo_bf16.safetensors','weight_dtype':'default'}},
'2':{'class_type':'CLIPLoader','inputs':{'clip_name':'qwen_3_4b.safetensors','type':'lumina2'}},
'3':{'class_type':'VAELoader','inputs':{'vae_name':'ae.safetensors'}},
'4':{'class_type':'ModelSamplingAuraFlow','inputs':{'model':['1',0],'shift':3}},
'5':{'class_type':'CLIPTextEncode','inputs':{'clip':['2',0],'text':text}},
'6':{'class_type':'ConditioningZeroOut','inputs':{'conditioning':['5',0]}},
'9':{'class_type':'VAEDecode','inputs':{'samples':['8',0],'vae':['3',0]}},
'10':{'class_type':'SaveImage','inputs':{'images':['9',0],'filename_prefix':'skins'}}}
def run(g):
  i=post('/prompt',{'prompt':g})['prompt_id']
  while True:
    h=json.load(u.urlopen(API+'/history/'+i)).get(i)
    if h:break
    time.sleep(.4)
  if h['status']['status_str']!='success':sys.exit(json.dumps(h['status'])[:3000])
  return Image.open(io.BytesIO(u.urlopen(API+'/view?'+q.urlencode(h['outputs']['10']['images'][0])).read())).convert('RGB')
def fresh(text,size,seed):
  g=base(text);g['7']={'class_type':'EmptySD3LatentImage','inputs':{'width':size,'height':size,'batch_size':1}}
  g['8']={'class_type':'KSampler','inputs':{'model':['4',0],'positive':['5',0],'negative':['6',0],'latent_image':['7',0],'seed':seed,'steps':8,'cfg':1,'sampler_name':'res_multistep','scheduler':'simple','denoise':1}};return run(g)
def redo(text,im,mask,seed,denoise=1,steps=8):
  """paints again where mask is white (a PIL 'L' picture), keeps the rest"""
  a=im.convert('RGBA');a.putalpha(Image.eval(mask,lambda v:255-v));n=upload(a,'skins_in.png');g=base(text)
  g['11']={'class_type':'LoadImage','inputs':{'image':n}};g['12']={'class_type':'VAEEncode','inputs':{'pixels':['11',0],'vae':['3',0]}}
  g['13']={'class_type':'SetLatentNoiseMask','inputs':{'samples':['12',0],'mask':['11',1]}}
  g['8']={'class_type':'KSampler','inputs':{'model':['4',0],'positive':['5',0],'negative':['6',0],'latent_image':['13',0],'seed':seed,'steps':steps,'cfg':1,'sampler_name':'res_multistep','scheduler':'simple','denoise':denoise}};return run(g)
def wrap(text,im,seed):
  """rolls the picture half way both ways, so its old edges meet in a cross through the middle, and paints the cross again"""
  S=im.size[0];a=np.roll(np.asarray(im),(S//2,S//2),(0,1));m=np.zeros((S,S),np.uint8);w=S//7;m[S//2-w:S//2+w,:]=255;m[:,S//2-w:S//2+w]=255
  mk=Image.fromarray(m).filter(ImageFilter.GaussianBlur(S//60));out=redo(text,Image.fromarray(a),mk,seed)
  k=np.asarray(mk,np.float32)[...,None]/255;return Image.fromarray((np.asarray(out)*k+a*(1-k)).astype(np.uint8))
if __name__=='__main__':
  for kind in sys.argv[1:] or KINDS:
    for v in range(3):
      t=time.time();im=fresh(FLAT+KINDS[kind]+'.',1024,4000+v*17+len(kind));im.save(OUT/f'{kind}-{v}.png');print(kind,v,round(time.time()-t,1),'s',flush=True)
