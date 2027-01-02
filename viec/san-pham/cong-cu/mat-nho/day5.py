import argparse;q=argparse.ArgumentParser()
for a,d in dict(mat='b32',ten='a',gio=6.,anh=450000,lr=4e-5,ld=.82,bs=64,tu='',dau='',T=30.,co=0,hat=0,khoa=0,bo=0.,nen=0).items():q.add_argument('--'+a,type=type(d),default=d)
A=q.parse_args();from so import *;import time,os,copy
torch.set_num_threads(4);torch.manual_seed(A.hat);BO=set(json.load(open('boma.json')))
from day5kho import *
H,Y,p=khohoc();V=Kho('thu');yv=torch.tensor([ix[m[1]] for m in V.M]);PE=torch.load('pe_nhan.pt');co_pe=torch.full((len(Y),),-1);co_pe[PE['idx']]=torch.arange(len(PE['idx']));PP=PE['P'].float()
p=p/p.sum();z=p.clone();z[co_pe<0]=0;p=.5*p+.5*z/z.sum();print('DA ảnh',len(Y),'có lời thầy',int((co_pe>=0).sum()),flush=True)
from nhanh import B16
m=B16(A.khoa,A.bo,A.mat) if A.mat[0]=='b' else nap(A.mat);co=m.co
if A.nen:   # học trong trạng thái đã nén 4 bit (khối 32, y cách nén lúc đưa vào app), gradient đi thẳng qua
    import types
    def nen4(w):
        o,n=w.shape;k=-n%32;z=F.pad(w,(0,k)).reshape(o,-1,32);a=z.amin(-1,keepdim=True).clamp(max=0);b=z.amax(-1,keepdim=True).clamp(min=0);s=((b-a)/15).clamp(min=1e-9);t=(-a/s).round().clamp(0,15);return (((z/s).round()+t).clamp(0,15)-t).mul(s).reshape(o,-1)[:,:n]
    def fw(self,x):
        w=self.weight
        if not w.requires_grad and self.training:
            if getattr(self,'_n',None) is None:self._n=nen4(w.detach())
            q=self._n
        else:q=w+(nen4(w.detach())-w).detach()
        return F.linear(x,q,self.bias)
    for l in m.modules():
        if type(l) is nn.Linear:l.forward=types.MethodType(fw,l)
class Mn(nn.Module):
    def __init__(s,m,d):super().__init__();s.m=m;s.V=nn.Parameter(torch.randn(321,d)*.01)
    def forward(s,x):e=F.normalize(s.m(x).float(),dim=1);return e,e@F.normalize(s.V,dim=1).T*A.T
d=512 if A.mat=='cu' else 768;M=Mn(m,d);b0=0;mb=nap('cu');MB=Mn(mb,512);import base64;j2=json.load(open('/home/user/Treyorder/viec/san-pham/chot/nhin/loai2.json'));TC=[l[0] for l in j2['loai']];CHI=torch.tensor([ix[TC[c]] for c in j2['chi']]);MB.V=nn.Parameter(F.normalize(torch.from_numpy(np.frombuffer(base64.b64decode(j2['v']),'i1').reshape(len(CHI),-1).astype('f4')),dim=1));dau2=lambda e,V:torch.full((len(e),321),-1.).scatter_reduce(1,CHI[None].expand(len(e),-1),(e@F.normalize(V,dim=1).T).float(),'amax')   # mắt cũ: vài loại có nhiều véc tơ, lấy cái giống nhất
opb=torch.optim.AdamW([dict(params=[t for k,t in MB.named_parameters() if t.requires_grad and t.ndim>1 and k!='V'],weight_decay=.05),dict(params=[t for k,t in MB.named_parameters() if t.requires_grad and t.ndim<2],weight_decay=0),dict(params=[MB.V],lr=1.5e-4,weight_decay=0)],lr=1e-5);lrb=[x['lr'] for x in opb.param_groups];emb={k:v.clone() for k,v in MB.state_dict().items()};buoc=A.anh//A.bs
if A.dau:M.V.data=torch.load(A.dau)
if A.tu:M.load_state_dict(torch.load(A.tu,weights_only=False)['ema'])
L=12;g=[]
for k,t in M.named_parameters():
    if not t.requires_grad:continue
    if k=='V':g.append({'params':[t],'lr':A.lr*15,'weight_decay':0});continue
    z=k.split('.');i=int(z[z.index('layers')+1]) if 'layers' in z else int(z[2]) if 'lop' in z else -1 if ('embeddings' in k or z[1] in('patch','cls','pos','pre')) else L
    g.append({'params':[t],'lr':A.lr*A.ld**(L-i),'weight_decay':.05 if t.ndim>1 else 0})
op=torch.optim.AdamW(g,betas=(.9,.98));goc=[x['lr'] for x in g];ema={k:v.clone() for k,v in M.state_dict().items()};f=f'm_{A.ten}.pt'
if os.path.exists(f):
    c=torch.load(f,weights_only=False);M.load_state_dict(c['m']);ema=c['ema'];op.load_state_dict(c['op']);MB.load_state_dict(c['mb']);emb=c['emb'];opb.load_state_dict(c['opb']);b0=c['b'];print('DA chạy tiếp từ bước',b0,flush=True)
BT=[torch.stack([Bo(V,range(len(V)),co,k)[j][0] for j in range(0,len(V),2)]) for k in('xem','kho')];yt=yv[::2]
E=Mn(copy.deepcopy(m),d).eval();EB=copy.deepcopy(MB).eval()
def cham():
    E.load_state_dict(ema);EB.load_state_dict(emb);o=[]
    with torch.no_grad(),torch.autocast('cpu',torch.bfloat16):
        for n,x in zip(('dễ','khó'),BT):
            a=torch.cat([E(chuan(m,x[i:i+64]))[1] for i in range(0,len(x),64)]).float()/A.T;b=torch.cat([dau2(F.normalize(EB.m(chuan(mb,x[i:i+64])).float(),dim=1),EB.V) for i in range(0,len(x),64)]);g=.4*F.log_softmax(b*70,1)+.6*F.log_softmax(a*50,1);f=lambda r:round((r.argmax(1)==yt).float().mean().item()*100,1);o.append((n,'mới',f(a),'bạn',f(b),'ghép',f(g)))
    return o
def luu(b):torch.save(dict(m=M.state_dict(),ema=ema,op=op.state_dict(),mb=MB.state_dict(),emb=emb,opb=opb.state_dict(),b=b),f+'_');os.replace(f+'_',f)
torch.manual_seed(1000+A.hat+b0);idx=torch.multinomial(p,(buoc-b0)*A.bs,replacement=True).numpy()
dl=torch.utils.data.DataLoader(Bo(H,idx,co,'hoc',7+A.hat+b0),A.bs,num_workers=2,prefetch_factor=6);t0=t1=time.time();tb=[]
print('DA bước',buoc,'chấm đầu',cham(),flush=True)
for b,(x,j) in enumerate(dl,b0):
    i=torch.from_numpy(idx[j.numpy()]);ph=b/buoc;m.train();mb.train();m.bo=A.bo if ph<.88 else 0.
    for z,l in zip(op.param_groups,goc):z['lr']=l*min(1,(b+1)/300)*(.5*(1+np.cos(np.pi*ph))+.01)
    with torch.autocast('cpu',torch.bfloat16):e=M.m(chuan(m,x))
    lg=F.normalize(e.float(),dim=1)@F.normalize(M.V,dim=1).T*A.T;yy=Y[i];w=torch.ones(len(yy))
    if ph>.2:   # nhãn đáng ngờ: chính mắt đang học xếp nhãn đó ngoài 25 loại đầu thì cho nhẹ đi
        h=(lg.detach()>lg.detach().gather(1,yy[:,None])).sum(1);w[h>25]=.2
    with torch.autocast('cpu',torch.bfloat16):eb=mb(chuan(mb,x))
    lb=dau2(F.normalize(eb.float(),dim=1),MB.V)*A.T;la,lbb=F.log_softmax(lg,1),F.log_softmax(lb,1);t=co_pe[i];c=t>=0;R=PP[t.clamp(min=0)];R=R/R.sum(1,keepdim=True)
    hon=(lbb.gather(1,yy[:,None])>la.gather(1,yy[:,None])).squeeze(1).detach().float()   # 1: bạn chắc hơn ở ảnh này thì bạn chỉ; 0: mắt mới chỉ
    def bai(l,ban,cho):return (F.cross_entropy(l,yy,reduction='none',label_smoothing=.08)*w).mean()+.8*(-(R*F.log_softmax(l,1)).sum(1)*c).mean()+.4*(-(ban.exp().detach()*F.log_softmax(l,1)).sum(1)*cho).mean()
    l=bai(lg,lbb,hon);l2=bai(lb,la,1-hon);(l+l2).backward();nn.utils.clip_grad_norm_(M.parameters(),1.);nn.utils.clip_grad_norm_(MB.parameters(),1.)
    for z,l0 in zip(opb.param_groups,lrb):z['lr']=l0*min(1,(b+1)/200)*(.5*(1+np.cos(np.pi*ph))+.01)
    op.step();op.zero_grad();opb.step();opb.zero_grad();tb.append(l.item())
    with torch.no_grad():
        c=min(.999,(b+1)/(b+10))
        for k,v in M.state_dict().items():ema[k].lerp_(v,1-c)
        for k,v in MB.state_dict().items():
            if v.is_floating_point():emb[k].lerp_(v,1-c)
    if b%50==49:print(b+1,buoc,round((time.time()-t0)/60,1),'phút',round(50*A.bs/(time.time()-t1),1),'ảnh/s',round(float(np.mean(tb[-50:])),3),flush=True);t1=time.time()
    if (b+1)%250==0 or b+1==buoc:luu(b+1);print('DA',b+1,cham(),flush=True);t1=time.time()
print('XONG',flush=True)
