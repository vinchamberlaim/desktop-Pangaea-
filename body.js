// The body of a person: one of your friends, or the one you are making up. Scenes with marching soldiers keep the plain body in life.js.
// It is a solid made of bones and muscles melted together: field() says how far any point is from its skin. Rings of points are laid round the neck, arms, legs and fingers and each is moved out until it is on the skin,
// so where two parts meet they share one surface, and how dark a fold is comes from the same solid. What they wear is laid over it the same way. x is forward, y up, z to the side, in parts of a body 1.8 tall.
// Each shape is worked out once and kept; only colours differ between people. How broad somebody is comes after this, from build() in looks.js.
const {sin,cos,abs,min,max,hypot,PI,sqrt}=Math,clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},gs=(v,s)=>Math.exp(-v*v/(s*s));
// where the joints are. Life.js hangs the skeleton on these
const SH=[0,1.405,.178],EL=[-.035,1.14,.2],WR=[.06,.925,.19],KN=[.094,.862,.192],HIP=[0,.92,.088],KNEE=[.018,.5,.096],ANK=[-.012,.09,.094],TOE=[0,.035,.098];
export const JOINTS={arm:[SH,EL,WR,KN],leg:[HIP,KNEE,ANK,TOE]};
// r: a rod from a to b, ra thick at one end and rb at the other. e: an egg. The last number is how softly it melts into the rest
const r=(a,b,ra,rb,k=.03)=>[0,...a,...b,ra,rb,k],e=(c,s,k=.03)=>[1,...c,...s,0,0,k];
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),off=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
const TRUNK=[e([-.008,1.27,0],[.108,.2,.15]),e([0,1.08,0],[.092,.19,.132],.05),e([-.005,.93,0],[.1,.1,.155],.05),
 r([-.022,1.4,.04],[-.008,1.415,.15],.072,.05,.04),e([.066,1.315,.078],[.042,.062,.078],.03),e([-.035,1.24,.112],[.062,.13,.045],.04),e([-.088,1.345,.085],[.03,.075,.052],.03),
 r([-.03,1.535,.022],[-.022,1.447,.135],.032,.03,.045),r([-.02,1.45,0],[.022,1.66,0],.054,.052,.025),r([.05,1.452,.016],[-.002,1.6,.05],.011,.014,.02),r([.056,1.447,.022],[.006,1.466,.155],.0095,.0095,.018),
 e([.012,1.03,.1],[.07,.07,.04],.04),e([-.062,.9,.072],[.07,.085,.078],.04),r([.078,1.2,.032],[.072,.98,.028],.026,.03,.03)];
const ARM=[e([-.003,1.4,.198],[.046,.07,.037],.035),r(SH,mix(SH,EL,.96),.0405,.036,.03),e([.022,1.262,.19],[.027,.075,.027],.02),e([-.038,1.285,.196],[.026,.088,.029],.02),e([-.05,1.146,.199],[.012,.022,.015],.02),
 r(EL,WR,.0315,.0235,.012),e([-.008,1.07,.211],[.027,.07,.021],.022),e([.01,1.075,.187],[.025,.07,.021],.022),e(off(WR,-.014,.012,.01),[.013,.017,.014],.015)];
// the hand hangs from the wrist half closed, its palm towards the thigh and its thumb in front. D: the way it points, F: forwards across it
const D=[.447,-.894,0],F=[.894,.447,0],hand=(d,f,z)=>[WR[0]+D[0]*d+F[0]*f,WR[1]+D[1]*d+F[1]*f,WR[2]+z],HAND=[r(hand(-.01,0,0),hand(.03,.004,0),.0235,.021,.02)],FINGERS=[];
for(let i=0;i<4;i++){const f=.03-.0195*i,l=[.9,1,.95,.76][i],q=[1,1.04,1,.9][i],k=hand(.088-.0035*abs(i-1)-.004*(i>2),f,.002),a=hand(.088+.038*l,f*.94,-.006),b=hand(.088+.058*l,f*.9,-.022),c=hand(.088+.066*l,f*.88,-.04);
 HAND.push(r(hand(.022,f*.62,.002),k,.0125,.0108*q,.016));const P=[k,a,b,c],R=[.0102,.0089,.0082,.0068].map(v=>v*q);for(let j=0;j<3;j++)HAND.push(r(P[j],P[j+1],R[j],R[j+1],.004));FINGERS.push([hand(.07,f*.94,.002),...P])}
{const P=[hand(.02,.02,-.004),hand(.055,.045,-.016),hand(.088,.056,-.026),hand(.108,.054,-.036)];HAND.push(r(P[0],P[1],.0165,.0132,.018),r(P[1],P[2],.0115,.0102,.006),r(P[2],P[3],.0102,.0082,.004));FINGERS.push([hand(.03,.028,-.008),...P.slice(1)])}
const LEG=[r([0,.9,.085],[.016,.56,.094],.078,.054,.04),e([.034,.72,.094],[.052,.16,.055],.03),e([-.03,.7,.088],[.045,.15,.05],.03),e([.03,.575,.072],[.03,.05,.026],.02),e([.03,.505,.096],[.036,.042,.036],.025),r([.01,.52,.096],[-.012,.13,.094],.046,.0285,.03),
 e([-.033,.375,.108],[.034,.092,.032],.025),e([-.033,.385,.078],[.034,.1,.03],.025),r([.022,.44,.096],[.006,.15,.094],.02,.016,.02),e([-.012,.095,.117],[.014,.016,.012],.012),e([-.012,.102,.071],[.014,.016,.012],.012)];
const FOOT=[r([-.04,.045,.096],[.075,.04,.1],.036,.036,.03),e([.1,.032,.1],[.07,.028,.045],.03),r([-.03,.12,.095],[.05,.055,.097],.036,.03,.03),e([-.055,.05,.095],[.028,.045,.032],.03)];
const one=(p,x,y,z)=>{if(p[0]){const X=(x-p[1])/p[4],Y=(y-p[2])/p[5],Z=(z-p[3])/p[6],a=sqrt(X*X+Y*Y+Z*Z),X2=X/p[4],Y2=Y/p[5],Z2=Z/p[6];return a<1e-4?-min(p[4],p[5],p[6]):a*(a-1)/sqrt(X2*X2+Y2*Y2+Z2*Z2)}
  const a=p[4]-p[1],b=p[5]-p[2],c=p[6]-p[3],X=x-p[1],Y=y-p[2],Z=z-p[3],t=clamp((X*a+Y*b+Z*c)/(a*a+b*b+c*c)),u=X-a*t,v=Y-b*t,w=Z-c*t;return sqrt(u*u+v*v+w*w)-p[7]-(p[8]-p[7])*t};
// side: 1 is one side only, and otherwise both sides are alike
const solid=(L,side)=>(x,y,z)=>{if(!side)z=abs(z);let d=9;for(const p of L){const q=one(p,x,y,z),k=p[9],h=max(0,k-abs(d-q))/k;d=min(d,q)-h*h*k*.25}return d};
// the groove down the back, and the hollow over the breastbone
const groove=f=>(x,y,z)=>f(x,y,z)+.011*gs(z,.022)*(x<-.03?ss(.92,1.02,y)*ss(1.5,1.4,y):0)+.006*gs(z,.014)*(x>.03?ss(1.16,1.24,y)*ss(1.43,1.37,y):0);
const trunk=groove(solid(TRUNK)),upper=groove(solid([...TRUNK,...ARM])),arm=solid([...ARM.slice(1),...HAND]),armTop=upper,leg=solid([TRUNK[2],TRUNK[12],...LEG]),foot=solid([...LEG.slice(5),...FOOT]);
// out from c along u until the skin is reached, or as far as R
const reach=(f,c,u,R,skin=0)=>{let s=0;for(let i=0;i<40;i++){const d=f(c[0]+u[0]*s,c[1]+u[1]*s,c[2]+u[2]*s)-skin;if(d>-3e-4)break;s-=d*.95;if(s>R)return R}return s};
const slope=(f,x,y,z)=>{const h=.0025,a=f(x+h,y,z)-f(x-h,y,z),b=f(x,y+h,z)-f(x,y-h,z),c=f(x,y,z+h)-f(x,y,z-h),l=hypot(a,b,c)||1;return[a/l,b/l,c/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)};
/* A mesh being laid. Each point: place, way it faces, how open to the sky it is (o), what it is (k: 0 skin, 1 hide, 2 thong, 3 shoe, 4 fur edge, 5 nail), and where along the part it lies */
class Lay{constructor(){this.l=[];this.on=0;this.p=[];this.n=[];this.o=[];this.k=[];this.s=[];this.i=[]}
  // rings round a line of points. R: as far as each may reach. ends: closed with a point
  tube(f,line,n,R,o={}){const M=line.length,st=this.p.length/3,ref=o.ref||[0,0,1];let along=0;for(let i=0;i<M;i++){const c=line[i],t=unit(sub(line[min(M-1,i+1)],line[max(0,i-1)])),W=unit(sub(ref,t.map(v=>v*dot(t,ref)))),H=cross(W,t);if(i)along+=hypot(...sub(c,line[i-1]));const q=typeof R==='function'?R(i/(M-1)):R;
      for(let k=0;k<=n;k++){const A=k/n*2*PI,u=[0,1,2].map(j=>H[j]*cos(A)+W[j]*sin(A)),s=reach(f,c,u,q,o.skin||0),x=c[0]+u[0]*s,y=c[1]+u[1]*s,z=c[2]+u[2]*s;this.put(f,x,y,z,o.k||0,k/n,along)}}
    this.weave(st,M,n,o.flip);for(const e of o.ends||[]){const c=line[e?M-1:0],t=unit(e?sub(c,line[M-2]):sub(c,line[1])),s=reach(f,c,t,.05,o.skin||0),a=this.p.length/3;this.put(f,c[0]+t[0]*s,c[1]+t[1]*s,c[2]+t[2]*s,o.k||0,.5,along);const w=st+(e?M-1:0)*(n+1);for(let k=0;k<n;k++)e?this.i.push(w+k,w+k+1,a):this.i.push(w+k+1,w+k,a)}}
  put(f,x,y,z,k,u,v,n){n=n?unit(n):slope(f,x,y,z);this.l.push(this.on);this.p.push(x,y,z);this.n.push(...n);const a=.045;this.o.push(clamp(f(x+n[0]*a,y+n[1]*a,z+n[2]*a)/a*.62+f(x+n[0]*.014,y+n[1]*.014,z+n[2]*.014)/.014*.38));this.k.push(k);this.s.push(u,v)}
  weave(st,M,n){for(let i=0;i<M-1;i++)for(let k=0;k<n;k++){const a=st+i*(n+1)+k,b=a+n+1;this.i.push(a,a+1,b,a+1,b+1,b)}}
  // the other side of the body
  mirror(from,fi){const n=this.p.length/3;for(let i=from;i<n;i++){this.p.push(this.p[i*3],this.p[i*3+1],-this.p[i*3+2]);this.n.push(this.n[i*3],this.n[i*3+1],-this.n[i*3+2]);this.l.push(this.l[i]);this.o.push(this.o[i]);this.k.push(this.k[i]);this.s.push(this.s[i*2],this.s[i*2+1])}const d=n-from,m=this.i.length;for(let i=fi;i<m;i+=3)this.i.push(this.i[i]+d,this.i[i+2]+d,this.i[i+1]+d)}}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const path=(P,n)=>{const L=[];let t=0;const d=[0];for(let i=1;i<P.length;i++)d.push(t+=hypot(...sub(P[i],P[i-1])));for(let i=0;i<=n;i++){const q=i/n*t;let j=0;while(j<P.length-2&&d[j+1]<q)j++;L.push(mix(P[j],P[j+1],(q-d[j])/(d[j+1]-d[j])))}return L};
const bendy=(L,n)=>{while(n-->0)L=L.map((p,i)=>i&&i<L.length-1?p.map((v,j)=>(L[i-1][j]+2*v+L[i+1][j])/4):p);return L};
const made={};
// the hide they wear: over the shoulders with room for the arms, drawn in by a thong, and hanging to above the knee with a worn edge
function hide(G,lod,trews){const n=[48,20,10][lod],rows=[[0,.05,.11,.18,.26,.35,.45,.55,.65,.75,.85,.95,1.02,1.08,1.13,1.18,1.25,1.35,1.5,1.67,1.85,2.05,2.25,2.42,2.5],[0,.1,.25,.45,.7,1,1.12,1.18,1.3,1.5,1.9,2.25,2.5],[0,.12,.4,1,1.18,1.6,2.5]][lod].map(t=>{const T=[[0,1.492],[.1,1.462],[.25,1.42],[.5,1.33],[.8,1.21],[1,1.1],[1.1,1.055],[1.18,1.025],[1.3,.985],[1.5,.92],[1.75,.84],[2,.76],[2.3,.67],[2.5,.6]];let j=0;while(j<12&&T[j+1][0]<t)j++;return[t,lerp(T[j][1],T[j+1][1],(t-T[j][0])/(T[j+1][0]-T[j][0]))]});
  const at=(y0,A,inn)=>{const c=cos(A),s=sin(A),top=ss(1.33,1.492,y0),low=ss(1.03,.6,y0),front=max(0,c);let y=y0-top*(.062*front**3+.03*(c<0?c*c:0));y+=low*.028*(sin(A*3+1)*.5+sin(A*7+2)*.35+(lod?0:sin(A*17)*.3));const cx=lerp(-.005,.0,low);
    // as far out as the body under it, and below the thong as far as the widest thing above, and a little more
    let R=reach(trunk,[cx-.012*top,y,0],[c,0,s],.158+.012*(1-top),.0095);// it hangs from the chest and the shoulder blades to the thong, and doesn't follow every hollow between
    if(y<1.31&&y>1.04){const g=q=>reach(trunk,[cx,q,0],[c,0,s],.158,.0095);R=max(R,lerp(g(1.31),g(1.04),((1.31-y)/.27)**1.25)*.985)}if(y<1.03){const a=ss(1.03,.8,y),w=lerp(.118,.152,ss(0,1,a)),d=w+.036*ss(.86,.6,y),z=lerp(.146,.18,a)+.022*ss(.86,.6,y),e=1/hypot(c/d,s/z);R=lerp(max(R,.1),max(e,y>.84?R:0),ss(1.03,.95,y))}
    const fold=(.5+.5*sin(A*9+y*3+1.3))*.5+(.5+.5*sin(A*5-y*4))*.5,pull=gs(y-1.04,.05);R+=(y<1.04?low*.017+pull*.004:ss(1.3,1.06,y)*.006)*(fold*2-1);R-=pull*.006;return[cx-.012*top*(y>1.03?1:0)+c*(R-inn),y,s*(R-inn)]};
  const st=G.p.length/3,M=rows.length,grid=rows.map(([,y])=>[...Array(n+1)].map((_,k)=>at(y,k%n/n*2*PI,0)));
  rows.forEach(([t,y],j)=>grid[j].forEach((a,k)=>{const A=k/n*2*PI,i=G.p.length/3,N=unit(cross(sub(grid[j][(k+1)%n],grid[j][(k+n-1)%n]),sub(grid[max(0,j-1)][k],grid[min(M-1,j+1)][k])));if(N[0]*cos(A)+N[2]*sin(A)<0)N.forEach((v,i)=>N[i]=-v);G.put(trunk,...a,1,k/n,y,N);
    const fo=.5+.5*sin(A*9+a[1]*3+1.3);G.o[i]=(y<1.03?lerp(1,.62+.38*fo,ss(1.05,.9,y)):.8+.2*fo*ss(1.3,1.06,y)+.2*(1-ss(1.3,1.06,y)))*(1-.35*gs(y-1.018,.02));if(t<.05||t>2.45)G.k[i]=4}));
  // rows run downwards here, so it is woven the other way round
  for(let i=0;i<M-1;i++)for(let k=0;k<n;k++){const a=st+i*(n+1)+k,b=a+n+1;G.i.push(a,a+1,b,a+1,b+1,b)}
  // the inside of the hem, seen from below
  if(lod<2){const s2=G.p.length/3;for(const[y,q]of[[.6,.005],[.72,.02]])for(let k=0;k<=n;k++){const a=at(y,k/n*2*PI,q);G.put(trunk,...a,1,k/n,y,[0,-1,0]);G.o[G.o.length-1]=q>.01?.1:.3}for(let k=0;k<n;k++){const a=s2+k,b=a+n+1;G.i.push(a,a+1,b,a+1,b+1,b)}
    const s3=G.p.length/3,Y=[1.034,1.03,1.014,1.01];for(const[j,y]of Y.entries())for(let k=0;k<=n;k++){const A=k/n*2*PI,a=at(y+.004*sin(A*2),A,j%3?-.0075:.004);G.put(trunk,...a,2,k/n,y,[cos(A),j<2?.5:-.5,sin(A)]);G.o[G.o.length-1]=j%3?1:.4}if(!lod)for(const[a,b,ra,rb]of[[[.122,1.03,.012],[.131,1.008,.03],.011,.009],[[.128,1.012,.02],[.139,.9,.012],.0052,.0038],[[.128,1.01,.026],[.143,.925,.046],.0052,.0038]])G.tube(solid([r(a,b,ra,rb)]),path([a,b],4),6,.03,{k:2,ends:[0,1]});
    for(let i=0;i<3;i++)for(let k=0;k<n;k++){const a=s3+i*(n+1)+k,b=a+n+1;G.i.push(a,a+1,b,a+1,b+1,b)}}}
export function shape(lod){if(made[lod])return made[lod];const G=new Lay,hi=!lod;
  // the trunk shows only from the breast up: the rest is under the hide
  G.tube(upper,path([[-.01,1.385,0],[-.01,1.43,0],[-.014,1.49,0],[.022,1.655,0]],[18,8,4][lod]),[32,14,8][lod],t=>lerp(.17,.16,t));
  let a=G.p.length/3,b=G.i.length;
  G.on=1;const down=(x,y,z)=>y>1.32?upper(x,y,z):y<1.16?arm(x,y,z):lerp(arm(x,y,z),upper(x,y,z),ss(1.16,1.32,y));G.tube(down,bendy(path([[-.012,1.425,.1],[-.004,1.418,.15],[-.006,1.375,.186],EL,WR,hand(.02,.003,0)],[36,12,6][lod]),lod?lod===1?2:0:16),[22,10,6][lod],t=>lerp(.075,.055,min(1,t*2)));
  if(hi){G.tube(arm,path([hand(.004,.002,0),hand(.05,.003,0),hand(.092,.0,0)],5),16,.05,{ends:[1]});for(const L of FINGERS)G.tube(solid(HAND),path([L[0],L[1],L[1],L[2],L[2],L[3],L[3],L[4]||L[3]].filter((v,i,q)=>!i||v!==q[i-1]),9),7,.0135,{ends:[1]})}else G.tube(arm,path([hand(.02,.003,0),hand(.07,.003,0),hand(.12,.0,-.008),hand(.145,0,-.022)],[4,2][lod-1]),[8,5][lod-1],.05,{ends:[1]});
  G.on=2;G.tube(leg,path([[.0,.86,.088],KNEE,[-.006,.12,.094]],[26,9,4][lod]),[22,10,6][lod],t=>lerp(.07,.11,min(1,t*4)));
  // shoes: hide gathered round the ankle, and a thong to hold it
  {const k0=G.p.length/3;G.tube(foot,path([[-.01,.185,.094],[-.012,.15,.094],[-.016,.1,.094],[-.02,.06,.095]],[5,3,1][lod]),[16,9,6][lod],.07,{k:3,skin:.0075});G.tube(foot,path([[-.052,.045,.095],[.02,.045,.097],[.148,.03,.101]],[11,5,3][lod]),[16,9,6][lod],.075,{k:3,skin:.007,ends:[0,1]});for(let i=k0;i<G.k.length;i++)if(G.p[i*3+1]<.006)G.p[i*3+1]=.003+.3*max(-.01,G.p[i*3+1]-.006)}
  if(hi)G.tube(foot,path([[-.012,.15,.094],[-.013,.138,.094]],1),16,.07,{k:2,skin:.0125});
  G.mirror(a,b);G.on=0;
  // what is under the skirt, for when they sit or crouch
  if(lod<2)G.tube(solid([TRUNK[2],TRUNK[11],LEG[0]]),path([[-.01,1,0],[-.01,.86,0],[-.01,.8,0]],5),[20,12][lod],.17,{k:1,ends:[0]});
  hide(G,lod);return made[lod]=G}
// The head for further off, when there are only a few dots of it: a skull, brow, nose, jaw and ears, with hair and beard standing out from it where theirs grow. Measured from the middle of the head, as in made.js
const HEAD=solid([e([-.016,.03,0],[.09,.076,.071]),e([.028,-.02,0],[.053,.075,.055],.03),e([.046,-.072,0],[.032,.025,.032],.03),r([-.012,-.04,.05],[.05,-.078,.014],.013,.013,.03),r([.08,.014,0],[.095,-.021,0],.006,.0115,.012),r([.076,.027,.01],[.064,.026,.045],.0095,.0095,.015),e([.06,-.015,.038],[.018,.016,.018],.02),e([.077,-.054,0],[.012,.011,.022],.012),e([-.01,-.004,.075],[.017,.03,.007],.006)]),
 hairy=(c,x,y)=>{const l=x>0?lerp(.012,.058,ss(0,.05,x)):lerp(.012,-.062+(c.side?-.02:0),ss(0,-.045,x));return c.cover*ss(l,l+.012,y)*(c.bare?ss(.085,.06,y):1)},bearded=(L,x,y,z)=>L.beard&&x>-.005?L.brd.cover*ss(-.03,-.046,y-.25*abs(z)+.006)*(1-gs(y+.054,.006)*(abs(z)<.02)):0;
function headMesh(L,lod,noise){/* somebody who never chose a look has neither of these */L={...L,cut:L.cut||{cover:1,thick:1},brd:L.brd||{cover:1,thick:.8}};const G=new Lay,c=L.cut,T=L.face?.tall||1,W=L.face?.wide||1;G.tube(HEAD,path([[.005,-.1,0],[.004,.02,0],[-.008,.1,0]],lod===1?17:8),lod===1?20:10,.13,{ends:[1]});const n=G.p.length/3,col=[];
  for(let i=0;i<n;i++){const[x,y,z]=G.p.slice(i*3,i*3+3),h=hairy(c,x,y),b=bearded(L,x,y,z),t=h*.012*c.thick+b*(L.brd.thick||0)*(.005+.12*(L.brd.drop||0)*ss(-.06,-.1,y));for(let j=0;j<3;j++)G.p[i*3+j]+=G.n[i*3+j]*t;if(b&&y<-.075)G.p[i*3+1]-=b*(L.brd.drop||0)*ss(-.075,-.1,y);
    const eye=x>.04?gs(y-.0118,.009)*gs(abs(z)-.0292,.013):0,lip=x>.06?gs(y+.054,.006)*gs(z,.02):0;col.push([max(h,b),eye,lip,G.o[i]]);G.p[i*3]=.045+G.p[i*3]*(1+W)/2;G.p[i*3+1]=1.685+G.p[i*3+1]*(1+T)/2;G.p[i*3+2]*=(1+W)/2}
  return{G,at:(q,i)=>{const[h,eye,lip,o]=col[i],N=noise(G.p[i*3+2]*90,G.p[i*3+1]*40);q.copy(L.skin).multiplyScalar(.95*(.6+.4*o)*(1-.62*eye));q.r*=1+.1*lip;q.g*=1-.3*lip;q.b*=1-.25*lip;q.lerp({r:L.hair.r*(.7+.5*N)+.004,g:L.hair.g*(.7+.5*N)+.003,b:L.hair.b*(.7+.5*N)+.002},h)}}}
/* The body as a mesh. ix: which bone is which, from planOf in life.js: body, n1, n2, head, and for each limb its three by side (1 or -1) */
export function bodyMesh(T,lod,ix,L,col,noise){let G=shape(lod);const hd=lod?headMesh(L,lod,noise):null,nb=G.p.length/3;if(hd){const H=hd.G,g=new Lay;for(const k of['p','n','o','k','s','l'])g[k]=G[k].concat(H[k]);g.i=G.i.concat(H.i.map(i=>i+nb));G=g}const n=G.p.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),c=new Float32Array(n*3),gl=new Float32Array(n),uv=new Float32Array(n*2),q=new T.Color;
  for(let i=0;i<n;i++){const x=G.p[i*3],y=G.p[i*3+1],z=G.p[i*3+2],s=z<0?-1:1,Z=abs(z),k=G.k[i],W=[];const add=(b,w)=>{if(w>.004){const o=W.find(v=>v[0]===b);o?o[1]+=w:W.push([b,w])}};
    if(i>=nb){hd.at(q,i-nb);si[i*4]=ix.head;sw[i*4]=1;gl[i]=-1;uv[i*2]=G.s[i*2];uv[i*2+1]=G.s[i*2+1]*3;c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b;continue}
    if(!G.l[i]&&k){const g=y<1.0?ss(.99,.79,y):0,r_=ss(-.07,.07,z),sh=k===2?0:ss(.125,.2,Z)*ss(1.2,1.36,y)*.8;add(ix.leg[1][0],g*r_);add(ix.leg[-1][0],g*(1-r_));add(ix.arm[s][0],sh);add(ix.body,1-g-sh)}
    else if(!G.l[i]&&y>1.43&&Z<.1){const a=ss(1.43,1.49,y)*ss(.1,.06,Z),b=ss(1.49,1.55,y),d=ss(1.54,1.6,y);add(ix.body,1-a);add(ix.n1,a*(1-b));add(ix.n2,a*b*(1-d));add(ix.head,a*b*d)}
    else if(G.l[i]<2){const u=max(ss(.115,.2,Z),G.l[i]?ss(1.34,1.22,y):0),e=ss(1.185,1.095,y),w=y<.97?ss(.945,.905,y+(x-.06)*.45):0;add(ix.body,1-u);add(ix.arm[s][0],u*(1-e));add(ix.arm[s][1],u*e*(1-w));add(ix.arm[s][2],u*e*w)}
    else{const h=ss(1,.84,y),e=ss(.56,.44,y),w=ss(.145,.075,y);add(ix.body,1-h);add(ix.leg[s][0],h*(1-e));add(ix.leg[s][1],h*e*(1-w));add(ix.leg[s][2],h*e*w)}
    W.sort((a,b)=>b[1]-a[1]);let t=0;for(const w of W.slice(0,4))t+=w[1];W.slice(0,4).forEach(([b,w],j)=>{si[i*4+j]=b;sw[i*4+j]=w/t});
    const o=G.o[i],ao=.42+.58*o,N=noise(x*23+z*31+5,y*29);uv[i*2]=G.s[i*2]*(k===1||k===4?3:1);uv[i*2+1]=G.s[i*2+1]*3;
    if(k===0){q.copy(L.skin).multiplyScalar((.93+.14*N)*ao);
      // blood and sun: redder over knuckles, elbows and knees, darker on the outside of the arms, and shadow with some red in it
      const red=.5*gs(y-1.145,.035)*(x<-.04&&Z>.12)+.55*gs(y-.5,.05)*(x>.02&&Z<.16&&y<.6)+.4*(y<.87&&Z>.13&&y>.66),d=1-o;q.r*=1+.1*red+.1*d;q.g*=1-.07*red;q.b*=1-.1*red-.06*d;gl[i]=-1}
    else{col(q,k,x,y,z,N);q.multiplyScalar(ao);gl[i]=k===2?.12:0}
    c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b}
  const g=new T.BufferGeometry,A=(k,a,m)=>g.setAttribute(k,new T.BufferAttribute(a,m));A('position',new Float32Array(G.p),3);A('normal',new Float32Array(G.n),3);A('color',c,3);A('uv',uv,2);A('gl',gl,1);A('skinIndex',si,4);A('skinWeight',sw,4);g.setIndex(G.i);return g}
// scraped hide: blotches, creases that run both ways, and a fine nap. It repeats
function scraped(T,S=256){const wrap=(v,n)=>(v%n+n)%n,at=(i,j,q)=>{const s=sin(i*127.1+j*311.7+q*74.7)*43758.5453;return s-Math.floor(s)},n_=(x,y,n,q)=>{x*=n;y*=n;const i=Math.floor(x),j=Math.floor(y),a=ss(0,1,x-i),b=ss(0,1,y-j);return lerp(lerp(at(wrap(i,n),wrap(j,n),q),at(wrap(i+1,n),wrap(j,n),q),a),lerp(at(wrap(i,n),wrap(j+1,n),q),at(wrap(i+1,n),wrap(j+1,n),q),a),b)};
  const H=new Float32Array(S*S),d=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=x/S,v=y/S,a=n_(u,v,4,1)*.55+n_(u,v,9,2)*.3+n_(u,v,20,3)*.15,w=(n_(u,v,7,4)-.5)*.12,c=abs(n_(u+w,v,12,5)-.5)*2,e=n_(u,v,64,6)*.6+n_(u,v,128,7)*.4,i=y*S+x;H[i]=ss(0,.3,c)*.13+e*.5+a*.8;const t=clamp(.56+.5*(a-.5)+.05*ss(0,.2,c)+.16*(e-.5));d[i*4]=d[i*4+1]=d[i*4+2]=t*255;d[i*4+3]=255}
  const t=new T.DataTexture(d,S,S,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return[t,H,S]}
// what it is drawn with: hide where gl is 0, and bare skin where it is -1, which has no grain of fur on it and lets a little light in, as the heads do
export function bodyMat(T,fur,bumps){const m=fur.clone(),[map,H,S]=scraped(T);m.map=map;m.normalMap=bumps(H,S,2.2);m.clippingPlanes=fur.clippingPlanes;m.onBeforeCompile=s=>{fur.onBeforeCompile(s);s.fragmentShader=s.fragmentShader.replace('diffuseColor.rgb*=mix(mt.rgb*1.32*pt.r*1.515,vec3(1.),smoothstep(.6,.9,vG));','float bare=smoothstep(-.35,-.75,vG),vG0=max(vG,0.);diffuseColor.rgb*=mix(mt.rgb*1.32,vec3(1.)*(.9+.16*mt.r),max(bare,smoothstep(.6,.9,vG)));').replace('mix(roughness,.07,vG)','mix(mix(roughness,.07,vG0),.66,bare)').replace('(1.-smoothstep(.6,.9,vG))','(1.-smoothstep(.6,.9,vG))*(1.-.93*bare)')
  .replace('#include <emissivemap_fragment>','float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);totalEmissiveRadiance+=bare*diffuseColor.rgb*vec3(.13,.035,.02)*(.35+rim);')};m.customProgramCacheKey=()=>'person';return m}

/* His own right hand as he sees it, closed round whatever he holds: x to the right, y up, z back along the arm to the elbow. What is held runs up through the middle. In the one brown that the colours in camp.js are worked out from */
export function fist(T,lod=0){const Y=[.031,.0105,-.0105,-.031],Q=[.96,1.03,.99,.86],L=[r([.012,-.006,.64],[.011,-.007,.34],.052,.049,.02),r([.011,-.007,.34],[.013,-.002,.105],.046,.0265,.02),e([.016,.003,.1],[.023,.031,.04],.02),e([.027,-.001,.03],[.0165,.043,.05],.02),e([.006,-.022,.052],[.018,.022,.034],.015)],F=[];
  for(let i=0;i<4;i++){const y=Y[i],q=Q[i],P=[[.0335,y,-.014],[.0185,y-.001,-.0165-.027*q],[-.0165,y-.003,-.0135-.0265*q],[-.0255,y-.004,-.013]];L.push(r([.022,y*.7,.07],P[0],.011,.0122*q,.012));const R=[.0116,.0108,.0098,.0084].map(v=>v*q),k=[];for(let j=0;j<3;j++)k.push(r(P[j],P[j+1],R[j],R[j+1],.004));L.push(...k.map((v,j)=>{v=[...v];v[9]=j?.0015:.006;return v}));F.push([k,[[.0345,y,.004],...P]])}
  const P=[[.008,.022,.062],[-.014,.0385,.03],[-.016,.046,-.002],[.001,.0455,-.027]],R=[.0165,.0132,.0115,.0092],k=[];for(let j=0;j<3;j++)k.push(r(P[j],P[j+1],R[j],R[j+1],.005));L.push(...k.map((v,j)=>{v=[...v];v[9]=j?.004:.02;return v}));F.push([k,[[.01,.018,.07],...P]]);
  const all=solid(L,1),G=new Lay;G.tube(all,path([[.012,-.006,.64],[.011,-.007,.34],[.013,-.002,.105],[.02,0,.05],[.026,0,-.004]],lod?10:26),lod?10:20,.07,{ref:[1,0,0],ends:[1]});for(const[k,line]of F)G.tube(solid(k,1),bendy(path(line,lod?6:13),lod?0:1),lod?6:10,.0195,{ref:[0,1,0],ends:[1]});
  // how dark the creases between the fingers are comes from the whole hand, not from each finger by itself
  const n=G.p.length/3,c=[],q=new T.Color,nails=F.map(([,L],i)=>{const a=L[L.length-1],b=L[L.length-2],u=unit(sub(a,b)),o=unit(i<4?[-1,0,-.25]:[-.1,1,-.3]);return{u,o,at:a.map((v,j)=>v+u[j]*.001+o[j]*(i<4?.0082*Q[i]:.0092))}});
  for(let i=0;i<n;i++){const p=G.p.slice(i*3,i*3+3),m=G.n.slice(i*3,i*3+3),f=d=>all(p[0]+m[0]*d,p[1]+m[1]*d,p[2]+m[2]*d)/d,o=clamp(f(.02)*.5+f(.005)*.5);q.set('#a87350').multiplyScalar(.45+.58*o);q.r*=1+.07*(1-o);
    // knuckles a little redder, and paler nails
    let red=0;for(const[,L]of F.slice(0,4))red=max(red,gs(hypot(...sub(p,L[1]))-.011,.007),.7*gs(hypot(...sub(p,L[2]))-.011,.006));q.r*=1+.06*red;q.g*=1-.1*red;q.b*=1-.12*red;
    for(const N of nails){const d=sub(p,N.at),a=dot(d,N.u),w=sqrt(max(0,dot(d,d)-a*a-dot(d,N.o)**2)),k=ss(1.15,.85,hypot(a/.0062,w/.0052))*ss(.3,.6,dot(m,N.o));if(k){q.r=lerp(q.r,.62*q.r+.22,k);q.g=lerp(q.g,.62*q.g+.13,k);q.b=lerp(q.b,.62*q.b+.1,k)}}c.push(q.r,q.g,q.b)}
  const g=new T.BufferGeometry;for(const[k,a]of[['position',G.p],['normal',G.n],['color',c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));g.setIndex(G.i);return g.toNonIndexed()}
