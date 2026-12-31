"""Ghép ảnh sản phẩm lên ảnh người mẫu nu-1.webp (đã tách nền bằng tach-nguoi.py).
Mỗi món thành một lớp trong suốt, trang chồng các lớp theo thứ tự trong nguoianh.js.
Điểm neo S là chỗ trên ảnh món, T là chỗ trên người. Đổi ảnh người mẫu thì phải chỉnh lại T.
Cách dùng: python3 ghep-do.py"""
import os,json
import numpy as np,cv2,onnxruntime as ort
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../chot/')
s=ort.InferenceSession(D+'nen/u2netp.onnx',providers=['CPUExecutionProvider'])
K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def tach(I,cam=None,ep=None):
    h,w=I.shape[:2];x=cv2.cvtColor(cv2.resize(I,(320,320),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)/255.
    x=((x/x.max()-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('float32')
    m=s.run(None,{s.get_inputs()[0].name:x})[0][0,0];m=(m-m.min())/(m.max()-m.min());m=cv2.resize(m,(w,h))
    g=np.full((h,w),cv2.GC_BGD,np.uint8);g[cv2.dilate((m>.3).astype(np.uint8),K(31))>0]=2;g[m>.5]=3;g[cv2.erode((m>.9).astype(np.uint8),K(11))>0]=1
    if cam is not None:g[cam>0]=0
    if ep is not None:g[ep>0]=1
    cv2.grabCut(I,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);return ((g==1)|(g==3)).astype(np.uint8)

A=cv2.imread(D+'../cong-cu/nu-1.webp',cv2.IMREAD_UNCHANGED);a=A[...,3]>128;b=A[...,:3].astype(int);y,x=np.mgrid[0:1440,0:720];lum=b.mean(2);sat=b.max(2)-b.min(2)
big=lambda m,n=1:(lambda r:np.isin(r[1],1+np.argsort(-r[2][1:,4])[:n]))(cv2.connectedComponentsWithStats(m.astype(np.uint8)))
quan=big(cv2.morphologyEx((a&(y>508)&(lum<152)&(sat>14)&(y<1365)).astype(np.uint8),cv2.MORPH_CLOSE,K(7))>0)
giay=a&(y>1325)&~quan
toc=big(cv2.morphologyEx((a&(y<430)&(lum<105)).astype(np.uint8),cv2.MORPH_CLOSE,K(5))>0)
ao=big(cv2.morphologyEx((a&(y>232)&(y<540)&(lum>175)&(sat<22)&~toc&~quan).astype(np.uint8),cv2.MORPH_OPEN,K(5))>0)
da=a&~quan&~giay&~toc&~ao

MN={i:tach(cv2.imread(D+f'anh/{i}.jpg')) for i in['khoac','quan-hong','vay','giay-xanh','non','balo','tui']}
Z=dict(quan=quan,giay=giay,toc=toc,ao=ao,da=da)
from numpy.linalg import solve
W,H=720,1440;P=D+'nguoi-anh/nu/';os.makedirs(P,exist_ok=True);HOP={}
A=cv2.imread(D+'../cong-cu/nu-1.webp',cv2.IMREAD_UNCHANGED).astype(np.float32);rgb,al=A[...,:3],A[...,3]/255;y,x=np.mgrid[0:H,0:W].astype(np.float32)
quan,giay,toc=Z['quan'],Z['giay'],Z['toc'];_n,_l,_s,_=cv2.connectedComponentsWithStats((~quan).astype(np.uint8));quan|=np.isin(_l,1+np.flatnonzero(_s[1:,4]<900))&(A[...,3]>90);lum=rgb.mean(2);sat=rgb.max(2)-rgb.min(2)
blur=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s);mo=lambda m,n:cv2.dilate(m.astype(np.uint8),K(n))>0;co=lambda m,n:cv2.erode(m.astype(np.uint8),K(n))>0
def da_giac(*p,s=1.):m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(p)],255,cv2.LINE_AA);return blur(m,s)/255
def tps(S,T,shape=(H,W)):
    """bản đồ ngược: điểm trên người -> điểm trên ảnh món"""
    S,T=np.float64(S),np.float64(T);U=lambda r2:np.where(r2>0,r2*np.log(r2+1e-9),0);n=len(T);k=U(((T[:,None]-T[None])**2).sum(-1))+np.eye(n)*1e-3;Q=np.c_[np.ones(n),T]
    w=solve(np.block([[k,Q],[Q.T,np.zeros((3,3))]]),np.r_[S,np.zeros((3,2))]);yy,xx=np.mgrid[0:shape[0],0:shape[1]];p=np.c_[xx.ravel(),yy.ravel()].astype(np.float64);o=np.c_[np.ones(len(p)),p]@w[n:]
    for i in range(n):o+=U(((p-T[i])**2).sum(1))[:,None]*w[i]
    return o.reshape(*shape,2).astype(np.float32)
def uon(I,m,S,T):
    M=tps(S,T);f=m.astype(np.float32);n=cv2.inpaint(I,((f<.5)&(cv2.dilate((f>.5).astype(np.uint8),K(13))>0)).astype(np.uint8),3,cv2.INPAINT_TELEA) if 0 else I
    # màu mép lấy từ trong món để không dính nền
    t=cv2.erode((f>.5).astype(np.uint8),K(5));_,l=cv2.distanceTransformWithLabels(1-t,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);b=np.zeros((l.max()+1,3),np.uint8);b[l[t>0]]=I[t>0];n=np.where(t[...,None]>0,I,b[l])
    c=cv2.remap(n,M,None,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32);a=cv2.remap(blur(t,1.2),M,None,cv2.INTER_LINEAR,borderValue=0);return c,np.clip((a-.12)/.6,0,1)
def luu(t,o):
    # cắt sát món cho nhẹ, nhớ chỗ đặt
    y_,x_=np.where(o[...,3]>0);b=[int(x_.min()),int(y_.min()),int(x_.max()+1-x_.min()),int(y_.max()+1-y_.min())];HOP[t]=b;cv2.imwrite(P+t+'.webp',o[b[1]:b[1]+b[3],b[0]:b[0]+b[2]],[cv2.IMWRITE_WEBP_QUALITY,86])
def ghi(t,c,a,bong=0,dy=8,vung=None):
    a=np.clip(a,0,1);c=np.clip(c,0,255)
    if bong:
        s=np.roll(blur(a,9),dy,0)*bong*(1 if vung is None else vung);n=a+(1-a)*s;c=c*(a/np.maximum(n,1e-3))[...,None];a=n
    o=np.dstack([c,a*255]).round().clip(0,255).astype(np.uint8);o[o[...,3]<3]=0;luu(t,o);return o
anh=lambda i:(cv2.imread(D+f'anh/{i}.jpg'),MN[i]>0 if i in MN else None)
# ---- người: phần dưới và phần trên
qm=mo(quan,5);gi=giay&~mo(quan,3)
ghi('quan-kaki',rgb,al*blur(mo(quan,3),.8));ghi('giay-trang',rgb,al*np.maximum(blur(giay,.8),0)*(y>1325))
tren=al*np.clip(1-blur(mo(quan,3),.9)*1.15,0,1)*np.clip((1330-y)/6,0,1);tren=np.where((y>800)|((y>548)&(x>262)&(x<462)),0,tren)
# cánh tay và bàn tay cắt theo màu da (đỏ hơn vải kaki, vải trắng và nền) để giữ đủ ngón
def gan(I,t):
    _,l=cv2.distanceTransformWithLabels(1-t.astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);b=np.zeros((l.max()+1,3),np.float32);b[l[t]]=I[t];return b[l]
do_=blur(rgb[...,2]-rgb[...,1],.8);S_=(do_>21)&(al>.5)&(y>335)&(y<802)&((x<264)|(x>462))&(lum>84)
_n,_l,_s,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(S_.astype(np.uint8),cv2.MORPH_OPEN,K(3)));S_=np.isin(_l,1+np.flatnonzero(_s[1:,4]>3000))
_n,_l,_s,_=cv2.connectedComponentsWithStats((~S_).astype(np.uint8));S_|=np.isin(_l,1+np.flatnonzero(_s[1:,4]<60))
ta_=np.clip((blur(S_,1.3)-.36)/.42,0,1);loi=co(S_,5);rs=np.where(loi[...,None],rgb,gan(rgb,loi));aov=Z['ao']|((y<392)&(lum>150)&(sat<30))
vt=(y>372)&((x<266)|(x>460))&~mo(aov&(y<548),3);tren=np.where(vt,ta_,tren);tren=np.where((y>548),ta_,tren);rgb_=rgb;rgb=np.where(((ta_>0)&vt|(y>548)&(ta_>0))[...,None],rs,rgb);ghi('than',rgb,tren)
tocm=blur(toc|((y<215)&(al>.5)&(np.abs(x-362)<110)),1.4);tocm=np.maximum(tocm,al*(y<235)*(lum<135));mat=da_giac((285,20),(440,20),(446,190),(415,238),(362,262),(318,240),(280,190),s=2)
ta2=al*np.clip(np.where(y<205,1,np.where(y<235,blur(mo(toc,3),1.6),blur(mo(toc,5),1.)*np.clip((222-lum)/120,0,1))),0,1);dam=toc&(lum<78);ghi('toc',np.where(((y>235)&~dam)[...,None],gan(rgb_,dam)*.6+np.minimum(rgb_,95)*.4,rgb_),ta2)
tay=ta_*(y>540);ghi('tay',rs,tay)
# ---- áo khoác
I,m=anh('khoac');yy,xx=np.mgrid[0:720,0:720];J=I.astype(int);m=(J[...,2]-J[...,0]>34)&cv2.dilate(m.astype(np.uint8),K(9)).astype(bool);m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,K(9))>0;m=m&~((xx>440)&(yy<128+(xx-440)*.33))&~((xx>540)&(yy<160+(xx-540)*2.6))&~((yy>703)&(xx>184)&(xx<534));n=cv2.connectedComponentsWithStats(m.astype(np.uint8));m=n[1]==1+n[2][1:,4].argmax()
h=np.zeros((720,720),np.uint8);cv2.fillPoly(h,[np.int32([(303,92),(316,60),(405,60),(418,92),(404,170),(385,205),(362,222),(340,206),(318,170)])],1);m=m&(h==0)
S=[(303,108),(416,108),(362,226),(180,160),(540,160),(182,430),(538,430),(178,700),(536,700),(360,712),(72,450),(622,450),(100,718),(178,718),(648,718),(572,718),(135,285),(588,285)]
T=[(316,244),(410,244),(362,300),(213,276),(509,276),(236,470),(486,470),(236,642),(486,642),(361,652),(173,488),(553,488),(180,690),(232,690),(546,690),(497,690),(177,372),(549,372)]
c,a=uon(I,m,S,T);tayao=(x<238)|(x>490);a*=np.where(tayao,np.clip((686-y)/3,0,1),np.clip((712-y)/5,0,1))
# bo cổ tay: ảnh gốc bị cắt mất nên dệt lại theo màu bo lai áo
mb=np.median(c[668:690,300:340].reshape(-1,3),0)
for x0_,x1_ in((182,231),(498,545)):
    m_=(x0_+x1_)/2;u=(x-m_)/((x1_-x0_)/2)/(1.06-.10*np.clip((y-676)/12,0,1));k=np.clip((1-np.abs(u))*22,0,1)*np.clip(y-678-2*(1-u*u),0,1)*np.clip(706+3*(1-u*u)-y,0,1)
    g_=(1.06-.42*np.abs(np.clip(u,-1,1))**2.6)*(1+.10*np.sin((x-m_)*2.1))*(.72+.28*np.clip((y-680)/7,0,1))*(1-.18*np.clip((y-700)/8,0,1));c=c*(1-k[...,None])+mb*g_[...,None]*k[...,None];a=np.maximum(a,k)
ghi('khoac',c,a,.42,10,quan&(y>711)&(y<760))
kk=np.where((y>222)&(y<706)&(a<.6)&~((x>300)&(x<414)&(y<340)),0,1)*np.where(y>690,0,1);ghi('than-khoac',rgb,tren*kk);ghi('tay-khoac',rs*(.66+.34*np.clip((y-705)/16,0,1))[...,None],tay*np.clip(1-a,0,1)*(y>698))
# ---- quần jogger ba màu
S=[(126,0),(414,0),(250,0),(118,160),(424,160),(256,136),(128,350),(236,350),(322,350),(462,350),(150,566),(242,566),(412,586),(494,582)]
T=[(262,506),(474,506),(366,506),(226,660),(504,660),(364,752),(228,1010),(344,1010),(382,1010),(498,1010),(248,1352),(338,1352),(384,1352),(474,1352)]
for k in['hong','xanh','den']:
    I,_=anh('quan-'+k) if k=='hong' else (cv2.imread(D+f'anh/quan-{k}.jpg'),0);m=MN['quan-hong']>0;yy,xx=np.mgrid[0:640,0:640];m=co(m,13)&~((yy>570)&(xx<330))&~((yy>588)&(xx>=330));c,a=uon(I,m,S,T);ghi('quan-'+k,c,a*(y>506))
# ---- giày
I,m=anh('giay-xanh');hs=cv2.cvtColor(I,cv2.COLOR_BGR2HSV);yy,xx=np.mgrid[0:640,0:640];cam=(hs[...,1]>120)&((hs[...,0]<14)|(hs[...,0]>170))&(yy>470)&(xx<290);m=m&~mo(cam,9)&(yy<np.interp(xx,[106,190,290,410,560],[480,486,511,539,560]));m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,K(15))>0;m&=yy<np.interp(xx,[106,190,290,410,560],[480,486,511,539,560]);m=m&~((yy>548)&(I.mean(2)>185))
ty=np.where(m)[0];tx=np.where(m)[1];x0,x1,y0,y1=tx.min(),tx.max(),ty.min(),ty.max();print('giày',x0,x1,y0,y1)
c1,a1=uon(I,m,[(x0,y0),(x1,y0),(x0,y1),(x1,y1)],[(356-14,1338),(244,1338),(356-14,1428),(244,1428)]) ;c2,a2=uon(I,m,[(x0,y0),(x1,y0),(x0,y1),(x1,y1)],[(384,1338),(484,1338),(384,1428),(484,1428)])
a1*=~((c1[...,2]-c1[...,0]>85)&(c1[...,2]>185));a2*=~((c2[...,2]-c2[...,0]>85)&(c2[...,2]>185));ghi('giay-xanh',c1*a1[...,None]+c2*(1-a1[...,None]),np.maximum(a1,a2))
# ---- kính
I,_=anh('kinh');m=np.zeros((720,720),np.uint8);cv2.ellipse(m,(206,374),(61,66),0,0,360,1,-1);cv2.ellipse(m,(386,386),(70,72),0,0,360,1,-1);cv2.fillPoly(m,[np.int32([(262,340),(322,346),(322,362),(262,356)])],1)
c,a=uon(I,m>0,[(206,374),(386,386),(206,440),(386,458),(206,308),(386,314)],[(334,120),(392,120),(334,144),(392,144),(334,96),(392,96)]);g=np.where(sat_:=(c.max(2)-c.min(2)>45),1,.86);ghi('kinh',c,a*g,.25,3,al>.5)
# ---- nón
I,m=anh('non');_c,_a=uon(I,m,[(10,330),(330,130),(620,400),(380,555),(150,420)],[(258,88),(352,3),(462,76),(392,106),(298,95)]);_a*=np.clip((1-np.where((x>400)&(y>40),np.hypot((x-400)/64,(y-72)/36),0))*30,0,1);ghi('non',_c,_a,.35,7,al>.5)
# ---- đồng hồ
I,_=anh('dong-ho');m=np.zeros((720,720),np.uint8);cv2.circle(m,(368,310),76,1,-1);cv2.fillPoly(m,[np.int32([(300,420),(255,375),(480,150),(525,195)])],1);u=np.float32([.707,-.707])*1;v=np.float32([.707,.707]);C=np.float32([368,310]);q=lambda i,j:tuple(C+u*i+v*j)
cx,cy=517,686;c,a=uon(I,m>0,[q(-90,0),q(90,0),q(0,75),q(0,-75),q(0,0)],[(cx-20,cy+2),(cx+20,cy-2),(cx,cy+16),(cx,cy-16),(cx,cy)]);ghi('dong-ho',c,a*np.where(np.hypot(x-cx,y-cy)<17,1,tren),.3,3,al>.5)
# ---- túi
I,m=anh('tui');x0,x1=150,560;c,a=uon(I,m,[(150,320),(560,320),(155,715),(562,715),(345,50)],[(62,948),(338,948),(66,1222),(338,1222),(204,762)]);ghi('tui',c,a)
# ---- balo: hai quai trước, thân sau lưng
I,m=anh('balo');yy=np.where(m)[0];xx_=np.where(m)[1];x0,x1,y0,y1=xx_.min(),xx_.max(),yy.min(),yy.max();c,a=uon(I,m,[(x0,y0),(x1,y0),(x0,y1),(x1,y1)],[(216,236),(508,236),(216,690),(508,690)]);ghi('balo-sau',c*.8,a)
v=cv2.resize(I[250:560,170:370],(W,H),interpolation=cv2.INTER_AREA)*0+np.float32([72,45,38]);nh=np.random.default_rng(1).normal(0,5,(H,W,1)).astype(np.float32);nh=cv2.GaussianBlur(nh,(0,0),.7)[...,None]*2
qa=np.zeros((H,W),np.float32);sh=np.ones((H,W),np.float32)
for d in(-1,1):
    t=np.linspace(0,1,90);px=362+d*(76+42*t**2.4);py=250+210*t;best=np.full((H,W),1e9,np.float32)
    for i in range(90):best=np.minimum(best,np.hypot(x-px[i],(y-py[i])*1.0))
    w=13;k=np.clip((w-best)/1.6+.5,0,1)*blur(mo(Z['ao'],3),1);qa=np.maximum(qa,k);sh=np.where(best<w+1,1.18-.55*(best/w)**3-.28*np.exp(-((best-9.5)/1.)**2),sh)
ghi('balo',(v+nh)*sh[...,None],qa*np.clip((y-250)/4,0,1),.4,6,al>.5)

# ---- váy: vải thật lấy từ ảnh váy, nếp và sáng tối lấy từ áo và nếp chân váy thật
I,m=anh('vay');hs=cv2.cvtColor(I,cv2.COLOR_BGR2HSV);If=I.astype(np.float32);v_=I[410:625,200:470].astype(np.float32);nen_=cv2.GaussianBlur(v_,(0,0),26,borderType=cv2.BORDER_REFLECT);vai=v_/nen_*nen_.mean((0,1));vai=cv2.resize(vai,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA)
o=np.vstack([np.hstack([vai,vai[:,::-1]]),np.hstack([vai[::-1],vai[::-1,::-1]])]);tl=np.tile(o,(6,3,1))
# thân váy theo đúng nếp áo
ao=cv2.morphologyEx((Z['ao']|((y>262)&(y<392)&(al>.5)&~toc&~quan&(lum>150)&(sat<26)&((x<262)|(x>460)))).astype(np.uint8),cv2.MORPH_CLOSE,K(15))>0
ao=(ao|(toc&(y>268)))&(al>.5)|((y>380)&(y<530)&(x>262)&(x<468)&(al>.5)&~((sat>26)&(lum>120)))
g=cv2.inpaint(np.clip(lum,0,255).astype(np.uint8),(toc|~mo(ao,1)).astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32);g=blur(g,1.2);sh=np.clip((g-120)/125,0,1.1);sh=.30+.80*sh**1.5
mep=blur(ao,7);sh*=.72+.28*np.clip((mep-.5)*2.6,0,1)
eo=np.exp(-((y-505)/26)**2);sh*=1-.22*eo
V=da_giac((318,232),(412,232),(404,262),(364,352),(326,262),s=.8);than_=tl[:H,:W]*sh[...,None];ta=np.clip((blur(ao,2.6)-.38)/.24,0,1)*(1-V)
# chân váy xoè
top,bot=508,1012;t=np.clip((y-top)/(bot-top),0,1);nua=108+(74*t**.75);giua=362+0*t;u=(x-giua)/nua;day=bot-16*np.abs(u)**2+5*np.sin(u*13)
nep=cv2.GaussianBlur(cv2.cvtColor(I,cv2.COLOR_BGR2GRAY),(0,0),4).astype(np.float32);mr=cv2.GaussianBlur(nep,(0,0),30);nep=nep/mr
sx=np.clip(328+u*(118+112*t),5,634).astype(np.float32);sy=(385+t*245).astype(np.float32);np_=cv2.remap(nep,sx,sy,cv2.INTER_LINEAR);np_=cv2.GaussianBlur(np_,(0,0),sigmaX=4,sigmaY=90)
gs=.98*np.clip(np_,.6,1.35)**2.2*(1-.42*np.abs(np.clip(u,-1,1))**3.2)*(.80+.20*t)*(1+.09*np.sin(u*17+t*1.2)*t**.6);gs*=1-.28*np.exp(-(y-top)/26)
xx2=(362+u*(120+60*t)+7*np.sin(u*17)*t).astype(np.float32);ch=cv2.remap(tl,np.clip(xx2,0,719),y,cv2.INTER_LINEAR)*gs[...,None]
ca=np.clip((1-np.abs(u))*nua+.5,0,1)*np.clip(y-top,0,1)*np.clip(day-y,0,1)
c=ch*ca[...,None]+than_*(1-ca[...,None]);a=np.maximum(ca,ta)
# viền cổ, viền tay
vc=np.exp(-((blur(V>.5,.8)-.5)/.22)**2)*(y>240);c=c*(1-.35*vc[...,None])
# thắt lưng thật
B=I[352:432,430-150:460] if 0 else I;bm=np.zeros((640,640),np.uint8);cv2.fillPoly(bm,[np.int32([(300,297),(407,290),(410,372),(302,370)])],1)
bc,ba=uon(I,bm>0,[(302,297),(407,292),(302,370),(410,370)],[(338,487),(390,485),(338,524),(392,524)])
da=np.clip((1-np.abs(y-506-4*((x-362)/105)**2)/12)*12,0,1)*np.clip((108-np.abs(x-362))/2,0,1);dn=(np.float32([62,96,142])+np.random.default_rng(2).normal(0,9,(H,W,1)))*(1.05-.5*(np.abs(x-362)/108)**3-.25*np.abs((y-506)/12)**3)[...,None]
dn=dn*(1+.10*np.sin(x*1.1)*np.sin(y*1.1))[...,None];c=c*(1-da[...,None])+dn*da[...,None];a=np.maximum(a,da);c=c*(1-ba[...,None])+bc*ba[...,None];a=np.maximum(a,ba)
dress=a.copy();ghi('vay',c,a,.30,7,(al>.5)&(y<540))
ghi('vay-khoac',c,dress*np.where((y>640)|((x>306)&(x<412)&(y<345)),1,0))
# da ở cổ chữ V thay cho cổ áo thun
dm=rgb[214:226,345:380].mean((0,1));dt=rgb[430:560,490:512].reshape(-1,3);dt=np.median(dt,0);print('da',dm,dt);dm=dm*.6+dt*.4;dv=dm*(1.0-.05*np.clip((y-240)/110,0,1)+.03*np.exp(-((x-364)/9)**2))[...,None]+cv2.GaussianBlur(np.random.default_rng(3).normal(0,4,(H,W,1)).astype(np.float32),(0,0),1.1)[...,None]
xg=.10*(np.exp(-((y-262-.10*np.abs(x-364))/5)**2)*(np.abs(x-364)>10)*(np.abs(x-364)<60));cv=np.clip((y-226)/16,0,1)*da_giac((300,226),(425,226),(425,275),(372,364),(356,364),(305,275),s=2);ghi('nguc',dv*1.0,cv*(al>.5))
# chân: dựng theo màu da thật của người mẫu
Y=[985,1040,1085,1130,1180,1240,1300,1345,1385];Lr=[44,40,37,36,40,36,27,22,22];Lx=[312,310,308,307,305,303,302,302,302]
dm=dt*1.03;cl=np.zeros((H,W,3),np.float32);la=np.zeros((H,W),np.float32)
for d in(-1,1):
    cxx=np.interp(y,Y,Lx);cxx=blur(cxx,8);cxx=cxx if d<0 else 726-cxx;rr=blur(np.interp(y,Y,Lr),9);lech=2.5*np.exp(-((y-1185)/50)**2)*d;u=(x-cxx-lech)/rr
    sd=1.02-.24*np.clip(np.abs(u),0,1)**2.6-.05*u;goi=np.exp(-((y-1078)/26)**2);sd+=goi*(.045*np.exp(-(u/.45)**2)-.05*np.exp(-((np.abs(u)-.62)/.16)**2))-.035*np.exp(-((y-1108)/8)**2)*np.exp(-(u/.5)**2);sd+=.03*np.exp(-(u/.16)**2)*np.clip((y-1115)/40,0,1);sd*=1-.42*np.exp(-np.clip(y-1000,0,None)/20)
    k=np.clip((1-np.abs(u))*rr/1.3,0,1)*(y>985)*(y<1392);hh=np.stack([dm[0]*np.maximum(sd,.05)**1.35,dm[1]*np.maximum(sd,.05)**1.12,dm[2]*np.maximum(sd,.05)**.92],-1);cl=cl*(1-k[...,None])+hh*k[...,None];la=np.maximum(la,k)
cl+=cv2.GaussianBlur(np.random.default_rng(4).normal(0,5,(H,W)).astype(np.float32),(0,0),1.2)[...,None];ghi('chan',cl,la)
kv=np.where((mo(Z['ao'],7)|mo((y>232)&(y<400)&(sat<26)&(lum>140)&~toc,7))&(y>222)&(y<548),0,1);kv=np.maximum(kv,(dress>.6)|(cv*(al>.5)>.5));duoi=(y>330)&(y<560)&mo(S_,25)&(dress>.05);tv=np.where((y>262)&(al>0),0,tren);tv=np.where(y>330,ta_,tv);tv=np.where(duoi,1,tv);tv=np.where((y<=262)&(kv<.5)&(dress<.5),0,tv);ghi('than-vay',np.where((y>330)[...,None],rs,rgb),tv)
js=open(D+'anhmau.js',encoding='utf8').read();i=js.index('window.ANHMAU=');open(D+'anhmau.js','w',encoding='utf8').write(js[:i]+"window.ANHMAU={nu:{goc:'nguoi-anh/nu/',kho:[720,1440],mon:['ao','khoac','quan-kaki','quan-hong','vay','giay-xanh','non','kinh','balo','dong-ho','tui'],lop:"+json.dumps(HOP,separators=(',',':'))+"},nam:null}\n")
