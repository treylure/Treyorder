from doc import *
J,D,O=pack('base.pack');MT=J['meta']
def arr(j,d,o):
    T=dict(Uint32Array='<u4',Uint8Array='u1',Float32Array='<f4',Uint16Array='<u2');return{a['name']:np.frombuffer(d,T[a['type']],a['length'],o+a['offset']) for a in j['arrays']}
B=arr(J,D,O);P0=B['positions'].reshape(-1,3).astype(float)
TJ,TD,TO=pack('targets.pack');TA=arr(TJ,TD,TO);TG=TJ['meta']['targets']
def tg(n):
    s,l,k=TG[n];q=np.zeros_like(P0);i=np.cumsum(TA['idx'][s:s+l].astype(np.int64))&65535
    f=lambda a:(np.cumsum(TA[a+'lo'][s:s+l].astype(int)|(TA[a+'hi'][s:s+l].astype(int)<<8))&65535).astype(np.uint16).astype(np.int16)*k
    q[i]=np.stack([f('x'),f('y'),f('z')],1);return q
def co_the(g,w,h):
    """w,h: -1..1"""
    U=lambda x:tg(f'macrodetails/universal-{g}-young-averagemuscle-{x}weight')
    p=P0+tg(f'macrodetails/asian-{g}-young');ww={'average':1-abs(w)};ww['max' if w>0 else 'min']=abs(w)
    for k,v in ww.items():
        if v: 
            p=p+v*U(k)
            if h: p=p+v*abs(h)*tg(f"macrodetails/height/{g}-young-averagemuscle-{k}weight-{'max' if h>0 else 'min'}height")
    return p

from functools import lru_cache
BN=MT['bones'];BI={b['name']:i for i,b in enumerate(BN)};PA=[BI.get(b['parent'],-1) if b['parent'] else -1 for b in BN]
def con(n):
    r={BI[n]};ch=1
    while ch:
        ch=0
        for i,p in enumerate(PA):
            if p in r and i not in r:r.add(i);ch=1
    return r
_v=np.repeat(np.arange(len(P0)),np.diff(B['wOff'].astype(int)))
def ts(bones):
    m=np.isin(B['wBone'],list(bones));q=np.zeros(len(P0));np.add.at(q,_v[m],B['wVal'][m]);t=np.zeros(len(P0));np.add.at(t,_v,B['wVal']);return q/np.maximum(t,1e-6)
W={k:ts(con(k)) for k in['upperarm01.L','upperarm01.R','lowerarm01.L','lowerarm01.R','upperleg01.L','upperleg01.R','upperarm02.L','upperarm02.R','lowerarm02.L','lowerarm02.R','wrist.L','wrist.R','lowerleg01.L','foot.L','neck01','head','spine02']+[f'finger{i}-{j}.{s}' for i in(2,3,4,5) for j in(1,2) for s in 'LR']}
def khop(p,k,e='head'): return p[MT['joints'][f'{k}____{e}']].mean(0)
def quay(ax,a):
    x,y,z=ax;c,s=np.cos(a),np.sin(a);C=1-c
    return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def dang(p,pts=None,w=None,vai=27,khuyu=10,chan=2.5,trong=0,xoan=0,lech=0,dau=0,goi_=0):
    """buông tay: quay từng khớp theo trọng số xương. pts, w: áp cho quần áo"""
    q=p if pts is None else pts;G=lambda k:W[k] if w is None else w(k)
    for s,d in(('L',1),('R',-1)):
        ngon=khop(p,'finger1-3.'+s,'tail')
        for i in(2,3,4,5):
            g=khop(p,f'finger{i}-1.{s}');m=khop(p,f'finger{i}-3.{s}','tail');ax=np.cross(m-g,ngon-g);ax/=np.linalg.norm(ax)
            for j,a in((2,24),(1,15)):
                c=khop(p,f'finger{i}-{j}.{s}');R=quay(ax,np.radians(a));q=q+G(f'finger{i}-{j}.{s}')[:,None]*((q-c)@R.T+c-q)
        c=khop(p,'wrist.'+s);ax=c-khop(p,'lowerarm01.'+s);ax/=np.linalg.norm(ax);R=quay(ax,np.radians(xoan*d));q=q+((G('wrist.'+s)+G('lowerarm02.'+s))/2)[:,None]*((q-c)@R.T+c-q)
        c=khop(p,'upperarm01.'+s);e=khop(p,'lowerarm01.'+s);half=(G('upperarm01.'+s)+G('upperarm02.'+s))/2
        # khuỷu trước rồi vai
        R=quay((0,0,1),np.radians(-trong*d))@quay((1,0,0),np.radians(-khuyu*(1.35 if s=='L' else .8)));q=q+(G('lowerarm01.'+s)[:,None])*((q-e)@R.T+e-q)
        R=quay((0,0,1),np.radians(-vai*d));q=q+half[:,None]*((q-c)@R.T+c-q)
        c=khop(p,'upperleg01.'+s);R=quay((0,0,1),np.radians(-chan*d));q=q+G('upperleg01.'+s)[:,None]*((q-c)@R.T+c-q)
    # đứng như người thật: dồn chân phải, gối trái chùng, đầu hơi quay
    if goi_:
        for k,a in(('upperleg01.L',-goi_*.55),('lowerleg01.L',goi_),('foot.L',-goi_*.45)):
            c=khop(p,k);R=quay((1,0,0),np.radians(a));q=q+G(k)[:,None]*((q-c)@R.T+c-q)
    if lech:
        c=khop(p,'spine02');R=quay((0,0,1),np.radians(lech));q=q+G('spine02')[:,None]*((q-c)@R.T+c-q)
    if dau:
        for k,a in(('neck01',dau*.4),('head',dau*.6)):
            c=khop(p,k);R=quay((0,1,0),np.radians(a))@quay((0,0,1),np.radians(-a*.22));q=q+G(k)[:,None]*((q-c)@R.T+c-q)
    return q
class Do:
    def __init__(s,f):
        j,d,o=pack(f'proxies/{f}.pack');s.a=arr(j,d,o);s.m=j['meta'];a=s.a;s.r=a['refs'].reshape(-1,3);s.w=a['weights'].reshape(-1,3);s.o=a['offsets'].reshape(-1,3)
        s.f=[];s.t=[];k=0
        for n in a['faceSizes'].tolist():
            v=a['faceVerts'][k:k+n];u=a['faceUVs'][k:k+n];k+=n
            for i in range(1,n-1):
                if len({v[0],v[i],v[i+1]})==3:s.f.append((v[0],v[i],v[i+1]));s.t.append((u[0],u[i],u[i+1]))
        s.f=np.array(s.f,int);s.t=np.array(s.t,int);s.uv=a['uvs'].reshape(-1,2);s.bo=set(a['deleteVerts'].tolist())
    def dat(s,p):
        k=[abs(p[a][i]-p[b][i])/c for i,(a,b,c) in enumerate(s.m['scale'])];return (p[s.r]*s.w[:,:,None]).sum(1)+s.o*np.array(k)
    def W(s,k): return (W[k][s.r]*s.w).sum(1)
    def mac(s,p,**k): return dang(p,s.dat(p),s.W,**k)
def cum(f,n):
    q=np.arange(n)
    def g(x):
        while q[x]!=x:q[x]=q[q[x]];x=q[x]
        return x
    for a,b,c in f:
        for y in(b,c):
            i,j=g(a),g(y)
            if i!=j:q[i]=j
    return np.array([g(i) for i in range(n)])
FB=B['faceVerts'].reshape(-1,4);FT=B['faceUVs'].reshape(-1,4);TH=(FB<13380).all(1)
def the_tich(p):
    f=FB[TH];a,b,c,d=[p[f[:,i]] for i in range(4)];t=lambda a,b,c:np.einsum('ij,ij->i',a,np.cross(b,c)).sum()/6;return abs(t(a,b,c)+t(a,c,d))
