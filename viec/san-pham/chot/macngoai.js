/* Mặc thử đồ của khách: ảnh áo, quần lấy ở ngoài shop, ướm lên người mẫu ngay trên máy khách. Ảnh không gửi đi đâu, tắt trang là mất.
   Món này không có giá, không vào giỏ. */
{const CH_=()=>window.CH,S=()=>CH_().S,chu=t=>String(t).normalize('NFC').toLowerCase().trim(),L='(?<!\\p{L})',R='(?!\\p{L})'
let so=0,cuoi=null,doi=0/* lần chọn ảnh kế tiếp là để mặc thử */
const ds=()=>S().ngoai||[],mon=i=>ds().find(h=>h.id===i)
const loaiCua=t=>new RegExp(L+'(quần)'+R,'u').test(t)?'quan':new RegExp(L+'(áo)'+R,'u').test(t)?'ao':''
/* món trong ảnh có ướm được không, theo tên mắt nhỏ đọc ra */
const uomDuoc=t=>{t=chu(t);return/khoác|hoodie|len|vest|tay dài|dài tay|áo dài|ngực|mưa|bà ba|yếm|bé|trẻ em|giáp|phao/.test(t)?'':/short|đùi|lửng|lót|ngắn/.test(t)&&/quần/.test(t)?'':loaiCua(t)}
const MUON=new RegExp(L+'(mặc|thử|ướm|phối|lên người)'+R,'u')
async function doc(f){const i=new Image,u=typeof f==='string'?f:URL.createObjectURL(f);i.src=u;try{await i.decode()}catch{throw{noi:'Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG khác.'}}
 const k=Math.min(1,900/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);if(typeof f!=='string')URL.revokeObjectURL(u);return c}
/* thử kiểu khách nói trước, không được thì thử kiểu kia. Cả hai đều không được thì báo lý do của kiểu đúng hơn */
/* phần tách nền chỉ tải khi cần */
let sua=null;const taiSua=()=>window.SUA?0:sua??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='suaanh.js';s.onload=ok;s.onerror=()=>{sua=null;s.remove();no({noi:'Chưa tải được phần tách nền. Kiểm tra mạng rồi thử lại nhé.'})};document.body.append(s)})
async function uom(f,cau='',bao=()=>{}){const c=await doc(f);await taiSua();const {uom:u}=await import('./uomdo.js'),t=loaiCua(chu(cau)),l=t?[t]:c.height>c.width*1.45?['quan','ao']:['ao','quan'];let k=null;const loi=[];for(const q of l){try{k=await u(c,q,{bao});break}catch(e){if(!e?.noi)throw e;loi.push(e.noi)}}
 if(!k)throw{noi:t?loi[0]:loi.find(x=>/tay dài|quần ngắn|sát mép|tách được|dính nhau|lệch nhau/.test(x))||'Mình ướm được áo tay ngắn và quần dài, chụp riêng món đồ, trải phẳng, thấy trọn món. Ảnh này chưa đúng vậy, có thể đang có người mặc.',khong:1}
 const a=document.createElement('canvas'),n=Math.min(c.width,c.height);a.width=a.height=160;a.getContext('2d').drawImage(c,(c.width-n)/2,(c.height-n)/2,n,n,0,0,160,160);const q=k.loai==='ao'?'Áo':'Quần',dem=ds().filter(h=>h.mac.loai===k.loai).length
 const h={id:'ngoai-'+ ++so,ten:`${q} bạn gửi${dem?' '+(dem+1):''}`,gia:0,ngoai:1,loai:'',mo:'',anh:a.toDataURL('image/jpeg',.85),mac:{loai:k.loai,nam:k.nam,nu:k.nu}};S().ngoai=[h,...ds()].slice(0,8);return h}
/* khách gửi ảnh để mặc thử: trả lời như một việc của agent, mặc xong mới nói */
const viec=(f,cau)=>async noi=>{let h;try{h=await uom(f,cau,noi)}catch(e){if(!e?.khong)throw e;return{...KHONG,t:e.noi,goi:['Chọn ảnh khác để mặc thử','Tìm món giống trong shop']}}
 const g=S().nguoi?.nguoi,kieu=/(?<!\p{L})nữ(?!\p{L})/u.test(chu(cau))?'Nữ':/(?<!\p{L})nam(?!\p{L})/u.test(chu(cau))?'Nam':g?.kieu||window.KHACH?.phieu('')?.kieu||'Nữ',ao=h.mac.loai==='ao'
 return{...KHONG,t:`Mình mặc ${ao?'áo':'quần'} của bạn lên người mẫu rồi. Bấm hình bên cạnh để phối với đồ trong shop. Món này chỉ để thử, không tính tiền.`,goi:[`Đổi sang mẫu ${kieu==='Nam'?'nữ':'nam'}`,'Thử ảnh khác','Tìm món giống trong shop'],mac:{id:h.id,kieu}}}
const KHONG={xem:'',dong:'',mon:[],gio:[],bo:[],size:{},dat:false,hoi:'',y:[],phong:null,nghi:[]}
const chon=()=>{doi=Date.now();document.getElementById('anhtim').click()}
function nghe(t){const s=chu(t),ng=S().nguoi,C=CH_(),dap=(a,g)=>{S().chat.push({v:'k',t});C.noiLai(a,g);return true}
 if(/^(chọn ảnh( khác)? để mặc thử|chọn ảnh món đó|thử ảnh khác)$/.test(s)){chon();return true}
 if(/^tìm món giống trong shop$/.test(s)&&cuoi){gui(cuoi,'',1);return true}
 if(/^mặc thử (món|áo|quần) (này|trong ảnh)$|^mặc thử ảnh này$/.test(s)&&cuoi){gui(cuoi,t);return true}
 const m=s.match(/^(?:đổi |xem )?(?:sang |qua )?(?:người )?mẫu (nam|nữ)$/);if(m&&ng){const k=m[1]==='nam'?'Nam':'Nữ';S().chat.push({v:'k',t});C.doiKieu(k);C.noiLai(`Đã đổi sang mẫu ${m[1]}.`,[`Đổi sang mẫu ${k==='Nam'?'nữ':'nam'}`,...(ds().length?['Thử ảnh khác']:[])]);return true}
 /* có ảnh ở ngoài, muốn mặc thử */
 if(s.length<90&&/(?<!\p{L})(mặc thử|thử đồ|ướm|mặc lên|thử lên|mặc vô|mặc vào)(?!\p{L})/u.test(s)&&/(?<!\p{L})(ảnh|hình|đồ ngoài|bên ngoài|ở ngoài|đồ của (tui|tôi|mình|em)|áo của (tui|tôi|mình|em)|quần của (tui|tôi|mình|em)|shopee|lazada|tiktok|trên mạng)(?!\p{L})/u.test(s))return dap('Bạn chọn ảnh áo tay ngắn hoặc quần dài, chụp riêng món đồ, trải phẳng. Mình mặc lên người mẫu cho xem.',['Chọn ảnh để mặc thử'])
 /* nhờ mua ở chỗ khác: nói thật là chưa làm được, không bấm đại món trong shop */
 const ngoai=/(?<!\p{L})(đồ|hàng|món) ngoài(?! (trời|sân|vườn|hiên|ban công))(?!\p{L})|(?<!\p{L})(ở|bên|từ) ngoài(?=\s*($|[.,!?]|app|shop|chốt|này|đi(?!\p{L})|nha|nhé|được|giùm|giúp|cho))|ngoài (app|shop|chốt|sàn|nền tảng)(?!\p{L})|(?<!\p{L})(shopee|lazada|tiktok|tiki|sendo|taobao|facebook|trên mạng)(?!\p{L})|(?<!\p{L})(shop|quán|web|app|chỗ) khác(?!\p{L})/u
 if(s.length<120&&/(?<!\p{L})(mua|đặt|lấy|order|săn)(?!\p{L})/u.test(s)&&ngoai.test(s)&&!/(rẻ|đắt|mắc|giá|tốt|đẹp) hơn/.test(s)){const x=window.LOGIC?.tim?.(s.replace(new RegExp(ngoai.source,'gu'),' ')),y=x&&S().hang.some(h=>window.LOGIC.hop(h,x))?'Tìm '+x.ten.toLowerCase().split(', ')[0]:'';return dap('Mình chỉ mua được món đang bán trên Chốt, chưa mua hộ ở chỗ khác. Bạn gửi ảnh món đó, mình mặc thử cho xem hoặc tìm món giống ở đây.',['Chọn ảnh món đó',...(y?[y]:[])])}
 return false}
/* mọi ảnh khách gửi ở khung chat đi qua đây */
function gui(f,chu_='',timThoi=0){const C=CH_(),s=chu(chu_),mac=!timThoi&&(Date.now()-doi<12e4||MUON.test(s));doi=0;cuoi=f;C.anhHoi(typeof f==='string'?f:URL.createObjectURL(f))
 const loi=x=>{C.anhHoi('');throw x?.code==='cancelled'||x?.name==='AbortError'||x?.noi?x:{noi:x?.name==='InvalidStateError'||x?.name==='EncodingError'?'Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG khác.':'Chưa xem được ảnh. Kiểm tra mạng rồi thử lại nhé.'}}
 if(mac)return C.noi(chu_||'Mặc thử món trong ảnh',null,n=>viec(f,chu_)(n).catch(loi))
 return C.noi(chu_||'Tìm món giống ảnh này',null,n=>window.NHIN.timMon(f,n,chu_).then(r=>r.trong&&uomDuoc(r.trong)?{...r,goi:['Mặc thử món này',...r.goi].slice(0,3)}:r).catch(loi))}
window.MAC={ds,mon,uom,nghe,gui,chon,uomDuoc}}
