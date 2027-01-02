"""pair.py Name out.png : whole, body and head pictures of one kind side by side"""
import sys,io,pathlib;sys.path.insert(0,str(pathlib.Path(__file__).parent))
from shot import Game
from PIL import Image
R=pathlib.Path(__file__).resolve().parent.parent
def row(name,game='game'):
  with Game(str(R/game)) as g:
    a=[Image.open(io.BytesIO(g.shots([name],*v)[0])) for v in((1.15,.45,''),(2.6,.45,'hip'),(7,.6,'head'))]
  c=Image.new('RGB',(3072,1024));[c.paste(x,(i*1024,0)) for i,x in enumerate(a)];return c
if __name__=='__main__':row(sys.argv[1]).save(sys.argv[2])
