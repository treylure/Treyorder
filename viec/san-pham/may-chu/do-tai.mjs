/* Đo tải: chạy đúng mã thật (hàng đợi, trí nhớ, tầng mã), chỉ giả lập tốc độ của model.
   Tốc độ mặc định là số đo chậm nhất tìm được cho Mac mini M4 16 GB, model 8B Q4: đọc 229, viết 21 token/giây.
   node do-tai.mjs [đọc] [viết] [chữ mỗi token] */
import{TrungTam}from'./trung-tam.mjs';import{MAU}from'./nao.mjs'
const[DOC=229,VIET=21,CT=3.1]=process.argv.slice(2).map(Number),NHANH=120,ngu=ms=>new Promise(r=>setTimeout(r,ms/NHANH))
/* câu khách hay hỏi. Tỉ lệ là giả định: 35% hỏi thông tin, 65% cần tư vấn */
const TT=['Phí ship bao nhiêu shop','Bao lâu giao hàng','Đổi size được không','Áo khoác bomber giá bao nhiêu','Bình giữ nhiệt giữ lạnh bao lâu','Áo thun trắng làm bằng gì','Trả tiền khi nhận được không, thanh toán sao'],
 DI=['đi biển','đi cà phê','đi chơi phố','đi tiệc','đi làm'],TV_=[()=>`Phối đồ ${c(DI)} cho ${c(['nam','nữ'])} cao ${n(150,182)}cm nặng ${n(42,82)}kg, có ${n(5,15)*100}k`,()=>`Mua đồ cho con ${n(1,7)} tuổi, ${n(2,8)*100}k`,()=>`Quà cho ${c(['bạn nữ','mẹ','bạn trai','sếp'])} dưới ${n(2,9)*100}k`,()=>`Hôm nay ${c(['vui','buồn','mệt','lạnh'])} uống gì cho hợp`,()=>`Bày phòng ${c(['ngủ','khách','trọ'])} ${n(2,12)} triệu`]
let h=7;const ng=()=>(h=h*48271%2147483647)/2147483647,c=a=>a[ng()*a.length|0],n=(a,b)=>a+Math.floor(ng()*(b-a+1)),pc=(a,p)=>a.length?a.sort((x,y)=>x-y)[Math.min(a.length-1,a.length*p|0)]:0
async function chay({shop,khachGio,phut=60,cu=false}){const goc=Date.now(),nay=()=>(Date.now()-goc)*NHANH;let ban=0;const da=new Set
 const ai={async goi(p){const vao=cu?3435:(p.hoi.length+20)/CT,ra=cu?200:p.mau.properties.noi?50:p.max*.6;/* số đo thật: cách cũ 3435 vào, khoảng 200 ra. Cách cũ tính là đọc lại từ đầu mỗi câu */const t=(vao/DOC+ra/VIET)*1000;ban+=t;await ngu(t);const P=p.mau.properties;return{r:P.noi?{bo:'A',mon:['m1'],noi:''}:Object.fromEntries(Object.keys(p.mau.properties).map(k=>[k,''])),vao,ra}},
 /* cách mới: phần kệ đã nhớ sẵn, mỗi câu chỉ đọc thêm khoảng 40 token và viết 1 chữ. Kệ mới gặp thì đọc cả đoạn */
 async chon(p){const doc=(da.has(p.he)?0:p.he.length/CT)+p.hoi.length/CT+15,t=(doc/DOC+1/VIET)*1000;da.add(p.he);ban+=t;await ngu(t);return{lp:p.chu.map(()=>-ng()*6),vao:doc,ra:1}}}
 const T=new TrungTam({ai,choToiDa:cu?1e12:20000});if(!cu)T.nang.ms=250;if(cu){T.hoi=async(id,cau)=>{await T.hd.them(id,0,()=>ai.goi({hoi:cau,mau:{properties:{}}}),40000);return{nguon:'model'}}}
 for(let i=0;i<shop;i++)T.themShop({...structuredClone(MAU),id:'s'+i,hang:structuredClone(MAU.hang),ton:Object.fromEntries(MAU.hang.map(h=>[h.id,20]))})
 const tg=[],nguon={},v=[],toi=[];for(let i=0;i<shop;i++){for(let k=0;k<khachGio*3;k++)toi.push([ng()*phut*6e4,'s'+i]);/* chủ shop giao 6 việc mỗi giờ, quản lý chạy 1 lần */if(!cu){for(const a of['gian','bai','video','mkt','qc','bt'])v.push((async()=>{await ngu(ng()*phut*6e4);await T.lam('s'+i,a)})());v.push((async()=>{await ngu(ng()*phut*6e4);await T.quanLy('s'+i)})())}}
 for(const[t,id]of toi)v.push((async()=>{const cau=ng()<.35?c(TT):c(TV_)();await ngu(Math.max(0,t-nay()));const b=nay(),r=await T.hoi(id,cau);tg.push((nay()-b)/1000);nguon[r.nguon]=(nguon[r.nguon]||0)+1})());await Promise.all(v)
 return{shop,'khách/giờ/shop':khachGio,'câu hỏi':tg.length,'giữa (s)':+pc(tg,.5).toFixed(1),'95% dưới (s)':+pc(tg,.95).toFixed(1),'máy bận %':Math.round(ban/(phut*6e4)*100),...nguon}}
const k=Promise.all([1,4].map(shop=>chay({shop,khachGio:20,cu:true}))),m=Promise.all([[1,20],[3,20],[4,20],[4,40],[4,60],[8,40]].map(([shop,khachGio])=>chay({shop,khachGio})))
console.log('CÁCH CŨ: gửi cả kho, không trí nhớ');console.table(await k)
console.log('BỘ MÁY MỚI: mỗi khách hỏi 3 câu, cộng 11 agent và quản lý của từng shop');console.table(await m)
