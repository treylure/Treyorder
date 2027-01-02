/* Người mẫu 3D nhìn từ phía trang: ưu tiên dựng ở luồng riêng, máy nào không chạy được thì dựng ngay trên trang. */
export const MAC={ao:'ao',khoac:'khoac','quan-kaki':'quan','quan-hong':'quan',vay:'vay','giay-xanh':'giay',non:'non',kinh:'kinh',balo:'balo','dong-ho':'dong-ho',tui:'tui'},/* món shop tự ướm lên người mẫu ảnh (uomdo.js) mang theo lớp đồ ở h.mac */cuaShop=i=>globalThis.CH?.Mn(i)?.mac,loaiMac=i=>MAC[i]||cuaShop(i)?.loai,co=i=>!!loaiMac(i)
const THU=['ao','quan-kaki','quan-hong','vay','giay-xanh','khoac','non','kinh','balo','dong-ho','tui'];export const xep=l=>[...l].filter(co).sort((a,b)=>THU.indexOf(a)-THU.indexOf(b))
let tho=null,so=0,hong=false,phien=0;const cho=new Map,bao_=new Map
function moTho(){if(hong)return Promise.resolve(null);return tho??=new Promise(ok=>{let w,h;const bo=()=>{clearTimeout(h);hong=true;tho=null;try{w?.terminate()}catch{}for(const[,no]of cho.values())no(Error('Luồng 3D dừng'));cho.clear();ok(null)}
 try{if(!HTMLCanvasElement.prototype.transferControlToOffscreen)return bo();w=new Worker(new URL('./tho3d.js',import.meta.url),{type:'module'})}catch{return bo()}
 h=setTimeout(bo,9000);w.onerror=bo;w.onmessage=e=>{const d=e.data;if(d.san){clearTimeout(h);return ok(w)}if(d.bao)return bao_.get(d.phien)?.(d.bao);const c=cho.get(d.so);cho.delete(d.so);if(c)d.loi?c[1](Error(d.loi)):c[0](d.kq)}})}
const hoi=(w,m,ch)=>new Promise((ok,no)=>{const i=++so;cho.set(i,[ok,no]);w.postMessage({...m,so:i},ch||[])})
/* món cùng chỗ thì thay nhau, bấm món đang mặc thì cởi ra */
export const doiMon=(l,id)=>{const q=loaiMac(id),bo=q==='vay'?['ao','quan','vay']:q==='ao'||q==='quan'?[q,'vay']:[q];return xep(l.includes(id)?l.filter(i=>i!==id):[...l.filter(i=>!bo.includes(loaiMac(i))),id])}
export const nuKhong=X=>X.kieu==='Nữ'||X.mon.includes('vay')||X.kieu!=='Nam'&&X.mon.includes('quan-hong')
/* làm nóng: tải thư viện và dữ liệu dáng trước, ở luồng riêng */
export async function nong(nu=true){const w=await moTho();if(w)await hoi(w,{v:'nong',nu}).catch(()=>{})}
function khung(el){const cv=document.createElement('canvas');cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Người mẫu 3D mặc thử');cv.style.cssText='touch-action:pan-y;width:100%;height:100%;display:block';el.append(cv);return cv}
export async function mo(el,X,{bao=()=>{}}={}){/* mô hình 3D chỉ có sẵn vài món */const co3=l=>l.filter(i=>i in MAC);const X0=X;X={...X,mon:co3(X.mon)};const nu0=nuKhong(X0),cao0=+X.cao||0,nang0=+X.nang||0;let dich=xep(X0.mon),mac=[...dich],goi,ro,cv=khung(el),tat=()=>{};const p=++phien,bao2=t=>{if(t.cao)cv.setAttribute('aria-label',`Người mẫu 3D cao ${t.cao}cm mặc thử`);bao(t)},kich=()=>el.getBoundingClientRect(),dpr=devicePixelRatio||1
 const w=await moTho();let duoc=false
 if(w){const r=kich(),of=cv.transferControlToOffscreen();bao_.set(p,bao2);try{await hoi(w,{v:'mo',cv:of,X,w:r.width||360,h:r.height||400,dpr,phien:p},[of]);duoc=true}catch(e){bao_.delete(p);if(/hình khác/.test(e.message))throw e;console.warn('Dựng 3D trên trang vì luồng riêng lỗi:',e.message);hong=true;cv.remove();cv=khung(el)}}
 if(duoc){goi=(ten,...a)=>hoi(w,{v:'goi',ten,a}).catch(()=>null);const G=['clientX','clientY','pageX','pageY','pointerId','pointerType','button','buttons','ctrlKey','metaKey','shiftKey','isPrimary'];
  for(const loai of['pointerdown','pointermove','pointerup','pointercancel'])cv.addEventListener(loai,e=>{if(loai==='pointermove'&&!e.buttons&&e.pointerType==='mouse')return;if(loai==='pointerdown')try{cv.setPointerCapture(e.pointerId)}catch{}const o={};for(const k of G)o[k]=e[k];w.postMessage({v:'chuot',loai,e:o})})
  ro=new ResizeObserver(()=>{const r=kich();w.postMessage({v:'hien',co:!!r.width});if(r.width)w.postMessage({v:'co',w:r.width,h:r.height})});tat=()=>{w.postMessage({v:'hien',co:false});goi('huy');bao_.delete(p)}
 }else{const N=await import('./nguoi3d.js'),api=await N.mo({cv,xoay:cv,dpr,kich,song:()=>cv.isConnected},X,{bao:bao2});goi=async(ten,...a)=>api[ten]?.(...a);ro=new ResizeObserver(()=>api.doiCo());tat=()=>api.huy()}
 ro.observe(el)
 return{loai:'nguoi',el,rieng:duoc,cac:()=>[...dich],dangMac:()=>[...mac],nhin:k=>goi('nhin',k),goc:a=>goi('goc',a),xoay:()=>goi('xoay'),an(){mac=[];return goi('an')},hien(){mac=[...dich];return goi('dat',co3(dich))},
  async tam(id){const t=await goi('tam',id);if(!t)return null;const r=cv.getBoundingClientRect();return[r.left+t[0]*r.width,r.top+t[1]*r.height]},
  tha(id){if(!mac.includes(id))mac.push(id);return id in MAC?goi('tha',id):null},
  /* đổi cả bộ, giữ nguyên người mẫu */
  dat(l){dich=xep(l);mac=[...dich];return goi('dat',co3(dich))},hopDang:X2=>nuKhong(X2)===nu0&&(+X2.cao||0)===cao0&&(+X2.nang||0)===nang0,
  /* dáng nam không có dữ liệu váy, phải dựng lại dáng nữ */
  macDuoc:l=>nu0||!l.includes('vay'),
  /* khách tự bấm: mặc vào hoặc cởi ra, món cùng chỗ thì thay nhau */
  thu(id){dich=doiMon(dich,id);mac=[...dich];goi('dat',co3(dich));return[...dich]},
  huy(){ro.disconnect();tat();cv.remove()}}}
