/* Người mẫu bằng ảnh, co giãn theo chiều cao và cân nặng khách nhập.
   Ảnh gốc do AI vẽ, người trong ảnh không có thật (xem nguoi-that/NGUON.txt).
   so.json giữ bề ngang từng lát cắt của mỗi ảnh, nhờ đó mỗi cặp số đo ra một dáng riêng, không phải chọn trong vài dáng có sẵn. */
import*as T from'./three/three.module.min.js'
const G=new URL('./nguoi-that/',import.meta.url),kep=(x,a,b)=>Math.min(b,Math.max(a,x)),tron=(x,a,b)=>{x=kep((x-a)/(b-a),0,1);return x*x*(3-2*x)}
let SO=null;const so=()=>SO??=fetch(new URL('so.json',G)).then(r=>r.ok?r.json():Promise.reject(Error('so')))
const anh=new Map,tai=s=>{if(!anh.has(s)){const i=new Image;i.src=new URL(s,G);anh.set(s,i.decode().then(()=>i,e=>{anh.delete(s);throw e}))}return anh.get(s)}
const diem=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);return[c,x,x.getImageData(0,0,w,h)]}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const lay=(p,t)=>{const x=kep(t,0,1)*(p.length-1),i=Math.min(p.length-2,x|0);return p[i]+(p[i+1]-p[i])*(x-i)}
/* dáng cần có: bề ngang từng lát (tính theo phần chiều cao) cho đúng cao và nặng này */
export function dang(bo,cao,nang){
 const h=cao/100,b=nang/h/h,L=bo.muc;let j=0;while(j<L.length-2&&b>L[j+1].bmi)j++;const A=L[j],B=L[j+1]||A,t=kep((b-A.bmi)/((B.bmi-A.bmi)||1),0,1)
 const ngoai=b<L[0].bmi?Math.sqrt(b/L[0].bmi):b>L.at(-1).bmi?Math.sqrt(b/L.at(-1).bmi):1,/* chỉ lấy ảnh dáng mập khi đã khá gần, dư cân nhẹ thì giãn từ ảnh dáng vừa cho khỏi quá tay */goc=t>(B.bmi>28?.66:.5)?B:A,beo=kep(ngoai,.86,1.18)*Math.sqrt(bo.cao/cao)
 const dau=Math.sqrt(bo.cao/cao);/* người cao thì đầu chiếm phần nhỏ hơn */
 return{goc,bmi:b,dau,ngang(y){const r=(lay(A.ngang,y)*(1-t)+lay(B.ngang,y)*t)/Math.max(.02,lay(goc.ngang,y)),c=tron(y,goc.cam,goc.cam+.055);return kep((1+(r-1)*.45)*dau*(1-c)+r*beo*c,.72,1.38)}}}
/* cảnh được tô qua đường màu phim ACES, ảnh chụp thì đã có màu cuối nên phải đi ngược lại trước, không thì bị gắt */
const giuMau=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 y=clamp(inverse(B)*min(diffuseColor.rgb,vec3(.86)),0.,.93);vec3 a=1.-.983729*y,b=.0245786-.432951*y,c=-.000090537-.238081*y;diffuseColor.rgb=max(inverse(A)*((-b+sqrt(max(b*b-4.*a*c,0.)))/(2.*a)),0.)*.6;}`)};return m}
export async function nguoiThat(X){
 if(X.do?.vay)return null;/* ảnh gốc mặc quần, váy thì để mô hình 3D lo */
 const S=await so(),bo=S[X.kieu==='Nam'?'nam':'nu'];if(!bo?.muc?.length)return null;const cao=X.cao||bo.cao,nang=X.nang||Math.round(21.5*cao*cao/1e4),D=dang(bo,cao,nang),g=D.goc,[a,m]=await Promise.all([tai(g.anh),tai(g.lop)]),W=a.naturalWidth,H=a.naturalHeight
 const[c0,x0,p]=diem(a,W,H),q=diem(m,W,H)[2].data,d=p.data;const mau=[X.do?.ao,X.do?.quan,X.do?.giay].map(h=>/^#[0-9a-f]{6}$/i.test(h||'')?rgb(h):null)
 const sm=mau.map(t=>t?(t[0]*.3+t[1]*.59+t[2]*.11)/255:0)/* màu càng sáng thì bớt tương phản nếp vải */
 /* nhuộm đồ: giữ nếp vải của ảnh, chỉ thay màu */
 if(mau.some(Boolean)){for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;for(let k=0;k<3;k++){const t=mau[k],w=q[i+k]/255;if(!t||w<.02)continue;const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255/g.sang[k],s=kep(k===1?Math.pow(l,.8-.45*sm[k]):Math.pow(l,1.5),0,1.5),h=k===1?Math.max(0,l-1)*30:0;for(let n=0;n<3;n++)d[i+n]+=(Math.min(255,t[n]*s+h)-d[i+n])*w}}x0.putImageData(p,0,0)}
 /* co giãn từng hàng quanh trục người */
 const R=Math.ceil(W*1.4),c=document.createElement('canvas');c.width=R;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';const y0=g.dinh,y1=g.chan,cam=g.cam,camM=cam*D.dau;for(let y=0;y<H;y++){let v=(y-y0)/(y1-y0),s=v;if(v>=0&&v<=1)s=v<camM?v/camM*cam:cam+(v-camM)/(1-camM)*(1-cam);const k=D.ngang(kep(s,0,1)),sy=kep(y0+s*(y1-y0),0,H-1.01);x.drawImage(c0,0,sy,W,1,R/2-g.truc*k,y,W*k,1)}
 const met=cao/100/(y1-y0),w=R*met,h=H*met,tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter
 const geo=new T.PlaneGeometry(w,h).translate(0,h/2-(H-y1)*met,0),nhanh=giuMau(new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.04})),that=new T.MeshStandardMaterial({map:tx,roughness:1,alphaTest:.45,side:T.DoubleSide}),o=new T.Mesh(geo,nhanh);o.castShadow=true;o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.5});o.renderOrder=3;o.userData.anhNguoi={nhanh,that,/* hình bóng phẳng, để lớp bóng kẽ phía sau không hằn lên người */phap:new T.ShaderMaterial({uniforms:{m:{value:tx}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D m;void main(){if(texture2D(m,u).a<.5)discard;gl_FragColor=vec4(.5,.5,1.,1.);}'})}
 /* bóng dưới chân */
 const b=document.createElement('canvas');b.width=b.height=128;const z=b.getContext('2d'),r=z.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(0,0,0,.8)');r.addColorStop(.45,'rgba(0,0,0,.34)');r.addColorStop(1,'rgba(0,0,0,0)');z.fillStyle=r;z.fillRect(0,0,128,128);const bong=new T.Mesh(new T.PlaneGeometry(cao*.0042,cao*.0021).rotateX(-Math.PI/2).translate(0,.018,.01),new T.MeshBasicMaterial({map:new T.CanvasTexture(b),transparent:true,depthWrite:false}));bong.renderOrder=2;bong.userData.bongNguoi=1
 /* nhìn thẳng từ trên xuống thì ảnh phẳng bị bẹp, thay bằng vòng tròn đánh dấu chỗ đứng */
 const vong=new T.Mesh(new T.RingGeometry(.2,.26,48).rotateX(-Math.PI/2).translate(0,.03,0),new T.MeshBasicMaterial({color:'#0d5c46'}));vong.visible=false;vong.userData.vongNguoi=1;
 const n=new T.Group;n.add(o,bong,vong);return{g:n,cao,nang,anh:true}}
