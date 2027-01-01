"""Chuẩn bị ảnh vân cho người mẫu từ dữ liệu MakeHuman (CC0). Chạy: NGUON=.../assets/ python3 van.py <thư mục ra>"""
import os,sys
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
T=os.environ['NGUON']+'textures/';R=sys.argv[1]+'/';os.makedirs(R,exist_ok=True)
mo=lambda n,m='RGB':Image.open(T+n).convert(m)
luu=lambda a,n,c,q=80:a.resize((c,c),Image.LANCZOS).save(R+n+'.webp',quality=q,method=4)
# da: xoá trơn các vùng riêng tư và chữ trên ảnh gốc, chỗ này luôn nằm dưới quần áo
for g,k in(('female','nu'),('male','nam')):
    a=mo(f'skin_young_asian_{g}.jpg');n=a.width;s=n/405;m=Image.new('L',a.size,0);d=ImageDraw.Draw(m)
    for x0,y0,x1,y1 in((112,102,146,138),(163,102,197,138),(108,250,190,338),(386,330,405,405)):d.rectangle([v*s for v in(x0,y0,x1,y1)],fill=255)
    m=m.filter(ImageFilter.GaussianBlur(6*s));x=np.asarray(a).astype(float);A=np.asarray(m)[:,:,None]/255.
    w=(np.asarray(m)<8).astype(float)
    mo8=lambda v:np.asarray(Image.fromarray(v.clip(0,255).astype('uint8')).filter(ImageFilter.BoxBlur(40*s))).astype(float)
    tu=mo8(x*w[:,:,None]);mau=(mo8(w*255)/255)[:,:,None];nen=np.median(x[int(n*.3):int(n*.7),int(n*.2):int(n*.5)],(0,1));tu=tu+nen*.06;mau=mau+.06
    x=x*(1-A)+tu/np.maximum(mau,1e-3)*A
    # da chân cùng tông với tay: kéo mảng màu rộng về màu da ngực, giữ chi tiết nhỏ
    yy,xx=np.mgrid[0:n,0:n]/n;v=np.clip((.64-xx)/.03,0,1)*np.clip((.83-yy)/.02,0,1)*np.clip((yy-.03)/.03,0,1);rong=np.asarray(Image.fromarray(x.clip(0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(16*s))).astype(float);dich=np.median(x[int(n*.18):int(n*.3),int(n*.25):int(n*.45)],(0,1));x=x*(1+(dich/np.maximum(rong,20)-1)*.85*v[:,:,None])
    luu(Image.fromarray(x.clip(0,255).astype('uint8')),'da-'+k,1536,82)
e=mo('eyes_darkbrown.png','RGBA');e.putalpha(255);luu(e.convert('RGB'),'mat',512)
for n,t in(('may-nam','eyebrows_eyebrow001'),('may-nu','eyebrows_eyebrow010'),('mi','eyelashes_eyelashes01')):luu(mo(t+'.png','RGBA'),n,256,85)
# tóc: giữ sợi, đổi sang xám để nhuộm trong lúc vẽ
for n,t in(('toc-nam','hair_short01_dye'),('toc-nu','hair_toigo_curled_under_bob_dye')):luu(mo(t+'.png','RGBA'),n,768,74)
def xam(n,lo,hi):
    a=np.asarray(mo(n,'L')).astype(float);return lambda nen:Image.fromarray((np.clip((a-nen)/255*hi+lo,0,1)*255).astype('uint8'))
a=np.asarray(mo('outfit_male_casualsuit06_dye.jpg','L')).astype(float)/255
# nửa dưới là quần: bớt vệt bạc màu của jean, giữ đường may và túi
lon=np.asarray(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.GaussianBlur(a.shape[0]/40))).astype(float)/255;b=np.clip(.9+(a-lon)*.9+(lon-lon.mean())*.12,0,1)
luu(Image.fromarray((b*255).astype('uint8')),'vai',1024,80)
luu(mo('outfit_male_casualsuit06_normal.jpg'),'vai-n',1024,84);luu(mo('outfit_male_casualsuit03_normal.jpg'),'khoac-n',1024,84)
# giày: da nâu thành da lộn xanh, đế giữ nâu
x=np.asarray(mo('outfit_shoes01.jpg')).astype(float);n=x.shape[0];yy,xx=np.mgrid[0:n,0:n]/n
L=x@[.3,.59,.11];man=((L>14)&(yy>.28)).astype(float);dac=Image.fromarray((man*255).astype('uint8')).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(n*.02))
m=np.clip((np.asarray(dac)/255-.86)/.1,0,1);m*=np.clip((x[:,:,0]-x[:,:,2]-18)/30,0,1);m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5)))[:,:,None]/255.
xanh=np.array([58,128,110.])*(.42+.62*np.clip(L/105,0,1.5))[:,:,None]
luu(Image.fromarray((x*(1-m)+xanh*m).clip(0,255).astype('uint8')),'giay',1024,82);luu(mo('outfit_shoes01_normal.jpg'),'giay-n',512,84)
# quần hồng vải mềm: không có vệt bạc của jean
luu(Image.fromarray((np.clip(.93+(a-lon)*.35,0,1)*255).astype('uint8')),'vai-mem',768,80)
for f in sorted(os.listdir(R)):print(f,os.path.getsize(R+f)//1024,'KB')
