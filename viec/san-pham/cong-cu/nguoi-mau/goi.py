# gói ảnh đã tách nền thành ảnh + lớp đồ + số đo từng lát
import sys,json,os,numpy as np,cv2
from PIL import Image
RA=__import__('os').path.abspath(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../chot/nguoi-that')+'/'
CO={'nu':(160,{'0':44,'1':55,'2':68,'3':88}),'nam':(170,{'0':50,'1':66,'2':82,'3':102})}
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
kq={}
for g,(cao,ks) in CO.items():
    muc=[]
    for k,kg in ks.items():
        f=f'{g}{k}-c.png'
        if not os.path.exists(f):continue
        a=cv2.imread(f,-1).astype(np.float32);A=a[...,3]/255;n,l,st,_=cv2.connectedComponentsWithStats((A>.3).astype(np.uint8));to=1+st[1:,4].argmax();A=A*cv2.dilate((l==to).astype(np.uint8),np.ones((9,9)));a[...,3]=A*255
        ys=np.where((A>.5).sum(1)>2)[0];xs=np.where((A>.5).sum(0)>2)[0];y0,y1,x0,x1=ys[0],ys[-1],xs[0],xs[-1];a=a[max(0,y0-6):y1+7,max(0,x0-10):x1+11];A=a[...,3]/255;H,W=A.shape;y0=6;y1=H-7
        hsv=cv2.cvtColor((a[...,:3]/255).astype(np.float32),cv2.COLOR_BGR2HSV);h,s,v=hsv[...,0],hsv[...,1],hsv[...,2];yy=(np.arange(H)[:,None]-y0)/(y1-y0)
        xanh=ss(s,.2,.34)*ss(h,190,203)*(1-ss(h,250,262))*ss(yy,.42,.45)*(1-ss(yy,.965,.985))
        r=(xanh*A).sum(1);dq=(np.where(r>.3*(A.sum(1)+1e-3))[0][0]-y0)/(y1-y0);cq=(np.where((r>.3*(A.sum(1)+1e-3)))[0][-1]-y0)/(y1-y0)
        da0=((h<55)&(s>np.where(yy<.24,.2,.27))&(v>.3)).astype(np.uint8);da0=cv2.morphologyEx(da0,cv2.MORPH_OPEN,np.ones((3,3)))
        # khe hở giữa tay và hông còn sót nền xám: khoét bỏ
        khe=((s<.2)&(v>.5)&(yy>dq+.012)&(yy<cq-.02)&~(((h<40)|(h>330))&(s>.05))).astype(np.uint8);khe=cv2.dilate(khe,np.ones((3,3)));A=A*(1-cv2.GaussianBlur(khe.astype(np.float32),(0,0),.6)).clip(0,1);a[...,3]=A*255
        # áo: gieo mầm chắc chắn rồi dò viền bằng GrabCut
        b8=a[...,:3].clip(0,255).astype(np.uint8);toi=v<.34;y_=np.broadcast_to(yy,A.shape)
        ro=((s<.1)&(v>.62)&(y_>.15)&(y_<dq+.005)&(A>.9)).astype(np.uint8);ro=cv2.morphologyEx(ro,cv2.MORPH_OPEN,np.ones((5,5)));n,l,st,_=cv2.connectedComponentsWithStats(ro);ro=(l==1+st[1:,4].argmax()).astype(np.uint8);ro=cv2.erode(ro,np.ones((3,3)))
        ko=(A<.3)|toi|(y_<.115)|(y_>dq+.02)|(xanh>.6)|((h<50)&(s>.3)&(v>.35)&(cv2.morphologyEx(((h<50)&(s>.24)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)))>0))
        gc=np.full(A.shape,cv2.GC_PR_BGD,np.uint8);gc[(s<.2)&(v>.45)]=cv2.GC_PR_FGD;gc[ko]=cv2.GC_BGD;gc[ro>0]=cv2.GC_FGD
        Z=[np.zeros((1,65)),np.zeros((1,65))];lab=cv2.cvtColor(b8,cv2.COLOR_BGR2LAB);cv2.setRNGSeed(1);cv2.grabCut(lab,gc,None,*Z,6,cv2.GC_INIT_WITH_MASK);ao=((gc==1)|(gc==3)).astype(np.uint8);ao=cv2.morphologyEx(ao,cv2.MORPH_OPEN,np.ones((5,5)));n,l,st,_=cv2.connectedComponentsWithStats(ao);ao=(l==1+st[1:,4].argmax()).astype(np.uint8);ao=cv2.morphologyEx(ao,cv2.MORPH_CLOSE,np.ones((5,5)))
        # viền sát nền trống: nới ra cho khỏi còn sợi trắng
        ao=np.maximum(ao,cv2.dilate(ao,np.ones((5,5)))*((A<.97)|(s<.2)))*(~toi);ao=cv2.GaussianBlur(ao.astype(np.float32),(0,0),.8)
        quan=np.maximum(xanh,ss(yy,dq+.012,dq+.03)*(1-ss(yy,cq-.01,cq+.002))*(1-ss(((h<55)&(s>.16)&(v>.35)).astype(np.float32),.4,.6)));quan=cv2.GaussianBlur(cv2.medianBlur((quan*255).astype(np.uint8),5),(0,0),.8)/255
        # tay nằm cạnh quần: bỏ vùng da
        da=((h<50)&(s>.16)&(s<.75)&(v>.35)).astype(np.uint8);da=cv2.morphologyEx(da,cv2.MORPH_OPEN,np.ones((3,3)));quan*=1-cv2.GaussianBlur(da.astype(np.float32),(0,0),.8)
        giay=ss(yy,cq-.005,cq+.012)*(1-da);quan=quan*(1-ao)
        M=np.dstack([ao,quan,giay]).clip(0,1);lum=(a[...,2]*.3+a[...,1]*.59+a[...,0]*.11)/255;sang=[float(np.percentile(lum[(M[...,i]>.7)&(A>.9)],80)) for i in range(3)]
        w=A.sum(1);prof=cv2.GaussianBlur(w[y0:y1+1,None].astype(np.float32),(1,0) if 0 else (1,31),0)[:,0]/(y1-y0);ng=np.interp(np.linspace(0,1,72),np.linspace(0,1,len(prof)),prof)
        # cằm: chỗ da hẹp nhất dưới mặt, ảnh thẳng đứng nên nằm quanh 12-15% chiều cao
        truc=float((A*np.arange(W)).sum(1)[int(y0+.5*(y1-y0)):int(y0+.9*(y1-y0))].sum()/A[int(y0+.5*(y1-y0)):int(y0+.9*(y1-y0))].sum())
        t=f'{g}-{k}';Image.fromarray(a[...,[2,1,0,3]].clip(0,255).astype(np.uint8)).save(RA+t+'.webp',quality=90,alpha_quality=95,method=6);Image.fromarray((M*255).astype(np.uint8)).save(RA+t+'-lop.webp',quality=80,method=6)
        muc.append(dict(bmi=round(kg/(cao/100)**2,2),anh=t+'.webp',lop=t+'-lop.webp',dinh=int(y0),chan=int(y1),truc=round(truc,1),cam=.132,sang=[round(x,3) for x in sang],ngang=[round(float(x),4) for x in ng]))
        print(t,a.shape,'quần',round(dq,3),round(cq,3),'sáng',muc[-1]['sang'],'ngang TB',round(float(w[y0:y1].mean()/(y1-y0)),4))
        cv2.imwrite(t+'-m.png',(M*A[...,None]*255).astype(np.uint8))
    if muc:kq[g]=dict(cao=cao,muc=muc)
json.dump(kq,open(RA+'so.json','w'),separators=(',',':'))
