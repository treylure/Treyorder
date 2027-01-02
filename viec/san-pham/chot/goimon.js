/* Đọc tin khách gọi món bằng mã: món, số lượng, size, ghi chú, số bàn, cách nhận, tính tiền. Không cần AI, không đụng tới trang, máy chủ quán dùng chung. */
{const tron=s=>s.normalize('NFC').split('').map(c=>c.normalize('NFD')[0].toLowerCase().replace('đ','d')).join('')
const SO={mot:1,hai:2,ba:3,bon:4,nam:5,sau:6,bay:7,tam:8,chin:9,muoi:10},DV='ly|coc|cai|phan|chiec|doi|bo|cay|chai|tach|mon|em|con'
const thoat=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
function ten(h){const w=tron(h.ten).split(/\s+/),l=new Set((h.goi||[]).map(tron));if(w.length===1)l.add(w[0]);for(let i=2;i<=w.length;i++)l.add(w.slice(0,i).join(' '));return[...l]}
const sizes=h=>h.ly?Object.keys(h.ly):h.size||[]
function timSize(s,h){const z=sizes(h);if(!z.length)return{};const t=s.match(/(\d)\s*-\s*(\d)/),n=s.match(/(\d{1,2})\s*tuoi/);if(z[0].includes('tuổi')){const k=t?z.find(x=>x.startsWith(t[1]+'-')):n&&z.find(x=>{const[a,b]=x.match(/\d+/g).map(Number);return+n[1]>=a&&+n[1]<=b});return k?{size:k}:{}}
 let k=(s.match(/(?:size|sz|co|ly|coc)\s*(xxl|xl|s|m|l)(?![a-z])/)||s.match(/(?:^|[\s,])(xxl|xl|l|m|s)(?=[\s,.]|$)/)||[])[1]?.toUpperCase();if(!k&&/(ly|size|coc|co) (lon|to)/.test(s))k=z.at(-1);if(!k&&/(ly|size|coc|co) (nho|vua|thuong)/.test(s))k=z[0]
 return k?z.includes(k)?{size:k}:{sai:k}:{}}
const GHI=/(?:it|khong|nhieu|them|bot|nua|ko|k)\s+(?:da|duong|ngot|sua|cay|chanh|nong|topping|tran chau|bot|kem)(?![a-z])|\d{1,3}\s?% ?(?:da|duong)|(?:da|sua|duong) (?:de )?rieng|(?:goi|boc) qua|kem thiep|uong nong|uong lanh/g
/* tên chỉ một chữ như "kính", "giày" dễ nhầm: gõ có dấu thì dấu phải khớp ("vay tiền" không phải "váy"), chữ lạ theo sau thì không tự nhận ("kính hiển vi") */
const DEM=new Set(('va voi cho nhe nha a di nay kia do nao gi loai mau den trang xanh vang nau hong tim xam be cam kem size sz co nam nu to lon nho dep re moi gia duoi tren tam khoang cua de la thi ma nong lanh da it nhieu khong ko bot them mang giao lay tai o ship ban con may chiec cai doi luon nua thoi minh em anh chi toi ngay hom tu qua den ve dat mua goi roi oi voi xl xxl l m s x ly coc roi duoc size').split(' '))
const dauChu=x=>x.normalize('NFD').toLowerCase().split('').sort().join('')
function chac(h,a,cau,s,i){if(a.includes(' ')||a.length<2)return true;const goc=cau.normalize('NFC'),go=goc.slice(i,i+a.length),ds=[...(h.goi||[]),...h.ten.split(/\s+/)].filter(x=>tron(x)===a);if(/[^\x00-\x7f]/.test(goc)&&ds.length&&!ds.some(x=>dauChu(x)===dauChu(go)))return false
 const sau=s.slice(i+a.length).match(/^\s+([a-z0-9]+)/)?.[1];return!sau||/\d/.test(sau)||DEM.has(sau)||!!SO[sau]||tron([h.ten,h.mo||'',...(h.tt||[]),...(h.pl?.ds||[]).map(x=>x.ten)].join(' ')).split(/[^a-z0-9]+/).includes(sau)}
/* kiểu đồ uống, đồ ăn khách nói rõ mà món của shop không phải: "trà sữa latte", "cà phê đen". Không lặng lẽ lấy món khác thay vào. */
const KIEU=['latte','macchiato','mocha','espresso','americano','cappuccino','capuchino','bạc xỉu','đen','muối','trứng','cốt dừa','trân châu','khoai môn','matcha','socola','sôcôla','chocolate','cacao','dâu','dâu tây','kem cheese','phô mai','ô long','olong','oolong','thái','thái xanh','hồng trà','đường đen','hokkaido','đào','vải','bạc hà','gừng','táo','dứa','xoài','nhài','hạt dẻ','nóng','nâu','chay','bò','gà','heo','hải sản','xá xíu'],MO=new Set('den nau dao vai dau tao dua thai muoi trung bo ga chay gung nong heo'.split(' '))
/* shop tự đặt tên loại, ví dụ "Trà", nên nhìn cả tên món */
const AN=/^(trà|cà phê|cafe|cacao|matcha|latte|sinh tố|soda|bạc xỉu|sữa chua|chè|bánh mì|bún|phở|cơm|mì|nước (ép|cam|chanh|mía|dừa))(?!\p{L})/iu
function khac(cau,hang){const g=cau.normalize('NFC').toLowerCase(),s=tron(cau),dau=/[^\x00-\x7f]/.test(g);const l=[];for(const h of hang)if(['Đồ uống','Đồ ăn'].includes(h.loai)||AN.test(h.ten.normalize('NFC')))for(const a of ten(h))for(const m of s.matchAll(new RegExp('(?<![a-z0-9])'+thoat(a)+'(?![a-z0-9])','g')))l.push({i:m.index,a,h})
 /* câu gọi nhiều món thì soát từng món, không chỉ món đầu */
 l.sort((x,y)=>x.i-y.i||y.a.length-x.a.length);let het=0;for(const v of l){if(v.i<het)continue;het=v.i+v.a.length;const r=khac1(v,cau,hang,g,s,dau);if(r)return r}return null}
function khac1(v,cau,hang,g,s,dau){
 if(window.LOGIC&&!window.LOGIC.dung(v.h,cau,v.i))return null;const sau=v.i+v.a.length,dung_=s.slice(sau).search(/[,.;?!+&\/\n\d]|(?<![a-z])(va|voi|cho|cung|size|giao|mang|ban|it|khong|ko|nhieu|them|bot|uong)(?![a-z])/),c=dung_<0?s.length:sau+dung_,co=(x,y)=>(' '+x.replace(/[^\p{L}\d]+/gu,' ')+' ').includes(' '+y+' ')
 const chuM=h=>[h.ten,h.mo||'',...(h.goi||[]),...(h.tt||[]),...(h.pl?.ds||[]).map(x=>x.ten)].join(' ').normalize('NFC').toLowerCase(),tim=dau?g.slice(sau,c):s.slice(sau,c),k=KIEU.filter(x=>(dau||!MO.has(tron(x)))&&co(tim,dau?x:tron(x))),dai=k.filter(x=>!k.some(y=>y!==x&&co(y,x)))
 /* cùng tên mà có món đúng kiểu thì không phải thiếu */
 const cung=hang.filter(h=>ten(h).includes(v.a)||h===v.h),thieu=dai.filter(x=>!cung.some(h=>co(chuM(h),x)));if(!thieu.length)return null
 const goc=(v.h.goi||[]).find(x=>tron(x)===v.a)||v.h.ten.split(/\s+/).slice(0,v.a.split(' ').length).join(' ').toLowerCase(),tu=goc.split(' ').filter(x=>x!=='trà'&&x!=='cà'),cf=h=>/^(cà phê|cafe|latte|espresso|americano|bạc xỉu|cappuccino)/i.test(h.ten.normalize('NFC')),gan=[v.h,...hang.filter(h=>h!==v.h&&h.loai===v.h.loai&&cf(h)===cf(v.h)&&(tu.some(x=>co(h.ten.toLowerCase(),x))||thieu.some(x=>co(chuM(h),x))))].slice(0,3)
 return{h:v.h,goc,kieu:thieu,ten:`${goc} ${thieu.join(' ')}`,gan}}
/* cau: tin của khách. hang: món của shop. cho: agent đang chờ khách trả lời điều gì */
function doc(cau,hang,cho=''){let s=tron(cau),r={mon:[],mo:[],ban:0,nhan:''};const xoa=re=>{s=s.replace(re,x=>' '.repeat(x.length))}
 const b=s.match(/(?<![a-z])ban\s*(?:so\s*)?(\d{1,3})(?!\d|\s*(?:trieu|k\b))/)||(cho==='ban'&&s.match(/^\D{0,12}(\d{1,3})\D{0,8}$/));if(b&&!/bán\s*(số\s*)?\d/i.test(cau.normalize('NFC'))){r.ban=+b[1];s=s.replace(b[0],' '.repeat(b[0].length))}
 if(/mang (di|ve)|dem (di|ve)|take ?away/.test(s))r.nhan='di';else if(/(?<![a-z])(giao|ship)(?![a-z])/.test(s))r.nhan='giao';else if(/(tai|o|den|qua|ghe) (shop|quan|cua hang)|tu (den|qua) lay|mua truc tiep/.test(s))r.nhan='shop';xoa(/mang (di|ve)|dem (di|ve)/g)
 const thay=[];for(const h of hang)for(const a of ten(h))for(const m of s.matchAll(new RegExp('(?<![a-z0-9])'+thoat(a)+'(?![a-z0-9])','g')))if(!window.LOGIC||window.LOGIC.dung(h,cau,m.index)&&chac(h,a,cau,s,m.index))thay.push({i:m.index,n:a.length,h})
 thay.sort((a,b)=>a.i-b.i||b.n-a.n);const vt=[];for(const x of thay){const c=vt.at(-1);if(c&&x.i<c.i+c.n){if(x.i===c.i&&x.n===c.n&&!c.hs.includes(x.h))c.hs.push(x.h);continue}vt.push({i:x.i,n:x.n,hs:[x.h]})}
 /* món khách gọi bằng tên loại mà tên trên kệ viết khác ("cây nến" là Nến thơm): tìm theo loại. Không có thì nói ra, không lặng lẽ bỏ qua */
 const thieu=[];if(window.LOGIC?.cua){const g=cau.normalize('NFC');let d=0;for(const k of[...g.matchAll(/[,;+\n]|(?<!\p{L})(?:với|và|voi|va|cùng|cộng)(?!\p{L})/giu),{index:g.length,0:''}]){const a=d,b=k.index;d=b+k[0].length;if(vt.some(v=>v.i<b&&v.i+v.n>a))continue;const doan=g.slice(a,b),l=window.LOGIC.hoi(doan);if(!l)continue;/* "nón sơn", "kính hiển vi" là món khác hẳn */const sau=tron(l.sau||'').split(' ')[0];if(sau&&!/\d/.test(sau)&&!DEM.has(sau)&&!hang.some(h=>window.LOGIC.cua(h)?.ten===l.ten&&tron(h.ten+' '+(h.mo||'')).split(/[^a-z0-9]+/).includes(sau)))continue;const i=a+Math.max(0,tron(doan).indexOf(tron(l.chu))),hs=hang.filter(h=>{const c=window.LOGIC.cua(h);return c&&(c.ten===l.ten||c.cha===l.ten)});if(hs.length)vt.push({i,n:l.chu.length,hs});else if(!hang.some(h=>window.LOGIC.hop(h,l)))thieu.push(l.ten)}vt.sort((a,b)=>a.i-b.i)}r.thieu=vt.length?thieu:[]
 const reSl=new RegExp(`(?<![a-z0-9])(\\d{1,2}|${Object.keys(SO).join('|')})\\s*(?:(?:${DV})\\s*)?$`)
 let dau=0;vt.forEach(v=>{const m=s.slice(dau,v.i).match(reSl);v.sl=m?+m[1]||SO[m[1]]:0;v.dau=m?v.i-m[0].length:v.i;dau=v.i+v.n})
 vt.forEach((v,k)=>{const a=v.i+v.n,z=vt[k+1]?.dau??s.length;let d=s.slice(a,z);const g0=cau.normalize('NFC').slice(a,z);const x=d.match(new RegExp(`^\\s*(?:x\\s*(\\d{1,2})|(\\d{1,2})\\s*(?:${DV})(?![a-z]))`));if(!v.sl&&x)v.sl=+(x[1]||x[2])
  if(vt.length===1)d=s.slice(0,v.dau)+' '+d;if(v.hs.length>1){const be=/(?<![a-z])be(?![a-z])|\d\s*(-\s*\d\s*)?tuoi/.test(d),l=v.hs.filter(h=>(h.loai==='Trẻ em')===be);if(be&&l.length===1)v.hs=l;else{const z=v.hs.filter(h=>timSize(d,h).size);if(z.length===1)v.hs=z}}
  const ghi=[...s.slice(a,z).matchAll(GHI)].map(m=>g0.slice(m.index,m.index+m[0].length).trim());if(vt.length===1)for(const m of s.slice(0,v.dau).matchAll(GHI))ghi.push(cau.normalize('NFC').slice(m.index,m.index+m[0].length).trim())
  const sl=Math.min(50,Math.max(1,v.sl||1));if(v.hs.length>1)r.mo.push({ds:v.hs.map(h=>h.id),sl,ghi:ghi.join(', '),d});else r.mon.push({id:v.hs[0].id,sl,ghi:ghi.join(', '),...timSize(d,v.hs[0])})})
 const hoi=/\?|^\s*(cho )?xem |bao nhieu|bao lau|la gi|the nao|(co|duoc) .{0,30}khong\s*$|gia sao|(size|co|mau) (gi|nao|may)|so sanh|tu van|goi y|hop voi|doi .* sang/.test(s),ra=/(?<![a-z])(cho(?! (?:be|con|chau|me|ba|bo|vo|chong|nguoi|ong|em be)(?![a-z]))|goi|dat|lay|order|mua|them|chot|uong)(?![a-z])/.test(s)
 const co=r.mon.length+r.mo.length;r.size=cho==='size'?s:'';r.khac=co?khac(cau,hang):null;
 if(/tinh tien|thanh toan|tra tien|(lay|in|xin|xuat|cho|check|tinh) ?(cai |to )?(bill|hoa don)|(?<![a-z])ma qr|quet (ma|qr)|chuyen khoan/.test(s)&&!co){r.y='tien';r.cach=/qr|quet|chuyen khoan/.test(s)?'qr':/hoa don|bill|tien mat|truc tiep/.test(s)?'bill':''}
 else if(/(xong|co|duoc|ra) chua|(toi|den) dau roi|bao lau nua|sao lau/.test(s)&&!co)r.y='hoidon';else if(/(?<![a-z])(huy|bo)\s*(don|mon|het|phieu)?(?![a-z])/.test(s)&&/huy|thoi|bo don/.test(s)&&!co)r.y='huy'
 else if(co&&!r.khac&&!hoi&&(ra||r.ban||r.nhan||vt.some(v=>v.sl)||r.mon.some(m=>m.size||m.ghi)||s.trim().length<=vt.reduce((a,v)=>a+v.n,0)+6))r.y='goi';else r.y=''
 return r}
const gia=(h,z,pl)=>(h.pl?.ds.find(x=>x.ten===pl)?.gia||h.gia)+(h.ly?.[z]||0)
/* ---------- mã chuyển khoản theo chuẩn VietQR của Napas ---------- */
const NH={970436:'Vietcombank',970415:'VietinBank',970418:'BIDV',970405:'Agribank',970407:'Techcombank',970422:'MB Bank',970416:'ACB',970432:'VPBank',970423:'TPBank',970403:'Sacombank',970437:'HDBank',970441:'VIB',970443:'SHB',970448:'OCB',970426:'MSB',970440:'SeABank',970431:'Eximbank',970449:'LPBank'}
const o=(k,v)=>k+String(v.length).padStart(2,'0')+v
function crc(s){let c=0xffff;for(const x of s){c^=x.charCodeAt(0)<<8;for(let i=0;i<8;i++)c=c&0x8000?(c<<1^0x1021)&0xffff:c<<1&0xffff}return c.toString(16).toUpperCase().padStart(4,'0')}
const vietqr=({nh,stk},tien,nd)=>{const s=o('00','01')+o('01','12')+o('38',o('00','A000000727')+o('01',o('00',String(nh))+o('01',stk))+o('02','QRIBFTTA'))+o('53','704')+o('54',String(Math.round(tien)))+o('58','VN')+o('62',o('08',tron(nd).replace(/[^a-z0-9 ]/g,'').toUpperCase().slice(0,25)))+'6304';return s+crc(s)}
const nhOk=x=>x&&NH[x.nh]&&/^[0-9A-Z]{5,19}$/.test(x.stk||'')
/* mã ghi trong nội dung chuyển khoản, để máy biết tiền của đơn nào */
const ma=p=>'CHOT'+p.id.slice(-8).toUpperCase()
window.GM={khac,ma,doc,tron,sizes,gia,timSize,NH,vietqr,nhOk,crc}}
