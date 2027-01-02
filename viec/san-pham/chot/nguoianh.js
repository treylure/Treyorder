/* Khung thay đồ bằng ảnh người mẫu. Cùng cách gọi với mau3d.js nên agent và khách thao tác như nhau. */
import{loaiMac,cuaShop,xep,doiMon,nuKhong}from'./mau3d.js'
export{xep,doiMon,nuKhong}
import{json,tai,dang,co,nangChuan,anhSau}from'./dang.js'
const CHINH=['ao','khoac','quan','vay'],chinh=i=>CHINH.includes(loaiMac(i))
/* mỗi dáng có một ảnh người thật mắt, món nào đã vẽ riêng thì đắp lên được. Áo thun trắng và quần jean là đồ mặc sẵn trong ảnh gốc */
export const kho=X=>(window.ANHMAU||{})[nuKhong(X)?'nu':'nam']||[],SAN=['ao'],coLop=(b,i)=>b.includes(i)||!!cuaShop(i)?.nam
/* lớp đồ của một món: món vẽ sẵn nằm ở mac.json, món shop tự ướm nằm ngay trong món */
const lopCua=(M,g,i)=>{const s=cuaShop(i);if(!s)return M[g][i];const l=s[g];return l&&{...l,anh:new URL(l.anh,document.baseURI).href,...(s.loai==='quan'&&!l.ngan?{xoa:M[g]['quan-kaki'].xoa}:{})}}
/* chỉ dùng ảnh khi mọi áo, quần, váy đang mặc đều vẽ được; thiếu thì để 3D lo */
export const coAnh=X=>{const b=kho(X);return b.length>0&&X.mon.filter(chinh).every(i=>coLop(b,i))}
const NEO={ao:[.5,.3],khoac:[.42,.3],vay:[.5,.42],quan:[.46,.62],giay:[.46,.94],non:[.5,.05],kinh:[.5,.09],balo:[.4,.24],'dong-ho':[.34,.5],tui:[.66,.55]}
const NHIN=[['50% 50%',1],['50% 12%',1.75],['50% 92%',1.75]]
/* thứ tự đắp: món ở trong trước, món ở ngoài sau */
const DAP=['vay','giay','quan','ao','dong-ho','khoac','balo','kinh','non','tui'],LE=[130,40]
/* ghép người mẫu đang mặc bộ X.mon thành một hình. Khung phối đồ và phòng 3D dùng chung nên hai nơi luôn là cùng một người, cùng bộ đồ */
export async function ghep(X,mac=xep(X.mon),sau=0){const g=nuKhong(X)?'nu':'nam',[S,M]=await Promise.all([json('so.json'),json('mac.json')]),bo=S[g],goc=bo.muc.find(m=>m.anh===g+'-1.webp'),cao=+X.cao||bo.cao,nang=+X.nang||nangChuan(cao)
 const ngan=mac.some(i=>cuaShop(i)?.[g]?.ngan),/* quần ngắn: thay cả chân bằng lớp chân trần, lót dưới giày */lop=[...(ngan?[M[g].chan]:[]),...DAP.flatMap(k=>mac.filter(i=>loaiMac(i)===k).map(i=>lopCua(M,g,i)).filter(Boolean))],[nen,...anh]=await Promise.all([tai(goc.anh),...lop.flatMap(l=>[l.xoa?tai(l.xoa):null,tai(l.anh)])])
 const c=document.createElement('canvas');c.width=nen.naturalWidth+LE[0]*2;c.height=nen.naturalHeight+LE[1];const x=c.getContext('2d');x.drawImage(nen,...LE)
 lop.forEach((l,i)=>{const a=LE[0]+l.x,b=LE[1]+l.y;if(anh[i*2]){x.globalCompositeOperation='destination-out';x.drawImage(anh[i*2],a,b);x.globalCompositeOperation='source-over'}x.drawImage(anh[i*2+1],a,b)})
 const D=dang(bo,cao,nang,goc);const r=co(c,D,Math.ceil(c.width*1.25),LE);r.neo=[goc.dinh+LE[1],goc.chan+LE[1]];if(sau){const t=await tai(anhSau(goc)),k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(t,...LE,nen.naturalWidth,nen.naturalHeight);r.sau=co(k,D,r.width,LE)}return r}
export async function mo(el,X,{bao=()=>{}}={}){
 const bo=kho(X),nu0=nuKhong(X),it=matchMedia('(prefers-reduced-motion:reduce)').matches;let dich=xep(X.mon),mac=[...dich],nay=null,luot=0,song=true,chay=[]
 const o=document.createElement('div');o.className='nguoianh';o.setAttribute('role','img');o.innerHTML='<div class="sanh"><i class="buc"></i></div><i class="tia"></i>';el.append(o);const s=o.firstChild,tia=o.lastChild
 const ten=l=>l.map(i=>CH.Mn(i)?.ten.toLowerCase()||i).join(', '),ke=l=>{const co_=i=>coLop(bo,i),vay=l.includes('vay');o.setAttribute('aria-label','Người mẫu trong ảnh mặc '+(ten(l.filter(co_))||'áo thun trắng và quần jean'));bao({anh:1,thieu:l.filter(i=>!co_(i)),san:vay?[]:[...(l.some(i=>loaiMac(i)==='ao')?[]:['áo thun trắng']),...(l.some(i=>loaiMac(i)==='quan')?[]:['quần jean'])],uoc:!!(+X.cao||+X.nang),che:l.includes('khoac')&&l.includes('dong-ho')})}
 /* vệt sáng quét từ đầu xuống chân, quét tới đâu đồ đổi tới đó. Chỉ quét khi đồ thật sự đổi */
 async function hien(){const n=++luot,l=xep(mac),k=l.filter(i=>coLop(bo,i)&&!SAN.includes(i)).join();let i;if(nay?.k===k){ke(l);return}try{i=await ghep(X,l)}catch{throw Error('Không tải được ảnh người mẫu')}if(!song||n!==luot)return;ke(l);for(const c of chay)c.finish();chay=[];const cu=nay?.i;nay={k,i};s.append(i);if(!cu||it){cu?.remove();return}
  const K={duration:620,easing:'cubic-bezier(.45,0,.3,1)',fill:'both'};chay=[i.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],K),cu.animate([{clipPath:'inset(0% 0 0 0)'},{clipPath:'inset(100% 0 0 0)'}],K),tia.animate([{top:'0%',opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{top:'100%',opacity:0}],K)];chay[1].onfinish=()=>cu.remove();await chay[0].finished.catch(()=>{})}
 try{await hien()}catch(e){song=false;o.remove();throw e}
 /* tải sẵn các món còn lại để bấm là đổi ngay */
 json('mac.json').then(M=>{for(const l of Object.values(M[nu0?'nu':'nam']))for(const f of[l.anh,l.xoa])if(f)tai(f).catch(()=>{})}).catch(()=>{})
 return{loai:'anh',el,cac:()=>[...dich],dangMac:()=>[...mac],nhin(k){const[a,t]=NHIN[k]||NHIN[0];s.style.transformOrigin=a;s.style.transform=t===1?'':`scale(${t})`},goc(){},xoay(){},
  /* người mẫu luôn mặc sẵn áo thun, quần jean: agent đắp từng món lên đó */
  an(){mac=[];return hien()},hien(){mac=[...dich];return hien()},
  async tam(id){const a=NEO[loaiMac(id)],r=nay?.i.getBoundingClientRect();if(!a||!r?.height)return null;const w=.32*r.height;return[r.left+r.width/2+(a[0]-.5)*Math.min(w,r.width),r.top+a[1]*r.height]},
  tha(id){if(!mac.includes(id))mac.push(id);return hien()},dat(l){dich=xep(l);mac=[...dich];return hien()},
  hopDang:X2=>nuKhong(X2)===nu0&&(+X2.cao||0)===(+X.cao||0)&&(+X2.nang||0)===(+X.nang||0),macDuoc:l=>nuKhong({...X,mon:l})===nu0&&coAnh({...X,mon:l}),thu(id){dich=doiMon(dich,id);mac=[...dich];if(coAnh({...X,mon:dich}))hien();return[...dich]},
  huy(){song=false;for(const c of chay)c.cancel();o.remove()}}}
