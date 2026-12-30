/* Bộ não chung cho nhiều shop. Mã làm phần chắc chắn, model chỉ làm phần cần hiểu ý.
   Mục tiêu: câu gửi model thật ngắn, câu model viết ra thật ngắn. */
import vm from 'node:vm';import fs from 'node:fs'
const D=new URL('../chot/',import.meta.url),ctx={window:{},document:{getElementById:()=>null,addEventListener(){}},localStorage:null,console};vm.createContext(ctx)
for(const f of['hang.js','tuvan.js','quanly.js','nganh.js','goimon.js'])vm.runInContext(fs.readFileSync(new URL(f,D),'utf8'),ctx)
export const TV=ctx.window.TV,MAU={...JSON.parse(JSON.stringify(ctx.window.SHOP)),hang:JSON.parse(JSON.stringify(ctx.window.HANG))}
export const tien=n=>n.toLocaleString('vi-VN')+'đ'
export const gon=s=>String(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\d\s,.]/gu,' ').replace(/\s+/g,' ').trim()
const RONG=new Set('mình cho với của và là có không được cần muốn mua một cái này đó thì gì nào nhé ạ ơi shop bạn tôi em anh chị xin hỏi khoảng tầm dưới đồ đi'.split(' '))
const tu=s=>gon(s).split(/[\s,.]+/).filter(w=>w.length>1&&!RONG.has(w))
/* ---------- hiểu câu bằng mã ---------- */
const so=(a,b)=>{const n=+a.replace(/[.,](?=\d{3}(?!\d))/g,'').replace(',','.');return Math.round(/tr|triệu|củ/.test(b)?n*1e6:/k|nghìn|ngàn/.test(b)?n*1e3:n)}
export function hieu(cau,phieu={}){const s=gon(cau),x={...phieu};let m
 if(!x.tien){m=s.match(/(\d+(?:[.,]\d+)*)\s*(triệu|tr|củ|nghìn|ngàn|k)(?!\p{L})(?:\s*(\d)(?!\d))?/u);if(m)x.tien=so(m[1],m[2])+(m[3]&&/tr|củ/.test(m[2])?+m[3]*1e5:0);else if(m=s.match(/(\d{2,3}(?:[.,]\d{3})+)/))x.tien=so(m[1],'')}
 if(!x.cao){m=s.match(/1\s?m\s?(\d{1,2})(?!\d)/)||s.match(/1[.,](\d{2})\s?m/);if(m)x.cao=100+(m[1].length<2?+m[1]*10:+m[1]);else if(m=s.match(/(\d{2,3})\s?cm/))x.cao=+m[1]}
 if(!x.nang&&(m=s.match(/(\d{1,3})\s?(?:kg|ký|kí)(?!\p{L})/u)))x.nang=+m[1]
 if(!x.tuoi&&(m=s.match(/(\d{1,2})\s?tuổi/)))x.tuoi=+m[1]
 if(!x.kieu){if(/(?<!\p{L})(nữ|vợ|bạn gái|mẹ|váy|đầm)(?!\p{L})/u.test(s))x.kieu='Nữ';else if(/(?<!\p{L})(nam|chồng|bạn trai|ba|bố)(?!\p{L})/u.test(s))x.kieu='Nam'}
 if(!x.viec)x.viec=/(cho (con|bé|cháu)|(con|bé|cháu) (trai |gái |mình )?\d|\d tuổi)/.test(s)?'be':/(phòng|căn nhà|bày|trang trí)/.test(s)?'phong':/(uống|khát|cà phê gì|trà gì|buồn ngủ|mất ngủ|khó ngủ)/.test(s)?'uong':(x.cao||x.nang)&&!x.tuoi||/(phối|mặc|đi biển|đi chơi|đi tiệc|đi làm|đi học|đi cà phê|dạo phố|outfit|bộ đồ)/.test(s)?'do':''
 if(x.viec==='uong'&&/(mất|khó) ngủ/.test(s))x.tam='Khó ngủ'
 return x}
/* ---------- tầng 0: trả lời bằng mã, không gọi model ---------- */
const y=(...a)=>new RegExp('(?<!\\p{L})('+a.join('|')+')(?!\\p{L})','iu')
const CHUNG=[[y('phí giao','phí ship','tiền ship','ship bao nhiêu','miễn phí giao','freeship'),/phí giao/i],[y('bao lâu (thì )?(giao|nhận|tới|có hàng)','mấy ngày','khi nào (giao|nhận|tới)','giao nhanh','giao bao lâu','giao hàng bao lâu'),/ngày|trong ngày/i],[y('đổi trả','đổi hàng','trả hàng','đổi size','đổi được không','không vừa'),/Đổi/],[y('thanh toán','trả tiền','chuyển khoản','cod'),/Trả tiền/i]]
const HOI=y('bao nhiêu tiền','giá','size','chất liệu','vải gì','làm bằng gì','bao lâu','dung tích','mấy lít','bảo hành','kích thước','cao bao nhiêu','rộng','nặng bao nhiêu','giặt','mùi gì','mấy ngăn','có hộp','bóng','cháy')
const DONG=[[y('chất liệu','vải gì','làm bằng gì'),/vải|cotton|da|inox|gỗ|sứ|kim loại|len|kaki|nhung|silicon/i],[y('dung tích','mấy lít','bao nhiêu ml'),/ml|lít/i],[y('size'),/size/i],[y('bảo hành'),/bảo hành/i],[y('giặt'),/giặt/i],[y('mùi gì','mùi'),/mùi/i],[y('lạnh','nóng','giữ nhiệt'),/giữ/i],[y('cháy'),/cháy/i],[y('mấy ngăn'),/ngăn/i],[y('hộp','quà'),/hộp/i],[y('bóng'),/bóng/i],[y('kích thước','cao bao nhiêu','rộng','to không'),/\d\s?(cm|mm|m)(?!\p{L})/iu]]
export function monNoiToi(shop,cau){const w=new Set(tu(cau));let a=null,d=0,hai=0;for(const h of shop.hang){const t=tu(h.ten),n=t.filter(x=>w.has(x)).length,k=n+n/t.length;if(k>d){hai=d;d=k;a=h}else if(k>hai)hai=k}if(d>=1.9&&d-hai>.2)return a;const dau=shop.hang.filter(h=>w.has(tu(h.ten)[0]));return dau.length===1?dau[0]:null}
const NGUY=/(tự tử|tự sát|muốn chết|không muốn sống|chẳng muốn sống|tự làm đau|tự hại|kết thúc cuộc đời)/,KHIEU=/(khiếu nại|(đơn|hàng|món)( hàng)?( của)?( mình| tôi| em| anh| chị)?.*(chưa (thấy|nhận|tới|giao)|bị (hỏng|vỡ|lỗi|rách)|giao (sai|nhầm|thiếu))|hoàn tiền|gặp (chủ|nhân viên))/
export function bangMa(shop,cau){const s=gon(cau)
 if(NGUY.test(s))return{t:'Mình lo cho bạn. Chuyện này đừng ở một mình nhé, bạn gọi ngay cho người thân hoặc gọi 115 để có người giúp bạn lúc này.',mon:[],nguy:true}
 if(KHIEU.test(s))return{t:'Mình đã chuyển cho chủ shop, chủ shop sẽ trả lời bạn sớm.',mon:[],hoiChu:cau.slice(0,200)}
 if(s.length>90||/(phối|gợi ý|tư vấn|chọn giúp|hợp với|nên)/.test(s))return null
 const luat=shop.luat.split(/(?<=\.)\s+/);if(!/(rồi|đơn|hỏng|vỡ|lỗi|chưa thấy|khiếu nại)/.test(s))for(const[h,l]of CHUNG)if(h.test(s)){const c=luat.filter(x=>l.test(x));if(c.length)return{t:c.join(' '),mon:[]}}
 const h=monNoiToi(shop,cau);if(!h||!HOI.test(s))return null
 if(y('bao nhiêu tiền','giá').test(s))return{t:`${h.ten} giá ${tien(h.gia)}.`,mon:[h.id]}
 for(const[q,l]of DONG)if(q.test(s)){const c=h.tt.filter(x=>l.test(x));if(c.length)return{t:`${h.ten}: ${c.join('. ')}.`,mon:[h.id]}}
 return{t:`Mình chưa có thông tin này về ${h.ten}. Mình đã hỏi chủ shop giúp bạn.`,mon:[h.id],hoiChu:cau.slice(0,200)}}
/* ---------- lọc hàng: model chỉ thấy vài món hợp nhất ---------- */
const LOAI={do:['Quần áo','Phụ kiện'],be:['Trẻ em','Đồ uống'],uong:['Đồ uống'],phong:['Đồ nhà'],cu:null}
const MOI=10
export function loc(shop,cau,x){const w=tu(cau),L=LOAI[x.viec];let a=shop.hang.filter(h=>!TV.hop(h,x)&&(!x.tien||h.gia<=x.tien))
 if(L){const b=a.filter(h=>L.includes(h.loai)&&(x.viec!=='phong'||h.cat));if(b.length)a=b}
 if(x.viec==='do'&&x.kieu==='Nam')a=a.filter(h=>!/váy|đầm|nữ/i.test(h.ten))
 const diem=h=>{const t=gon([h.ten,h.mo,h.loai,...h.tt].join(' ')),n=gon(h.ten);return w.reduce((d,k)=>d+(n.includes(k)?3:t.includes(k)?1:0),0)+(/áo|quần|váy/i.test(h.ten)&&x.viec==='do'?2:0)}
 a=a.map(h=>[h,diem(h)]).sort((p,q)=>q[1]-p[1]).map(p=>p[0]);const ra=a.slice(0,MOI);
 return ra}
/* ---------- mã dựng sẵn vài bộ hợp lệ, model chỉ việc chọn bộ hợp ý khách ---------- */
const DIP=[[/biển|hồ bơi|du lịch/,/biển|nắng|kính|nón/i],[/tiệc|cưới|sang/,/tiệc|lịch sự|đồng hồ|giày|ví/i,/jogger|thun/i],[/làm|học|phỏng vấn/,/đi làm|đi học|balo|đồng hồ|giày/i,/jogger/i],[/cà phê|chơi|phố|dạo/,/dạo|đi chơi|nón|kính|giày/i]]
export function dungBo(shop,cau,x,ds){const vua=a=>!x.tien||cong(shop,a)<=x.tien,ra=[],co=new Set,them=a=>{a=a.filter(Boolean);const k=a.map(h=>h.id).sort().join();if(a.length&&!co.has(k)&&vua(a)){co.add(k);ra.push(a)}},s=gon(cau)
 const day=(nen,phu,n)=>{const a=[...nen];for(const h of phu)if(a.length<nen.length+n&&vua([...a,h]))a.push(h);return a}
 if(x.viec==='do'){const N=n=>ds.filter(h=>nhom(h)===n),[,d,tranh]=DIP.find(p=>p[0].test(s))||[],pk=ds.filter(h=>!h.tieu&&(h.loai==='Phụ kiện'||/giày|dép/i.test(h.ten))),hop=h=>d?.test([h.ten,h.mo].join(' '))?1:0,p=d&&pk.some(hop)?pk.filter(hop):pk,nen=[];
  if(x.kieu!=='Nam')for(const v of N('vay').slice(0,2))nen.push([v]);const Q=N('quan');for(const a of N('ao').slice(0,2))for(const q of Q.slice(0,2))nen.push([a,q]);
  /* đồ không hợp dịp thì bỏ, miễn là còn bộ khác vừa tiền */
  const ho=tranh&&nen.filter(b=>!b.some(h=>tranh.test(h.ten))&&vua(b));if(ho?.length)nen.splice(0,nen.length,...ho);
  for(const b of nen)them(day(b,p,2));for(const b of nen){const k=N('khoac')[0];if(k&&b.length>1)them(day([...b,k],p,1));them(day(b,[...p].slice(1),2))}if(!ra.length)for(const b of nen)them(b)}
 else if(x.viec==='phong'){const g=[...ds].sort((a,b)=>b.gia-a.gia),lon=g.filter(h=>/sofa|ghế bành|giường|bàn/i.test(h.ten)),nho=ds.filter(h=>!lon.includes(h));for(const l of lon)them(day([l],nho,4));them(day([],nho,4));for(const l of lon)them(day([l],[...nho].reverse(),2))}
 else if(x.viec==='be'){for(const h of ds){them(day([h],ds.filter(k=>k!==h&&nhom(k)!==nhom(h)),1))}for(const h of ds)them([h])}
 return ra.slice(0,4)}
/* ---------- câu lệnh: phần chung đặt trước để máy nhớ sẵn ---------- */
export const CHUNG_BAN=`Bạn bán hàng giỏi, nói tiếng Việt thân thiện. Chọn cho khách, rồi viết "noi": một câu dưới 25 từ, xưng mình, gọi bạn, nói vì sao hợp với điều khách vừa kể. Chỉ dùng điều có trong danh sách. Không ghi mã món hay mã bộ, không nói số tiền, không nhận xét vóc dáng, không hứa chữa bệnh. Đồ uống thì chọn theo tâm trạng, nói ấm áp.`
export function soan(shop,cau,x,ds,truoc=''){const bo=dungBo(shop,cau,x,ds),B=bo.length>0,mon=B?ds.filter(h=>bo.some(b=>b.includes(h))):ds,ma=B?bo.map((_,i)=>'ABCD'[i]):mon.map((_,i)=>'m'+(i+1)),mo=h=>`${h.ten}: ${h.mo.split('. ')[0]}`,dk=[x.kieu&&'đồ '+x.kieu,x.tuoi&&`bé ${x.tuoi} tuổi`].filter(Boolean).join(', ')
 return{chon:r=>B?bo[ma.indexOf(r.bo)]:(r.mon||[]).map(m=>mon[ma.indexOf(m)]),he:CHUNG_BAN,
  hoi:`${B?mon.map(mo).join('\n')+'\nCác bộ:\n'+bo.map((b,i)=>`${ma[i]}: ${b.map(h=>h.ten).join(' + ')}`).join('\n'):mon.map((h,i)=>`${ma[i]} ${mo(h)}`).join('\n')}\n${dk?`Biết trước: ${dk}\n`:''}${truoc?`Vừa nói: ${truoc}\n`:''}Khách: ${cau.slice(0,300)}\n${B?bo.length>1?'Chọn 1 bộ hợp nhất.':'Lấy bộ A.':'Chọn 1 đến 3 món hợp nhất.'}`,
  mau:{type:'object',properties:{...(B?{bo:{type:'string',enum:ma}}:{mon:{type:'array',items:{type:'string',enum:ma},minItems:1,maxItems:3}}),noi:{type:'string'}},required:[B?'bo':'mon','noi'],additionalProperties:false},max:90}}
/* ---------- soát và sửa bằng mã ---------- */
const nhom=h=>/váy|đầm/i.test(h.ten)?'vay':/quần/i.test(h.ten)?'quan':/áo khoác/i.test(h.ten)?'khoac':/^áo|(?<!\p{L})áo(?!\p{L})/iu.test(h.ten)?'ao':h.id
export const cong=(shop,a)=>{const t=a.reduce((n,h)=>n+h.gia,0);return t+(t&&t<shop.mien?shop.phi:0)}
const CAM=/tốt nhất|số 1|số một|cam kết|duy nhất|rẻ nhất|hoàn hảo|bán chạy|chữa|tôn dáng|hợp dáng|vóc dáng|che khuyết|thon gọn hơn|\d+\s?(cm|kg)(?!\p{L})/iu
const CABO=['do','be','phong']
export function soat(shop,cau,x,ds,chon,noi=''){let a=[...new Set(chon)].filter(Boolean),sua=0;const co=new Set
 if(x.viec==='do'||x.viec==='be'){a=a.filter(h=>{const n=nhom(h);if(co.has(n)||(n==='vay'&&(co.has('ao')||co.has('quan')))||((n==='ao'||n==='quan')&&co.has('vay'))){sua++;return false}co.add(n);return true})}
 a=a.slice(0,x.viec==='phong'?6:4)
 if(x.viec==='do'&&!co.has('vay'))for(const n of['ao','quan'])if(!co.has(n)){const h=ds.filter(h=>nhom(h)===n&&!a.includes(h)).find(h=>!x.tien||cong(shop,[...a,h])<=x.tien);if(h){a.unshift(h);sua++}}
 const chinh=h=>['ao','quan','vay'].includes(nhom(h))
 const bo=CABO.includes(x.viec),vua=b=>cong(shop,b)<=x.tien
 /* quá tiền: bỏ một món rẻ nhất mà vẫn đủ, không đủ thì bỏ món đắt nhất */
 while(bo&&x.tien&&a.length>1&&!vua(a)){const p=a.filter(h=>x.viec!=='do'||!chinh(h)),c=p.length?p:a,d=c.filter(h=>vua(a.filter(k=>k!==h))).sort((p,q)=>p.gia-q.gia)[0]||[...c].sort((p,q)=>q.gia-p.gia)[0];a=a.filter(h=>h!==d);sua++}
 if(!bo&&x.tien){const n=a.length;a=a.filter(h=>vua([h]));if(a.length<n)sua++}
 const nguon=ds.map(h=>[h.ten,h.mo,...h.tt].join(' ')).join(' ')+cau,bia=(noi.match(/\d+/g)||[]).some(n=>!nguon.includes(n)),nhac=ds.filter(h=>!a.includes(h)&&gon(noi).includes(gon(h.ten)));
 if(!noi||sua||bia||CAM.test(noi)||nhac.length||noi.length>220)noi=a.length?`Mình chọn ${a.map(h=>h.ten.toLowerCase()).join(', ')} cho bạn.`:'Shop chưa có món vừa ý và vừa tiền. Bạn cho mình thêm một chút thông tin nhé?'
 noi=noi.replace(/(?<!\p{L})bộ [A-D](?![\p{L}\d])/gu,'bộ này').replace(/(?<=(?:chọn|lấy) )[A-D](?![\p{L}\d])/gu,'bộ này').replace(/\s*\(?(?<!\p{L})m\d{1,2}(?![\p{L}\d])\)?/gu,'');const size={};for(const h of a){const z=TV.size(h,x);if(z)size[h.id]=z}
 return{t:noi,mon:a.map(h=>h.id),size,tong:bo&&a.length?cong(shop,a):undefined,sua}}
/* máy bận hoặc model hỏng: mã tự chọn, khách vẫn có câu trả lời */
export function tuChon(shop,cau,x,ds){let a;const bo=dungBo(shop,cau,x,ds);if(bo.length)return soat(shop,cau,x,ds,bo[0]);if(x.viec==='do'){const l=n=>ds.find(h=>nhom(h)===n);a=x.kieu==='Nữ'&&l('vay')?[l('vay')]:[l('ao'),l('quan')];a.push(...ds.filter(h=>h.loai==='Phụ kiện').slice(0,1))}else a=ds.slice(0,x.viec==='phong'?4:x.viec==='uong'?1:3);return soat(shop,cau,x,ds,a.filter(Boolean))}
/* ---------- agent của chủ shop: mỗi agent một câu lệnh ngắn ---------- */
const chuoi={type:'string'},mau=p=>({type:'object',properties:p,required:Object.keys(p),additionalProperties:false}),tin=h=>`${h.ten}. ${h.mo} ${h.tt.join('. ')}`
const LU='Viết tiếng Việt tự nhiên. Chỉ dùng điều có trong thông tin. Không thổi phồng.'
export const CHU={
 gian:(s,v)=>({he:LU,hoi:`Đặt tên shop dưới 4 từ và một câu giới thiệu dưới 15 từ. Shop bán: ${v.chu||s.hang.slice(0,8).map(h=>h.ten).join(', ')}`,mau:mau({ten:chuoi,cau:chuoi}),max:90}),
 bai:(s,v)=>({he:LU,hoi:`Viết bài đăng Facebook 3 câu, câu cuối mời nhắn tin. Món: ${tin(v.mon)}`,mau:mau({bai:chuoi}),max:220}),
 video:(s,v)=>({he:LU,hoi:`Viết 4 dòng chữ chạy trên video, mỗi dòng dưới 7 từ. Món: ${tin(v.mon)}`,mau:mau({dong:{type:'array',items:chuoi}}),max:120}),
 mkt:(s,v)=>({he:LU,hoi:`Lên 7 việc đăng bài cho 7 ngày, mỗi việc dưới 12 từ. Các món: ${s.hang.slice(0,7).map(h=>h.ten).join(', ')}`,mau:mau({ngay:{type:'array',items:chuoi}}),max:230}),
 qc:(s,v)=>({he:LU,hoi:`Viết 3 câu quảng cáo khác ý nhau, mỗi câu dưới 12 từ. Món: ${tin(v.mon)}`,mau:mau({cau:{type:'array',items:chuoi}}),max:130})}
export const baoTri=s=>s.hang.flatMap(h=>[!h.gia&&`${h.ten}: thiếu giá`,(h.mo||'').length<20&&`${h.ten}: mô tả quá ngắn`,/áo|quần|váy/i.test(h.ten)&&!h.size&&`${h.ten}: thiếu size`].filter(Boolean))
/* ---------- quản lý: tự xem shop, soạn sẵn, chờ chủ duyệt ---------- */
export const viecCanLam=s=>ctx.window.QL.viec(s).filter(v=>!(s.qua||[]).includes(v.k))
/* quy trình theo ngành, cùng một tệp với trang Chốt */
export const NGANH=ctx.window.NGANH,GM=ctx.window.GM
