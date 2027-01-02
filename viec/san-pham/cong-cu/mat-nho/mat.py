from kho import *;import torch.nn as nn,torch.nn.functional as F
MUC,DLC=torch.tensor([.48145466,.4578275,.40821073]).view(1,3,1,1),torch.tensor([.26862954,.26130258,.27577711]).view(1,3,1,1)
def nap(ten):
    if ten=='cu':   # mắt đang chạy trong app
        sys.path.insert(0,S+'/day');from tro import nap as n0;m=n0(S+'/clip/m70/v.onnx');m.co=224;m.mu,m.dl=MUC,DLC;return m
    from transformers import SiglipVisionModel
    p={'b32':S+'/d4/b32','b16':S+'/d4/b16','so':S+'/sig-model'}[ten];v=SiglipVisionModel.from_pretrained(p,attn_implementation='sdpa',dtype=torch.float32)
    class M(nn.Module):
        def __init__(s):super().__init__();s.v=v
        def forward(s,x):return s.v(pixel_values=x).pooler_output
    m=M();m.co=v.config.image_size;m.mu=m.dl=torch.tensor(.5);return m
def chuan(m,x):return (x.float()/255-m.mu)/m.dl
@torch.no_grad()
def nhung(m,bo,bs=64,w=2,f=None):
    m.eval();o=[]
    for x,_ in torch.utils.data.DataLoader(bo,bs,num_workers=w):
        with torch.autocast('cpu',torch.bfloat16):o.append(F.normalize(m(chuan(m,x)).float(),dim=1))
    return torch.cat(o)
