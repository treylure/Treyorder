/* Agent nhận diện sản phẩm: nhìn ảnh ngay trên máy của người dùng, ảnh không gửi đi đâu. Model TinyCLIP, giấy phép MIT, xem nhin/GIAY-PHEP.txt */
{let may=null,B=null;const M=[.48145466,.4578275,.40821073],D=[.26862954,.26130258,.27577711],N=224,nhoV=new Map
const chuan=v=>{let t=0;for(const x of v)t+=x*x;t=Math.sqrt(t)||1;return Float32Array.from(v,x=>x/t)}
async function tai(u,bao){const r=await fetch(u);if(!r.ok)throw Error('Không tải được '+u);const n=26604578,g=r.body?.getReader?.();if(!g)return r.arrayBuffer();const o=[];let c=0;for(;;){const{done,value}=await g.read();if(done)break;o.push(value);c+=value.length;bao?.(Math.min(99,Math.round(c/n*100)))}return new Blob(o).arrayBuffer()}
const mo=bao=>may??=(async()=>{if(!window.ort)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='nen/ort.wasm.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('nen/',document.baseURI).href
 const[j,m]=await Promise.all([fetch('nhin/loai.json').then(r=>r.json()),tai('nhin/tinyclip.onnx',bao)]),b=Int8Array.from(atob(j.v),c=>c.charCodeAt(0)),d=b.length/j.chi.length;B={loai:j.loai,chi:j.chi,v:j.chi.map((_,i)=>chuan(b.subarray(i*d,i*d+d)))};return ort.InferenceSession.create(m,{executionProviders:['wasm']})})().catch(e=>{may=null;throw e})
/* thu nhỏ dần cho khỏi răng cưa, giữ cả ảnh, chỗ trống để trắng */
function veAnh(im){let w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,s=im;const ty=N/Math.max(w,h),W=Math.max(1,Math.round(w*ty)),H=Math.max(1,Math.round(h*ty));while(w>W*2){const c=document.createElement('canvas');c.width=w=Math.ceil(w/2);c.height=h=Math.ceil(h/2);c.getContext('2d').drawImage(s,0,0,w,h);s=c}
 const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,N,N);g.imageSmoothingQuality='high';g.drawImage(s,(N-W)>>1,(N-H)>>1,W,H);return g.getImageData(0,0,N,N).data}
async function vec(im,bao){const m=await mo(bao),d=veAnh(im),x=new Float32Array(3*N*N);for(let i=0;i<N*N;i++)for(let k=0;k<3;k++)x[k*N*N+i]=(d[i*4+k]/255-M[k])/D[k];const r=await m.run({pixel_values:new ort.Tensor('float32',x,[1,3,N,N])});return chuan(r.image_embeds.data)}
const cham=(a,b)=>{let t=0;for(let i=0;i<a.length;i++)t+=a[i]*b[i];return t}
/* mắt nhớ: chủ shop sửa tên thì giữ dấu vân của ảnh đó trên máy này, lần sau thấy món giống là nhận ra. Không giữ ảnh. */
const KM='chot-mat',TOI=200,ma=v=>{const k=127/v.reduce((a,x)=>Math.max(a,Math.abs(x)),1e-9);return btoa(String.fromCharCode(...new Uint8Array(Int8Array.from(v,x=>Math.round(x*k)).buffer)))},giai=s=>chuan(Int8Array.from(atob(s),c=>c.charCodeAt(0)))
let MAT=(()=>{try{const l=JSON.parse(localStorage.getItem(KM)||'[]');return Array.isArray(l)?l.filter(x=>x?.t&&x.n&&x.v).map(x=>({...x,d:giai(x.v)})):[]}catch{return[]}})()
function hoc(v,ten,nganh){ten=String(ten||'').trim().slice(0,40);if(!v||!ten||!window.NGHE?.DS[nganh])return false;MAT=MAT.filter(x=>cham(x.d,v)<.97);const m=ma(v);MAT.push({t:ten,n:nganh,v:m,d:giai(m)});MAT=MAT.slice(-TOI);try{localStorage.setItem(KM,JSON.stringify(MAT.map(({t,n,v})=>({t,n,v}))))}catch{}return true}
/* chỉ học khi agent đoán sai hoặc chưa chắc, món đã nhận đúng thì thôi */
function hocSua(r,ten,nganh){if(!r?.v)return false;const l=window.LOGIC.tim(ten),a=r.ds[0];nganh=window.NGHE?.DS[nganh]?nganh:l?.nganh;if(a.p>=.5&&coTen(ten,phan(a)))return false;if(a.p>=.5&&(l?l.ten===loai(a).ten:a.nganh===nganh))return false;return hoc(r.v,l?.ten||ten,nganh)}
function nhoLai(v,ds){let b=null,g=0;for(const x of MAT){const s=cham(x.d,v);if(s>g)g=s,b=x}if(!b||g<(ds[0].p<.5?.82:.88))return ds;return[{ten:b.t[0].toUpperCase()+b.t.slice(1),nganh:b.n,p:g>=.88?.94:.7,hoc:1},...ds.filter(x=>x.ten.toLowerCase()!==b.t.toLowerCase())].slice(0,3)}
/* f: tệp ảnh, thẻ img hoặc canvas. Trả về các loại hàng xếp theo độ chắc */
async function xem(f,bao){const im=f instanceof Blob?await createImageBitmap(f):f,v=await vec(im,bao),d=B.loai.map(()=>-9);B.chi.forEach((c,i)=>{const s=cham(v,B.v[i]);if(s>d[c])d[c]=s});const x=Math.max(...d),e=d.map(s=>Math.exp(100*(s-x))),t=e.reduce((a,b)=>a+b,0);return{v,ds:nhoLai(v,e.map((s,i)=>({ten:B.loai[i][0],nganh:B.loai[i][1],p:s/t})).sort((a,b)=>b.p-a.p).slice(0,3))}}
async function cuaMon(h){const u=CH.src(h);if(!nhoV.has(u)){const i=new Image;i.crossOrigin='anonymous';i.src=u;await i.decode();nhoV.set(u,await vec(i))}return nhoV.get(u)}
/* xếp món theo độ giống ảnh khách đưa */
async function giong(v,ds){const o=[];for(const h of ds)try{o.push({h,g:cham(v,await cuaMon(h))})}catch{}return o.sort((a,b)=>b.g-a.g)}
/* tên loại nhìn ra có thể gồm vài món: "Cờ lê, mỏ lết". Từ điển chỉ được tin khi khớp trọn một món, để "móc áo" không thành "áo" */
const chuan_=t=>t.normalize('NFC').toLowerCase(),phan=x=>chuan_(x.ten).split(', '),coTen=(ten,l)=>{const t=` ${chuan_(ten).replace(/[^\p{L}\d]+/gu,' ')} `;return l.some(p=>t.includes(` ${p} `))}
const loai=x=>{const l=window.LOGIC.tim(x.ten),q=phan(x);return l&&(x.hoc||q.includes(chuan_(l.chu))||l.nganh===x.nganh&&q.length<2&&l.i===0)?l:{ten:q[0],nganh:x.nganh,cha:'',rieng:1}},goiLa=x=>phan(x).join(' hoặc ')
/* khách đưa ảnh: nhận ra loại hàng, tìm đúng loại đó trên kệ. Không có thì nói không có, không đưa món khác loại. */
async function timMon(f,noi){const S=CH.S,co=window.LOGIC,r=await xem(f,p=>noi(`Lần đầu dùng, đang tải mắt nhìn ${p}%`));noi('Đang xem ảnh của bạn');const goc={xem:'',dong:'',mon:[],gio:[],bo:[],size:{},dat:false,hoi:'',goi:[],y:[],phong:null},a=r.ds[0],l=loai(a),n=goiLa(a),q=phan(a)
 const thang=S.hang.filter(h=>coTen(h.ten,q)),ung=thang.length||l.rieng?thang:S.hang.filter(h=>co.hop(h,l)),la=ung.length?[]:S.hang.filter(h=>!co.cua(h)).slice(0,10),x=await giong(r.v,[...ung.slice(0,12),...la]),trung=x.filter(y=>y.g>.93)
 if(a.p<.5&&!trung.length)return{...goc,t:`Mình chưa chắc trong ảnh là gì. Bạn đang tìm món nào trong số này?`,goi:[...new Set(r.ds.map(y=>'Tìm '+phan(y)[0]))]}
 /* món đã hết thì không mời mua */
 const con=h=>S.ton[h.id]!==0,co_=ung.length?ung:x.filter(y=>y.g>.8).map(y=>y.h);if(co_.length&&!co_.some(con))return{...goc,t:`Trong ảnh là ${n}. Shop có bán ${co_.slice(0,2).map(h=>h.ten).join(', ')} nhưng vừa hết hàng.`,goi:['Món khác']}
 const dung=(ung.length?x.filter(y=>ung.includes(y.h)):x.filter(y=>y.g>.8)).filter(y=>con(y.h));if(!dung.length){const k=!l.rieng&&l.ten===q[0]&&co.thieu(S.hang,l)||{t:`Shop chưa có ${n}.`,gan:[]};return{...goc,t:`Trong ảnh là ${n}. ${k.t}`,khong:n,goi:k.gan.length?[`Xem ${k.gan[0].ten}`,'Món khác']:[]}}
 const d=dung.slice(0,4).map(y=>y.h),chac=dung[0].g>.93;return{...goc,t:chac?`Đúng món này shop có: ${d[0].ten}, ${CH.tien(d[0].gia)}.`:`Trong ảnh là ${n}. Shop có ${d.map(h=>h.ten).join(', ')}.`,mon:d.map((h,i)=>({id:h.id,vi:i===0&&chac?'Giống ảnh của bạn':'Cùng loại '+n})),goi:d.length>1?['Món khác']:['Lấy món này','Món khác'],anhTim:1}}
/* món đã có ảnh trên kệ mà chủ shop chỉ ngành: chỉ học khi mắt đã mở sẵn, không tải model vì việc này */
const hocMon=async h=>{if(!may||!B)return false;try{return hoc(await cuaMon(h),window.LOGIC.tim(h.ten)?.ten||h.ten,h.loai)}catch{return false}}
window.NHIN={hoc,hocSua,hocMon,get daHoc(){return MAT.length},xem,loai,timMon,giong}}
