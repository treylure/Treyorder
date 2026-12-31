/* Khung thay đồ bằng ảnh người mẫu. Cùng cách gọi với mau3d.js nên agent và khách thao tác như nhau. */
import{MAC,xep,doiMon,nuKhong}from'./mau3d.js'
const CHINH=['ao','khoac','quan','vay'],chinh=i=>CHINH.includes(MAC[i])
/* khách chưa nói nam hay nữ mà bộ đồ ai mặc cũng được thì dùng dáng nào đang có ảnh */
const RONG=[],kho=X=>{const a=window.ANHMAU||{};return(X.kieu==='Nam'?a.nam:nuKhong(X)?a.nu:a.nam||a.nu)?.bo||RONG}
/* ảnh khớp nhất: đủ món đang mặc trước, rồi tới ít món thừa */
const hop=(bo,mac)=>{let t=null,d=-1e9;for(const b of bo){const x=mac.reduce((s,i)=>s+(b.mon.includes(i)?10:chinh(i)?-8:-1),0)-b.mon.filter(i=>!mac.includes(i)).length*5;if(x>d){d=x;t=b}}return t}
/* chỉ dùng ảnh khi mọi áo, quần, váy đang mặc đều có trong ảnh; thiếu thì để 3D lo */
export const coAnh=X=>{const b=kho(X);if(!b.length||!X.mon.some(chinh))return false;const h=hop(b,xep(X.mon));return X.mon.filter(chinh).every(i=>h.mon.includes(i))}
const NEO={ao:[.5,.3],khoac:[.42,.3],vay:[.5,.42],quan:[.46,.62],giay:[.46,.94],non:[.5,.05],kinh:[.5,.09],balo:[.4,.24],'dong-ho':[.34,.5],tui:[.66,.55]}
const NHIN=[['50% 50%',1],['50% 12%',1.75],['50% 92%',1.75]]
export async function mo(el,X,{bao=()=>{}}={}){
 const bo=kho(X),it=matchMedia('(prefers-reduced-motion:reduce)').matches;let dich=xep(X.mon),mac=[...dich],nay=null,luot=0,song=true,chay=[]
 const o=document.createElement('div');o.className='nguoianh';o.setAttribute('role','img');o.innerHTML='<div class="sanh"><i class="buc"></i></div><i class="tia"></i>';el.append(o);const s=o.firstChild,tia=o.lastChild,anh=new Map
 const tai=b=>{if(!anh.has(b.src)){const i=new Image;i.src=b.src;i.alt='';i.draggable=false;anh.set(b.src,i.decode().then(()=>i))}return anh.get(b.src)}
 const ke=b=>{const thieu=mac.filter(i=>!b.mon.includes(i)),thua=b.mon.filter(i=>!mac.includes(i));o.setAttribute('aria-label','Người mẫu trong ảnh mặc '+(b.mon.map(i=>CH.M(i)?.ten.toLowerCase()||i).join(', ')||'đồ trơn'));bao({anh:1,thieu,thua})}
 /* vệt sáng quét từ đầu xuống chân, quét tới đâu đồ đổi tới đó */
 async function hien(b){const n=++luot;let i;try{i=(await tai(b)).cloneNode()}catch{throw Error('Không tải được ảnh người mẫu')}if(!song||n!==luot)return;ke(b);if(nay?.b===b)return;for(const c of chay)c.finish();chay=[];const cu=nay?.i;nay={b,i};s.append(i);if(!cu||it){cu?.remove();return}
  const K={duration:720,easing:'cubic-bezier(.45,0,.3,1)',fill:'both'};chay=[i.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],K),cu.animate([{clipPath:'inset(0% 0 0 0)'},{clipPath:'inset(100% 0 0 0)'}],K),tia.animate([{top:'0%',opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{top:'100%',opacity:0}],K)];chay[1].onfinish=()=>cu.remove();await chay[0].finished.catch(()=>{})}
 const ve=()=>hien(hop(bo,mac))
 try{await hien(hop(bo,dich))}catch(e){song=false;o.remove();throw e}
 /* tải sẵn các ảnh còn lại để bấm là đổi ngay */
 for(const b of bo)tai(b).catch(()=>{})
 return{loai:'anh',el,cac:()=>[...dich],dangMac:()=>[...mac],nhin(k){const[a,t]=NHIN[k]||NHIN[0];s.style.transformOrigin=a;s.style.transform=t===1?'':`scale(${t})`},goc(){},xoay(){},
  /* người mẫu luôn mặc sẵn đồ: lúc agent bắt đầu thì đứng ở ảnh mở đầu */
  an(){mac=[];return hien(bo[0])},hien(){mac=[...dich];return ve()},
  async tam(id){const a=NEO[MAC[id]],r=nay?.i.getBoundingClientRect();if(!a||!r?.height)return null;const w=nay.i.naturalWidth/nay.i.naturalHeight*r.height;return[r.left+r.width/2+(a[0]-.5)*Math.min(w,r.width),r.top+a[1]*r.height]},
  tha(id){if(!mac.includes(id))mac.push(id);return ve()},dat(l){dich=xep(l);mac=[...dich];return ve()},
  hopDang:X2=>kho(X2)===bo,macDuoc:l=>kho({...X,mon:l})===bo&&coAnh({...X,mon:l}),thu(id){dich=doiMon(dich,id);mac=[...dich];if(coAnh({...X,mon:dich}))ve();return[...dich]},
  huy(){song=false;for(const c of chay)c.cancel();o.remove()}}}
