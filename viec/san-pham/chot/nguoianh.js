/* Khung thay đồ bằng ảnh người mẫu: chồng các lớp ảnh món hàng lên người. Cùng cách gọi với mau3d.js nên agent và khách thao tác như nhau. */
import{MAC,xep,doiMon,nuKhong}from'./mau3d.js'
const CHINH=['ao','khoac','quan','vay'],chinh=i=>CHINH.includes(MAC[i]),MAU={'Hồng đất':'hong','Xanh da trời':'xanh','Đen':'den'}
/* khách chưa nói nam hay nữ mà bộ đồ ai mặc cũng được thì dùng dáng nào đang có ảnh */
const kho=X=>{const a=window.ANHMAU||{};return(X.kieu==='Nam'?a.nam:nuKhong(X)?a.nu:a.nam||a.nu)||null}
/* chỉ dùng ảnh khi mọi áo, quần, váy đang mặc đều có lớp ảnh; thiếu thì để 3D lo */
export const coAnh=X=>{const k=kho(X);return!!k&&X.mon.some(i=>k.mon.includes(i))&&X.mon.filter(chinh).every(i=>k.mon.includes(i))}
/* thứ tự chồng từ sau ra trước. Chưa chọn áo hay quần thì người mẫu mặc sẵn áo thun, quần kaki */
export function lopCua(mac){const c=i=>mac.includes(i),v=c('vay'),k=c('khoac'),l=[];if(c('balo'))l.push('balo-sau');if(v)l.push('chan');l.push(c('giay-xanh')?'giay-xanh':'giay-trang')
 if(!v)l.push(c('quan-hong')?'quan-'+(MAU[CH.S.pl['quan-hong']]||'hong'):'quan-kaki');l.push(k?'than-khoac':v?'than-vay':'than');if(v)l.push('nguc',k?'vay-khoac':'vay');if(k)l.push('khoac');if(c('tui'))l.push('tui');if(c('balo'))l.push('balo');l.push('toc',k?'tay-khoac':'tay');if(c('dong-ho')&&!k)l.push('dong-ho');if(c('kinh'))l.push('kinh');if(c('non'))l.push('non');return l}
const thua=mac=>{const o=[];if(!mac.includes('vay')){if(!mac.includes('ao'))o.push('ao');if(!mac.some(i=>MAC[i]==='quan'))o.push('quan-kaki')}return o}
const NEO={ao:[.5,.3],khoac:[.42,.3],vay:[.5,.42],quan:[.46,.62],giay:[.46,.95],non:[.5,.04],kinh:[.5,.085],balo:[.62,.24],'dong-ho':[.71,.47],tui:[.29,.75]}
const NHIN=[['50% 50%',1],['50% 12%',1.75],['50% 92%',1.75]],anh=new Map
const tai=(k,t)=>{const u=k.goc+t+'.webp';if(!anh.has(u)){const i=new Image;i.src=u;const p=i.decode().then(()=>i);p.catch(()=>anh.delete(u));anh.set(u,p)}return anh.get(u)}
export async function mo(el,X,{bao=()=>{}}={}){
 const k=kho(X),it=matchMedia('(prefers-reduced-motion:reduce)').matches,[W,H]=k.kho;let dich=xep(X.mon),mac=[...dich],nay=null,luot=0,song=true,chay=[]
 const o=document.createElement('div');o.className='nguoianh';o.setAttribute('role','img');o.innerHTML='<div class="sanh"><i class="buc"></i></div><i class="tia"></i>';el.append(o);const s=o.firstChild,tia=o.lastChild
 const ke=()=>{const t=mac.filter(i=>!k.mon.includes(i));o.setAttribute('aria-label','Người mẫu mặc '+(mac.map(i=>CH.M(i)?.ten.toLowerCase()||i).join(', ')||'áo thun trắng, quần kaki'));bao({anh:1,thieu:t,thua:thua(mac),che:mac.includes('khoac')&&mac.includes('dong-ho')})}
 /* vệt sáng quét từ đầu xuống chân, quét tới đâu đồ đổi tới đó */
 async function ve(){const n=++luot,l=lopCua(mac),b=l.join();ke();let ds;try{ds=await Promise.all(l.map(t=>tai(k,t)))}catch{throw Error('Không tải được ảnh người mẫu')}if(!song||n!==luot||nay?.b===b)return
  const i=document.createElement('canvas');i.width=W;i.height=H;i.dataset.lop=b;const g=i.getContext('2d');ds.forEach((a,j)=>g.drawImage(a,...k.lop[l[j]]));for(const c of chay)c.finish();chay=[];for(const c of[...s.querySelectorAll('canvas')])if(c!==nay?.i)c.remove();const cu=nay?.i;nay={b,i};s.append(i);if(!cu||it){cu?.remove();return}
  const K={duration:680,easing:'cubic-bezier(.45,0,.3,1)',fill:'both'};chay=[i.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],K),cu.animate([{clipPath:'inset(0% 0 0 0)'},{clipPath:'inset(100% 0 0 0)'}],K),tia.animate([{top:'0%',opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{top:'100%',opacity:0}],K)];const xong=()=>cu.remove();chay[1].finished.then(xong,xong);await chay[0].finished.catch(()=>{})}
 const veLai=()=>ve().catch(e=>console.warn(e.message))
 try{await ve()}catch(e){song=false;o.remove();throw e}
 /* tải sẵn các lớp còn lại để bấm là đổi ngay */
 for(const t of Object.keys(k.lop))tai(k,t).catch(()=>{})
 return{loai:'anh',el,cac:()=>[...dich],dangMac:()=>[...mac],nhin(n){const[a,t]=NHIN[n]||NHIN[0];s.style.transformOrigin=a;s.style.transform=t===1?'':`scale(${t})`},goc(){},xoay(){},doiMau:veLai,
  /* người mẫu luôn mặc sẵn đồ: lúc agent bắt đầu thì đứng với áo thun, quần kaki */
  an(){mac=[];return veLai()},hien(){mac=[...dich];return veLai()},
  async tam(id){const a=NEO[MAC[id]],r=nay?.i.getBoundingClientRect();if(!a||!r?.height)return null;const w=W/H*r.height;return[r.left+r.width/2+(a[0]-.5)*Math.min(w,r.width),r.top+a[1]*r.height]},
  tha(id){if(!mac.includes(id))mac.push(id);return veLai()},dat(l){dich=xep(l);mac=[...dich];veLai();return Promise.resolve()},
  hopDang:X2=>kho(X2)===k,macDuoc:l=>coAnh({...X,mon:l})||!l.length,thu(id){dich=doiMon(dich,id);mac=[...dich];veLai();return[...dich]},
  huy(){song=false;for(const c of chay)c.cancel();o.remove()}}}
