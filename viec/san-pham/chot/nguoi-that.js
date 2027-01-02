/* Người mẫu bằng ảnh, co giãn theo chiều cao và cân nặng khách nhập.
   Phần tính dáng nằm ở dang.js. */
import*as T from'./three/three.module.min.js'
import{json,tai,dang,co,nangChuan,anhSau}from'./dang.js'
import{khoi,sachVien}from'./khoi.js'
const diem=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);return[c,x,x.getImageData(0,0,w,h)]}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
/* cảnh được tô qua đường màu phim ACES, ảnh chụp thì đã có màu cuối nên phải đi ngược lại trước, không thì bị gắt */
const giuMau=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
{const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);vec3 y=clamp(inverse(B)*min(diffuseColor.rgb,vec3(.86)),0.,.93);vec3 a=1.-.983729*y,b=.0245786-.432951*y,c=-.000090537-.238081*y;diffuseColor.rgb=max(inverse(A)*((-b+sqrt(max(b*b-4.*a*c,0.)))/(2.*a)),0.)*.6;
/* ảnh đã có sáng tối sẵn, chỉ thêm chút bóng theo khối để hai bên người tối dần */diffuseColor.rgb*=clamp(1.+.55*(dot(normalize(vPhap),normalize(vec3(.42,.38,.82)))-.82),.42,1.08);}`).replace('void main() {','varying vec3 vPhap;\nvoid main() {');s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vPhap;\nvoid main() {vPhap=mat3(modelMatrix)*normal;')};return m}
export async function nguoiThat(X){
 if(X.do?.vay)return null;/* ảnh gốc mặc quần, váy thì để mô hình 3D lo */
 const S=await json('so.json'),bo=S[X.kieu==='Nam'?'nam':'nu'];if(!bo?.muc?.length)return null;const cao=X.cao||bo.cao,nang=X.nang||nangChuan(cao)
 /* đang mặc bộ đồ của shop: lấy đúng hình ở khung phối đồ */
 if(X.bo&&!Object.keys(X.do||{}).length){const N=await import('./nguoianh.js'),Y={kieu:X.kieu,cao,nang,mon:X.bo};if(N.coAnh(Y)){const c=await N.ghep(Y,undefined,1);return dat(c,c.sau,...c.neo,cao,nang)}}
 const D=dang(bo,cao,nang),g=D.goc,[a,m,t]=await Promise.all([tai(g.anh),tai(g.lop),tai(anhSau(g))]),W=a.naturalWidth,H=a.naturalHeight
 const[c0,x0,p]=diem(a,W,H),q=diem(m,W,H)[2].data,d=p.data;const mau=[X.do?.ao,X.do?.quan,X.do?.giay].map(h=>/^#[0-9a-f]{6}$/i.test(h||'')?rgb(h):null)
 const sm=mau.map(t=>t?(t[0]*.3+t[1]*.59+t[2]*.11)/255:0)/* màu càng sáng thì bớt tương phản nếp vải */
 /* nhuộm đồ: giữ nếp vải của ảnh, chỉ thay màu */
 if(mau.some(Boolean)){for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;for(let k=0;k<3;k++){const t=mau[k],w=q[i+k]/255;if(!t||w<.02)continue;const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255/g.sang[k],s=kep(k===1?Math.pow(l,.8-.45*sm[k]):Math.pow(l,1.5),0,1.5),h=k===1?Math.max(0,l-1)*30:0;for(let n=0;n<3;n++)d[i+n]+=(Math.min(255,t[n]*s+h)-d[i+n])*w}}x0.putImageData(p,0,0)}
 /* co giãn từng hàng quanh trục người */
 return dat(co(c0,D,Math.ceil(W*1.4)),co(diem(t,W,H)[0],D,Math.ceil(W*1.4)),g.dinh,g.chan,cao,nang)}
/* dựng người có khối trong phòng, chân chạm sàn, đúng chiều cao */
function dat(c,s,y0,y1,cao,nang){const R=c.width,H=c.height,met=cao/100/(y1-y0),w=R*met,h=H*met,tx=new T.CanvasTexture(sachVien(c));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter
 const geo=khoi(c,s,w,h,-(H-y1)*met),nhanh=giuMau(new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.3})),that=new T.MeshStandardMaterial({map:tx,roughness:1,alphaTest:.45,side:T.DoubleSide}),o=new T.Mesh(geo,nhanh);o.castShadow=true;o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.5});o.renderOrder=3;o.userData.anhNguoi={nhanh,that,/* hình bóng phẳng, để lớp bóng kẽ phía sau không hằn lên người */phap:new T.ShaderMaterial({uniforms:{m:{value:tx}},vertexShader:'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying vec3 n;uniform sampler2D m;void main(){if(texture2D(m,u).a<.5)discard;gl_FragColor=vec4(normalize(n)*.5+.5,1.);}'})}
 /* bóng dưới chân */
 const b=document.createElement('canvas');b.width=b.height=128;const z=b.getContext('2d'),r=z.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(0,0,0,.8)');r.addColorStop(.45,'rgba(0,0,0,.34)');r.addColorStop(1,'rgba(0,0,0,0)');z.fillStyle=r;z.fillRect(0,0,128,128);const bong=new T.Mesh(new T.PlaneGeometry(cao*.0042,cao*.0021).rotateX(-Math.PI/2).translate(0,.018,.01),new T.MeshBasicMaterial({map:new T.CanvasTexture(b),transparent:true,depthWrite:false}));bong.renderOrder=2;bong.userData.bongNguoi=1
 /* nhìn thẳng từ trên xuống thì ảnh phẳng bị bẹp, thay bằng vòng tròn đánh dấu chỗ đứng */
 const vong=new T.Mesh(new T.RingGeometry(.2,.26,48).rotateX(-Math.PI/2).translate(0,.03,0),new T.MeshBasicMaterial({color:'#0d5c46'}));vong.visible=false;vong.userData.vongNguoi=1;
 const n=new T.Group;n.add(o,bong,vong);return{g:n,cao,nang,anh:true}}
