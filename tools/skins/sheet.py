"""sheet.py out.jpg [plan ...] : one picture of every painted body plan, whole and close"""
import sys,io,pathlib;sys.path.insert(0,str(pathlib.Path(__file__).parent))
from shot import Game
from bake import PLANS
from PIL import Image
R=pathlib.Path(__file__).resolve().parent.parent
plans=sys.argv[2:] or [p for p in PLANS if (R/'game'/'skins'/f'p-{p}.webp').exists()];names=[PLANS[p][0] for p in plans];px=512
with Game(str(R/'game'),px=px) as g:
  a=g.shots(names,1.15,.45,'');b=g.shots(names,2.6,.45,'hip')
cols=4;rows=(len(names)+cols-1)//cols;c=Image.new('RGB',(cols*px*2,rows*px))
for i,(x,y) in enumerate(zip(a,b)):
  c.paste(Image.open(io.BytesIO(x)),((i%cols)*px*2,(i//cols)*px));c.paste(Image.open(io.BytesIO(y)),((i%cols)*px*2+px,(i//cols)*px))
c.save(sys.argv[1],quality=86);print(names)
