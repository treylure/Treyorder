from mat import *
# khung b16 viết gọn để bỏ bớt ô ảnh lúc học và khoá các tầng đầu
class B16(nn.Module):
    def __init__(s,khoa=0,bo=0.,ten='b16'):
        super().__init__();from transformers import SiglipVisionModel
        v=SiglipVisionModel.from_pretrained(S+'/d4/'+ten,attn_implementation='sdpa',dtype=torch.float32);s.v=v;s.co=v.config.image_size;s.mu=s.dl=torch.tensor(.5);s.khoa=khoa;s.bo=bo;t=getattr(v,'vision_model',v);s.t=[t]
        if khoa:
            for p in t.embeddings.parameters():p.requires_grad=False
            for l in t.encoder.layers[:khoa]:
                for p in l.parameters():p.requires_grad=False
    def forward(s,x):
        t=s.t[0]
        def dau(x):
            h=t.embeddings(x)
            if s.training and s.bo:
                B,N,D=h.shape;k=torch.rand(B,N).argsort(1)[:,:int(N*(1-s.bo))];h=h.gather(1,k[...,None].expand(-1,-1,D))
            for l in t.encoder.layers[:s.khoa]:
                h=l(h,None);h=h[0] if isinstance(h,tuple) else h
            return h
        if s.khoa:
            with torch.no_grad():h=dau(x)
        else:h=dau(x)
        for l in t.encoder.layers[s.khoa:]:
            h=l(h,None);h=h[0] if isinstance(h,tuple) else h
        return t.head(t.post_layernorm(h))
if __name__=='__main__':
    import time;torch.set_num_threads(4);x=torch.randint(0,255,(32,3,224,224),dtype=torch.uint8)
    m=B16();m.eval();a=m.v(pixel_values=chuan(m,x[:4])).pooler_output
    print('khớp',float((a-m(chuan(m,x[:4]))).abs().max()))
    for k,b in((0,0.),(0,.5),(4,.4),(6,.3)):
        m.khoa,m.bo=k,b;m.train()
        for i,l in enumerate(m.t[0].encoder.layers):
            for p in l.parameters():p.requires_grad=i>=k
        for r in range(3):
            if r==1:t=time.time()
            with torch.autocast('cpu',torch.bfloat16):o=m(chuan(m,x))
            o.float().square().mean().backward();m.zero_grad()
        print('khoá',k,'bỏ',b,round(64/(time.time()-t),1),'ảnh/s',flush=True)
