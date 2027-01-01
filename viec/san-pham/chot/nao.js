/* Bộ não bán hàng, chạy được cả trên trang lẫn trên máy chủ, không cần thư viện.
   Mã lo phần chắc chắn: hiểu số tiền, tìm món, ghép bộ, tính tiền, viết câu trả lời.
   Model chỉ chọn một chữ cái kèm độ chắc, nên máy yếu vẫn nhanh. Không có model thì vẫn trả lời được. */
{const TV=window.TV
const tien=n=>n.toLocaleString('vi-VN')+'đ'
const gon=s=>String(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\d\s,.]/gu,' ').replace(/\s+/g,' ').trim()
const RONG=new Set('mình cho với của và là có không được cần muốn mua một cái này đó thì gì nào nhé ạ ơi shop bạn tôi em anh chị xin hỏi khoảng tầm dưới đồ đi'.split(' '))
const tu=s=>gon(s).split(/[\s,.]+/).filter(w=>w.length>1&&!RONG.has(w))
/* ---------- hiểu câu bằng mã ---------- */
const so=(a,b)=>{const n=+a.replace(/[.,](?=\d{3}(?!\d))/g,'').replace(',','.');return Math.round(/tr|triệu|củ/.test(b)?n*1e6:/k|nghìn|ngàn/.test(b)?n*1e3:n)}
function hieu(cau,phieu={}){const x=hieuMoi(cau),o={};for(const k of Object.keys({...phieu,...x}))o[k]=x[k]||phieu[k]||'';return o}
function hieuMoi(cau){const s=gon(cau),x={};let m
 if(!x.tien){m=s.match(/(\d+(?:[.,]\d+)*)\s*(triệu|tr|củ|nghìn|ngàn|k)(?!\p{L})(?:\s*(\d)(?!\d))?/u);if(m)x.tien=so(m[1],m[2])+(m[3]&&/tr|củ/.test(m[2])?+m[3]*1e5:0);else if(m=s.match(/(\d{2,3}(?:[.,]\d{3})+)/))x.tien=so(m[1],'')}
 if(!x.cao){m=s.match(/1\s?m\s?(\d{1,2})(?!\d)/)||s.match(/1[.,](\d{2})\s?m/);if(m)x.cao=100+(m[1].length<2?+m[1]*10:+m[1]);else if(m=s.match(/(\d{2,3})\s?cm/))x.cao=+m[1]}
 if(!x.nang&&(m=s.match(/(\d{1,3})\s?(?:kg|ký|kí)(?!\p{L})/u)))x.nang=+m[1]
 if(!x.tuoi&&(m=s.match(/(\d{1,2})\s?tuổi/)))x.tuoi=+m[1]
 if(!x.kieu){if(/(?<!\p{L})(nữ|vợ|bạn gái|mẹ|váy|đầm)(?!\p{L})/u.test(s))x.kieu='Nữ';else if(/(?<!\p{L})(nam|chồng|bạn trai|ba|bố)(?!\p{L})/u.test(s))x.kieu='Nam'}
 if(!x.viec)x.viec=/(cho (con|bé|cháu)(?! (mèo|chó|cún|chim|cá|thỏ))|(con|bé|cháu) (trai |gái |mình )?\d|\d tuổi)/.test(s)?'be':/(phòng|căn nhà|bày|trang trí)/.test(s)?'phong':/(uống|khát|cà phê gì|trà gì|buồn ngủ|mất ngủ|khó ngủ)/.test(s)?'uong':(x.cao||x.nang)&&!x.tuoi||/(phối|mặc|outfit|bộ đồ|ăn vận|ăn diện|để diện)/.test(s)||/(đi biển|đi chơi|đi tiệc|đi làm|đi học|đi cà phê|dạo phố|hẹn hò)/.test(s)&&!/(chở|xe|sợ|đường|mưa|con|bé|đau|mỏi)(?!\p{L})/u.test(s)?'do':''
 if(x.viec==='uong'&&/(mất|khó) ngủ/.test(s))x.tam='Khó ngủ'
 return x}
/* ---------- tầng 0: trả lời bằng mã, không gọi model ---------- */
const y=(...a)=>new RegExp('(?<!\\p{L})('+a.join('|')+')(?!\\p{L})','iu')
const CHUNG=[[y('phí giao','phí ship','tiền ship','ship bao nhiêu','miễn phí giao','freeship'),/phí giao/i],[y('bao lâu (thì )?(giao|nhận|tới|có hàng)','mấy ngày','khi nào (giao|nhận|tới)','giao nhanh','giao bao lâu','giao hàng bao lâu'),/ngày|trong ngày/i],[y('đổi trả','đổi hàng','trả hàng','đổi size','đổi được không','không vừa'),/Đổi/],[y('thanh toán','trả tiền','chuyển khoản','cod'),/Trả tiền/i]]
const HOI=y('bao nhiêu tiền','giá','size','chất liệu','vải gì','làm bằng gì','bao lâu','dung tích','mấy lít','bảo hành','kích thước','cao bao nhiêu','rộng','nặng bao nhiêu','giặt','mùi gì','mấy ngăn','có hộp','bóng','cháy')
const DONG=[[y('chất liệu','vải gì','làm bằng gì'),/vải|cotton|da|inox|gỗ|sứ|kim loại|len|kaki|nhung|silicon/i],[y('dung tích','mấy lít','bao nhiêu ml'),/ml|lít/i],[y('size'),/size/i],[y('bảo hành'),/bảo hành/i],[y('giặt'),/giặt/i],[y('mùi gì','mùi'),/mùi/i],[y('lạnh','nóng','giữ nhiệt'),/giữ/i],[y('cháy'),/cháy/i],[y('mấy ngăn'),/ngăn/i],[y('hộp','quà'),/hộp/i],[y('bóng'),/bóng/i],[y('kích thước','cao bao nhiêu','rộng','to không'),/\d\s?(cm|mm|m)(?!\p{L})/iu]]
function monNoiToi(shop,cau){const w=new Set(tu(cau));let a=null,d=0,hai=0;for(const h of shop.hang){const t=tu(h.ten),n=t.filter(x=>w.has(x)).length,k=n+n/t.length;if(k>d){hai=d;d=k;a=h}else if(k>hai)hai=k}if(d>=1.9&&d-hai>.2)return a;const dau=shop.hang.filter(h=>w.has(tu(h.ten)[0]));return dau.length===1?dau[0]:null}
const NGUY=/(tự tử|tự sát|muốn chết|không muốn sống|chẳng muốn sống|tự làm đau|tự hại|kết thúc cuộc đời)/,KHIEU=/(khiếu nại|(đơn|hàng|món)( hàng)?( của)?( mình| tôi| em| anh| chị)?.*(chưa (thấy|nhận|tới|giao)|bị (hỏng|vỡ|lỗi|rách)|giao (sai|nhầm|thiếu))|hoàn tiền|gặp (chủ|nhân viên))/
function bangMa(shop,cau){const s=gon(cau)
 if(NGUY.test(s))return{t:'Mình lo cho bạn. Chuyện này đừng ở một mình nhé, bạn gọi ngay cho người thân hoặc gọi 115 để có người giúp bạn lúc này.',mon:[],nguy:true}
 if(KHIEU.test(s))return{t:'Mình đã chuyển cho chủ shop, chủ shop sẽ trả lời bạn sớm.',mon:[],hoiChu:cau.slice(0,200)}
 /* chuyện ngoài hàng hoá: chào, cảm ơn, hỏi agent là ai, hỏi về cửa hàng */
 if(s.length<40&&/^((xin )?chào|hello|hi|alo|shop ơi|có ai không)(?!\p{L})/u.test(s)&&!/(tìm|mua|cần|giá|có .+ không)/.test(s.replace('có ai không','')))return{t:`Chào bạn, mình là agent của ${shop.ten}. Bạn đang cần món gì, hay mua cho dịp nào?`,mon:[]}
 if(s.length<50&&/(cảm ơn|cám ơn|thank|dễ thương|haha|hihi|tuyệt quá)/.test(s)&&!/(quà|tặng|tìm|mua)/.test(s))return{t:'Dạ không có gì. Cần thêm món nào bạn cứ nhắn mình.',mon:[]}
 if(/(người hay máy|là (robot|người thật|ai vậy|ai thế|ai)|người thật không|chatbot)/.test(s))return{t:`Mình là agent của ${shop.ten}, không phải người. Việc mình không chắc thì mình chuyển chủ shop trả lời bạn.`,mon:[]}
 if(/(shop|cửa hàng|quán|tiệm) (mình )?(ở (đâu|chỗ nào|quận|tỉnh)|có ở)|địa chỉ|chi nhánh|có cửa hàng|mấy giờ (mở|đóng)|(mở|đóng) cửa|(mở|đóng) (tới|đến|lúc) mấy|số điện thoại|hotline|(mua (nhiều|sỉ)|lấy (nhiều|sỉ)|khách quen).*(bớt|giảm|rẻ)|có (bớt|giảm giá|khuyến mãi)|bớt (được )?không/.test(s))return{t:'Phần này mình chưa có thông tin chắc chắn. Mình đã chuyển câu hỏi cho chủ shop để trả lời bạn.',mon:[],hoiChu:cau.slice(0,200)}
 if(s.length>90||/(phối|gợi ý|tư vấn|chọn giúp|hợp với|nên)/.test(s))return null
 const luat=shop.luat.split(/(?<=\.)\s+/);if(!/(rồi|đơn|hỏng|vỡ|lỗi|chưa thấy|khiếu nại)/.test(s))for(const[h,l]of CHUNG)if(h.test(s)){const c=luat.filter(x=>l.test(x));if(c.length)return{t:c.join(' '),mon:[]}}
 const h=monNoiToi(shop,cau);if(!h||!HOI.test(s))return null
 if(y('bao nhiêu tiền','giá').test(s))return{t:`${h.ten} giá ${tien(h.gia)}.`,mon:[h.id]}
 for(const[q,l]of DONG)if(q.test(s)){const c=h.tt.filter(x=>l.test(x));if(c.length)return{t:`${h.ten}: ${c.join('. ')}.`,mon:[h.id]}}
 return{t:`Mình chưa có thông tin này về ${h.ten}. Mình đã hỏi chủ shop giúp bạn.`,mon:[h.id],hoiChu:cau.slice(0,200)}}
/* ---------- lọc hàng: model chỉ thấy vài món hợp nhất ---------- */
const LOAI={do:['Quần áo','Phụ kiện'],be:['Trẻ em','Đồ uống'],uong:['Đồ uống'],phong:['Đồ nhà']}
const CHINH={do:h=>/^(áo|quần|váy|đầm)/i.test(h.ten),be:h=>h.loai==='Trẻ em',uong:h=>h.loai==='Đồ uống',phong:h=>h.cat}
const MOI=10
/* chỉ phối bộ khi shop bán đúng nhóm đó. Shop ngành khác thì tìm món theo ý câu. */
const coNhom=(shop,v)=>!!CHINH[v]&&shop.hang.filter(CHINH[v]).length>1
function loc(shop,cau,x){const L=LOAI[x.viec],D=new Map(tim(shop,cau).map(r=>[r.h,r.d]));let a=shop.hang.filter(h=>!TV.hop(h,x)&&(!x.tien||h.gia<=x.tien))
 if(L)a=a.filter(h=>L.includes(h.loai)&&(x.viec!=='phong'||h.cat));if(x.viec==='do'&&x.kieu==='Nam')a=a.filter(h=>!/váy|đầm|nữ/i.test(h.ten));if(x.viec==='do'&&x.kieu==='Nữ')a=a.filter(h=>!/(?<!\p{L})nam(?!\p{L})/iu.test(h.ten))
 const diem=h=>(D.get(h)||0)+(x.viec==='do'&&CHINH.do(h)?2:0);return a.map(h=>[h,diem(h)]).sort((p,q)=>q[1]-p[1]).map(p=>p[0]).slice(0,MOI)}
/* ---------- tìm món cho mọi ngành: chữ hiếm trên kệ thì nặng điểm, tên nặng hơn mô tả ---------- */
const THUA=new Set('mình cho với của và là có không được cần muốn mua một cái này đó thì gì nào nhé ạ ơi shop bạn tôi em anh chị xin hỏi khoảng tầm dưới trên đồ đi hoài quá rồi mà bị hay để ra vào lên xuống nên sao thế vậy nhỉ nha hả các những mấy bao nhiêu cũng đang sẽ đã từ khi lúc hôm nay mai nhà người thứ tìm kiếm giúp chọn dùng nhất lắm thật tui ta loại hợp chuyện về bữa trong ngoài sắp vừa mới còn lại nữa luôn thôi bé con cháu'.split(' '))
/* cách khách nói và chữ hay có trong mô tả hàng */
const NGHIA=[[/nứt nẻ|bong tróc|khô (môi|da|nẻ)|nẻ/,'dưỡng ẩm khô'],[/(da )?(dầu|nhờn|bết)/,'dầu bết'],[/nắng/,'chống nắng che'],[/hôi|nặng mùi|có mùi/,'khử mùi thơm tắm'],[/hết pin|sập nguồn|tụt pin/,'pin dự phòng sạc'],[/ồn/,'chống ồn'],[/bể|vỡ|trầy|rớt/,'chống vỡ bảo vệ ốp'],[/dột|thấm|rỉ|rò/,'chống thấm trám khe'],[/(muốn|cần) (treo|gắn|bắt vít)|khoét|tường gạch/,'khoan bắt vít'],[/cháy (rồi|bóng)|tối (thui|quá)|đèn/,'đèn bóng sáng'],[/lạnh|rét/,'ấm'],[/oi|nóng nực|trời nóng|khát/,'mát lạnh'],[/mệt|buồn ngủ|tỉnh/,'tỉnh táo'],[/buồn|chán/,'đỡ buồn vui chơi'],[/ăn chay|(?<!\p{L})rằm(?!\p{L})|mùng một|mồng một/u,'chay'],[/đám tang|viếng|chia buồn|đám ma/,'viếng trang nghiêm tang'],[/khai trương|(mở|khai) (quán|tiệm|shop|cửa hàng|công ty)/,'khai trương'],[/người yêu|kỷ niệm|tỏ tình|valentine|vợ|bạn gái/,'tỏ tình kỷ niệm quà'],[/tốt nghiệp|ra trường/,'tốt nghiệp'],[/biếu|sếp|đối tác|dịp tết/,'biếu quà sang'],[/quà|tặng/,'quà tặng hộp'],[/(\d+) tháng/,'con dưới 1 tuổi nhỏ'],[/dắt|đi dạo/,'dắt dây dạo'],[/đi phượt|đi xa|du lịch/,'mang đi xa'],[/học/,'học'],[/tập|gym|chạy bộ/,'tập thể thao'],[/ngủ/,'ngủ'],[/đau (lưng|cổ|vai)/,'đỡ lưng cổ êm'],[/bẩn|dơ|sạch/,'rửa sạch lau tẩy']]
/* điều tuyệt đối không được gợi ý sai */
const CAMM=[[/đám tang|viếng|chia buồn|đám ma/,h=>!/viếng|tang|chia buồn/.test(h)],[/ăn chay|đồ chay|món chay|(?<!\p{L})rằm(?!\p{L})/u,(h,k)=>/chay/.test(k)&&!/chay|trà|nước|chè/.test(h)]]
const chuMon=h=>gon([h.ten,h.mo,h.loai,...h.tt||[],...h.goi||[],...h.pl?.ds.map(p=>p.ten)||[]].join(' '))
function cat(s){const w=gon(s).split(/[\s,.]+/).filter(Boolean),o=w.filter(x=>x.length>1&&!THUA.has(x));for(let i=1;i<w.length;i++)if(!THUA.has(w[i])||!THUA.has(w[i-1]))o.push(w[i-1]+' '+w[i]);return o}
const MUC=new WeakMap;function muc(shop){let m=MUC.get(shop.hang);if(m&&m.n===shop.hang.length&&m.v===shop.ban)return m;const df=new Map,ds=shop.hang.map(h=>{const t=new Set(cat(h.ten+' . '+(h.goi||[]).join(' . '))),c=new Set(cat(chuMon(h)));for(const w of new Set([...t,...c]))df.set(w,(df.get(w)||0)+1);return{h,t,c,g:chuMon(h)}});m={n:shop.hang.length,v:shop.ban,ds,df,ke:ds.map(d=>d.g).join(' ')};MUC.set(shop.hang,m);return m}
function tim(shop,cau){const m=muc(shop),s=gon(cau),N=m.ds.length,q=new Map;for(const w of cat(cau))q.set(w,1);for(const[r,them]of NGHIA)if(r.test(s))for(const w of cat(them))if(!q.has(w))q.set(w,.8);const cam=CAMM.filter(c=>c[0].test(s))
 return m.ds.filter(d=>!cam.some(c=>c[1](d.g,m.ke))).map(d=>{let diem=0;for(const[w,k]of q){const idf=Math.log(1+N/(m.df.get(w)||N*9));if(d.t.has(w))diem+=k*idf*(w.includes(' ')?2.4:.9);else if(d.c.has(w))diem+=k*idf*(w.includes(' ')?1.7:.5)}return{h:d.h,d:diem}}).sort((a,b)=>b.d-a.d)}
/* ---------- mã dựng sẵn vài bộ hợp lệ, model chỉ việc chọn bộ hợp ý khách ---------- */
const DIP=[[/biển|hồ bơi|du lịch/,/biển|nắng|kính|nón/i],[/tiệc|cưới|sang/,/tiệc|lịch sự|đồng hồ|giày|ví/i,/jogger|thun/i],[/làm|học|phỏng vấn/,/đi làm|đi học|balo|đồng hồ|giày/i,/jogger/i],[/cà phê|chơi|phố|dạo/,/dạo|đi chơi|nón|kính|giày/i]]
function dungBo(shop,cau,x,ds){const vua=a=>!x.tien||cong(shop,a)<=x.tien,ra=[],co=new Set,them=a=>{a=a.filter(Boolean);const k=a.map(h=>h.id).sort().join();if(a.length&&!co.has(k)&&vua(a)){co.add(k);ra.push(a)}},s=gon(cau)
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
const CHUNG_BAN=`Bạn bán hàng giỏi, nói tiếng Việt thân thiện. Chọn cho khách, rồi viết "noi": một câu dưới 25 từ, xưng mình, gọi bạn, nói vì sao hợp với điều khách vừa kể. Chỉ dùng điều có trong danh sách. Không ghi mã món hay mã bộ, không nói số tiền, không nhận xét vóc dáng, không hứa chữa bệnh. Đồ uống thì chọn theo tâm trạng, nói ấm áp.`
function soan(shop,cau,x,ds,truoc=''){const bo=dungBo(shop,cau,x,ds),B=bo.length>0,mon=B?ds.filter(h=>bo.some(b=>b.includes(h))):ds,ma=B?bo.map((_,i)=>'ABCD'[i]):mon.map((_,i)=>'m'+(i+1)),mo=h=>`${h.ten}: ${h.mo.split('. ')[0]}`,dk=[x.kieu&&'đồ '+x.kieu,x.tuoi&&`bé ${x.tuoi} tuổi`].filter(Boolean).join(', ')
 return{chon:r=>B?bo[ma.indexOf(r.bo)]:(r.mon||[]).map(m=>mon[ma.indexOf(m)]),he:CHUNG_BAN,
  hoi:`${B?mon.map(mo).join('\n')+'\nCác bộ:\n'+bo.map((b,i)=>`${ma[i]}: ${b.map(h=>h.ten).join(' + ')}`).join('\n'):mon.map((h,i)=>`${ma[i]} ${mo(h)}`).join('\n')}\n${dk?`Biết trước: ${dk}\n`:''}${truoc?`Vừa nói: ${truoc}\n`:''}Khách: ${cau.slice(0,300)}\n${B?bo.length>1?'Chọn 1 bộ hợp nhất.':'Lấy bộ A.':'Chọn 1 đến 3 món hợp nhất.'}`,
  mau:{type:'object',properties:{...(B?{bo:{type:'string',enum:ma}}:{mon:{type:'array',items:{type:'string',enum:ma},minItems:1,maxItems:3}}),noi:{type:'string'}},required:[B?'bo':'mon','noi'],additionalProperties:false},max:90}}
/* ---------- soát và sửa bằng mã ---------- */
const nhom=h=>/váy|đầm/i.test(h.ten)?'vay':/quần/i.test(h.ten)?'quan':/áo khoác/i.test(h.ten)?'khoac':/^áo|(?<!\p{L})áo(?!\p{L})/iu.test(h.ten)?'ao':h.id
const cong=(shop,a)=>{const t=a.reduce((n,h)=>n+h.gia,0);return t+(t&&t<shop.mien?shop.phi:0)}
const CAM=/tốt nhất|số 1|số một|cam kết|duy nhất|rẻ nhất|hoàn hảo|bán chạy|chữa|tôn dáng|hợp dáng|vóc dáng|che khuyết|thon gọn hơn|\d+\s?(cm|kg)(?!\p{L})/iu
const CABO=['do','be','phong']
function soat(shop,cau,x,ds,chon,noi=''){let a=[...new Set(chon)].filter(Boolean),sua=0;const co=new Set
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
function tuChon(shop,cau,x,ds){let a;const bo=dungBo(shop,cau,x,ds);if(bo.length)return soat(shop,cau,x,ds,bo[0]);if(x.viec==='do'){const l=n=>ds.find(h=>nhom(h)===n);a=x.kieu==='Nữ'&&l('vay')?[l('vay')]:[l('ao'),l('quan')];a.push(...ds.filter(h=>h.loai==='Phụ kiện').slice(0,1))}else a=ds.slice(0,x.viec==='phong'?4:x.viec==='uong'?1:3);return soat(shop,cau,x,ds,a.filter(Boolean))}
/* ---------- agent của chủ shop: mỗi agent một câu lệnh ngắn ---------- */
const chuoi={type:'string'},mau=p=>({type:'object',properties:p,required:Object.keys(p),additionalProperties:false}),tin=h=>`${h.ten}. ${h.mo} ${h.tt.join('. ')}`
const LU='Viết tiếng Việt tự nhiên. Chỉ dùng điều có trong thông tin. Không thổi phồng.'
const CHU={
 gian:(s,v)=>({he:LU,hoi:`Đặt tên shop dưới 4 từ và một câu giới thiệu dưới 15 từ. Shop bán: ${v.chu||s.hang.slice(0,8).map(h=>h.ten).join(', ')}`,mau:mau({ten:chuoi,cau:chuoi}),max:90}),
 bai:(s,v)=>({he:LU,hoi:`Viết bài đăng Facebook 3 câu, câu cuối mời nhắn tin. Món: ${tin(v.mon)}`,mau:mau({bai:chuoi}),max:220}),
 video:(s,v)=>({he:LU,hoi:`Viết 4 dòng chữ chạy trên video, mỗi dòng dưới 7 từ. Món: ${tin(v.mon)}`,mau:mau({dong:{type:'array',items:chuoi}}),max:120}),
 mkt:(s,v)=>({he:LU,hoi:`Lên 7 việc đăng bài cho 7 ngày, mỗi việc dưới 12 từ. Các món: ${s.hang.slice(0,7).map(h=>h.ten).join(', ')}`,mau:mau({ngay:{type:'array',items:chuoi}}),max:230}),
 qc:(s,v)=>({he:LU,hoi:`Viết 3 câu quảng cáo khác ý nhau, mỗi câu dưới 12 từ. Món: ${tin(v.mon)}`,mau:mau({cau:{type:'array',items:chuoi}}),max:130})}
const baoTri=s=>s.hang.flatMap(h=>[!h.gia&&`${h.ten}: thiếu giá`,(h.mo||'').length<20&&`${h.ten}: mô tả quá ngắn`,/áo|quần|váy/i.test(h.ten)&&!h.size&&`${h.ten}: thiếu size`].filter(Boolean))

/* ---------- model chỉ chọn một chữ cái, kèm độ chắc. Phần dẫn cố định đứng trước để máy nhớ sẵn ---------- */
const CC=[...'ABCDEFGHIJKLMNOP'],mem=(d,s)=>{const e=d.map(v=>Math.exp(v-Math.max(...d))),t=e.reduce((a,b)=>a+b,0);return e.map(v=>v/t)}
const deMon=(shop,ds)=>({chu:CC.slice(0,ds.length),nen:'Xin chào',he:`Bạn bán hàng cho shop ${shop.ten}. Các món:\n${ds.map((h,i)=>`${CC[i]}. ${h.ten}: ${h.mo.split(/(?<=\.)\s/).slice(0,2).join(' ').slice(0,130)}`).join('\n')}\nKhách nhắn một câu. Trả lời bằng một chữ cái của món hợp nhất với điều khách cần.`})
/* kệ dài thì chia ngăn theo loại, chọn ngăn trước rồi chọn món */
function chiaNgan(shop){const n={};for(const h of shop.hang)(n[h.loai]??=[]).push(h);const o=[];for(const[k,l]of Object.entries(n))for(let i=0;i<l.length;i+=16)o.push({ten:k,ds:l.slice(i,i+16)});return o}
const deNgan=(shop,ng)=>({chu:CC.slice(0,ng.length),nen:'Xin chào',he:`Bạn bán hàng cho shop ${shop.ten}. Các kệ:\n${ng.map((n,i)=>`${CC[i]}. ${n.ten}: ${n.ds.slice(0,shop.hang.length>90?7:16).map(h=>h.ten.slice(0,28)).join(', ')}`).join('\n')}\nKhách nhắn một câu. Trả lời bằng một chữ cái của kệ có món khách cần.`})
const CHUVIEC=[['gia','tăng hoặc giảm giá món','cái mũ bán rẻ quá, tăng lên'],['ton','hàng về thêm, còn ít, hết hàng','áo len bán hết sạch rồi'],['go','không bán món đó nữa','bỏ cái khăn khỏi shop'],['thu','hỏi bán được bao nhiêu tiền','hôm nay bán được nhiêu'],['nhan','nhận, duyệt đơn khách đặt','nhận hết đơn mới đi'],['bai','viết bài, viết tin nhắn bán hàng','viết mấy câu bán cái mũ'],['video','làm video, clip, tiktok','dựng clip cho cái khăn'],['mkt','lịch đăng bài cả tuần','tuần tới đăng bài gì'],['qc','quảng cáo trả tiền','chạy quảng cáo cái mũ'],['anh','sửa hình, nền, ánh sáng của ảnh','ảnh cái mũ hơi tối'],['bt','kiểm tra trang web có lỗi','coi web có hư gì không'],['ql','hỏi việc cần làm hôm nay','giờ tui nên làm gì'],['mau','đổi màu trang web','đổi web sang màu xanh'],['khac','chuyện khác','trời hôm nay đẹp ghê']]
const deChu={chu:CC.slice(0,CHUVIEC.length),nen:'...',he:`Tin nhắn của chủ shop thuộc loại nào? Chọn một chữ cái.\n${CHUVIEC.map((x,i)=>`${CC[i]}: ${x[1]}`).join('\n')}\nVí dụ:\n${CHUVIEC.map((x,i)=>`"${x[2]}" -> ${CC[i]}`).join('\n')}`}
/* trộn ý model với điểm tìm của mã. tin: 0 đến 1, model thi được bao nhiêu thì nghe bấy nhiêu */
/* khách ra lệnh bằng lời lạ mà mã không đọc được thì model nhỏ chọn một việc. Đo thật: bắt chọn chữ cái thì 4B lệch hẳn về một phía, cho viết tên việc thì đúng hơn nhiều */
const LENH={lay_mon:['them','khách muốn lấy một món đã nói tên','lấy cho mình hai cái khăn'],bo_mon:['bo','khách không lấy một món nữa','khăn đó mình không cần nữa'],xem_gio:['xem','khách hỏi mình đã chọn những gì','mình chọn được mấy món rồi ta'],dat_hang:['dat','khách chọn xong, muốn đặt hàng, gửi hàng hoặc tính tiền','vậy là đủ, làm đơn cho mình'],tim_mon:['tim','khách tìm món, nhờ gợi ý, tả điều đang cần','có gì hợp tặng ông nội'],hoi_shop:['hoi','khách hỏi về giao hàng, đổi trả, giấy tờ, giờ mở cửa','mấy giờ shop đóng cửa'],khac:['khac','chuyện khác','hôm nay vui ghê']}
const deLenh={he:`Đọc tin nhắn của khách ở shop, chọn đúng một việc.\n${Object.entries(LENH).map(([k,x])=>`${k}: ${x[1]}. Ví dụ "${x[2]}"`).join('\n')}`,mau:{type:'object',properties:{viec:{type:'string',enum:Object.keys(LENH)}},required:['viec'],additionalProperties:false},max:20}
function tron(ds,D,lp,nen,tin=1){const d=ds.map(h=>D.get(h)||0),max=Math.max(...d,0),manh=Math.min(1,max/6),ma=d.map(v=>max?2.6*manh*v/max:0);return mem(ma.map((v,i)=>lp?v*1.0+tin*(lp[i]-.3*(nen?.[i]??0)):v*2.2)).map((p,i)=>({h:ds[i],p})).sort((a,b)=>b.p-a.p)}
/* khách gọi đúng tên một món: phải trùng cụm hai tiếng và chỉ một món có cụm đó */
function goiTen(shop,cau){const s=new Set(cat(cau).filter(w=>w.includes(' '))),l=muc(shop).ds.filter(d=>[...d.t].some(w=>w.includes(' ')&&s.has(w)));return l.length===1?l[0].h:null}
const chiTien=cau=>!cat(cau).filter(w=>!/\d/.test(w)&&!/^(gì|có|không|món|đồng|nghìn|ngàn|triệu)( |$)/.test(w)).length
const cauDau=h=>{const m=(h.mo||'').split(/(?<=[.!?])\s+/)[0]||'';return m?m.replace(/[.!?]*$/,'.'):''}
const ke=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' và '+l.at(-1)
/* mã viết câu trả lời: số tiền tự tính, lý do lấy nguyên trong mô tả món nên không bịa */
function loiMon(shop,cau,x,r){if(!r.length)return{t:x.tien?`Shop chưa có món hợp ý trong mức ${tien(x.tien)}. Bạn nới thêm một chút hoặc nói rõ hơn món cần tìm nhé.`:'Shop chưa có món đúng ý bạn. Bạn kể rõ hơn bạn cần dùng vào việc gì nhé.',mon:[]};const a=r[0].h,chac=r[0].p>.55
 if(chac){const k=r.slice(1).filter(y=>y.p>.18).slice(0,2).map(y=>y.h);return{t:`Bạn xem ${a.ten} nhé. ${cauDau(a)}${x.tien?` Giá ${tien(a.gia)}, trong mức ${tien(x.tien)} của bạn.`:''}${k.length?` Còn ${ke(k.map(h=>h.ten))} cũng gần ý này.`:''}`,mon:[a.id,...k.map(h=>h.id)],chac:1}}
 const k=r.slice(0,3).filter((y,i)=>!i||y.p>.08).map(y=>y.h);return k.length<2?{t:`Gần ý bạn nhất là ${a.ten}. ${cauDau(a)} Chưa đúng thì bạn kể thêm nhé.`,mon:[a.id]}:{t:`Có ${k.length} món gần ý bạn: ${ke(k.map(h=>h.ten))}. Bạn nghiêng về món nào?`,mon:k.map(h=>h.id),hoiLai:1}}
const DIPTEN=[[/biển/,'đi biển'],[/tiệc|cưới/,'đi tiệc'],[/phỏng vấn/,'đi phỏng vấn'],[/đi làm/,'đi làm'],[/đi học/,'đi học'],[/cà phê/,'đi cà phê'],[/hẹn hò|có hẹn/,'đi hẹn'],[/dạo|phố/,'đi dạo phố'],[/đi chơi/,'đi chơi']]
function loiBo(shop,cau,x,a){if(!a.length)return x.tien?`Với ${tien(x.tien)} mình chưa ghép được bộ nào đủ. Bạn thêm một chút hoặc bớt món nhé.`:'Shop chưa đủ món để ghép bộ này. Bạn kể thêm một chút nhé.';const s=gon(cau),t=cong(shop,a),dip=DIPTEN.find(d=>d[0].test(s))?.[1],ten=ke(a.map(h=>h.ten.toLowerCase())),ly=a.map(cauDau).find((m,i)=>/hợp|dễ phối|nhấn/i.test(m)||/hợp/i.test(a[i].mo))||'',hop=(a.find(h=>/Hợp [^.]+\./.test(h.mo))?.mo.match(/Hợp [^.]+\./)||[])[0]
 return x.viec==='uong'?`${/buồn|chán|mệt/.test(s)?'Nghe bạn nói mà thương. ':''}Mình chọn ${ten} cho bạn. ${cauDau(a[0])}`:`${x.viec==='phong'?'Mình bày':x.viec==='be'?'Mình chọn':'Mình phối'} ${ten}${x.viec==='be'&&x.tuoi?` cho bé ${x.tuoi} tuổi`:dip?` để bạn ${dip}`:' cho bạn'}.${x.viec==='be'?' '+cauDau(a[0]):hop&&x.viec==='do'?` ${a.find(h=>h.mo.includes(hop)).ten}: ${hop[0].toLowerCase()+hop.slice(1)}`:''} ${a.length>1?'Cả bộ':'Hết'} ${tien(t)}${t>a.reduce((n,h)=>n+h.gia,0)?' đã gồm phí giao':', miễn phí giao'}${x.tien&&x.tien-t>=20000?`, còn dư ${tien(x.tien-t)}`:''}.`}
/* khách nói tiếp về thứ vừa xem: làm ngay, không cần model */
function viecNgay(cau,da=[]){const s=gon(cau);if(da.length&&/^(ok |ừ |vâng |dạ )?(lấy|mua|chốt|bỏ)( cho mình| cho em)?( hết| cả| luôn| nguyên)*( bộ| món| cái)?( này| đó| luôn| đi| vào giỏ| nhé| hết)*$/.test(s)&&/(bộ|hết|cả|này|đó|luôn|chốt|giỏ)/.test(s))return{lay:da};if(/^(mình |em )?(muốn )?(đặt hàng|đặt luôn|thanh toán|đặt đơn)( luôn| nhé| đi)*$/.test(s))return{dat:1};if(da.length&&/^(còn |có )?(bộ|món|cái|mẫu)? ?(nào )?(khác|khác không|khác đi|khác nhé)$|không thích|đổi (bộ|món) khác/.test(s))return{khac:1};if(da.length&&/(rẻ|thấp|mềm) hơn|đắt quá|mắc quá|bớt tiền/.test(s))return{re:1};return null}
/* ---------- trả lời khách. m: model nếu có, gồm chon(đề,câu) trả điểm từng chữ, nen(đề) và tin. Không có m thì mã tự làm ---------- */
const CHU4=[...'ABCD'],conHang=(shop,h)=>shop.ton?.[h.id]!==0
async function traLoi(shop,cau,{phieu={},truoc='',da=[],m=null}={}){const n=viecNgay(cau,da),lay=da.map(i=>shop.hang.find(h=>h.id===i)).filter(Boolean);if(n?.lay||n?.dat)return{t:n.lay?'Mình bỏ vào giỏ cho bạn rồi.':'Bạn điền chỗ nhận hàng giúp mình nhé.',mon:n.lay||[],...n,nguon:'mã'}
 /* nghĩ trước: so sánh, tính tiền, bỏ món khách tránh rồi mới tìm */
 const SY=window.SUY,tinh_=!n&&SY?.tinh(shop,cau,da,truoc);if(tinh_)return{...tinh_,nguon:'mã'}
 const goc0=n&&truoc||cau,sy=SY?.doc(goc0),lo=sy&&(sy.tranh.length||sy.tu)?SY.loc(shop,sy):null;if(lo){const nang=lo.nang;if(!lo.shop.hang.length)return{t:`Shop không có món nào hợp: ${lo.nghi.slice(0,-1).join(', ').toLowerCase()}. Bạn nới bớt một điều giúp mình nhé.`,mon:[],nghi:lo.nghi,nguon:'mã'};const r=await traLoi2(lo.shop,n?cau:sy.cau||cau,{phieu,truoc:n?sy.cau:truoc,da,m},n),a=(r.mon||[]).map(i=>shop.hang.find(h=>h.id===i)).filter(Boolean);if(nang.length&&a.length&&!r.lay){r.t+=` Shop chưa ghi rõ thành phần ${nang.join(', ')} của ${a.length>1?'các món này':'món này'}. Bạn hỏi kỹ chủ shop rồi hãy lấy nhé.`;r.hoiChu=`Khách tránh ${nang.join(', ')}. ${a.map(h=>h.ten).join(', ')} có dính không?`.slice(0,200)}if(r.khong){const co=shop.hang.filter(h=>!lo.shop.hang.includes(h)&&window.LOGIC.hop(h,{ten:r.khong,...window.LOGIC.tim(r.khong)}));if(co.length){r.t=`Shop có ${co.slice(0,2).map(h=>`${h.ten} ${tien(h.gia)}`).join(', ')} nhưng không đúng ý bạn. Chưa có ${r.khong} nào khác.`;r.mon=[];delete r.khong;r.goi=['Món khác']}}if(r.goc)r.goc=goc0;return{...r,nghi:[...lo.nghi,...(r.nghi||[])].slice(0,4)}}
 return traLoi2(shop,cau,{phieu,truoc,da,m},n)}
/* đọc ra món rồi thì hỏi thêm đúng câu người trong nghề sẽ hỏi */
async function traLoi2(shop,cau,{phieu={},truoc='',da=[],m=null},n){const r=await traLoi3(shop,cau,{phieu,truoc,da,m},n),h=!da.length&&!r.lay&&!r.dat&&!r.khong&&!r.bo&&!r.hoiChu&&r.goc&&r.mon?.length&&shop.hang.find(x=>x.id===r.mon[0]),c=h&&window.NGHE?.hoiKhach(h,cau+' '+truoc+(phieu.tuoi?` ${phieu.tuoi} tuổi`:''));if(c&&!r.t.includes(c))r.t=r.t.replace(/ (Bạn nghiêng về món nào\?|Chưa đúng thì bạn kể thêm nhé\.)$/,'')+' '+c
 if(h&&!r.nghi){const l=window.LOGIC?.tim(cau);r.nghi=[l&&`Bạn cần ${l.ten}`,r.x?.tien&&`Dưới ${tien(r.x.tien)}`,`Chọn trong ${shop.hang.length} món`].filter(Boolean)}return r}
async function traLoi3(shop,cau,{phieu={},truoc='',da=[],m=null},n){const lay=da.map(i=>shop.hang.find(h=>h.id===i)).filter(Boolean)
 const b=!n&&bangMa(shop,cau);if(b)return{...b,nguon:'mã'}
 /* agent logic: khách hỏi đúng một loại hàng mà shop không bán thì nói thẳng, không đưa món chỉ trùng một chữ */
 const kh=!n&&window.GM?.khac(cau,shop.hang);if(kh)return{t:`Shop chưa có ${kh.ten}. Gần nhất là ${kh.gan.map(h=>h.ten).join(', ')}. Bạn lấy món nào?`,mon:kh.gan.map(h=>h.id),chac:1,khong:kh.ten,goi:kh.gan.slice(0,2).map(h=>`Lấy ${h.ten.toLowerCase()}`),nguon:'mã'}
 const k=!n&&(window.LOGIC?.thieu(shop.hang,cau));if(k)return{t:k.t,mon:[],khong:k.loai.ten,goi:k.gan.length?[`Xem ${k.gan[0].ten}`,'Món khác']:[],nguon:'mã'}
 const goc=n&&truoc||cau,x=hieu(goc,phieu);const ng=window.NGHE?.nganhNoi(goc,shop.hang);if(ng)x.viec=ng.ten==='Đồ uống'?'uong':'';if(n?.re)x.tien=Math.min(x.tien||1/0,cong(shop,lay)-1);const nho={};for(const k of['cao','nang','tuoi','kieu'])if(x[k])nho[k]=x[k];if(x.tien&&!n?.re)nho.tien=x.tien
 if(x.viec&&!coNhom(shop,x.viec))x.viec='';
 /* có món ngoài nhóm đó khớp rõ hơn hẳn thì đưa món, không ghép bộ */
 if(LOAI[x.viec]&&!n){const l=tim(shop,goc),trong=l.find(r=>LOAI[x.viec].includes(r.h.loai))?.d||0;if(l[0]&&l[0].d>4&&l[0].d>trong*1.25)x.viec=''}
 const cu=n?da:[],r=['do','phong','be'].includes(x.viec)&&await ghep(shop,goc,x,cu,m)||await mon1(shop,goc,x,cu,m);return{...r,x:nho,goc}}
async function ghep(shop,cau,x,da,m){const ds=loc(shop,cau,x).filter(h=>conHang(shop,h)),k=da.slice().sort().join();let bo=dungBo(shop,cau,x,ds),i=0,nguon='mã';if(da.length)bo=bo.filter(b=>b.map(h=>h.id).sort().join()!==k);if(!bo.length)return{t:da.length?'Shop hết bộ khác hợp ý rồi. Bạn đổi dịp mặc hoặc số tiền, mình ghép lại nhé.':loiBo(shop,cau,x,[]),mon:[],nguon}
 if(bo.length>1&&m)try{const chu=CHU4.slice(0,bo.length),z=(await m.chon({chu,he:'Khách tả điều cần, shop có vài bộ. Trả lời bằng một chữ cái của bộ hợp nhất với dịp và ý khách.'},`Khách: ${cau.slice(0,160)}\n${bo.map((b,i)=>`${chu[i]}: ${b.map(h=>h.ten).join(', ')}`).join('\n')}`)).map((v,i)=>v*m.tin-i*.35);i=z.indexOf(Math.max(...z));nguon='model'}catch{nguon='mã tự chọn'}
 const r=soat(shop,cau,x,ds,bo[i]),a=r.mon.map(i=>shop.hang.find(h=>h.id===i));return{...r,t:loiBo(shop,cau,x,a),bo:1,nguon}}
async function mon1(shop,cau,x,da,m){const lg=window.LOGIC?.hoi(cau),dl=lg?shop.hang.filter(h=>window.LOGIC.hop(h,lg)):window.NGHE?.nganhNoi(cau,shop.hang)?.ds,D=new Map(tim(shop,cau).map(r=>[r.h,r.d])),duoc=h=>(D.has(h)||!lg&&dl)&&(!dl?.length||dl.includes(h))&&!da.includes(h.id)&&conHang(shop,h)&&!TV.hop(h,x)&&(!x.tien||h.gia<=x.tien)&&(x.viec!=='uong'||h.loai==='Đồ uống'),ok=shop.hang.filter(duoc);let nguon='mã',r=null
 if(!ok.length)return da.length?{t:x.tien?`Trong mức ${tien(x.tien)} shop hết món khác rồi. Bạn nới thêm một chút nhé.`:'Shop hết món khác hợp ý rồi. Bạn kể thêm điều cần nhé.',mon:[],nguon}:{...loiMon(shop,cau,x,[]),nguon}
 const trongMuc=()=>{const l=[...ok].sort((a,b)=>b.gia-a.gia).slice(0,4);return{t:`Trong mức ${tien(x.tien)} shop có: ${l.map(h=>`${h.ten} ${tien(h.gia)}`).join(', ')}. Bạn cần cho việc gì để mình chọn giúp?`,mon:l.map(h=>h.id),nguon}};if(x.tien&&chiTien(cau))return trongMuc()
 const g=dl?.length===1?dl[0]:goiTen(shop,cau);if(g&&duoc(g))return{...loiMon(shop,cau,x,[{h:g,p:1}]),nguon}
 if(m&&ok.length>1)try{const xep=async ds=>{if(ds.length<2)return tron(ds,D);const p=deMon(shop,ds);return tron(ds,D,await m.chon(p,cau),m.nen(p),m.tin)}
  if(shop.hang.length<=16)r=await xep(shop.hang);else{let k=chiaNgan(shop).filter(n=>n.ds.some(duoc));const E=new Map(k.map(n=>[n,Math.max(...n.ds.map(h=>duoc(h)?D.get(h):0))]));if(k.length>16)k=k.sort((a,b)=>E.get(b)-E.get(a)).slice(0,16)
   if(k.length>1){const p=deNgan(shop,k),y=tron(k,E,await m.chon(p,cau),m.nen(p),m.tin);k=y.filter((v,i)=>!i||v.p>.08).slice(0,y[0].p>.8?1:3).map(v=>({...v.h,p:v.p}))}else k[0]={...k[0],p:1}
   r=[];for(const n of k)r.push(...(await xep(n.ds)).map(v=>({h:v.h,p:v.p*n.p})));r.sort((a,b)=>b.p-a.p)}
  nguon='model'}catch{r=null;nguon='mã tự chọn'}
 if(!r)r=Math.max(...ok.map(h=>D.get(h)))>0?tron(ok,D):[]
 r=r.filter(v=>duoc(v.h));const T=r.reduce((a,v)=>a+v.p,0)||1;r=r.map(v=>({h:v.h,p:v.p/T}))
 if(!r.length||r[0].p<.2){if(x.tien)return trongMuc();const g3=[...ok].filter(h=>D.get(h)>0).sort((a,b)=>D.get(b)-D.get(a)).slice(0,3);if(g3.length>1&&x.viec==='uong')return{t:`Bạn thử ${g3.map(h=>h.ten.toLowerCase()).join(', ').replace(/, ([^,]*)$/,' hoặc $1')} nhé. Thích nóng hay lạnh, ngọt hay nhạt thì nhắn mình chọn sát hơn.`,mon:g3.map(h=>h.id),hoiLai:1,nguon};if(g3.length)return g3.length>1?{t:`Mình chưa chắc ý bạn. Gần nhất có ${ke(g3.map(h=>h.ten))}. Đúng món nào không, hay bạn kể thêm giúp mình?`,mon:g3.map(h=>h.id),hoiLai:1,nguon}:{t:`Mình chưa chắc ý bạn. Gần nhất có ${g3[0].ten}. Chưa đúng thì bạn kể thêm nhé.`,mon:[g3[0].id],nguon};const l=[...new Set(ok.map(h=>h.loai))].slice(0,4);return l.length>1?{t:`Mình chưa rõ ý bạn. Shop có ${ke(l.map(v=>v.toLowerCase()))}. Bạn đang tìm loại nào?`,mon:[],goi:l,nguon}:{t:`Mình chưa rõ ý bạn. Bạn cần dùng vào việc gì, cho ai, khoảng bao nhiêu tiền?`,mon:[],nguon}}
 return{...loiMon(shop,cau,x,r),nguon}}
/* ---------- bài viết do mã ghép từ dữ liệu thật của món, lúc nào cũng có, không cần model ---------- */
const hoa=s=>s?s[0].toUpperCase()+s.slice(1):s,nho=s=>s?s[0].toLowerCase()+s.slice(1):s
const HOPV=h=>(h.mo.match(/Hợp ([^.]+)\./i)||[])[1]
function viet(k,shop,h,d={}){h??=shop.hang[0]||{ten:'',mo:'',gia:0,tt:[]};const g=tien(h.gia),dd=(h.tt||[]).map(t=>'- '+t).join('\n'),hop=HOPV(h),mo=h.mo||h.ten+'.',giao=shop.luat||'',mo_=d.cau||(hop?`Đang tìm món ${hop}?`:`${h.ten} đang có ở ${shop.ten}.`)
 if(k==='bai')return{bai:[{noi:'Facebook',chu:`${mo_}\n\n${mo_.includes(h.ten)?'':h.ten+'. '}${mo}\n${dd?'\n'+dd+'\n':''}\nGiá ${g}. ${giao}\n\nCần xem thêm ảnh hay hỏi gì, bạn nhắn cho ${shop.ten} nhé.`},{noi:'Zalo',chu:`Chào bạn, ${shop.ten} đang có ${nho(h.ten)}, giá ${g}. ${cauDau(h)} Bạn cần thì nhắn mình giữ hàng nhé.`},{noi:'Sàn bán hàng',chu:`${h.ten}\n${mo}\n${dd}\n- Giá: ${g}\n${giao}`}]}
 if(k==='video'){const c=(h.tt||[])[0]||cauDau(h).replace(/\.$/,''),n=x=>x.split(' ').slice(0,9).join(' ');return{mo:n(d.cau||`Bạn thử ${nho(h.ten)} chưa?`),hai:n(hop?'Hợp '+hop:cauDau(h).replace(/\.$/,'')),ba:n(c),moi:'Nhắn shop để đặt nhé'}}
 if(k==='qc')return{nhom:`Người đang cần ${nho(h.ten)}${hop?`, hay ${hop}`:''}. Chọn khu vực shop giao tới được.`,mau:[{ly_do:'Đúng lúc cần',tieu_de:hop?hoa('hợp '+hop).split(' ').slice(0,7).join(' '):h.ten,chu:`${d.cau?d.cau+' ':''}${h.ten}. ${cauDau(h)} Giá ${g}.`},{ly_do:'Thông tin rõ',tieu_de:((h.tt||[])[0]||h.ten).split(' ').slice(0,7).join(' '),chu:`${h.ten}: ${(h.tt||[]).slice(0,3).join(', ')||cauDau(h).replace(/\.$/,'')}. Giá ${g}, nhắn tin để hỏi thêm.`},{ly_do:'Giá và cách giao',tieu_de:`Chỉ cần ${g}`.replace('Chỉ cần','Giá'),chu:`${h.ten} giá ${g}. ${giao.split(/(?<=\.)\s/).slice(0,2).join(' ')}`}]}
 if(k==='mkt'){const H=shop.hang,m=i=>H[i%H.length],V=[['Facebook','19:30','Đăng ảnh món',h=>`Đăng ảnh ${nho(h.ten)} chụp ở nhà bạn. Ghi: ${cauDau(h)} Giá ${tien(h.gia)}.`],['TikTok','12:00','Quay video ngắn',h=>`Quay 15 giây ${nho(h.ten)}: cầm lên, xoay một vòng, đọc to "${(h.tt||[])[0]||h.ten}".`],['Facebook','20:00','Hỏi khách một câu',h=>`Hỏi: "Bạn hay dùng ${nho(h.ten)} lúc nào?" Trả lời từng bình luận.`],['Zalo','10:00','Nhắn khách cũ',h=>`Nhắn vài khách đã mua: shop có ${nho(h.ten)}, giá ${tien(h.gia)}, cần thì mình giữ.`],['TikTok','19:00','Quay lúc gói hàng',()=>'Quay cảnh gói một đơn, che tên và địa chỉ khách.'],['Facebook','19:30','Giới thiệu hai món đi cùng',(h,i)=>`Đăng ${nho(h.ten)} cạnh ${nho(m(i+1).ten)}, ghi giá từng món.`],['Instagram','18:00','Đăng ảnh khách gửi',()=>'Xin phép khách rồi đăng ảnh khách chụp. Chưa có thì đăng ảnh góc shop.']];return{ngay:V.map((v,i)=>({kenh:v[0],gio:v[1],viec:v[2],chu:v[3](m(i),i),mon:m(i).id}))}}
 if(k==='gian')return{ten:shop.ten,cau:`${shop.hang.slice(0,3).map(h=>h.loai).filter((l,i,a)=>a.indexOf(l)===i).join(', ')||'Hàng'} chọn kỹ, giá ghi rõ`,mau:'#0d5a44',mon:[]}}
/* câu mở do model viết phải qua cửa này, không qua thì dùng câu của mã */
const XUNG=/(?<!\p{L})(anh|chị|em|cô|chú|tôi|tớ) (chọn|gợi|nghĩ|thấy|giới thiệu|tư vấn|mời)|[\p{Script=Han}\p{Script=Cyrillic}\p{Script=Thai}]|\*|#/iu
function cauOk(t,nguon,n=20){t=String(t||'').replace(/^["“]|["”]$/g,'').trim();const w=t.split(/\s+/).length;return t&&w>=4&&w<=n&&!CAM.test(t)&&!XUNG.test(t)&&/[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụ]/i.test(t)&&(t.match(/\d+/g)||[]).every(k=>nguon.includes(k))?t:''}
/* đề thi vào nghề: câu có đáp án sẵn, khác hàng của shop */
const DETHI={shop:{ten:'Tiệm Thử',hang:[['Ô gấp','Che mưa, gấp gọn bỏ túi.'],['Gối cổ','Đỡ cổ khi ngồi xe lâu.'],['Đèn pin','Sáng xa, dùng khi mất điện.'],['Sổ tay','Giấy dày, ghi chép việc mỗi ngày.'],['Bình tưới','Tưới cây ban công.'],['Khăn len','Ấm cổ khi trời rét.']].map(([ten,mo],i)=>({id:'t'+i,ten,mo,gia:1e5,loai:'Khác',tt:[]}))},cau:[['mưa hoài không có gì che',0],['ngồi xe khách mười tiếng mỏi quá',1],['cúp điện tối thui',2],['hay quên việc, cần chỗ viết lại',3],['chậu bông héo hết rồi',4],['ra Hà Nội mùa đông',5]],chu:[['cái áo bán lỗ quá, tăng lên chút','gia'],['kho hết sạch dép','ton'],['nay thu vô được bao nhiêu','thu'],['viết giùm bài khoe cái nón','bai'],['làm clip cho đôi giày','video'],['hình cái ly mờ quá','anh'],['duyệt đơn giúp','nhan'],['đừng bán cái đó nữa','go']]}
/* Món đáng cân nhắc khi khách chưa ưng: cùng chỗ mặc, cùng loại, hợp nơi khách đi, còn hàng, không vượt tiền khách có.
   ids: các món đang gợi ý. Trả về [{cho:[món bị thay],ids:[món thế vào],lech,vi}] */
function thayThe(shop,ids,x={},bo=true,n=6){const L=i=>shop.hang.find(h=>h.id===i),a=ids.map(L).filter(Boolean),con=h=>!ids.includes(h.id)&&shop.ton?.[h.id]!==0&&!TV.hop(h,x)&&!(x.kieu==='Nam'&&/váy|đầm|(?<!\p{L})nữ(?!\p{L})/iu.test(h.ten)),kho_=shop.hang.filter(con),tt=l=>l.reduce((t,h)=>t+h.gia,0),QA=['ao','quan','vay','khoac'],pk=h=>h.loai==='Phụ kiện',giay=h=>/giày|dép/i.test(h.ten),viecNha=h=>/sofa|ghế/i.test(h.ten)?'ngoi':/cây|sen đá|xương rồng|chậu/i.test(h.ten)?'cay':/đèn/i.test(h.ten)?'den':h.cat?h.id:'nho'
 const s=gon([x.dau,x.them,x.dip].filter(Boolean).join(' ')),[,d,tranh]=DIP.find(p=>p[0].test(s))||[],diem=(l,cu)=>l.reduce((t,h)=>t+(d?.test(h.ten+' '+h.mo)?2:0)-(tranh?.test(h.ten)?2:0)-(h.tieu&&pk(h)?1.5:0),0)-Math.abs(tt(l)-tt(cu))/Math.max(tt(cu),1)
 const vi=l=>{if(l.length>1)return`Mặc ${l.map(h=>h.ten.toLowerCase()).join(' với ')}`;const c=l[0].mo?.split(/(?<=[.!?])\s/)||[];return c.find(k=>d?.test(k))||c.find(k=>/^hợp/i.test(k))||c[0]||l[0].tt?.[0]||''}
 const hang=[];const nhomA=a.map(nhom)
 a.forEach((h,i)=>{const g=nhomA[i];let u=[];const cu=[h];
  if(QA.includes(g)&&h.loai==='Quần áo'){const kho=kho_.filter(k=>k.loai===h.loai);u=kho.filter(k=>nhom(k)===g).map(k=>({cho:cu,l:[k]}));if(g==='vay')for(const p of kho.filter(k=>nhom(k)==='ao').slice(0,2))for(const q of kho.filter(k=>nhom(k)==='quan').slice(0,2))u.push({cho:cu,l:[p,q]});if(bo&&(g==='ao'||g==='quan'&&!nhomA.includes('ao'))){const q=a.filter((_,j)=>['ao','quan'].includes(nhomA[j]));u.push(...kho.filter(k=>nhom(k)==='vay').map(k=>({cho:q,l:[k]})))}}
  else u=kho_.filter(k=>k.loai===h.loai&&(h.tieu||!k.tieu)&&(h.loai!=='Đồ nhà'||viecNha(k)===viecNha(h))&&(!pk(h)||giay(k)===giay(h)||!a.some(giay))&&(h.loai!=='Quần áo'||!QA.includes(nhom(k)))).map(k=>({cho:cu,l:[k]}))
  hang.push(u.map(o=>({...o,d:diem(o.l,o.cho)})).sort((p,q)=>q.d-p.d))})
 const ra=[],co=new Set,vua=o=>!x.tien||(bo?cong(shop,[...a.filter(h=>!o.cho.includes(h)),...o.l]):tt(o.l))<=x.tien;for(let r=0;ra.length<n&&hang.some(u=>u.length);r++)for(const u of hang){let o;while((o=u.shift())){const k=o.l.map(h=>h.id).sort().join();if(co.has(k)||!vua(o))continue;co.add(k);ra.push(o);break}if(ra.length>=n)break}
 return ra.map(o=>({cho:o.cho.map(h=>h.id),ids:o.l.map(h=>h.id),lech:tt(o.l)-tt(o.cho),vi:vi(o.l)}))}
window.NAO={thayThe,tien,gon,hieu,monNoiToi,bangMa,coNhom,loc,tim,dungBo,CHUNG_BAN,soan,cong,soat,tuChon,CHU,baoTri,deMon,deNgan,deChu,CHUVIEC,deLenh,LENH,chiaNgan,tron,loiMon,loiBo,viecNgay,traLoi,viet,cauOk,DETHI,cam:s=>CAMM.some(c=>c[0].test(gon(s)))}}
