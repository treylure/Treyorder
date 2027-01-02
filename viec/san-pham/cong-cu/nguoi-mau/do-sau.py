"""Bản đồ độ sâu cho người mẫu: python3 do-sau.py <model.onnx của onnx-community/depth-anything-v2-small>. Ghi *.npy tạm ở thư mục đang đứng."""
import os,sys,onnxruntime as o,numpy as np
from PIL import Image
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../chot/nguoi-that/')
so=o.SessionOptions();so.intra_op_num_threads=1
s=o.InferenceSession(sys.argv[1],so);n=s.get_inputs()[0].name
for f in['nam-0','nam-1','nam-3','nu-0','nu-1','nu-3']:
    a=Image.open(G+f+'.webp').convert('RGBA');W,H=a.size;L=(H-W)//2
    c=Image.new('RGBA',(H,H+60),(205,200,192,255));c.alpha_composite(a,(L,30));c=c.convert('RGB').resize((770,826),3)
    x=(np.asarray(c,np.float32)/255-[.485,.456,.406])/[.229,.224,.225]
    d=s.run(None,{n:x.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
    d=np.asarray(Image.fromarray(d).resize((H,H+60),2))[30:30+H,L:L+W];np.save(f+'.npy',d)
def mo(a,k):
    for ax in(0,1):
        p=np.pad(a,[(k,k) if i==ax else (0,0) for i in(0,1)],'edge');c=np.cumsum(np.insert(p,0,0,ax),ax);n=a.shape[ax];a=(np.take(c,np.arange(n)+2*k+1,ax)-np.take(c,np.arange(n),ax))/(2*k+1)
    return a
for f in['nam-0','nam-1','nam-3','nu-0','nu-1','nu-3']:
    d=np.load(f+'.npy').astype(np.float64);m=(np.asarray(Image.open(G+f+'.webp').convert('RGBA'))[...,3]>200).astype(float)
    # bỏ viền bị nền kéo lùi
    e=m.copy()
    for _ in range(3): e=e*np.roll(e,1,0)*np.roll(e,-1,0)*np.roll(e,1,1)*np.roll(e,-1,1)
    v=d*e;w=e.copy();r=v.copy();k=w>0
    for b in(2,4,8,16,40,100,300):
        a,c=mo(v,b),mo(w,b);t=(~k)&(c>1e-4);r[t]=a[t]/c[t];k|=t
    r=mo(r,1);H=d.shape[0];z0=np.median(d[int(H*.3):int(H*.5)][m[int(H*.3):int(H*.5)]>0])
    r=(r-z0)*.15
    # đầu, cổ, thân, chân giữ thẳng hàng: bớt phần nhô chung của cả hàng, giữ nhô lõm trong hàng
    W=d.shape[1];cx=np.arange(W);g=np.array([np.average(r[y],weights=m[y]*np.exp(-((cx-W/2)/(W*.2))**2)+1e-6) for y in range(H)])
    kk=np.ones(151);kk/=151;gm=np.convolve(np.pad(g,75,'edge'),kk,'valid');hm=.72*np.ones(H);hm[int(H*.9):]=np.linspace(.72,.2,H-int(H*.9));r=r-(g*.55+gm*.45)[:,None]*hm[:,None]
    q=np.clip(r/.5+.5,0,1)   # 0..255 ứng với -25cm..+25cm
    i=Image.fromarray((q*255).round().astype(np.uint8)).resize((d.shape[1]//2,H//2),2);i.convert('RGB').save(G+f+'-sau.webp',quality=92,method=6)
    import os;print(f,os.path.getsize(G+f+'-sau.webp'),q[m>0].min(),q[m>0].max())
