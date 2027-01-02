/* Dáng người từ ảnh: co giãn theo chiều cao và cân nặng khách nhập. Dùng chung cho Dựng 3D và khung phối đồ.
   Ảnh gốc do AI vẽ, người trong ảnh không có thật (xem nguoi-that/NGUON.txt).
   so.json giữ bề ngang từng lát cắt của mỗi ảnh, nhờ đó mỗi cặp số đo ra một dáng riêng, không phải chọn trong vài dáng có sẵn. */
const G=new URL('./nguoi-that/',import.meta.url),tron=(x,a,b)=>{x=kep((x-a)/(b-a),0,1);return x*x*(3-2*x)};export const kep=(x,a,b)=>Math.min(b,Math.max(a,x))
const nho=new Map;export const json=f=>{if(!nho.has(f))nho.set(f,fetch(new URL(f,G)).then(r=>r.ok?r.json():Promise.reject(Error(f))).catch(e=>{nho.delete(f);throw e}));return nho.get(f)}
const anh=new Map;export const tai=s=>{if(!anh.has(s)){const i=new Image;i.src=new URL(s,G);anh.set(s,i.decode().then(()=>i,e=>{anh.delete(s);throw e}))}return anh.get(s)}
const lay=(p,t)=>{const x=kep(t,0,1)*(p.length-1),i=Math.min(p.length-2,x|0);return p[i]+(p[i+1]-p[i])*(x-i)}
export const nangChuan=cao=>Math.round(21.5*cao*cao/1e4)
/* dáng cần có: bề ngang từng lát (tính theo phần chiều cao) cho đúng cao và nặng này. ep: luôn dùng ảnh gốc này */
export function dang(bo,cao,nang,ep){
 const h=cao/100,b=nang/h/h,L=bo.muc;let j=0;while(j<L.length-2&&b>L[j+1].bmi)j++;const A=L[j],B=L[j+1]||A,t=kep((b-A.bmi)/((B.bmi-A.bmi)||1),0,1)
 const ngoai=b<L[0].bmi?Math.sqrt(b/L[0].bmi):b>L.at(-1).bmi?Math.sqrt(b/L.at(-1).bmi):1,/* chỉ lấy ảnh dáng mập khi đã khá gần, dư cân nhẹ thì giãn từ ảnh dáng vừa cho khỏi quá tay */goc=ep||(t>(B.bmi>28?.66:.5)?B:A),beo=kep(ngoai,.86,1.18)*Math.sqrt(bo.cao/cao)
 const dau=Math.sqrt(bo.cao/cao);/* người cao thì đầu chiếm phần nhỏ hơn */
 return{goc,bmi:b,dau,ngang(y){const r=(lay(A.ngang,y)*(1-t)+lay(B.ngang,y)*t)/Math.max(.02,lay(goc.ngang,y)),c=tron(y,goc.cam,goc.cam+.055);return kep((1+(r-1)*.45)*dau*(1-c)+r*beo*c,.72,1.38)}}}
/* co giãn từng hàng của canvas c0 quanh trục người. le: phần chừa thêm ở trái và trên của c0 so với ảnh gốc */
export function co(c0,D,R,le=[0,0]){const g=D.goc,W=c0.width,H=c0.height,c=document.createElement('canvas');c.width=R;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';const y0=g.dinh+le[1],y1=g.chan+le[1],tr=g.truc+le[0],cam=g.cam,camM=cam*D.dau;for(let y=0;y<H;y++){let v=(y-y0)/(y1-y0),s=v;if(v>=0&&v<=1)s=v<camM?v/camM*cam:cam+(v-camM)/(1-camM)*(1-cam);const k=D.ngang(kep(s,0,1)),sy=kep(y0+s*(y1-y0),0,H-1.01);x.drawImage(c0,0,sy,W,1,R/2-tr*k,y,W*k,1)}return c}
/* bản đồ độ sâu của ảnh gốc, để phòng 3D dựng người có khối */
export const anhSau=g=>g.anh.replace('.webp','-sau.webp')
