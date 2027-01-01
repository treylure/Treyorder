from nguoi import *
import base64
SH=dict(vai=34,khuyu=-9,chan=3.4,trong=5,xoan=25,goi_=13,dau=9)
if os.environ.get('SHX'):SH.update(json.loads(os.environ['SHX']))
def con_f(f,giu,t=None):  # giữ một phần đồ, đánh số lại đỉnh; t là góc vân đi kèm
    f=np.asarray(f);k=np.asarray(giu)[f].all(1);f=f[k];u=np.unique(f);m=np.full(len(giu),-1);m[u]=np.arange(len(u));return(u,m[f])if t is None else(u,m[f],np.asarray(t)[k])
def xen(f,t,uv,s):
    """cắt lưới tại s=0, giữ phần s>0. Trả về (i,j,k) để nội suy đỉnh cho mọi dáng, tam giác mới, góc vân mới, uv mới"""
    n=len(s);I=list(range(n));J=list(range(n));K=[0.]*n;ma={};uv=[tuple(x) for x in uv];F=[];T_=[];mu={}
    def gv(a,b):
        k=(min(a,b),max(a,b))
        if k not in ma:ma[k]=len(I);I.append(k[0]);J.append(k[1]);K.append(s[k[0]]/(s[k[0]]-s[k[1]]))
        return ma[k]
    def gu(a,b,ta,tb):
        q=s[a]/(s[a]-s[b]);k=(min(ta,tb),max(ta,tb),a<b)
        if k not in mu:mu[k]=len(uv);uv.append(tuple(np.array(uv[ta])*(1-q)+np.array(uv[tb])*q))
        return mu[k]
    for v,u in zip(f.tolist(),t.tolist()):
        P=[];U=[]
        for i in range(3):
            a,b,ta,tb=v[i],v[(i+1)%3],u[i],u[(i+1)%3]
            if s[a]>=0:P.append(a);U.append(ta)
            if (s[a]>=0)!=(s[b]>=0):P.append(gv(a,b));U.append(gu(a,b,ta,tb))
        for i in range(1,len(P)-1):F.append((P[0],P[i],P[i+1]));T_.append((U[0],U[i],U[i+1]))
    I,J,K=np.array(I),np.array(J),np.array(K)[:,None];F=np.array(F);u_=np.unique(F);m=np.full(len(I),-1);m[u_]=np.arange(len(u_))
    return(I[u_],J[u_],K[u_]),m[F],np.array(T_),np.array(uv)
D={k:Do(v) for k,v in dict(a6='outfit_male_casualsuit06',a3='outfit_male_casualsuit03',a1='outfit_male_casualsuit01',f1='outfit_female_casualsuit01',fs='outfit_female_sportsuit01',g1='shoes_shoes01',toc_m='hair_short01',toc_f='hair_toigo_curled_under_bob',may_m='eyebrows_eyebrow001',may_f='eyebrows_eyebrow010',mi='eyelashes_eyelashes01',mat='eyes_high-poly').items()}
def ao_nam(d):
    p=co_the('male',0,0);q=d.mac(p);c=cum(d.f,len(q));return q,c
def phan(d,chon):  # chọn thành phần theo y
    q=d.dat(co_the('male',0,0));c=cum(d.f,len(q));return np.array([chon(q[c==i]) for i in c]) if 0 else np.isin(c,[i for i in np.unique(c) if chon(q[c==i])])
GF=D['g1'].f;_u=D['g1'].uv[D['g1'].t].mean(1);print('uv giày',_u.min(0),_u.max(0));TAT=(_u[:,0]>.82)&((_u[:,1]>.72)|(_u[:,1]<.0));print('mặt tất',TAT.sum(),len(GF))
TREN=lambda k,y=-1:phan(D[k],lambda x:x[:,1].min()>y)
het=lambda k:np.ones(len(D[k].r),bool)
_m=D['mat'];_mu=_m.uv[_m.t];TRG=~((_mu[:,:,0].min(1)>.9)&(_mu[:,:,1].max(1)<.12));print('tròng mắt giữ',TRG.sum(),'/',len(TRG))
GIU=dict(ao_m=('a6',TREN('a6'),None),ao_f=('f1',TREN('f1'),None),quan=('a6',~TREN('a6'),None),khoac=('a3',phan(D['a3'],lambda x:x[:,1].min()>-1),None),vtren=('f1',TREN('f1'),None),giay=('g1',het('g1'),~TAT),tat=('g1',het('g1'),TAT),toc_m=('toc_m',het('toc_m'),None),toc_f=('toc_f',het('toc_f'),None),may_m=('may_m',het('may_m'),None),may_f=('may_f',het('may_f'),None),mi=('mi',het('mi'),None),mat=('mat',het('mat'),TRG))
PH={}
UV={};T_={};VUA=lambda k,g:not((k[-2:]=='_m' and g!='male')or(k[-2:]=='_f' and g!='female')or(k=='vtren' and g!='female'));TEN=lambda k:k[:-2] if k[-2:] in('_m','_f') else k
for k,(n,giu,chon) in GIU.items():
    FF,TT=(D[n].f,D[n].t) if chon is None else(D[n].f[chon],D[n].t[chon]);u,f,t=con_f(FF,giu,TT);PH[k]=(n,u,f);T_[k]=t;UV[k]=D[n].uv
FA=np.concatenate([FB[TH][:,[0,1,2]],FB[TH][:,[0,2,3]]]);T_['than']=np.concatenate([FT[TH][:,[0,1,2]],FT[TH][:,[0,2,3]]]);UV['than']=B['uvs'].reshape(-1,2)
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
# nét mặt thư giãn, hơi cười
MIM=[('expression/units/asian/mouth-corner-puller',.28),('expression/units/asian/eyebrows-left-inner-up',.22),('expression/units/asian/eyebrows-right-inner-up',.22),('expression/units/asian/eye-left-opened-up',.18),('expression/units/asian/eye-right-opened-up',.18)]
_mim=sum(tg(n)*k for n,k in MIM)
LT=lambda g:sum(tg(n)*k for n,k in([(f'macrodetails/proportions/{g}-young-averagemuscle-averageweight-idealproportions',.6)]+([('torso/torso-vshape-decr',.35),('neck/neck-scale-horiz-decr',.25)] if g=='female' else [])))
_lt={g:LT(g) for g in('male','female')}
mat_=lambda p:p+_mim
NV_,MV_=168,30
def nguoi(g,w,h):
    p=mat_(co_the(g,w,h))+_lt[g];b=dang(p,**SH);b0=dang(p,**{**SH,'dau':0})
    # phép xoay của đầu, để nón và kính dựng ở tư thế thẳng rồi xoay theo
    hv=np.where(W['head'][:13380]>.999)[0];c0,c1=b0[hv].mean(0),b[hv].mean(0);U_,_,Vt=np.linalg.svd((b0[hv]-c0).T@(b[hv]-c1));RD=(U_@Vt).T;XD=lambda x:(x-c0)@RD.T+c1
    o={'than':b[:13380]};A={}
    for k,(n,u,f) in PH.items():
        if not VUA(k,g):continue
        o[TEN(k)]=D[n].mac(p,**SH)[u]
    fq_=PH['quan'][2];qq=o['quan']
    e_=np.sort(np.concatenate([fq_[:,[0,1]],fq_[:,[1,2]],fq_[:,[2,0]]]),1);ue,ce=np.unique(e_,axis=0,return_counts=True);bq_=ue[ce==1];day_=qq[:,1]<qq[:,1].min()+.9
    def gau(q):
        q=q.copy()
        for l in range(25):
            S_=np.zeros_like(q);n_=np.zeros(len(q))
            for a_,b_ in((0,1),(1,0)):np.add.at(S_,bq_[:,a_],q[bq_[:,b_]]);np.add.at(n_,bq_[:,a_],1)
            v_=(n_>0)&day_;q[v_,1]=.5*q[v_,1]+.5*S_[v_,1]/n_[v_]
        return q
    qq=o['quan']=gau(qq)
    if g=='female':
        # quần hồng: ống rộng, chun túm ở cổ chân
        nq=phap(qq,fq_);lo=qq[:,1].min();hi=qq[:,1].max();z=(qq[:,1]-lo)/(hi-lo);ph=np.interp(z,[0,.035,.05,.075,.13,.3,.62,.85,1],[.0,.0,.02,.17,.24,.24,.2,.08,.03]);o['quanh']=gau(muot(qq+nq*[1,0,1]*ph[:,None],fq_,1))
    a=o['ao'];F_=PH['ao_m' if g=='male' else 'ao_f'][2]
    if g=='female':
        # áo thun rủ từ ngực xuống, không ôm sát chân ngực
        yn=khop(b,'upperarm01.L')[1];ch=(np.clip((yn-.7-a[:,1])/.5,0,1)*np.clip((a[:,1]-yn+4)/.8,0,1)*(TAYAO[g]<.1))[:,None];A_=muot(a+phap(a,F_)*.1,F_,14);a=a*(1-ch)+A_*ch
    na=phap(a,F_);lo=a[:,1].min();k=np.clip(1-(a[:,1]-lo)/1.3,0,1)*(TAYAO[g]<.12);k=k*k*(3-2*k);a=a+na*[1,0,1]*((.36 if g=='female' else .06)*k)[:,None];a[:,1]-=k*(.45 if g=='female' else .1);o['ao']=a
    fk=PH['khoac'][2];K0=o['khoac'];n=phap(K0,fk);wr={s:khop(b,'wrist.'+s) for s in 'LR'};gt=np.minimum(*[np.linalg.norm(K0-wr[s],axis=1) for s in 'LR']);lo=K0[:,1].min();bo_=np.clip(np.minimum((gt-.35)/.9,np.where(abs(K0[:,0])<2.1,(K0[:,1]-lo)/.55,1)),0,1)[:,None]
    K=muot(K0+n*(.06+.13*bo_),fk,2)+n*.045;co_=(K0[:,1]>khop(b,'upperarm01.L')[1]+.32)&(abs(K0[:,0])<.95);Q=K.copy()
    for _ in range(14):Q=np.where(co_[:,None],muot(Q,fk),K)
    e_=np.sort(np.concatenate([fk[:,[0,1]],fk[:,[1,2]],fk[:,[2,0]]]),1);ue,ce=np.unique(e_,axis=0,return_counts=True);be=ue[ce==1]
    for _ in range(12):
        S_=np.zeros_like(Q);n_=np.zeros(len(Q))
        for a_,b_ in((0,1),(1,0)):np.add.at(S_,be[:,a_],Q[be[:,b_]]);np.add.at(n_,be[:,a_],1)
        v_=n_>0;Q=Q.copy();Q[v_]=.5*Q[v_]+.5*S_[v_]/n_[v_][:,None]
    o['khoac']=Q
    # khoá kéo: hai mép trước của áo khoác, lấy theo cao độ
    if nguoi.keo is None:
        ben={}
        for t in fk.tolist():
            for i in range(3):ben[tuple(sorted((t[i],t[(i+1)%3])))]=t[(i+2)%3]
        nguoi.keo=[[],[]];hi=K0[:,1].max()
        for a_,b_ in be.tolist():
            d=abs(K0[a_]-K0[b_]);g_=(K0[a_]+K0[b_])/2
            if d[1]>1.3*d[0] and g_[2]>0 and abs(g_[0])<1 and g_[1]<hi-.9:nguoi.keo[0 if K0[ben[(a_,b_)]][0]>g_[0] else 1]+=[a_,b_]
        nguoi.keo=[np.array(sorted(set(m),key=lambda v:K0[v,1])) for m in nguoi.keo];print('mép khoá',[len(m) for m in nguoi.keo])
    yy_=np.linspace(0,1,24);kk_=[]
    for m in nguoi.keo:
        q=Q[m];t=(q[:,1]-q[:,1].min())/(np.ptp(q[:,1])+1e-9);i=np.argsort(t);kk_.append(np.stack([np.interp(yy_,t[i],q[i,c]) for c in range(3)],1))
    o['keo']=np.concatenate(kk_)
    u,f=NON;nn=phap(b0[:13380],FA)[u];N_=muot(b0[u]+nn*.13,f,6)+nn*.07;e_=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);ue,ce=np.unique(e_,axis=0,return_counts=True);vb=np.unique(ue[ce==1]);eye=(khop(b0,'eye.L')+khop(b0,'eye.R'))/2;N_[vb]=(b0[u]+nn*.15)[vb];N_[vb,1]=eye[1]+.36+(N_[vb,2]-eye[2])*.13;o['non']=XD(N_);vt=N_[vb][np.argmax(N_[vb,2])]
    if g=='female':
        # thân váy: áo thun nữ phần dưới, cổ chữ V phần trên, thêm chân váy xoè và đai
        eo=khop(p,'spine03')[1]+.15;B_=p[:13380];lop=B_[(abs(B_[:,1]-eo)<.12)&(abs(B_[:,0])<1.9)];c=lop.mean(0);N=NV_;R=[]
        R=[];th=np.arange(N)/N*2*np.pi;an=np.arctan2(lop[:,2]-c[2],lop[:,0]-c[0]);r=np.hypot(lop[:,2]-c[2],lop[:,0]-c[0])
        for t in th:
            dd=np.abs((an-t+np.pi)%(2*np.pi)-np.pi);R.append(r[dd<.3].max())
        R=np.array(R);R=sum(np.roll(R,i) for i in range(-3,4))/7
        goi_y=khop(p,'lowerleg01.L')[1];day=goi_y-.35;ring=[];M=MV_
        hong=B_[(B_[:,1]<eo)&(B_[:,1]>eo-2.2)&(abs(B_[:,0])<2.2)]
        for j in range(M+1):
            s=j/M;y=eo+(day-eo)*s;xo=.09+1.55*s**.85;nep=.02+.25*s;rr=R+xo+(nep*np.cos(th*12+.7*np.sin(th*3))+.3*nep*np.cos(th*25+1.3*np.sin(th*2+1)))*min(1,s*3)
            ring.append(np.stack([c[0]+np.cos(th)*rr,np.full(N,y)+.05*s*np.sin(th*11),c[2]+np.sin(th)*rr],1))
        o['chanvay']=np.concatenate(ring)
        dai=[]
        for y,e in((-.17,.05),(-.17,.11),(.17,.11),(.17,.05)):dai.append(np.stack([c[0]+np.cos(th)*(R+e),np.full(N,eo+y),c[2]+np.sin(th)*(R+e)],1))
        # thân váy liền, cổ chữ V, tay ngắn sát vai: cắt từ áo nữ
        t_=o['vtren'];nt=phap(t_,PH['vtren'][2]);k_=np.clip((t_[:,1]-eo)/.9,0,1)[:,None];t_=t_+nt*(.07-.03*(1-k_))
        if nguoi.cat is None:
            vL=khop(b,'upperarm01.L');eL=khop(b,'lowerarm01.L');hw=eL-vL;hw/=np.linalg.norm(hw);ax=t_*[1,1,1];ax[:,0]=abs(ax[:,0]);doc=(ax-vL)@hw;nk=khop(b,'neck01')
            sV=np.where(t_[:,2]>vL[2]-.1,(t_[:,1]<nk[1]-1.15+abs(t_[:,0])*1.75)*1.,1.);sv=np.where(t_[:,2]>vL[2]-.15,(nk[1]-1.3+abs(t_[:,0])*1.75-t_[:,1]),1.)
            s_=np.minimum(np.minimum(sv,(t_[:,1]-eo+.1)),np.maximum(.62-doc,(.4-np.maximum(D['f1'].W('upperarm01.L'),D['f1'].W('upperarm01.R'))[PH['vtren'][1]])*3));nguoi.cat=xen(PH['vtren'][2],T_['vtren'],UV['vtren'],s_)
            # da thấy được ở cổ và tay thì không giấu
            B2=b[:13380];a2=B2.copy();a2[:,0]=abs(a2[:,0]);d2=(a2-vL)@hw;nguoi.che=np.minimum(np.where(B2[:,2]>vL[2]-.15,nk[1]-1.3+abs(B2[:,0])*1.75-B2[:,1],1.),np.maximum(.62-d2,(.4-TAYNG[:13380])*3))
        (i_,j_,q_),_,_,_=nguoi.cat;o['vtren']=t_[i_]*(1-q_)+t_[j_]*q_
        o['dai']=np.concatenate(dai);A['khoa']=[c[0],eo,c[2]+R[N//4]+.13]
    J=lambda k,e='head':khop(b,k,e)
    for s in 'LR':A['mat'+s]=khop(b0,'eye.'+s);A['co'+s]=J('wrist.'+s);A['tay'+s]=J('finger3-1.'+s,'tail');A['khuyu'+s]=J('lowerarm01.'+s);A['vai'+s]=J('upperarm01.'+s)
    A['d0']=XD(np.zeros(3));A['dx'],A['dy'],A['dz']=[XD(np.eye(3)[i]) for i in range(3)];A['non']=[0,vt[1],vt[2]];q=b0[:13380];m=(abs(q[:,1]-A['matL'][1])<.12);A['tai']=[q[m&(abs(q[:,2]-A['matL'][2]+1)<.25)][:,0].max(),A['matL'][1],A['matL'][2]-1.0];m=(abs(q[:,0])<.25)&(q[:,1]>A['matL'][1]-.5)&(q[:,1]<A['matL'][1]+.1);A['mui']=[0,A['matL'][1]-.08,np.percentile(q[m&(abs(q[:,1]-A['matL'][1])<.1)][:,2],97)]
    q=b[:13380];y=A['vaiL'][1]-1.4;A['lung']=[0,y,q[(abs(q[:,0])<.6)&(abs(q[:,1]-y)<.5)][:,2].min()];A['nguc']=[0,y,q[(abs(q[:,0]-.9)<.3)&(abs(q[:,1]-y)<.4)][:,2].max()];A['dinhvai']=[.95,q[(abs(q[:,0]-.95)<.15)&(q[:,1]>A['vaiL'][1]-.5)&(q[:,1]<A['matL'][1]-1)][:,1].max(),A['vaiL'][2]]
    o['neo']=np.array([A[k] for k in sorted(A)],float);nguoi.ten=sorted(A);return o
nguoi.cat=None;nguoi.keo=None
TAYAO={g:np.maximum(D[n].W('upperarm01.L'),D[n].W('upperarm01.R'))[PH[k][1]] for g,k,n in(('male','ao_m','a6'),('female','ao_f','f1'))}
TAYNG=np.maximum(W['upperarm01.L'],W['upperarm01.R'])
def luoi(N,M,dong=0):
    f=[]
    for j in range(M):
        for i in range(N):
            a=j*N+i;b=j*N+(i+1)%N;f+= [(a,b,a+N),(b,b+N,a+N)]
    return np.array(f)
F0={'than':FA,'non':NON[1],'chanvay':luoi(NV_,MV_),'dai':luoi(NV_,3)};
for k,(n,u,f) in PH.items():F0[k]=f
F0['quanh']=PH['quan'][2];T_['quanh']=T_['quan'];UV['quanh']=UV['quan']
if __name__=='__main__':
    tong=0
    for g,ten in(('male','nam'),('female','nu')):
        KH=[(-1,0),(1,0),(0,-.55),(0,.4)];o0=nguoi(g,0,0);ks=[nguoi(g,w,h) for w,h in KH];y0=o0['than'][:,1].min();J_={'neo':nguoi.ten,'mang':{},'h':[-.55,.4]};buf=b''
        for k in o0:
            kk=next((q for q in F0 if TEN(q)==k and VUA(q,g)),None);f_=F0.get(kk);t_=T_.get(kk);uv_=UV.get(kk)
            if k=='vtren':_,f_,t_,uv_=nguoi.cat
            lp=[o0[k]]+[x[k]-o0[k] for x in ks];e=dict(n=len(o0[k]),p=[])
            for a in lp:
                s=max(np.abs(a).max(),1e-6)/32767;e['p'].append([len(buf),s]);buf+=(a/s).round().astype('<i2').tobytes()
            def them(x,d):
                global buf
                if len(buf)%4:buf+=b'\0'*(4-len(buf)%4)
                x=np.asarray(x);r=[len(buf),int(x.size)];buf+=x.astype(d).tobytes();return r
            if f_ is not None:e['f']=them(f_,'<u2')
            if t_ is not None:  # vân: gốc toạ độ ở trên trái để khỏi phải lật ảnh
                v_,i_=np.unique(t_,return_inverse=True);q=uv_[v_]*[1,-1]+[0,1];lo=q.min(0);hi=q.max(0);e['u']=them(((q-lo)/(hi-lo)*65535).round(),'<u2')+[*lo.round(6).tolist(),*(hi-lo).round(6).tolist()];e['t']=them(i_.reshape(t_.shape),'<u2')
            J_['mang'][k]=e
        # mặt cơ thể bị đồ che
        che={}
        for k,(n,u,f) in PH.items():
            if not VUA(k,g) or k[:3] in('toc','may') or k in('mi','mat'):continue
            bo=D[n].bo;kk=TEN(k);q=o0['than']
            i=[a for a,t in enumerate(FA) if all(v in bo for v in t)];y=q[FA[i]].mean(1)[:,1]if i else np.array([])
            if kk=='tat':continue
            if kk=='vtren':
                L_=nguoi.che;k_=[(a,yy) for a,yy in zip(i,y) if L_[FA[a]].min()>.28];i=[a for a,_ in k_];y=[v for _,v in k_]
            if kk in('ao','khoac','vtren'):i=[a for a,yy in zip(i,y) if yy>o0[kk][:,1].min()+.35]
            if kk=='quan':i=[a for a,yy in zip(i,y) if yy<o0['quan'][:,1].max()-.3 and TAYNG[FA[a]].max()<.05]
            che[kk]=i
        J_['che']={}
        for k,i in che.items():J_['che'][k]=[len(buf),len(i)];buf+=np.array(i,'<u2').tobytes()
        J_['du']=base64.b64encode(buf).decode();s=json.dumps(J_,separators=(',',':'));open(f'nguoi-{ten}.json','w').write(s);print(ten,len(s)//1024,'KB',{k:v['n'] for k,v in J_['mang'].items()},{k:len(v) for k,v in che.items()})

    # nếp vải cho áo nữ và thân váy: ảnh cao độ theo đúng mảnh vải
    from PIL import Image,ImageFilter
    rg=np.random.default_rng(4);HG=rg.standard_normal((32,32,32))
    def nh(p):
        p=p%32;i=np.floor(p).astype(int);u=p-i;u=u*u*(3-2*u);r=0
        for a in(0,1):
            for b in(0,1):
                for c in(0,1):r=r+HG[(i[:,0]+a)%32,(i[:,1]+b)%32,(i[:,2]+c)%32]*np.prod([u[:,k] if v else 1-u[:,k] for k,v in enumerate((a,b,c))],0)
        return r
    G0=nguoi('female',0,0);f=PH['ao_f'][2];t=T_['ao_f'];uv=UV['ao_f'];S=768;PX=np.zeros((S,S,3));CO=np.zeros((S,S),bool);q=G0['ao']
    for v,c in zip(f,t):
        a=uv[c]*[S,-S]+[0,S];lo=np.floor(a.min(0)).astype(int);hi=np.ceil(a.max(0)).astype(int)+1;X,Y=np.meshgrid(np.arange(max(lo[0],0),min(hi[0],S)),np.arange(max(lo[1],0),min(hi[1],S)));d_=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
        if abs(d_)<1e-9 or X.size==0:continue
        w1=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/d_;w2=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/d_;w0=1-w1-w2;m=(w0>-.04)&(w1>-.04)&(w2>-.04);PX[Y[m],X[m]]=w0[m][:,None]*q[v[0]]+w1[m][:,None]*q[v[1]]+w2[m][:,None]*q[v[2]];CO[Y[m],X[m]]=1
    p=PX[CO];cy=q[:,1];eo=khop(co_the('female',0,0)+_lt['female'],'spine03')[1]+.15;nach=khop(co_the('female',0,0)+_lt['female'],'upperarm01.L')[1]-.9;th=np.arctan2(p[:,0],p[:,2])
    gon=lambda x,k=1.6:1-np.abs(np.clip(x*k,-1,1))**1.3
    # áo thun: nhăn xiên ở eo, kéo từ nách, buông ở lai
    wv=np.stack([nh(p*.5),nh(p*.5+9),nh(p*.5+17)],1);a_=p[:,1]*1.5+np.abs(p[:,0])*.9;h1=gon(nh(np.stack([th*.9+wv[:,0]*.3,a_+wv[:,1]*.5,p[:,2]*.2],1)))*np.exp(-((p[:,1]-eo+.3)/1.15)**2);h2=gon(nh(np.stack([(p[:,1]+np.abs(p[:,0])*1.1)*1.6+wv[:,0]*.4,np.sign(p[:,2])*3+p[:,0]*.25,p[:,1]*.2],1)))*np.exp(-((p[:,1]-nach)/.8)**2)*np.clip(np.abs(p[:,0])-.5,0,1);h3=gon(nh(np.stack([th*3.2+wv[:,0]*.3,p[:,1]*.25,p[:,2]*0+5],1)),1.1)*np.clip((eo-.4-p[:,1])/1.5,0,1)
    for ten,h in(('nep-ao',h1*.7+h2*.45+h3*.6+nh(p*.9)*.12),('nep-vay',gon(nh(np.stack([th*5.5+wv[:,0]*.25,p[:,1]*.22,p[:,2]*0+2],1)),1.2)*(np.exp(-((p[:,1]-eo)/.9)**2)+.7*np.clip((p[:,1]-nach)/1.2,0,1))+h1*.35+nh(p*.9)*.1)):
        I=np.zeros((S,S));I[CO]=h-h.mean();m=CO.astype(float)
        for _ in range(10):  # lan màu ra ngoài mép để không lộ đường nối
            s_=sum(np.roll(I*m,d,(0,1)) for d in((1,0),(-1,0),(0,1),(0,-1)));n_=sum(np.roll(m,d,(0,1)) for d in((1,0),(-1,0),(0,1),(0,-1)));e_=(m==0)&(n_>0);I[e_]=s_[e_]/n_[e_];m[e_]=1
        I=np.asarray(Image.fromarray(np.clip(128+I*50,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(3)).convert('F')).astype(float)
        for _ in range(3):I=(I+np.roll(I,1,0)+np.roll(I,-1,0)+np.roll(I,1,1)+np.roll(I,-1,1))/5
        g_=(.16/50)/(11/S);gx=(np.roll(I,-1,1)-np.roll(I,1,1))/2*g_;gy=(np.roll(I,-1,0)-np.roll(I,1,0))/2*g_;N_=np.stack([-gx,gy,np.ones_like(gx)],2);N_/=np.linalg.norm(N_,axis=2,keepdims=True);Image.fromarray(((N_*.5+.5)*255).round().astype('uint8')).save(f'{ten}.webp',quality=90)
