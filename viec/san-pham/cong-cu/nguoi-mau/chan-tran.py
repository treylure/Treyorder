"""Dựng lớp chân trần cho quần ngắn: lấy bắp chân và giày của ảnh váy (nu-mac-vay), nắn theo dáng đứng của từng mẫu, nối thêm phần đùi.
Chạy: python3 chan-tran.py  -> chot/nguoi-that/{nam,nu}-chan.webp, {nam,nu}-chan-xoa.webp và in toạ độ cho mac.json"""
import json,os
import numpy as np
from PIL import Image,ImageFilter
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../chot/nguoi-that/')
V=np.asarray(Image.open(D+'nu-mac-vay.webp').convert('RGBA')).astype(float);M=json.load(open(D+'mac.json'))
R,G,B,A=[V[...,i] for i in range(4)];H,W=A.shape
da=(A>120)&(R>G+12)&(R<250)&~((R>150)&(G<95))
# hàng bắt đầu thấy da trọn hai chân, và hai khoảng chân
def doan(y):
    r=np.where(A[y]>128)[0];s=np.split(r,np.where(np.diff(r)>2)[0]+1);return [(int(a[0]),int(a[-1])) for a in s if len(a)>8]
y0=next(y for y in range(540,620) if len(doan(y))==2 and all(da[y,a+4:b-4].mean()>.97 for a,b in doan(y)))+4
yc=next(y for y in range(H-60,y0,-1) if len(doan(y))==2)
g=(doan(y0)[0][1]+doan(y0)[1][0])//2;ky=next(y for y in range(700,H) if (V[y,:,:3].min(1)[A[y]>128]>200).mean()>.25)
print('chân từ hàng',y0,'giày từ',ky,'khe',g,doan(y0),doan(ky))
def lay(Y,X):  # nội suy
    Y=np.clip(Y,0,H-1.01);X=np.clip(X,0,W-1.01);a=Y.astype(int);b=X.astype(int);u=(Y-a)[...,None];v=(X-b)[...,None]
    P=V.copy();P[...,:3]*=P[...,3:]/255
    return (P[a,b]*(1-v)+P[a,b+1]*v)*(1-u)+(P[a+1,b]*(1-v)+P[a+1,b+1]*v)*u
def dung(ten,x,y,w,h,chan,tyle):
    """chan: mỗi chân = (gối (tâm, rộng, hàng), cổ chân (tâm, hàng), đùi (mép trái, mép phải, hàng)), toạ độ trong lớp"""
    o=np.zeros((h,w,4))
    for i,((gc,gw,gy),(cc,cy),(dl,dr,dy)) in enumerate(chan):
        lo,hi=(0,g) if i==0 else (g,W);yy,xx=np.mgrid[0:h,0:w].astype(float)
        mep=[doan(r) for r in range(y0,ky)];L=np.array([m[i][0] for m in mep if len(m)==2],float);P=np.array([m[i][1] for m in mep if len(m)==2],float)
        muot=lambda v:np.convolve(np.pad(v,4,'edge'),np.ones(9)/9,'valid');L=muot(L);P=muot(P);tam=(L+P)/2;rong=P-L+1;n=len(tam);k0=gw/rong[0]
        Y=np.zeros(h);C=np.zeros(h);S=np.ones(h);T=np.zeros(h)
        for r in range(h):
            if r>=cy: Y[r]=y0+n-1+(r-cy)/tyle;C[r]=cc-0;S[r]=tyle;T[r]=tam[-1]
            elif r>=gy:
                t=(r-gy)/(cy-gy);q=t*(n-1);Y[r]=y0+q;j=int(q);T[r]=tam[j];S[r]=k0*(1-t)+tyle*t;C[r]=gc*(1-t)+cc*t+(tam[j]-(tam[0]*(1-t)+tam[-1]*t))*S[r]
            else:
                t=(gy-r)/(gy-dy);ql=min(1,t)**1.15;l=(gc-gw/2)*(1-ql)+dl*ql;p=(gc+gw/2)*(1-ql)+dr*ql;j=int(min(n*.3,(gy-r)*.45)*.999);Y[r]=y0+j;T[r]=tam[j];S[r]=(p-l)/rong[j];C[r]=(l+p)/2
        X=(xx-C[:,None])/S[:,None]+T[:,None];q=lay(np.repeat(Y[:,None],w,1),X);ok=(X>=lo)&(X<hi)&(Y[:,None]<H-1);q[~ok]=0
        # đùi: bóng nhẹ hai mép cho tròn
        m=q[...,3]>o[...,3];o[m]=q[m]
    o[:max(0,int(min(c[2][2] for c in chan)))]=0
    # chân cùng màu da với tay của chính mẫu đó
    b=np.asarray(Image.open(D+ten+'-1.webp').convert('RGBA')).astype(float)[330:470];tay=b[(b[...,3]>200)&(b[...,0]>b[...,2]+35)][:,:3]
    al=np.maximum(o[...,3:],1);rg=o[...,:3]*255/al;dm=(o[...,3]>200)&(rg[...,0]>rg[...,2]+25);hs=np.median(tay,0)/np.median(rg[dm],0);sac=np.clip((rg[...,0]-rg[...,2]-12)/25,0,1)[...,None];o[...,:3]=np.minimum(o[...,:3]*(1+(hs-1)*sac),o[...,3:])
    a=np.clip(o[...,3:],0,255);rgb=np.where(a>0,o[...,:3]*255/np.maximum(a,1),0);im=Image.fromarray(np.concatenate([np.clip(rgb,0,255),a],2).astype('uint8'),'RGBA');im.save(D+ten+'-chan.webp',quality=90);return im
def xoa(ten,g,x,y,w,h):
    """xoá hết quần jean và giày có sẵn: mọi điểm dưới lai áo trừ tay (màu da) và áo trắng"""
    b=np.asarray(Image.open(D+g+'-1.webp').convert('RGBA')).astype(float);k=np.asarray(Image.open(D+g+'-mac-quan-kaki.webp').convert('RGBA'))[...,3];K=M[g]['quan-kaki'];m=np.zeros(b.shape[:2])
    hh=min(k.shape[0],m.shape[0]-K['y']);ww=min(k.shape[1],m.shape[1]-K['x']);m[K['y']:K['y']+hh,K['x']:K['x']+ww]=k[:hh,:ww]
    xanh=(b[...,2]>b[...,0]+8)&(b[...,3]>0);yy=np.arange(m.shape[0])[:,None];m[(xanh&(yy>K['y']+6))]=255;m[yy[:,0]>K['y']+K.get('h',200)]=255
    im=Image.fromarray(m.astype('uint8')).filter(ImageFilter.MaxFilter(3));s=Image.new('L',(w,h));s.paste(im,(-x,-y));z=Image.new('RGBA',(w,h));z.putalpha(s);z.save(D+ten+'-chan-xoa.webp',quality=80)
# nữ: bắp chân giữ cỡ thật; nam: chân to và dang hơn
def lam(g,gr,gw,tl,hong,cao):
    K=M[g]['quan-kaki'];q={'nam':([41,106,161,223],240,[30,125,129,224],82,[52,112,159,220],402),'nu':([40,101,125,185],248,[26,108,112,193],100,[56,108,119,170],396)}[g];x,y=K['x']-14,K['y'];k,ky_,d,dy,l,ly=q;w=Image.open(D+g+'-mac-quan-kaki.webp').width+28;base=Image.open(D+g+'-1.webp');h=base.height-y+4
    chan=[((((k[0]+k[1])/2+14)+gr[0],gw,ky_+4),((l[0]+l[1])/2+14+gr[2],cao),(d[0]+14+hong,d[1]+14-2,dy)),(((k[2]+k[3])/2+14+gr[1],gw,ky_+4),((l[2]+l[3])/2+14+gr[3],cao),(d[2]+14+2,d[3]+14-hong,dy))]
    dung(g,x,y,w,h,chan,tl);xoa(g,g,x,y,w,h);M[g]['chan']={'anh':g+'-chan.webp','x':x,'y':y,'xoa':g+'-chan-xoa.webp'}
n=int(np.where((A[:,180:330]>128).any(1))[0].max())-ky # cao giày
lam('nu',(0,0,-4,4),50,1,8,Image.open(D+'nu-1.webp').height-M['nu']['quan-kaki']['y']-n-9)
lam('nam',(0,0,-4,4),58,1.18,8,Image.open(D+'nam-1.webp').height-M['nam']['quan-kaki']['y']-int(n*1.18)-9)
json.dump(M,open(D+'mac.json','w'),ensure_ascii=False,separators=(',',':'))
