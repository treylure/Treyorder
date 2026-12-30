/* Quy trình làm việc theo ngành. Chỉ là dữ liệu và luật, không cần AI, không cần trang web: trang Chốt và máy local dùng chung.
   Mỗi bước: ten = phiếu đang chờ gì, ai = người làm, nut = bấm khi xong, nho = điều phải nhớ, tien = bước thu tiền. */
{const b=(ten,ai,nut,nho='',tien)=>({ten,ai,nut,nho,...(tien?{tien:1}:{})}),thu=(ten='Chờ tính tiền')=>b(ten,'Thu ngân','Tính tiền','Đọc lại tổng tiền cho khách nghe.',1)
const CO_LOAI={uong:/đồ uống|nước|trà|cà phê|cafe|cacao|matcha|sinh tố/i,mac:/quần|áo|váy|đầm|phụ kiện|giày|túi|nón|thời trang/i,nha:/đồ nhà|nội thất|ghế|bàn|đèn|sofa|giường|chậu|trang trí/i,be:/trẻ em|đồ chơi|cho bé|em bé/i}
const MAU={
 uong_ban:{ten:'Nước, uống tại bàn',nganh:'uong',ban:8,chon:'Gọi món',buoc:[b('Chờ pha','Pha chế','Pha xong','Đọc ghi chú đá, đường trước khi pha.'),b('Chờ mang ra','Phục vụ','Đã mang ra','Nhìn đúng số bàn, đủ số ly.'),thu()]},
 uong_di:{ten:'Nước, mang đi',nganh:'uong',ban:0,chon:'Gọi món',buoc:[thu('Chờ trả tiền'),b('Chờ pha','Pha chế','Pha xong','Dán số phiếu lên ly.'),b('Chờ khách lấy','Phục vụ','Đã đưa khách','Gọi số phiếu, đưa ống hút.')]},
 mac:{ten:'Quần áo, giao tận nơi',nganh:'mac',ban:0,giao:1,chon:'Lên đơn',buoc:[b('Chờ chốt size','Tư vấn','Đã chốt size','Hỏi lại chiều cao, cân nặng, địa chỉ.'),b('Chờ lấy hàng','Kho','Đã kiểm và gói','Xem đường chỉ, vết bẩn, đúng size và màu.'),b('Đang giao','Giao hàng','Khách đã nhận','Nhắc khách còn nguyên tem thì đổi được trong 7 ngày.'),thu('Chờ thu tiền')]},
 nha:{ten:'Đồ nhà, giao và lắp',nganh:'nha',ban:0,giao:1,chon:'Lên đơn',buoc:[b('Chờ chốt số đo','Tư vấn','Đã chốt số đo','Hỏi chỗ đặt, cửa và cầu thang có lọt không.'),b('Chờ kiểm và gói','Kho','Đã gói','Chụp ảnh trước khi gói, chèn kỹ góc và đồ dễ vỡ.'),b('Chờ giao và lắp','Giao hàng','Đã lắp xong','Hẹn giờ trước. Lắp xong mời khách xem lại.'),thu('Chờ thu tiền')]},
 be:{ten:'Đồ trẻ em, giao tận nơi',nganh:'be',ban:0,giao:1,chon:'Lên đơn',buoc:[b('Chờ hỏi tuổi bé','Tư vấn','Đã hỏi tuổi','Bé dưới 3 tuổi thì không bán đồ có chi tiết nhỏ.'),b('Chờ kiểm và gói','Kho','Đã kiểm và gói','Xem nhãn tuổi, cạnh sắc, đủ chi tiết.'),b('Đang giao','Giao hàng','Khách đã nhận'),thu('Chờ thu tiền')]},
 tai_shop:{ten:'Bán tại shop',nganh:'',ban:0,chon:'Lên đơn',buoc:[b('Khách đang xem','Bán hàng','Khách chốt mua','Cho khách thử hoặc xem kỹ món.'),thu(),b('Chờ đưa hàng','Bán hàng','Đã đưa hàng','Bỏ bill vào túi cùng món.')]},
 giao:{ten:'Giao tận nơi',nganh:'',ban:0,giao:1,chon:'Lên đơn',buoc:[b('Chờ xác nhận','Chủ shop','Đã gọi khách','Đọc lại món và địa chỉ.'),b('Chờ gói','Kho','Gói xong'),b('Đang giao','Giao hàng','Khách đã nhận'),thu('Chờ thu tiền')]}}
const cua=h=>{const l=h.loai||'';for(const[k,r]of Object.entries(CO_LOAI))if(r.test(l))return k;for(const[k,r]of Object.entries(CO_LOAI))if(r.test(h.ten||''))return k;return''}
const chu=(x,n)=>String(x??'').replace(/\s+/g,' ').trim().slice(0,n)
/* quy trình do AI soạn phải qua cửa này mới được dùng: đủ bước, đúng một bước thu tiền */
function soat(q){const buoc=(Array.isArray(q?.buoc)?q.buoc:[]).map(x=>b(chu(x?.ten,26),chu(x?.ai,18)||'Nhân viên',chu(x?.nut,22)||'Xong',chu(x?.nho,90),x?.tien)).filter(x=>x.ten).slice(0,7);if(buoc.length<2)return null
 const t=buoc.filter(x=>x.tien);if(!t.length)buoc.push(thu());t.slice(1).forEach(x=>delete x.tien);buoc.find(x=>x.tien).nut='Tính tiền'
 return{ten:chu(q.ten,40)||'Quy trình của shop',nganh:CO_LOAI[q.nganh]?q.nganh:'',ban:Math.max(0,Math.min(60,Math.round(+q.ban)||0)),chon:chu(q.chon,14)||'Gọi món',...(q.giao?{giao:1}:{}),buoc}}
/* đơn sang bước sau, bỏ qua bước thu tiền nếu khách đã trả */
function sau(q,p){let b=p.b+1;while(q.buoc[b]?.tien&&p.tra)b++;const n=q.buoc[b],t=Date.now(),da=q.buoc[p.b]?.nut||'';return{b,tu:t,da,tt:n?.ten||'Xong',tien:n?.tien||0,xong:n?0:1,vet:[...(p.vet||[]),{t,s:da}].slice(-12)}}
/* đơn giao tận nơi đang ở chặng nào: cho xác nhận, lay hàng, dang giao, da giao, huy */
const giai=(q,p)=>{if(p.huy)return'huy';if(p.b<0)return'cho';if(p.xong)return'da';const i=q.buoc.findIndex(x=>/giao/i.test(x.ai));return i<0||p.b<i?'lay':p.b===i?'dang':'da'}
window.NGANH={MAU,cua,soat,sau,giai,GIAI:{cho:'Chờ xác nhận',lay:'Chờ lấy hàng',dang:'Đang giao',da:'Đã giao',huy:'Đã huỷ'},
 /* shop bán ngành nào thì có quy trình ngành đó */
 cho(hang){const co=new Set(hang.map(cua)),o={};for(const[k,m]of Object.entries(MAU))if(m.nganh&&co.has(m.nganh))o[k]=m;const khac=[...co].some(n=>n!=='uong');if(khac)o.tai_shop=MAU.tai_shop;if(co.has(''))o.giao=MAU.giao;return o},
 mon:(q,hang)=>{const l=q.nganh?hang.filter(h=>cua(h)===q.nganh):hang;return l.length?l:hang},
 /* đơn online đi theo quy trình của ngành chiếm nhiều tiền nhất */
 theoDon(mon,hang){const t={};for(const m of mon){const h=hang.find(h=>h.id===m.id);if(h)t[cua(h)]=(t[cua(h)]||0)+h.gia*m.sl}const n=Object.entries(t).sort((a,b)=>b[1]-a[1])[0]?.[0];return MAU[n]?.giao?n:'giao'}}}
