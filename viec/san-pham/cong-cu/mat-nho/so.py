import sys;from mat import *;K=[l.split('|')[0] for l in open(S+'/clip/loai.txt') if l.strip()];ix={k:i for i,k in enumerate(K)}
def do(E,Y,n=321,buoc=400,T=30.,wd=2e-4):
    c=torch.bincount(Y,minlength=n).float();w=(c.clamp(max=30)/c.clamp(min=1))[Y];l=nn.Linear(E.shape[1],n);nn.init.zeros_(l.weight);op=torch.optim.AdamW(l.parameters(),2e-2,weight_decay=wd*50)
    for b in range(buoc):
        for g in op.param_groups:g['lr']=2e-2*.5*(1+np.cos(np.pi*b/buoc))
        i=torch.randint(0,len(E),(2048,));o=(F.cross_entropy(l(E[i])*T,Y[i],reduction='none',label_smoothing=.05)*w[i]).mean();op.zero_grad();o.backward();op.step()
    return l
if __name__=='__main__':
    Y=torch.tensor([ix[m[1]] for m in Kho('hoc').M]);yv=torch.tensor([ix[m[1]] for m in Kho('thu').M])
    for t in sys.argv[1:]:
        o=torch.load(f'ss_{t}.pt');torch.manual_seed(0);l=do(o['hoc'],Y[:len(o['hoc'])])
        for k in('thuong','kho'):
            r=l(o[k]);print(t,k,'đúng ngay',round((r.argmax(1)==yv).float().mean().item(),3),'trong 3',round((r.topk(3).indices==yv[:,None]).any(1).float().mean().item(),3),flush=True)
