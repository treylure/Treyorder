/* Mặc thử đồ của khách: ảnh áo, quần lấy ở ngoài shop, ướm lên người mẫu ngay trên máy khách. Ảnh không gửi đi đâu, tắt trang là mất.
   Món này không có giá, không vào giỏ. */
{const CH_=()=>window.CH,S=()=>CH_().S,chu=t=>String(t).normalize('NFC').toLowerCase().trim(),L='(?<!\\p{L})',R='(?!\\p{L})'
let so=0,cuoi=null,doi=0/* lần chọn ảnh kế tiếp là để mặc thử */
const ds=()=>S().ngoai||[],mon=i=>ds().find(h=>h.id===i)
const loaiCua=t=>new RegExp(L+'(quần)'+R,'u').test(t)?'quan':new RegExp(L+'(áo)'+R,'u').test(t)?'ao':''
/* món trong ảnh có ướm được không, theo tên mắt nhỏ đọc ra */
const uomDuoc=t=>{t=chu(t);return/bikini|áo tắm|khoác|hoodie|vest|tay dài|dài tay|áo dài|ngực|mưa|bà ba|yếm|bé|trẻ em|giáp|phao/.test(t)?'':/(?<!\p{L})(lót|sịp|tam giác)(?!\p{L})/u.test(t)?'':loaiCua(t)}
const KHONGUOM='Hiện mình mặc thử được áo tay ngắn, quần dài, quần ngắn.'
const MUON=new RegExp(L+'(mặc|thử|ướm|phối|lên người)'+R,'u')
async function doc(f){const i=new Image,u=typeof f==='string'?f:URL.createObjectURL(f);i.src=u;try{await i.decode()}catch{throw{noi:'Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG khác.'}}
 const k=Math.min(1,900/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);if(typeof f!=='string')URL.revokeObjectURL(u);return c}
/* thử kiểu khách nói trước, không được thì thử kiểu kia. Cả hai đều không được thì báo lý do của kiểu đúng hơn */
/* phần tách nền chỉ tải khi cần */
let sua=null;const taiSua=()=>window.SUA?0:sua??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='suaanh.js';s.onload=ok;s.onerror=()=>{sua=null;s.remove();no({noi:'Chưa tải được phần tách nền. Kiểm tra mạng rồi thử lại nhé.'})};document.body.append(s)})
async function uom(f,cau='',bao=()=>{},ten=''){const s=chu(cau);let t=loaiCua(s);if(t&&!uomDuoc(s)||/(?<!\p{L})(váy|đầm|bikini|giày|dép|nón|mũ)(?!\p{L})/u.test(s)&&!t)throw{noi:KHONGUOM,khong:1}
 const c=await doc(f);await taiSua();const {uomAnh}=await import('./nguoimac.js');/* khách không nói là áo hay quần thì nhờ mắt nhỏ xem, để không lấy áo làm quần */
 let m='',biet=!!t,khongDuoc='';if(!t&&window.NHIN)try{bao('Xem ảnh là món gì');const x=(await window.NHIN.xem(c,bao)).ds[0];if(x?.p>.5){m=x.ten;const k=loaiCua(chu(m));if(k&&uomDuoc(m))t=k;else if(x.p>.8&&!/bơi|bộ/i.test(m))khongDuoc=`Ảnh này giống ${m.split(',')[0].toLowerCase()}. ${KHONGUOM}`}}catch(e){if(e?.noi)throw e}
 const l=khongDuoc?[]:t?[t]:c.height>c.width*1.45?['quan','ao']:['ao','quan'];let kq;try{kq=await uomAnh(c,l,{bao,ca:!biet,noi:khongDuoc})}catch(e){if(!e?.noi)throw e;throw{noi:e.noi,khong:1}}
 const a=document.createElement('canvas'),n=Math.min(c.width,c.height);a.width=a.height=160;a.getContext('2d').drawImage(c,(c.width-n)/2,(c.height-n)/2,n,n,0,0,160,160);const anh=a.toDataURL('image/jpeg',.85)
 /* ảnh người mặc cả bộ thì ra hai món: áo và quần */
 const nhoLop=await Promise.all(kq.map(async k=>{if(!k.nguoi)return'';const i=new Image;i.src=k.nam.anh;await i.decode();const t=document.createElement('canvas');t.width=t.height=180;const g=t.getContext('2d');g.drawImage(i,0,0);let w=i.width,h=i.height,z=document.createElement('canvas'),q=z.getContext('2d',{willReadFrequently:true});z.width=w;z.height=h;q.drawImage(i,0,0);const d=q.getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>60){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}w=x1-x0;h=y1-y0;const s=160/Math.max(w,h);g.fillStyle='#eef3f1';g.fillRect(0,0,180,180);g.drawImage(i,x0,y0,w,h,90-w*s/2,90-h*s/2,w*s,h*s);return t.toDataURL('image/webp',.9)}))
 const hs=kq.map((k,i)=>{const q=k.loai==='ao'?'Áo':'Quần',dem=ds().filter(h=>h.mac.loai===k.loai).length;return{id:'ngoai-'+ ++so,ten:ten?kq.length>1?`${ten}, ${q.toLowerCase()}`:ten:`${q} bạn gửi${dem?' '+(dem+1):''}`,gia:0,ngoai:1,loai:'',mo:'',/* lấy từ người mặc thì hình nhỏ là chính món đó, không phải cả tấm ảnh */anh:nhoLop[i]||anh,nguoi:k.nguoi||0,mac:{loai:k.loai,nam:k.nam,nu:k.nu}}});S().ngoai=[...hs,...ds()].slice(0,8);hs[0].bo=hs.map(h=>h.id);return hs[0]}
/* khách gửi ảnh để mặc thử: trả lời như một việc của agent, mặc xong mới nói */
const viec=(f,cau)=>async noi=>{let h;try{h=await uom(f,cau,noi)}catch(e){if(!e?.khong)throw e;return{...KHONG,t:e.noi,goi:['Chọn ảnh khác để mặc thử','Tìm món giống trong shop']}}
 const kieu=kieuCua(cau),ao=h.mac.loai==='ao'
 return{...KHONG,t:`Mình ${h.nguoi?'lấy':'mặc'} ${h.bo.length>1?'cả áo và quần':ao?'áo':'quần'} ${h.nguoi?'từ người trong ảnh, mặc':'của bạn'} lên người mẫu rồi. Chỉ để thử, không tính tiền.`,goi:[`Đổi sang mẫu ${kieu==='Nam'?'nữ':'nam'}`,'Thử ảnh khác','Tìm món giống trong shop'],mac:{id:h.id,bo:h.bo,kieu}}}
/* mặc thử một món của shop: món có sẵn lớp đồ thì mặc luôn, chưa có thì ướm từ ảnh món đó */
const MAUTEN=/(?<!\p{L})(mặc thử|thử đồ|ướm|mặc lên|thử lên|mặc vô|mặc vào|khi mặc|lúc mặc|lên người|lên dáng|lên mẫu|mặc (nó )?(trông|nhìn|ra|lên)|thử (lên )?cho (tui|tôi|mình|em) (coi|xem))(?!\p{L})/u
const MACMON=/(?<!\p{L})(mặc|thử|bận)( nó| giùm| giúp| lên| cho)*( (tui|tôi|mình|em))?( coi| xem| thử)*( cái| chiếc| món| bộ| đồ| áo| quần| váy| đầm)(?!\p{L})/u,THOI=/(?<!\p{L})(gì|nào|size|vừa|đổi|hợp|mua|phối|lấy|giỏ|đặt|cởi|bỏ|ở nhà|đi(?=\s+\p{L}))(?!\p{L})/u
let xemId='',xemLuc=0
const viecMon=(h,cau)=>async noi=>{const kieu=window.LOGIC.phai(h)||kieuCua(cau),ng=`Đổi sang mẫu ${kieu==='Nam'?'nữ':'nam'}`
 if(window.TV.macDuoc(h.id)&&!(kieu==='Nam'&&['vay','quan-hong'].includes(h.id)))return{...KHONG,t:`Mình mặc ${h.ten} lên người mẫu rồi. Người mẫu do AI vẽ, lên người bạn có thể khác.`,goi:['Lấy món này',ng],mac:{id:h.id,kieu}}
 if(window.TV.macDuoc(h.id))return{...KHONG,t:`Mình mặc ${h.ten} lên người mẫu nữ rồi.`,goi:['Lấy món này'],mac:{id:h.id,kieu:'Nữ'}}
 if(h.loai&&!/quần|áo|váy|đầm|đồ bơi|đồ bộ|thời trang/i.test(h.loai+' '+h.ten+' '+(h.mo||'')))return{...KHONG,t:`${h.ten} không phải đồ mặc nên mình không thử lên người mẫu được.`,goi:['Lấy món này']}
 try{const k=await uom(CH_().src(h),h.ten,noi,h.ten);return{...KHONG,t:`Mình lấy ảnh của shop mặc thử ${h.ten} lên người mẫu. Hình chỉ để xem gần đúng.`,goi:[ng,`Lấy ${h.ten}`],mac:{id:k.id,bo:k.bo,kieu}}}
 catch(e){if(!e?.noi)throw e;return{...KHONG,t:`Mình chưa mặc thử được ${h.ten}. ${e.noi}${/người mẫu|mặc/i.test(h.mo||'')?' Bạn xem ảnh gốc nhé, ảnh đó có người mặc sẵn.':''}`,goi:['Chọn ảnh để mặc thử',`Lấy ${h.ten}`],xem:/người mẫu|mặc/i.test(h.mo||'')?h.id:''}}}
const kieuCua=cau=>{const s=chu(cau);return/(?<!\p{L})nữ(?!\p{L})/u.test(s)?'Nữ':/(?<!\p{L})nam(?!\p{L})/u.test(s)?'Nam':S().nguoi?.nguoi.kieu||CH_().kieuMua?.()||window.KHACH?.phieu('')?.kieu||'Nữ'}
/* món khách đang nói tới: gọi tên, hoặc món vừa mở xem */
const monNoi=t=>{const s=chu(t),l=S().hang.filter(h=>s.includes(chu(h.ten))).sort((a,b)=>b.ten.length-a.ten.length);if(l.length)return l[0];const x=window.LOGIC?.tim?.(s);if(x){const c=S().hang.filter(h=>window.LOGIC.hop(h,x));if(c.length===1)return c[0];if(c.length>1)return c.some(h=>h.id===xemId)?c.find(h=>h.id===xemId):null;return null}return Date.now()-xemLuc<6e5&&S().hang.find(h=>h.id===xemId)||null}
const KHONG={xem:'',dong:'',mon:[],gio:[],bo:[],size:{},dat:false,hoi:'',y:[],phong:null,nghi:[]}
const chon=()=>{doi=Date.now();document.getElementById('anhtim').click()}
function nghe(t){const s=chu(t),ng=S().nguoi,C=CH_(),dap=(a,g)=>{S().chat.push({v:'k',t});C.noiLai(a,g);return true}
 if(/^(chọn ảnh( khác)? để mặc thử|chọn ảnh món đó|thử ảnh khác)$/.test(s)){chon();return true}
 if(/^tìm món giống trong shop$/.test(s)&&cuoi){gui(cuoi,'',1);return true}
 if(/^mặc thử (món|áo|quần) (này|trong ảnh)$|^mặc thử ảnh này$/.test(s)&&cuoi){gui(cuoi,t);return true}
 const m=s.match(/^(?:đổi |xem )?(?:sang |qua )?(?:người )?mẫu (nam|nữ)$/);if(m&&ng){const k=m[1]==='nam'?'Nam':'Nữ';S().chat.push({v:'k',t});C.doiKieu(k);C.noiLai(`Đã đổi sang mẫu ${m[1]}.`,[`Đổi sang mẫu ${k==='Nam'?'nữ':'nam'}`,...(ds().length?['Thử ảnh khác']:[])]);return true}
 /* có ảnh ở ngoài, muốn mặc thử */
 if(s.length<90&&/(?<!\p{L})(mặc thử|thử đồ|ướm|mặc lên|thử lên|mặc vô|mặc vào)(?!\p{L})/u.test(s)&&/(?<!\p{L})(ảnh|hình|đồ ngoài|bên ngoài|ở ngoài|đồ của (tui|tôi|mình|em)|áo của (tui|tôi|mình|em)|quần của (tui|tôi|mình|em)|shopee|lazada|tiktok|trên mạng)(?!\p{L})/u.test(s))return dap('Bạn chọn ảnh áo tay ngắn, quần dài hoặc quần ngắn, chụp riêng món đồ hay có người mặc đều được. Mình mặc lên người mẫu cho xem.',['Chọn ảnh để mặc thử'])
 if(s.length<140&&(MAUTEN.test(s)||MACMON.test(s)&&!THOI.test(s))&&!/(?<!\p{L})(mua|phối)(?!\p{L})/u.test(s)){const h=monNoi(t);if(h){C.noi(t,null,n=>viecMon(h,t)(n));return true}if(!window.LOGIC?.tim?.(s))return dap('Bạn muốn mặc thử món nào? Nhắn tên món trong shop, hoặc chọn ảnh áo, quần của bạn.',['Chọn ảnh để mặc thử',...S().hang.filter(h=>window.TV.macDuoc(h.id)).slice(0,2).map(h=>'Mặc thử '+h.ten)])}
 /* nhờ mua ở chỗ khác: nói thật là chưa làm được, không bấm đại món trong shop */
 const ngoai=/(?<!\p{L})(đồ|hàng|món) ngoài(?! (trời|sân|vườn|hiên|ban công))(?!\p{L})|(?<!\p{L})(ở|bên|từ) ngoài(?=\s*($|[.,!?]|app|shop|chốt|này|đi(?!\p{L})|nha|nhé|được|giùm|giúp|cho))|ngoài (app|shop|chốt|sàn|nền tảng)(?!\p{L})|(?<!\p{L})(shopee|lazada|tiktok|tiki|sendo|taobao|facebook|trên mạng)(?!\p{L})|(?<!\p{L})(shop|quán|web|app|chỗ) khác(?!\p{L})/u
 if(s.length<120&&/(?<!\p{L})(mua|đặt|lấy|order|săn)(?!\p{L})/u.test(s)&&ngoai.test(s)&&!/(rẻ|đắt|mắc|giá|tốt|đẹp) hơn/.test(s)){const x=window.LOGIC?.tim?.(s.replace(new RegExp(ngoai.source,'gu'),' ')),y=x&&S().hang.some(h=>window.LOGIC.hop(h,x))?'Tìm '+x.ten.toLowerCase().split(', ')[0]:'';return dap('Mình chỉ mua được món đang bán trên Chốt, chưa mua hộ ở chỗ khác. Bạn gửi ảnh món đó, mình mặc thử cho xem hoặc tìm món giống ở đây.',['Chọn ảnh món đó',...(y?[y]:[])])}
 return false}
/* mọi ảnh khách gửi ở khung chat đi qua đây */
function gui(f,chu_='',timThoi=0){const C=CH_(),s=chu(chu_),mac=!timThoi&&(Date.now()-doi<12e4||MUON.test(s));doi=0;cuoi=f;C.anhHoi(typeof f==='string'?f:URL.createObjectURL(f))
 const loi=x=>{C.anhHoi('');throw x?.code==='cancelled'||x?.name==='AbortError'||x?.noi?x:{noi:x?.name==='InvalidStateError'||x?.name==='EncodingError'?'Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG khác.':'Chưa xem được ảnh. Kiểm tra mạng rồi thử lại nhé.'}}
 if(mac)return C.noi(chu_||'Mặc thử món trong ảnh',null,n=>viec(f,chu_)(n).catch(loi))
 return C.noi(chu_||'Tìm món giống ảnh này',null,n=>window.NHIN.timMon(f,n,chu_).then(r=>r.trong&&uomDuoc(r.trong)?{...r,goi:['Mặc thử món này',...r.goi].slice(0,3)}:r).catch(loi))}
window.MAC={vuaXem(i){xemId=i;xemLuc=Date.now()},ds,mon,uom,nghe,gui,chon,uomDuoc}}
