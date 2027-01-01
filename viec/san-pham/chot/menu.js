/* Thanh menu: Trang chủ, Lướt xem, Trò chơi, Đơn hàng, Cài đặt. Điện thoại nằm dưới cùng, máy tính nằm trên đầu trang. Thông báo là cái chuông cạnh giỏ.
   Thông báo chỉ gom việc có thật: shop trả lời, đơn đổi trạng thái, shop theo dõi có hàng mới, việc chờ ở shop của mình. */
{const{$,esc}=CH,S=()=>CH.S,KB='chot-bao-luc',MC=window.MAYCHU,SAN=window.SAN
let luc=(()=>{try{const n=+localStorage.getItem(KB);if(n)return n;localStorage.setItem(KB,Date.now())}catch{}return Date.now()})(),dang=[]
const khiNao=t=>{const p=Math.floor((Date.now()-t)/6e4);return p<1?'Vừa xong':p<60?`${p} phút trước`:p<1440?`${Math.floor(p/60)} giờ trước`:new Date(t).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})}
/* trạng thái đơn, viết cho người mua đọc */
const trang=p=>{const g=DON.giai(p);return p.huy==='khach'?'Bạn đã huỷ đơn.':p.huy?'Shop đã huỷ đơn.':g==='da'||p.xong?(p.dc?'Đã giao xong.':'Đơn đã xong.')+(KHACH.canDg(p).length?' Bạn chấm sao giúp shop nhé.':''):p.dc&&g==='dang'?`Đang giao tới bạn${p.ship?`, ${p.ship.hang}${p.ship.ma?' mã '+p.ship.ma:''}`:''}.`:p.b<0?'Đang chờ shop xác nhận.':p.tra?'Shop đã nhận tiền, đang làm đơn.':'Shop đã xác nhận, đang chuẩn bị.'}
function ds(){const o=[]
 for(const c of KENH.troToi()){const x=c.tin.at(-1);if(x)o.push({t:x.t,ten:c.shop,s:(x.a==='k'?'Bạn: ':'')+x.s,bam:`data-chat="${esc(c.sh)}"`,moi:KHACH.chuaDoc(c)})}
 for(const p of DAT.cua()){const v=p.vet?.at(-1);if(!v||p.vet.length<2)continue;o.push({t:v.t,ten:`Đơn ở ${p.shop||S().ten}`,s:trang(p),bam:`data-xemdon="${esc(p.id)}"`,moi:v.t>luc&&p.huy!=='khach'})}
 for(const x of MC?[]:KHACH.coMoi()){const t=Math.max(x.s?x.q.tin.t:0,...x.m.map(h=>h.luc));o.push({t,ten:x.q.ten,s:x.s||`Có ${x.m.length} món mới: ${x.m.slice(0,3).map(h=>h.ten).join(', ')}`,bam:`data-moshop="${esc(x.q.id)}"`,moi:t>luc})}
 for(const x of[...window.CUATOI?.tin()||[],...window.DUYET?.tin()||[]])o.push({...x,moi:x.t>luc})
 return o.sort((a,b)=>b.t-a.t).slice(0,60)}
/* đơn mới và tin khách gửi ở shop của mình */
const viecShop=()=>window.WEB?.coShop()?(window.QUAY?.viecMoi()||0)+KHACH.soViec()+S().hoi.length:0
function dem(){const n=ds().filter(x=>x.moi).length,g=$('sotoi');g.textContent=n;g.hidden=!n;const nha=!!MC||S().tai==='san'&&!S().xemShop,b=$('nha_');nha?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if($('hopbao')?.open)ve()}
function ve(){const l=ds(),n=viecShop(),d=KHACH.hop('hopbao','phai','Thông báo'),y=d.scrollTop;for(const x of l)if(x.moi&&!dang.includes(x.bam+x.t))dang.push(x.bam+x.t)
 d.innerHTML=`<div class="ngan">${KHACH.tua('Thông báo')}${n?`<button class="dongbao co" data-vaochu="nha"><b>Shop của bạn có ${n} việc chờ</b><span>Đơn mới, tin nhắn và câu hỏi của khách</span></button>`:''}${l.map(x=>`<button class="dongbao${dang.includes(x.bam+x.t)?' co':''}" ${x.bam}><b>${esc(x.ten)}</b><i>${khiNao(x.t)}</i><span>${esc(x.s)}</span></button>`).join('')||(n?'':'<p class="nho">Chưa có thông báo. Shop trả lời tin nhắn, đơn hàng đổi trạng thái hay shop bạn theo dõi có hàng mới, món bạn nhờ canh giảm giá thì hiện ở đây.</p>')}${window.CUATOI?.veCanh()||''}</div>`;d.scrollTop=y
 luc=Date.now();try{localStorage.setItem(KB,luc)}catch{}}
function moBao(){dang=[];ve();$('hopbao').showModal();$('sotoi').hidden=!ds().some(x=>x.moi)}
/* phần bán hàng trong Cài đặt: một shop, hai chỗ bán */
const hang=(ten,s,nut)=>`<div class="noiban"><b>${ten}</b><p>${s}</p>${nut}</div>`
function veBan(){if(MC)return'';if(SAN)return`<section class="banhang"><h3>Bán hàng trên Chốt</h3><p>Mở một shop là bán được ở cả hai chỗ.</p>${hang('Bán online trên Chốt','Khách trên Chốt thấy món của bạn, đặt và nhận tại nhà.','')}${hang('Bán tại quán','Shop có địa chỉ web riêng. Khách ngồi tại quán mở web, nhắn agent gọi món.','')}<button data-moban="on">Mở shop</button></section>`
 const l=WEB.nap();if(!l)return`<section class="banhang"><h3>Bạn muốn bán hàng?</h3>${hang('Bán online trên Chốt','Món nằm trên trang Chốt, khách đặt rồi bạn giao tận nhà.','<button data-moban="on">Mở shop online</button>')}${hang('Bán tại quán','Chốt cấp sẵn web riêng cho quán nước, quán ăn. Bạn đặt tên miền phụ, khách nhắn agent gọi món.','<button data-moban="quan">Mở web tại quán</button>')}<p class="nho">Chọn một chỗ trước, sau này bật thêm chỗ kia lúc nào cũng được.</p></section>`
 const n=(l.hang||[]).length,m=l.ten_mien;return`<section class="banhang"><div class="tua"><h3>${esc(l.ten)}</h3><button data-vaochu="nha">Vào shop</button></div>${hang('Bán online trên Chốt',l.an?'Đang tắt. Khách trên Chốt không thấy shop.':n?`Đang bày ${n} món.`:'Shop chưa có món nào.',`<button class="phu" data-hienshop="${l.an?1:0}">${l.an?'Bật bán online':'Tắt bán online'}</button>`)}${hang('Bán tại quán',m?`Địa chỉ: ${esc(m)}`:l.wq?`Tên miền phụ: ${esc(l.sub)}`:'Chưa mở. Chốt cấp sẵn web, bạn chỉ đặt tên miền phụ.',`<button class="phu" data-vaochu="quan">${m||l.wq?'Vào web tại quán':'Mở web tại quán'}</button>`)}</section>${DUYET.muc()}`}
const dong=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())
document.addEventListener('click',async e=>{const b=e.target.closest?.('button');if(!b)return;const d=b.dataset
 if(b.id==='tb_')return moBao();if(b.id==='luot_')return LUOT.mo()
 if(b.id==='nha_'){if(S().tai!=='san'&&!MC||S().xemShop)return KHACH.moShop('');return scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 if(d.hienshop!==undefined){await WEB.hien(d.hienshop==='1');return KHACH.veToi()}
 if(d.moban||d.vaochu){try{await CANCHU()}catch{dong();return CH.noiLai('Chưa mở được. Bạn kiểm tra mạng rồi bấm lại nhé.',CH.GOI)}dong();if(d.moban)return WEB.moShop(d.moban);CHU.vao(d.vaochu)}})
window.MENU={ve,ds,dem,moBao,veBan}}
