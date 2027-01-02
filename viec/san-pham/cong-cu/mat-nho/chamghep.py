# chấm đúng cách app chạy: mắt cũ nén trước, dưới 95% thì ghép thêm mắt mới đã nén 4 bit
import sys;RA=sys.argv[1];sys.path.insert(0,"/tmp/claude-0/s/706141750012/scratchpad/pa3")
import pickle,json,base64,numpy as np,torch,torch.nn.functional as F,onnxruntime as ort
torch.set_num_threads(1);S='/tmp/claude-0/s/706141750012/scratchpad';D=S+'/day/';K=[l.split('|')[0] for l in open(S+'/clip/loai.txt') if l.strip()];TC=[l[0] for l in json.load(open('/home/user/Treyorder/viec/san-pham/chot/nhin/loai2.json'))['loai']]
so=ort.SessionOptions();so.intra_op_num_threads=2;ss=ort.InferenceSession(RA+'/v4b.onnx',so);V=F.normalize(torch.from_numpy(np.frombuffer(base64.b64decode(json.load(open(RA+'/loai.json'))['v']),'i1').reshape(321,-1).astype('f4')),dim=1)[[TC.index(k) for k in K]]
DE=pickle.load(open('ghep_de.pkl','rb'));L=json.load(open(D+'x.json'));vt={f:i for i,f in enumerate(L)};X=np.load(D+'x.npy',mmap_mode='r');M=json.load(open(D+'thi100moi.json'))
B={'thường':np.load(D+'dekho.npy'),'khó':np.load(D+'dekho2.npy'),'rất khó':np.load(D+'dekho_ratkho.npy'),'100 mới':np.stack([X[vt[f]] for f,_ in M])}
for n,x in B.items():
    a,b0,ok=DE[n];e=torch.cat([F.normalize(torch.from_numpy(ss.run(None,{'pixel_values':((np.asarray(x[i:i+20],'f4')/255-.5)/.5).transpose(0,3,1,2)})[0]),dim=1) for i in range(0,len(x),20)]);b=e@V.T
    p=F.softmax(a*70,1).amax(1);g=(.4*F.log_softmax(a*70,1)+.6*F.log_softmax(b*50,1));i=torch.where((p>=.95)[:,None],F.log_softmax(a*70,1),g);c=lambda r:sum(K[j] in q for j,q in zip(r.argmax(1).tolist(),ok))
    print(n,'cũ',c(a),'mới gốc',c(b0),'mới nén',c(b),'GHÉP như app',c(i),'trong 3',sum(any(K[j] in q for j in t) for t,q in zip(i.topk(3).indices.tolist(),ok)),flush=True)
