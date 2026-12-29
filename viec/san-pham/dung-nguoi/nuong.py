from nguoi import *
import base64
SH=dict(vai=31,khuyu=-16,chan=1.5,trong=13,xoan=-38)
def con_f(f,giu):  # giữ một phần đồ, đánh số lại đỉnh
    f=np.array([t for t in f if all(giu[v] for v in t)]);u=np.unique(f);m=np.full(len(giu),-1);m[u]=np.arange(len(u));return u,m[f]
D={k:Do(v) for k,v in dict(a4='outfit_male_casualsuit04',a3='outfit_male_casualsuit03',a1='outfit_male_casualsuit01',f1='outfit_female_casualsuit01',fs='outfit_female_sportsuit01',g1='shoes_shoes01').items()}
def ao_nam(d):
    p=co_the('male',0,0);q=d.mac(p);c=cum(d.f,len(q));return q,c
def phan(d,chon):  # chọn thành phần theo y
    q=d.dat(co_the('male',0,0));c=cum(d.f,len(q));return np.array([chon(q[c==i]) for i in c]) if 0 else np.isin(c,[i for i in np.unique(c) if chon(q[c==i])])
# tách quần của casualsuit01 theo mảnh vải (uv)
d=D['a1'];cu=cum(d.t,len(d.uv));isl=cu[d.t[:,0]];q=d.dat(co_the('male',0,0));quan=[];
for i in np.unique(isl):
    v=np.unique(d.f[isl==i]);
    if len(v)>40:print('mảnh',i,len(v),q[v,1].min().round(1),q[v,1].max().round(1));
    if q[v,1].max()<2.2 and q[v,1].min()<-1: quan.append(i)
fq=d.f[np.isin(isl,quan)];gq=np.zeros(len(q),bool);gq[np.unique(fq)]=1
GF=D['g1'].f;_u=D['g1'].uv[D['g1'].t].mean(1);print('uv giày',_u.min(0),_u.max(0));TAT=(_u[:,0]>.82)&((_u[:,1]>.72)|(_u[:,1]<.0));print('mặt tất',TAT.sum(),len(GF))
GIU=dict(ao_m=('a4',phan(D['a4'],lambda x:x[:,1].min()>-1),None),ao_f=('f1',phan(D['f1'],lambda x:x[:,1].min()>-1),None),quan=('a1',gq,fq),khoac=('a3',phan(D['a3'],lambda x:x[:,1].min()>-1),None),vtren=('fs',phan(D['fs'],lambda x:x[:,1].min()>1),None),giay=('g1',np.ones(len(D['g1'].r),bool),GF[~TAT]),tat=('g1',np.ones(len(D['g1'].r),bool),GF[TAT]))
PH={}
for k,(n,giu,f) in GIU.items():FF=D[n].f if f is None else f;gg=np.zeros(len(giu),bool);gg[np.unique(FF)]=1;PH[k]=(n,)+con_f(FF,giu&gg)
FA=np.concatenate([FB[TH][:,[0,1,2]],FB[TH][:,[0,2,3]]])
def phap(p,f):
    n=np.zeros_like(p);a=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
    for i in range(3):np.add.at(n,f[:,i],a)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def muot(p,f,l=1):
    for _ in range(l):
        s=np.zeros_like(p);n=np.zeros(len(p))
        for a,b in((0,1),(1,2),(2,0)):
            np.add.at(s,f[:,a],p[f[:,b]]);np.add.at(s,f[:,b],p[f[:,a]]);np.add.at(n,f[:,a],1);np.add.at(n,f[:,b],1)
        p=.4*p+.6*s/n[:,None]
    return p
# da đầu để làm nón
p0=co_the('male',0,0);yd=p0[:13380,1].max();zt=p0[:13380,2]
def vung_non(p):
    q=p[:13380];eye=(khop(p,'eye.L')+khop(p,'eye.R'))/2;top=q[:,1].max();return (q[:,1]>eye[1]+.26+(q[:,2]-eye[2])*.13)&(abs(q[:,0])<1.2)
NON=con_f(FA,vung_non(p0))
def nguoi(g,w,h):
    p=co_the(g,w,h);b=dang(p,**SH);o={'than':b[:13380]};A={}
    for k,(n,u,f) in PH.items():
        if (k=='ao_m' and g!='male')or(k in('ao_f','vtren') and g!='female'):continue
        o['ao' if k[:3]=='ao_' else k]=D[n].mac(p,**SH)[u]
    fq_=PH['quan'][2];qq=o['quan'];y1=qq[:,1].max();ch=(np.clip((1.5-abs(qq[:,0]))/.6,0,1)*np.clip((qq[:,1]-y1+3.6)/.6,0,1)*np.clip((y1-.25-qq[:,1])/.3,0,1))[:,None];o['quan']=qq*(1-ch)+muot(qq,fq_,9)*ch
    a=o['ao'];F_=PH['ao_m' if g=='male' else 'ao_f'][2];na=phap(a,F_);lo=a[:,1].min();k=np.clip(1-(a[:,1]-lo)/1.3,0,1)*(TAYAO[g]<.12);k=k*k*(3-2*k);a=a+na*[1,0,1]*(.26*k)[:,None];a[:,1]-=k*(.45 if g=='female' else .2);o['ao']=a
    fk=PH['khoac'][2];K0=o['khoac'];n=phap(K0,fk);wr={s:khop(b,'wrist.'+s) for s in 'LR'};gt=np.minimum(*[np.linalg.norm(K0-wr[s],axis=1) for s in 'LR']);lo=K0[:,1].min();bo_=np.clip(np.minimum((gt-.35)/.9,np.where(abs(K0[:,0])<2.1,(K0[:,1]-lo)/.55,1)),0,1)[:,None]
    K=muot(K0+n*(.07+.13*bo_),fk,2)+n*.04;co_=(K0[:,1]>khop(b,'upperarm01.L')[1]+.32)&(abs(K0[:,0])<.95);Q=K.copy()
    for _ in range(14):Q=np.where(co_[:,None],muot(Q,fk),K)
    e_=np.sort(np.concatenate([fk[:,[0,1]],fk[:,[1,2]],fk[:,[2,0]]]),1);ue,ce=np.unique(e_,axis=0,return_counts=True);be=ue[ce==1]
    for _ in range(12):
        S_=np.zeros_like(Q);n_=np.zeros(len(Q))
        for a_,b_ in((0,1),(1,0)):np.add.at(S_,be[:,a_],Q[be[:,b_]]);np.add.at(n_,be[:,a_],1)
        v_=n_>0;Q=Q.copy();Q[v_]=.5*Q[v_]+.5*S_[v_]/n_[v_][:,None]
    o['khoac']=Q
    u,f=NON;nn=phap(b[:13380],FA)[u];N_=muot(b[u]+nn*.13,f,6)+nn*.07;e_=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);ue,ce=np.unique(e_,axis=0,return_counts=True);vb=np.unique(ue[ce==1]);eye=(khop(b,'eye.L')+khop(b,'eye.R'))/2;N_[vb]=(b[u]+nn*.15)[vb];N_[vb,1]=eye[1]+.36+(N_[vb,2]-eye[2])*.13;o['non']=N_;vt=N_[vb][np.argmax(N_[vb,2])]
    if g=='female':
        # thân váy: áo thun nữ phần dưới, cổ chữ V phần trên, thêm chân váy xoè và đai
        eo=khop(p,'spine03')[1]+.15;B_=p[:13380];lop=B_[(abs(B_[:,1]-eo)<.12)&(abs(B_[:,0])<1.9)];c=lop.mean(0);N=96;R=[]
        th=np.arange(N)/N*2*np.pi;an=np.arctan2(lop[:,2]-c[2],lop[:,0]-c[0]);r=np.hypot(lop[:,2]-c[2],lop[:,0]-c[0])
        for t in th:
            dd=np.abs((an-t+np.pi)%(2*np.pi)-np.pi);R.append(r[dd<.3].max())
        R=np.array(R);R=sum(np.roll(R,i) for i in range(-3,4))/7
        goi_y=khop(p,'lowerleg01.L')[1];day=goi_y-.35;ring=[];M=26
        hong=B_[(B_[:,1]<eo)&(B_[:,1]>eo-2.2)&(abs(B_[:,0])<2.2)]
        for j in range(M+1):
            s=j/M;y=eo+(day-eo)*s;xo=.09+1.55*s**.85;nep=.02+.23*s;rr=R+xo+nep*np.cos(th*11+.6*np.sin(th*3))*min(1,s*3)
            ring.append(np.stack([c[0]+np.cos(th)*rr,np.full(N,y)+.05*s*np.sin(th*11),c[2]+np.sin(th)*rr],1))
        o['chanvay']=np.concatenate(ring)
        dai=[]
        for y,e in((-.17,.10),(-.17,.17),(.17,.17),(.17,.10)):dai.append(np.stack([c[0]+np.cos(th)*(R+e),np.full(N,eo+y),c[2]+np.sin(th)*(R+e)],1))
        o['dai']=np.concatenate(dai);A['khoa']=[c[0],eo,c[2]+R[24]+.18]
    J=lambda k,e='head':khop(b,k,e)
    for s in 'LR':A['mat'+s]=J('eye.'+s);A['co'+s]=J('wrist.'+s);A['tay'+s]=J('finger3-1.'+s,'tail');A['khuyu'+s]=J('lowerarm01.'+s);A['vai'+s]=J('upperarm01.'+s)
    hd=b[u];A['non']=[0,vt[1],vt[2]];q=b[:13380];m=(abs(q[:,1]-A['matL'][1])<.12);A['tai']=[q[m&(abs(q[:,2]-A['matL'][2]+1)<.25)][:,0].max(),A['matL'][1],A['matL'][2]-1.0];m=(abs(q[:,0])<.25)&(q[:,1]>A['matL'][1]-.5)&(q[:,1]<A['matL'][1]+.1);A['mui']=[0,A['matL'][1]-.08,np.percentile(q[m&(abs(q[:,1]-A['matL'][1])<.1)][:,2],97)]
    y=A['vaiL'][1]-1.4;A['lung']=[0,y,q[(abs(q[:,0])<.6)&(abs(q[:,1]-y)<.5)][:,2].min()];A['nguc']=[0,y,q[(abs(q[:,0]-.9)<.3)&(abs(q[:,1]-y)<.4)][:,2].max()];A['dinhvai']=[.95,q[(abs(q[:,0]-.95)<.15)&(q[:,1]>A['vaiL'][1]-.5)&(q[:,1]<A['matL'][1]-1)][:,1].max(),A['vaiL'][2]]
    o['neo']=np.array([A[k] for k in sorted(A)],float);nguoi.ten=sorted(A);return o
TAYAO={g:np.maximum(D[n].W('upperarm01.L'),D[n].W('upperarm01.R'))[PH[k][1]] for g,k,n in(('male','ao_m','a4'),('female','ao_f','f1'))}
TAYNG=np.maximum(W['upperarm01.L'],W['upperarm01.R'])
def luoi(N,M,dong=0):
    f=[]
    for j in range(M):
        for i in range(N):
            a=j*N+i;b=j*N+(i+1)%N;f+= [(a,b,a+N),(b,b+N,a+N)]
    return np.array(f)
F0={'than':FA,'non':NON[1],'chanvay':luoi(96,26),'dai':luoi(96,3)};
for k,(n,u,f) in PH.items():F0['ao' if k[:3]=='ao_' else k]=f
if __name__=='__main__':
    tong=0
    for g,ten in(('male','nam'),('female','nu')):
        KH=[(-1,0),(1,0),(0,-.55),(0,.4)];o0=nguoi(g,0,0);ks=[nguoi(g,w,h) for w,h in KH];y0=o0['than'][:,1].min();J_={'neo':nguoi.ten,'mang':{},'h':[-.55,.4]};buf=b''
        for k in o0:
            F=dict(F0)
            if k=='ao':F['ao']=PH['ao_m' if g=='male' else 'ao_f'][2]
            lp=[o0[k]]+[x[k]-o0[k] for x in ks];e=dict(n=len(o0[k]),p=[])
            for a in lp:
                s=max(np.abs(a).max(),1e-6)/32767;e['p'].append([len(buf),s]);buf+=(a/s).round().astype('<i2').tobytes()
            if k in F:
                if len(buf)%4:buf+=b'\0'*2
                e['f']=[len(buf),int(F[k].size)];buf+=F[k].astype('<u2').tobytes()
            J_['mang'][k]=e
        # mặt cơ thể bị đồ che
        che={}
        for k,(n,u,f) in PH.items():
            if (k=='ao_m' and g!='male')or(k in('ao_f','vtren') and g=='male'):continue
            bo=D[n].bo;kk='ao' if k[:3]=='ao_' else k;q=o0['than']
            i=[a for a,t in enumerate(FA) if all(v in bo for v in t)];y=q[FA[i]].mean(1)[:,1]if i else np.array([])
            if kk=='tat':continue
            if kk in('ao','khoac','vtren'):i=[a for a,yy in zip(i,y) if yy>o0[kk][:,1].min()+.35]
            if kk=='quan':i=[a for a,yy in zip(i,y) if yy<o0['quan'][:,1].max()-.3 and TAYNG[FA[a]].max()<.05]
            che[kk]=i
        J_['che']={}
        for k,i in che.items():J_['che'][k]=[len(buf),len(i)];buf+=np.array(i,'<u2').tobytes()
        J_['du']=base64.b64encode(buf).decode();s=json.dumps(J_,separators=(',',':'));open(f'nguoi-{ten}.json','w').write(s);print(ten,len(s)//1024,'KB',{k:v['n'] for k,v in J_['mang'].items()},{k:len(v) for k,v in che.items()})
