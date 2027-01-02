import sys,json,io,mmap;S='/tmp/claude-0/s/706141750012/scratchpad';sys.path[:0]=[S+'/pa3']
import numpy as np,torch;from PIL import Image,ImageFilter
class Kho:
    def __init__(s,ten):
        s.M=json.load(open(f'{S}/d4/{ten}.json'));s.p=f'{S}/d4/{ten}.bin';s.m=None
    def __len__(s):return len(s.M)
    def anh(s,i):
        if s.m is None:f=open(s.p,'rb');s.m=mmap.mmap(f.fileno(),0,access=mmap.ACCESS_READ)
        *_,a,n=s.M[i];return Image.open(io.BytesIO(s.m[a:a+n])).convert('RGB')
    def hop(s,i):return s.M[i][3]
def cat(im,b,m):
    if not b:return im
    w,h=im.size;dx,dy=(b[1]-b[0])*m,(b[3]-b[2])*m;return im.crop((int(max(0,b[0]-dx)*w),int(max(0,b[2]-dy)*h),max(int(min(1,b[1]+dx)*w),int(max(0,b[0]-dx)*w)+8),max(int(min(1,b[3]+dy)*h),int(max(0,b[2]-dy)*h)+8)))
def vuong(im,n,s=1.,dx=0.,dy=0.,nen=(255,255,255)):
    w,h=im.size;t=n*s/max(w,h);j=im.resize((max(1,round(w*t)),max(1,round(h*t))),3);o=Image.new('RGB',(n,n),nen);o.paste(j,(round((n-j.size[0])/2+dx*n),round((n-j.size[1])/2+dy*n)));return o
def lamkho(im,r):   # y công thức ra đề khó, chỉ khác hạt ngẫu nhiên; n là cỡ ảnh vào
    N=im.size[0];im=im.resize((224,224),3).rotate(float(r.uniform(8,22)*r.choice([-1,1])),3,fillcolor=(255,255,255));n=int(r.integers(100,160));im=im.resize((n,n),3).resize((224,224),2)
    k=int(r.integers(3,7));b=np.asarray(im,'f4');b=sum(np.roll(b,j-k//2,1) for j in range(k))/k;b=255*(b/255)**r.uniform(1.05,1.45)*r.uniform(.6,.9)*np.array([1.08,1.,.8])
    b=(b+r.normal(0,5,b.shape)).clip(0,255).astype('u1');f=io.BytesIO();Image.fromarray(b).save(f,'JPEG',quality=55);im=Image.open(f).convert('RGB');return im if N==224 else im.resize((N,N),3)
def bien(im,b,r,n,manh=1.):   # ảnh học: đủ kiểu chụp vội, mức ngẫu nhiên, rộng hơn công thức ra đề
    im=cat(im,b,float(r.uniform(-.04,.3))) if b else im;w,h=im.size
    if r.random()<(.35 if b else .8):
        s=r.uniform(.6,1)**.5;a=r.uniform(.85,1.18);cw,ch=min(1,s*a),min(1,s/a);x,y=r.uniform(0,1-cw),r.uniform(0,1-ch);im=im.crop((int(x*w),int(y*h),max(int((x+cw)*w),int(x*w)+8),max(int((y+ch)*h),int(y*h)+8)))
    if r.random()<.5:im=im.transpose(0)
    nen=(255,)*3 if r.random()<.85 else tuple(int(v) for v in r.integers(0,256,3));im=vuong(im,n,r.uniform(.75,1.08),*r.uniform(-.06,.06,2),nen=nen)
    if r.random()<.5:im=im.rotate(float(r.normal(0,13)),2,fillcolor=nen)
    if r.random()<.15:
        q,t=(int(v) for v in r.uniform(.1,.35,2)*n);x,y=int(r.integers(0,n-q)),int(r.integers(0,n-t));im.paste(tuple(int(v) for v in r.integers(0,256,3)),(x,y,x+q,y+t))
    if r.random()<.6*manh:
        if r.random()<.75:k=int(n*r.uniform(.33,.9));im=im.resize((k,k),int(r.choice([2,3]))).resize((n,n),int(r.choice([2,3])))
        if r.random()<.5:
            k=int(r.integers(2,10));g=r.uniform(0,np.pi);d=[(round((j-k/2)*np.cos(g)),round((j-k/2)*np.sin(g))) for j in range(k)];b_=np.asarray(im,'f4');b_=sum(np.roll(b_,v,(1,0)) for v in d)/k
        elif r.random()<.3:b_=np.asarray(im.filter(ImageFilter.GaussianBlur(float(r.uniform(.4,2)))),'f4')
        else:b_=np.asarray(im,'f4')
        u=r.random();b_=255*(b_/255)**r.uniform(.8,1.7)*r.uniform(.45,1.1)*np.array([1+r.uniform(-.08,.14),1.,1-r.uniform(-.14,.28)],'f4')
        if r.random()<.6:b_=b_+r.standard_normal(b_.shape,'f4')*r.uniform(0,11)
        im=Image.fromarray(b_.clip(0,255).astype('u1'))
        if r.random()<.6:f=io.BytesIO();im.save(f,'JPEG',quality=int(r.integers(30,90)));im=Image.open(f).convert('RGB')
    else:im=Image.fromarray((np.asarray(im,'f4')*r.uniform(.85,1.12,3).astype('f4')).clip(0,255).astype('u1'))
    return im
T=lambda im:torch.from_numpy(np.array(im)).permute(2,0,1)
class Bo(torch.utils.data.Dataset):
    def __init__(s,kho,idx,n,kieu,hat=0):s.k,s.i,s.n,s.q,s.h=kho,idx,n,kieu,hat
    def __len__(s):return len(s.i)
    def __getitem__(s,j):
        i=int(s.i[j]);im=s.k.anh(i);b=s.k.hop(i)
        if s.q=='hoc':return T(bien(im,b,np.random.default_rng([s.h,j]),s.n)),j
        im=vuong(cat(im,b,.2),s.n);return T(lamkho(im,np.random.default_rng([99,i])) if s.q=='kho' else im),j
