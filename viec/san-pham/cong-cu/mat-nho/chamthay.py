import sys;from so import *;torch.manual_seed(0);torch.set_num_threads(3)
Yh=torch.tensor([ix[m[1]] for m in Kho('hoc').M]);Yv=torch.tensor([ix[m[1]] for m in Kho('thu').M]);P={}
for t in sys.argv[1:]:
    o=torch.load(f'tt_{t}.pt',weights_only=False);a=[]
    for h in range(3):
        torch.manual_seed(h);l=do(o['hoc'],Yh[o['idx']]);a.append(F.softmax(l(o['kho'])*30,1).detach())
    p=sum(a)/3;y=Yv[o['vi']];P[t]=p;print(t,'đúng ngay',round((p.argmax(1)==y).float().mean().item()*100,1),'trong 3',round((p.topk(3).indices==y[:,None]).any(1).float().mean().item()*100,1),flush=True)
T=list(P)
for i in range(len(T)):
    for j in range(i+1,len(T)):q=P[T[i]].clamp(1e-9).log()+P[T[j]].clamp(1e-9).log();print('ghép',T[i],T[j],round((q.argmax(1)==y).float().mean().item()*100,1))
