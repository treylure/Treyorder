"""Vân cho phòng 3D, từ ảnh CC0 của Poly Haven (qua gói npm fitout-assets). Chạy: python3 vanphong.py <thư mục ảnh> <thư mục ra>"""
import sys,os
import numpy as np
from PIL import Image
V,R=sys.argv[1]+'/',sys.argv[2]+'/';os.makedirs(R,exist_ok=True)
# vân trung tính: chia cho màu trung bình, lúc vẽ nhân với màu phòng của khách
def tt(n,ra,k=1,xam=0,nen=.8):
    a=np.asarray(Image.open(V+n+'-m.webp').convert('RGB')).astype(float)/255
    if xam:a=np.repeat(a.mean(2,keepdims=True),3,2)
    a=a/a.mean((0,1));a=1+(a-1)*k;Image.fromarray((np.clip(a*nen,0,1)*255).astype('uint8')).save(R+ra+'.webp',quality=86)
tt('floor.oak','go-san',.9);tt('timber.grey-oak','go',.9);tt('floor.concrete','xi-mang',.35,1);tt('wall.plaster-white','tuong',.16,1,.92);tt('fabric.linen','vai',.8,1)
for n,r in(('fabric.velvet','nhung-n'),('fabric.linen','vai-n')):Image.open(V+n+'-n.webp').convert('RGB').save(R+r+'.webp',quality=90)
for f in sorted(os.listdir(R)):print(f,os.path.getsize(R+f)//1024,'KB')
