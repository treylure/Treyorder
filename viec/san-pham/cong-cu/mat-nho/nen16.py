import sys,os,json,base64;sys.argv=['x',sys.argv[1],sys.argv[2]];CK,RA=sys.argv[1:3]
from so import *;from nhanh import B16;sys.path.append(S+'/pa');torch.set_num_threads(2)
c=torch.load(CK,weights_only=False);c=c.get('ema',c);V=F.normalize(c['V'],dim=1);m=B16(0,0.,'b16');m.load_state_dict({k[2:]:v for k,v in c.items() if k!='V'});m.eval()
class X(nn.Module):
    def __init__(s):super().__init__();s.m=m
    def forward(s,x):return s.m(x)
os.makedirs(RA,exist_ok=True);x=torch.randn(1,3,224,224)
kw={'dynamo':False} if 'dynamo' in torch.onnx.export.__code__.co_varnames else {}
torch.onnx.export(X().eval(),x,RA+'/v.onnx',input_names=['pixel_values'],output_names=['image_embeds'],dynamic_axes={'pixel_values':{0:'b'},'image_embeds':{0:'b'}},opset_version=17,**kw)
import onnx;from onnxruntime.quantization import quantize_dynamic,QuantType;from onnxruntime.quantization import matmul_nbits_quantizer as q
z=q.MatMulNBitsQuantizer(onnx.load(RA+'/v.onnx'),bits=4,block_size=32,is_symmetric=False);z.process();z.model.save_model_to_file(RA+'/v4.onnx',False);quantize_dynamic(RA+'/v4.onnx',RA+'/v4b.onnx',weight_type=QuantType.QUInt8,op_types_to_quantize=['Conv'])
TC=[l[0] for l in json.load(open('/home/user/Treyorder/viec/san-pham/chot/nhin/loai2.json'))['loai']];V=V[[K.index(t) for t in TC]]
Q=(V/V.abs().amax(1,keepdim=True)*127).round().detach().numpy().astype('i1');json.dump({'v':base64.b64encode(Q.tobytes()).decode()},open(RA+'/loai.json','w'))
import onnxruntime as ort
with torch.no_grad():a=F.normalize(m(x),dim=1)
for f in('v','v4b'):
    b=F.normalize(torch.from_numpy(ort.InferenceSession(f'{RA}/{f}.onnx').run(None,{'pixel_values':x.numpy()})[0]),dim=1);print(f,os.path.getsize(f'{RA}/{f}.onnx')>>20,'MB giống',round((a*b).sum().item(),4))
