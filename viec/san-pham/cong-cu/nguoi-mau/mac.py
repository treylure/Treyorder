# tách từng món từ ảnh đã mặc đủ đồ thành lớp đắp lên ảnh gốc
import cv2,numpy as np,json,os,sys
from PIL import Image
RA=__import__('os').path.abspath(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../chot/nguoi-that')+'/';ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
G=lambda m,s:cv2.GaussianBlur(m.astype('f4'),(0,0),s);E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r*2+1,)*2);no=lambda m,r:cv2.dilate(m.astype('u1'),E(r))>0;bao=lambda m,r:cv2.morphologyEx(m.astype('u1'),cv2.MORPH_CLOSE,E(r))>0;mo=lambda m,r:cv2.morphologyEx(m.astype('u1'),cv2.MORPH_OPEN,E(r))>0
def lon(m,k=1,it=40):
    n,l,st,_=cv2.connectedComponentsWithStats(m.astype('u1'));o=np.zeros(m.shape,bool)
    for i in sorted(range(1,n),key=lambda i:-st[i,4])[:k]:
        if st[i,4]>=it:o|=l==i
    return o
def doc(f):
    a=cv2.imread(f,-1).astype('f4');h=cv2.cvtColor(a[...,:3]/255,cv2.COLOR_BGR2HSV);return a,a[...,3]/255,h[...,0],h[...,1],h[...,2]
def goc(g):
    a,A,h,s,v=doc(f'{g}1-c.png');n,l,st,_=cv2.connectedComponentsWithStats((A>.3).astype('u1'));to=1+st[1:,4].argmax();A=A*cv2.dilate((l==to).astype('u1'),np.ones((9,9)));ys=np.where((A>.5).sum(1)>2)[0];xs=np.where((A>.5).sum(0)>2)[0];return a,A,h,s,v,max(0,xs[0]-10),max(0,ys[0]-6),ys[0],ys[-1]
da=lambda h,s,v:((h<48)|(h>345))&(s>.17)&(s<.72)&(v>.3)
kq={'nu':{},'nam':{}}
def ghi(g,ten,b,Ab,M,ox,oy,xoa=None):
    al=(M*Ab).clip(0,1);al[al<.02]=0;xoa=None if xoa is None else ((xoa.clip(0,1)-al)/np.maximum(1-al,.02)).clip(0,1);v=al if xoa is None else np.maximum(al,xoa);ys=np.where(v.max(1)>.02)[0];xs=np.where(v.max(0)>.02)[0];y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1;c=slice(y0,y1),slice(x0,x1)
    Image.fromarray(np.dstack([b[...,[2,1,0]].clip(0,255),al*255])[c].astype('u1')).save(f'{RA}{g}-mac-{ten}.webp',quality=90,alpha_quality=95,method=6);r=dict(anh=f'{g}-mac-{ten}.webp',x=int(x0-ox),y=int(y0-oy))
    if xoa is not None:
        z=np.zeros((*al.shape,4),'u1');z[...,3]=(xoa.clip(0,1)*255);Image.fromarray(z[c]).save(f'{RA}{g}-mac-{ten}-xoa.webp',quality=40,alpha_quality=80,method=6);r['xoa']=f'{g}-mac-{ten}-xoa.webp'
    kq[g][ten]=r
def trai(b,tot,can):   # chỗ cần vá lấy màu vải gần nhất ngay bên trong, rồi làm mịn, không kéo màu nền vào
    _,lb=cv2.distanceTransformWithLabels((~tot).astype('u1'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);ty,tx=np.where(tot);bg=np.zeros((lb.max()+1,3),'f4');bg[lb[ty,tx]]=b[ty,tx,:3];c=bg[lb];c=np.where(can[...,None],cv2.GaussianBlur(c,(0,0),2.2),c);o=b.copy();o[...,:3]=np.where((can|~tot)[...,None],c,b[...,:3]);return o
def quan_(g,ten,b,Ab,hb,sb,vb,n,mau):
    a,A,h,s,v,ox,oy,y0,y1=n;yy=(np.arange(a.shape[0])[:,None]-y0)/(y1-y0);L=np.asarray(Image.open(RA+g+'-1-lop.webp').convert('RGB')).astype('f4')/255;J=np.zeros_like(A);J[oy:oy+L.shape[0],ox:ox+L.shape[1]]=L[...,1]
    J=J*A;jy=np.where((J>.5).sum(1)>12)[0];hem=jy[-1];w=bao(mo(mau&(Ab>.5)&(yy>.49)&(yy<.93),2),5);w=lon(w,2,800);wy=np.where(w.sum(1)>12)[0];g0=wy[-1];top=jy[0]
    # kéo dài cho gấu quần chạm đúng chỗ gấu quần gốc
    H,W=A.shape;k=(g0-top)/max(1,hem+7-top);my=np.where(np.arange(H)>top,top+(np.arange(H)-top)*k,np.arange(H)).astype('f4');mx,mY=np.meshgrid(np.arange(W,dtype='f4'),my);re=lambda i:cv2.remap(i.astype('f4'),mx,mY,cv2.INTER_CUBIC)
    b2=np.dstack([re(b[...,i]) for i in range(3)]);w0=w;
    if ten=='quan-hong':   # mép ngoài ống quần bị túi che: nắn lại thành đường trơn theo phần thấy rõ
        Y=np.where(w.any(1))[0];Y=Y[Y>top+60];l=np.array([np.where(w[t])[0][0] for t in Y]);p=np.array([np.where(w[t])[0][-1] for t in Y]);yb=(Y<top+78)|((Y>top+172)&(Y<top+285))|(Y>g0-34);fit=lambda e:np.polyval(np.polyfit((Y[yb]-500)/250,e[yb],3),(Y-500)/250)
        L2,P2=fit(l),fit(p);ye=int(y0+.66*(y1-y0));je=np.where(J[ye]>.25)[0];nhe=np.clip(1-(Y-ye)/110,0,1)*(Y>=ye);L2=L2+(je[0]-L2[np.searchsorted(Y,ye)])*nhe;P2=P2+(je[-1]-P2[np.searchsorted(Y,ye)])*nhe;w=w.copy()
        for t,i,j in zip(Y,L2,P2):
            i,j=int(round(i)),int(round(j));z=w[t].copy();z[:i]=0;z[j+1:]=0;k1=np.where(z)[0]
            if len(k1):z[i:k1[0]]=1;z[k1[-1]:j+1]=1
            w[t]=z
        tot=mo(w0&w&(vb>.42)&mau,1);b=trai(b,cv2.erode(tot.astype('u1'),np.ones((5,5)))>0,w&~tot);Ab=np.maximum(Ab,w)
        b2=np.dstack([re(b[...,i]) for i in range(3)])
    M=G(re(w.astype('f4'))>.5,.8);tay=G(mo(da(h,s,v)&(A>.5),1)&(yy>.4)&(yy<.62),.7)*(1-G(mo(mau,1),1)*0);vung=(yy<.66)&(J>.25);lo=vung&(M<.98);b2=cv2.inpaint(b2.clip(0,255).astype('u1'),(no(lo,1)|(~(re(w.astype('f4'))>.9)&(yy<.67))).astype('u1')*255,4,cv2.INPAINT_TELEA).astype('f4');day=np.where(vung,np.maximum(M,G(J>.25,.7)),M);M=day*(1-tay);Ab=np.where(vung,1.,Ab)
    if ten=='quan-hong':K9=np.ones((13,1),'u1');M=np.maximum(M,cv2.morphologyEx(M.astype('f4'),cv2.MORPH_CLOSE,K9)*(1-tay)*(yy>.6));Ab=np.maximum(Ab,M);tt=M>.97;b2=trai(b2,cv2.erode((re(tot.astype('f4'))>.9).astype('u1'),np.ones((3,3)))>0,(M>.02)&~(re(w.astype('f4'))>.95)&(yy>.6))
    ghi(g,ten,b2,np.clip(np.where(vung,1.,re(Ab)),0,1),M,ox,oy,np.maximum(M,G(no(J>.3,3),1)*(1-tay)*ss(yy,(top-y0)/(y1-y0)-.002,(top-y0)/(y1-y0)+.004)))
    print(g,ten,'gấu',g0,'→',hem)
def bo_a(g):
    n=goc(g);a,A,h,s,v,ox,oy,y0,y1=n;b,Ab,hb,sb,vb=doc(f'mac-{g}-a-c.png');yy=(np.arange(a.shape[0])[:,None]-y0)/(y1-y0);xx=np.arange(a.shape[1])[None];H,W=A.shape
    R=cv2.imread(f'{g}1.png').astype('f4');Rb=cv2.imread(f'mac-{g}-a.png').astype('f4');d=np.abs(R-Rb).max(2)
    oliu=(hb>28)&(hb<75)&(sb>.2)&(vb<.72)&~((hb<34)&(vb>.6));quan_(g,'quan-kaki',b,Ab,hb,sb,vb,n,oliu)
    # giày
    L=np.asarray(Image.open(RA+g+'-1-lop.webp').convert('RGB')).astype('f4')/255;J=np.zeros((H,W),'f4');B=J.copy();J[oy:oy+L.shape[0],ox:ox+L.shape[1]]=L[...,1];B[oy:oy+L.shape[0],ox:ox+L.shape[1]]=L[...,2]
    gi=(yy>.92)&(Ab>.35)&~mo(oliu&(yy<.945),2);gi=lon(bao(gi,3),2,300);M=G(gi,.7)*(1-G(J>.5,.7));ghi(g,'giay-xanh',b,Ab,M,ox,oy,np.maximum(M,G(no((B>.4)&(J<.5),2),.8)*(1-G(J>.5,.7))))
    # nón: lấy trọn phần đầu từ vành nón trở lên
    non=lon(mo((yy<.0585)&(Ab>.5)&(sb<.28)&(vb>.16)&(vb<.62)&(d>18),4),1);hang=np.array([np.where(non[:,x])[0][-1] if non[:,x].any() else -1 for x in range(W)]);co=np.where(hang>0)[0];lo=np.interp(np.arange(W),co,cv2.GaussianBlur(hang[co].astype('f4')[None],(0,0),3)[0]);M=1-ss(np.arange(H)[:,None]-lo[None],1,9);M=M*(yy<.1);ghi(g,'non',b,Ab,M,ox,oy,M*(np.arange(H)[:,None]<lo.max()+9))
    # kính
    k=lon(mo((hb>75)&(hb<200)&(sb>.25)&(vb<.45)&(yy>.045)&(yy<.11)&(A>.9),1),2,60);P=np.zeros((H,W),'u1');n2,l2,_,ct=cv2.connectedComponentsWithStats(k.astype('u1'))
    for i in range(1,n2):
        p=cv2.findContours((l2==i).astype('u1'),0,1)[0][0];(cx,cy),(p1,p2),t=cv2.fitEllipse(cv2.convexHull(p));cv2.ellipse(P,((cx,cy),(p1+4.5,p2+4.5),t),1,-1)
    cy=ct[1:,1].mean();vang=(hb>20)&(hb<60)&(d>30)&(np.abs(np.arange(H)[:,None]-cy)<7)&(A>.9);k=(P>0)|(vang&no(P>0,14));M=G(k,.6);print(g,'kính',int(P.sum()),ct[1:].round().tolist());ghi(g,'kinh',b,Ab,M,ox,oy)
    # đồng hồ
    t=(d>30)&(yy>.42)&(yy<.56)&((xx<A.shape[1]*.33)|(xx>A.shape[1]*.66))&(Ab>.4)&((sb<.14)|(vb<.3));t=lon(bao(t,4),1);M=G(no(t,1),.7);ghi(g,'dong-ho',b,Ab,M,ox,oy)
    # dây balo và phần thân balo ló ra sau lưng
    l=(hb>195)&(hb<250)&(sb>.3)&(yy>.13)&(yy<.5)&(Ab>.3);l=lon(bao(l|((vb<.3)&(d>40)&(yy>.16)&(yy<.48)&(Ab>.3)),2),4,150);M=G(l,.7);ghi(g,'balo',b,Ab,M,ox,oy)
def mau_(b,w,bgr):   # kéo màu trung bình về đúng màu món của shop, giữ nếp vải
    L=cv2.cvtColor((b.clip(0,255)/255).astype('f4'),cv2.COLOR_BGR2LAB);t=cv2.cvtColor(np.float32([[bgr]])/255,cv2.COLOR_BGR2LAB)[0,0];m=np.median(L[w],0);L[...,0]=t[0]+(L[...,0]-m[0])*.95;L[...,1:]=t[1:]+(L[...,1:]-m[1:])*.8;return cv2.cvtColor(L,cv2.COLOR_LAB2BGR).clip(0,1)*255
def bo_b(g):
    n=goc(g);a,A,h,s,v,ox,oy,y0,y1=n;b,Ab,hb,sb,vb=doc(f'mac-{g}-b-c.png');H,W=A.shape;yy=(np.arange(H)[:,None]-y0)/(y1-y0);R=cv2.imread(f'{g}1.png').astype('f4');Rb=cv2.imread(f'mac-{g}-b.png').astype('f4');d=np.abs(R-Rb).max(2);giong=(cv2.GaussianBlur(d,(0,0),1.5)<48)&(h<48)&(s>.15)&(A>.5)
    w=~giong&((hb<34)|(hb>352))&(sb>.62)&(yy>.13)&(yy<.56)&(Ab>.4);w=lon(mo(w,2),3,1500);w=bao(w,4)&~(giong&((yy<.19)|(yy>.47)))&~(((hb>318)&(hb<352)&(sb>.1)&(sb<.58))|((sb<.2)&(vb>.55)&(yy>.2)));
    if g=='nu':   # lấp kín áo khoác và xoá miếng nhãn tròn trên tay áo
        f=w.astype('u1');ct=cv2.findContours(f,cv2.RETR_CCOMP,1);lap=np.zeros_like(f)
        for i,c in enumerate(ct[0]):
            if ct[1][0][i][3]>=0 and cv2.contourArea(c)<900:cv2.drawContours(lap,ct[0],i,1,-1)
        xs=np.arange(W)[None];tx=np.where(w.any(0))[0].mean();w=w&~((yy>.36)&(np.abs(xs-tx)<52)&((vb<.55)|(hb>345)|(sb<.6)));w=lon(mo(w,3),3,1500);nh=(yy>.235)&(yy<.3)&(xs>W*.66)&(Ab>.5)&(hb<400)&(sb<.58);nh=lon(nh,1);w=w|(lap>0)|mo(bao(nh,3),1);hu=no(nh|((lap>0)&(sb<.5)),3);b=trai(b,cv2.erode((w&~hu&(sb>.6)&(vb>.5)).astype('u1'),np.ones((3,3)))>0,hu&w) if 0 else np.where((hu&w)[...,None],trai(b,cv2.erode((w&~hu&(sb>.6)&(vb>.5)).astype('u1'),np.ones((3,3)))>0,hu&w),b)
    co=np.array([np.where(w[:,x])[0][-1] if w[:,x].any() else 0 for x in range(W)]);M=G(w,.7)
    b2=mau_(b,w&(sb>.62),(78,108,192));xx=np.arange(W)[None];tr=np.where(w.any(0))[0].mean();ben=da(h,s,v)&(yy>.2)&(np.abs(xx-tr)>72)&(np.arange(H)[:,None]<co[None]-4);xo=np.maximum(M,G(no(ben,2)&~w&(np.arange(H)[:,None]<co[None]-4),.7));ghi(g,'khoac',b2,np.maximum(Ab,w),M,ox,oy,xo)
    t=(hb>18)&(hb<48)&(sb>.18)&(sb<.7)&(yy>.555)&(Ab>.35)&(vb<.72);t&=d>22;t=lon(bao(mo(t,1)|(t&(yy<.72)),2),1,2000)
    q=bao(t,6)&(yy>.67);cx=np.where(t.any(0))[0];qu=(d>26)&~(((hb<12)|(hb>318))&(sb>.1)&(sb<.55))&(Ab>.5)&(yy>.575)&(yy<.7)&(np.arange(W)[None]>=cx[0])&(np.arange(W)[None]<=cx[-1])&~giong&(~((hb>190)&(hb<250)&(sb>.3)));t=lon(bao(t|q|mo(qu,1),1),1,2000);b3=mau_(b,t,(92,132,172));ghi(g,'tui',b3,Ab,G(t,.7),ox,oy);print(g,'khoác',int(w.sum()),'túi',int(t.sum()))
    if g=='nu':
        hong=((hb<9)|(hb>318))&(sb>.1)&(sb<.55)&(vb>.24);quan_(g,'quan-hong',b,Ab,hb,sb,vb,n,hong)
def bo_d(g):   # váy: thay trọn từ cổ xuống chân vì áo thun, quần của ảnh gốc đều phải bỏ
    n=goc(g);a,A,h,s,v,ox,oy,y0,y1=n;b,Ab,hb,sb,vb=doc(f'mac-{g}-d-c.png');H,W=A.shape;yy=(np.arange(H)[:,None]-y0)/(y1-y0);M=np.broadcast_to(ss(yy,.135,.16),A.shape).copy();ghi(g,'vay',b,Ab,M,ox,oy,M);print(g,'váy')
if __name__=='__main__':
    f=RA+'mac.json'
    if os.path.exists(f):kq=json.load(open(f))
    for g,k in [x.split('-') for x in sys.argv[1:]]:globals()['bo_'+k](g)
    json.dump(kq,open(f,'w'),separators=(',',':'));print({g:list(x) for g,x in kq.items()})
