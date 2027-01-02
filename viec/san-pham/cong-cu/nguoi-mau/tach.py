import sys,numpy as np,cv2,onnxruntime as o
so=o.SessionOptions();so.intra_op_num_threads=3;so.graph_optimization_level=o.GraphOptimizationLevel.ORT_ENABLE_BASIC;so.enable_cpu_mem_arena=False;se=o.InferenceSession('mo/bi32.onnx',so);i=se.get_inputs()[0];f=np.float16 if '16' in i.type else np.float32
for t in sys.argv[1:]:
    a=cv2.imread(t+'.png');h,w=a.shape[:2];p=(w*2-h)//2 if w*2<h else 0
    s=max(h,w);q=cv2.copyMakeBorder(a,0,s-h,(s-w)//2,s-w-(s-w)//2,cv2.BORDER_REPLICATE)
    x=cv2.resize(q,(1024,1024))[:,:,::-1]/255.;x=((x-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(f)
    m=se.run(None,{i.name:x})[-1].astype(np.float32).squeeze()
    if m.min()<-.01 or m.max()>1.01:m=1/(1+np.exp(-m))
    m=cv2.resize(m,(s,s))[:h,(s-w)//2:(s-w)//2+w]
    # nền xám mịn: lấy màu nền quanh người rồi bỏ viền xám
    bg=a.astype(np.float32);k=(cv2.dilate(m,np.ones((15,15)))<.02).astype(np.float32);B=cv2.GaussianBlur(bg*k[...,None],(0,0),25)/np.maximum(cv2.GaussianBlur(k,(0,0),25),1e-3)[...,None]
    A=np.clip((m-.04)/.92,0,1);F=np.where(A[...,None]>.02,(bg-(1-A[...,None])*B)/np.maximum(A[...,None],.05),0)
    cv2.imwrite(t+'-c.png',np.dstack([np.clip(F,0,255),A*255]).astype(np.uint8))
    v=np.full_like(bg,(70,110,60));cv2.imwrite(t+'-x.png',F.clip(0,255)*A[...,None]+v*(1-A[...,None]))
