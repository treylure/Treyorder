# thi chọn thầy: mỗi thầy học đầu phân loại trên cùng 3.200 ảnh học, rồi làm cùng đề dò (không đụng 4 đề thi)
import sys;S='/tmp/claude-0/s/706141750012/scratchpad';sys.path[:0]=[S+'/pa4'];from mat import *;import time
torch.set_num_threads(4);ten=sys.argv[1];n=3200
if ten=='pe':
    import timm;v=timm.create_model('vit_pe_core_large_patch14_336.fb',pretrained=False,num_classes=1024,img_size=336 if len(sys.argv)<3 else int(sys.argv[2]))
    from safetensors.torch import load_file;from timm.models import load_state_dict
    from timm.models.vision_transformer import checkpoint_filter_fn
    from timm.models import eva;sd=load_file(S+'/thay/pe.safetensors')
    try:sd=eva.checkpoint_filter_fn(sd,v)
    except Exception as e:print('lọc',e)
    print(v.load_state_dict(sd,strict=False));v.co=v.patch_embed.img_size[0];v.mu=v.dl=torch.tensor(.5);m=v
elif ten=='dang':
    from nhanh import B16;m=B16(0,0.,'b16');c=torch.load('m_m1_4000.pt',weights_only=False)['ema'];m.load_state_dict({k[2:]:x for k,x in c.items() if k!='V'})
else:m=nap(ten)
print(ten,m.co,round(sum(p.numel() for p in m.parameters())/1e6),'triệu',flush=True)
H=Kho('hoc');V=Kho('thu');r=np.random.default_rng(5);idx=r.permutation(len(H))[:n];vi=np.arange(0,len(V),3);t=time.time();o={}
for k,b in(('kho',Bo(V,vi,m.co,'kho')),('hoc',Bo(H,idx,m.co,'hoc',1))):o[k]=nhung(m,b,32);print(ten,k,len(b),round(time.time()-t),'giây',flush=True)
o['idx']=idx;o['vi']=vi;torch.save(o,f'tt_{ten}.pt')
