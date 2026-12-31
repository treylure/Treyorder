"""Tách nền ảnh người mẫu (nền studio trơn) và canh cùng khổ, cùng chỗ đứng.
Cách dùng: python3 tach-nguoi.py anh-vao.png ../chot/nguoi-anh/nu-1.webp"""
import sys,os,numpy as np,cv2,onnxruntime as ort
RONG,CAO,DINH,DAY=720,1440,14,1426
vao,ra=sys.argv[1:3];I=cv2.imread(vao);h,w=I.shape[:2]
x=cv2.cvtColor(cv2.resize(I,(320,320),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)/255.
x=((x/x.max()-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype('float32')
s=ort.InferenceSession(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../chot/nen/u2netp.onnx'),providers=['CPUExecutionProvider'])
m=s.run(None,{s.get_inputs()[0].name:x})[0][0,0];m=(m-m.min())/(m.max()-m.min());m=cv2.resize(m,(w,h),interpolation=cv2.INTER_CUBIC)
K=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
# khoanh sát người bằng màu, bắt đầu từ mặt nạ thô
g=np.full((h,w),cv2.GC_BGD,np.uint8);g[cv2.dilate((m>.3).astype(np.uint8),K(41))>0]=cv2.GC_PR_BGD;g[m>.5]=cv2.GC_PR_FGD;g[cv2.erode((m>.9).astype(np.uint8),K(15))>0]=cv2.GC_FGD
cv2.grabCut(I,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);f=((g==1)|(g==3)).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(f);f=(l==1+st[1:,4].argmax()).astype(np.uint8)
# nền trơn: khớp một mặt cong theo các điểm chắc chắn là nền
J=I.astype(np.float64);yy,xx=np.mgrid[0:h,0:w];u,v=xx/w-.5,yy/h-.5;A=np.stack([u**i*v**j for i in range(5)for j in range(5-i)],-1)
q=cv2.dilate(f,K(31))==0;q[::1]&=True;id_=np.flatnonzero(q)[::23];co=np.linalg.lstsq(A.reshape(-1,A.shape[-1])[id_],J.reshape(-1,3)[id_],rcond=None)[0];B=A@co
# viền và tóc: độ trong suy từ màu nền và màu người gần nhất
trong=cv2.erode(f,K(9));ngoai=cv2.dilate(f,K(13))
_,nh=cv2.distanceTransformWithLabels(1-trong,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);bang=np.zeros((nh.max()+1,3));bang[nh[trong>0]]=cv2.GaussianBlur(I,(3,3),0).astype(float)[trong>0];F=bang[nh]
d=F-B;a=np.clip(((J-B)*d).sum(-1)/np.maximum((d*d).sum(-1),60),0,1);a=np.clip((a-.08)/.86,0,1);a[trong>0]=1;a[ngoai==0]=0
C=np.where(a[...,None]>.03,(J-(1-a[...,None])*B)/np.maximum(a[...,None],.03),F);C=np.clip(C,0,255)
r=np.dstack([C*a[...,None],a*255])
ys=np.flatnonzero((a>.5).any(1));xs=np.flatnonzero((a[ys[0]:ys[0]+(ys[-1]-ys[0])//6]>.5).any(0));k=(DAY-DINH)/(ys[-1]-ys[0]);cx=(xs[0]+xs[-1])/2
r=cv2.warpAffine(r,np.float64([[k,0,RONG/2-cx*k],[0,k,DINH-ys[0]*k]]),(RONG,CAO),flags=cv2.INTER_CUBIC);al=np.clip(r[...,3:],0,255);o=np.dstack([np.clip(r[...,:3]/np.maximum(al/255,.004),0,255),al]).astype(np.uint8);o[al[...,0]<3]=0
cv2.imwrite(ra,o,[cv2.IMWRITE_WEBP_QUALITY,88]);print(ra,os.path.getsize(ra)//1024,'KB, phóng',round(k,2))
