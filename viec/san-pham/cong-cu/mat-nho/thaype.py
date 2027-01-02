# thầy xem ảnh: nhúng một phần ảnh học bằng Perception Encoder L, ghi từng khúc để máy khởi động lại thì làm tiếp
import sys;S='/tmp/claude-0/s/706141750012/scratchpad';sys.path[:0]=[S+'/pa4'];from so import *;from day5kho import *;import os,time,timm
from safetensors.torch import load_file;from timm.models import eva
torch.set_num_threads(4);v=timm.create_model('vit_pe_core_large_patch14_336.fb',pretrained=False,num_classes=1024);v.load_state_dict(eva.checkpoint_filter_fn(load_file(S+'/thay/pe.safetensors'),v));v.co=336;v.mu=v.dl=torch.tensor(.5)
H,Y,p=khohoc();N=20000;torch.manual_seed(11);idx=torch.multinomial(p,N,replacement=False).numpy();os.makedirs('pe',exist_ok=True);np.save('pe/idx.npy',idx);t=time.time()
for a in range(0,N,500):
    f=f'pe/{a}.pt'
    if os.path.exists(f):continue
    torch.save(nhung(v,Bo(H,idx[a:a+500],336,'xem'),25),f+'_');os.replace(f+'_',f);print('THẦY',a+500,N,round((time.time()-t)/60,1),'phút',flush=True)
# nhãn mềm: đầu phân loại học trên 4 phần, chấm phần còn lại, để thầy không đọc thuộc đáp án
E=torch.cat([torch.load(f'pe/{a}.pt') for a in range(0,N,500)]).float();y=Y[idx];g=torch.arange(N)%5;P=torch.zeros(N,321)
for k in range(5):
    l=do(E[g!=k],y[g!=k],buoc=300)
    with torch.no_grad():P[g==k]=F.softmax(l(E[g==k])*30,1)
    print('THẦY tự chấm',k,round((P[g==k].argmax(1)==y[g==k]).float().mean().item(),3),flush=True)
torch.save(dict(idx=torch.from_numpy(idx),P=P.half()),'pe_nhan.pt');print('XONG THẦY',flush=True)
