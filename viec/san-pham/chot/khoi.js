/* Cho người trong ảnh có khối: mặt trước nhô lõm theo bản đồ độ sâu (nguoi-that/*-sau.webp), mép bo tròn, phía sau có lưng.
   Nhờ vậy xoay phòng thì mũi, vai, tay, chân xê dịch trước sau như người đứng thật, không còn như tấm bìa. */
import*as T from'./three/three.module.min.js'
const mem=(a,w,h,n)=>{let b=new Float32Array(a.length);for(;n--;){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;b[i]=(a[i]*2+a[x?i-1:i]+a[x<w-1?i+1:i]+a[y?i-w:i]+a[y<h-1?i+w:i])/6}[a,b]=[b,a]}return a}
/* khoảng cách tới mép, tính bằng ô */
function xa(m,w,h){const d=new Float32Array(w*h),c=1.4142;for(let i=0;i<d.length;i++)d[i]=m[i]?1e4:0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!d[i])continue;let v=d[i];v=Math.min(v,x?d[i-1]+1:1,y?d[i-w]+1:1,x&&y?d[i-w-1]+c:1,x<w-1&&y?d[i-w+1]+c:1);d[i]=v}for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(!d[i])continue;let v=d[i];v=Math.min(v,x<w-1?d[i+1]+1:1,y<h-1?d[i+w]+1:1,x<w-1&&y<h-1?d[i+w+1]+c:1,x&&y<h-1?d[i+w-1]+c:1);d[i]=v}return d}
const nhoLai=(c,w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;const x=o.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);return x.getImageData(0,0,w,h).data}
/* viền ảnh cắt còn dính chút màu nền, nhìn nghiêng sẽ thành đường sáng: lấy màu phía trong thay vào, giữ nguyên độ trong của mép */
export function sachVien(c){const w=c.width,h=c.height,x=c.getContext('2d',{willReadFrequently:true}),p=x.getImageData(0,0,w,h),d=p.data,a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3];let m=new Uint8Array(w*h);for(let y=2;y<h-2;y++)for(let X=2;X<w-2;X++){const i=y*w+X;m[i]=a[i]>250&&a[i-2]>250&&a[i+2]>250&&a[i-2*w]>250&&a[i+2*w]>250?1:0}
 for(let k=0;k<5;k++){const n=m.slice();for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X;if(m[i])continue;let r=0,g=0,b=0,t=0;for(const j of[i-1,i+1,i-w,i+w,i-w-1,i-w+1,i+w-1,i+w+1])if(m[j]){r+=d[j*4];g+=d[j*4+1];b+=d[j*4+2];t++}if(t){const z=a[i]>250?.5:1;d[i*4]+=(r/t-d[i*4])*z;d[i*4+1]+=(g/t-d[i*4+1])*z;d[i*4+2]+=(b/t-d[i*4+2])*z;n[i]=1}}m=n}x.putImageData(p,0,0);return c}
/* c: hình người, s: độ sâu cùng khuôn với c, w h: cỡ thật (mét), day: mép dưới của hình so với sàn */
export function khoi(c,s,w,h,day){const o_=.0068,W=Math.ceil(w/o_)+1,H=Math.ceil(h/o_)+1,a=nhoLai(c,W,H),b=nhoLai(s,W,H),N=W*H,m=new Uint8Array(N),z=new Float32Array(N);for(let i=0;i<N;i++){m[i]=a[i*4+3]>60?1:0;z[i]=b[i*4+3]>200?(b[i*4]/255-.5)*.5:NaN}
 /* món chìa ra ngoài thân người (áo khoác, túi) chưa có độ sâu: lấy theo chỗ gần nhất cùng hàng */
 for(let y=0;y<H;y++){let c0=NaN;for(let x=0;x<W;x++){const i=y*W+x;if(isNaN(z[i]))z[i]=c0;else c0=z[i]}c0=NaN;for(let x=W-1;x>=0;x--){const i=y*W+x;if(isNaN(z[i]))z[i]=isNaN(c0)?0:c0;else c0=z[i]}}
 const zz=mem(z,W,H,3),d=mem(xa(m,W,H),W,H,2),R=.022,P=new Float32Array(N*6),U=new Float32Array(N*4),tr=x=>{x=Math.min(1,Math.max(0,x));return Math.sqrt(1-(1-x)*(1-x))}
 /* bề dày ra phía sau theo bề ngang từng chỗ: tay mỏng, thân dày */
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,X=(x/(W-1)-.5)*w,Y=day+h*(1-y/(H-1)),e=d[i]*o_,f=zz[i]-R*(1-tr(e/R));P.set([X,Y,f],i*3);P.set([X,Y,f-1.5*Math.sqrt(.05*Math.max(0,e-o_*.8))],(N+i)*3);for(const n of[0,N])U.set([x/(W-1),1-y/(H-1)],(n+i)*2)}
 const I=[],J=[];for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){const p=y*W+x,q=p+1,r=p+W,t=r+1;if(d[p]+d[q]+d[r]+d[t]>0){I.push(p,r,q,q,r,t);J.push(N+p,N+q,N+r,N+q,N+t,N+r)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex([...J,...I]);g.computeVertexNormals();return g}
