/* Trò chuyện nhiều lượt như khách thật: nhớ món đang nói tới, sửa giỏ, không kẹt câu hỏi, không tự mua khi khách chỉ hỏi.
   node thu-hoi-thoai.cjs [chi tiết]   Mỗi bước: [câu, giỏ cần có (null là bỏ qua), chữ phải có trong câu trả lời] */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),D=path.join(__dirname,'../../chot');
const CA=[
['mua là vào giỏ, sửa số lượng',0,[['mua balo','1×balo',/vào giỏ/],['lấy 2 cái','2×balo'],['giảm còn 1','1×balo'],['them 1 cai nua','2×balo'],['xoá hết giỏ','']]],
['hỏi về món thì trả lời, giỏ giữ nguyên',0,[['mua balo','1×balo'],['balo này chống nước không','1×balo',/chống thấm/],['còn hàng không','1×balo',/đang bán|còn/],['có màu khác không','1×balo',/một màu/],['có bảo hành không','1×balo',/chưa ghi bảo hành/]]],
['nhiều món trong một câu',0,[['mua 3 cây nến với 1 gấu bông','3×nen,1×gau'],['bỏ 1 cây nến','2×nen,1×gau'],['bỏ gấu bông đi','2×nen'],['đặt luôn','2×nen',/tại shop hay giao/],['giao tận nơi','2×nen',/chỗ nhận/]]],
['món không có thì nói ra',0,[['mua balo và máy khoan','1×balo',/chưa có máy khoan/],['có bán khoan không','1×balo',/chưa có máy khoan/]]],
['giỏ trống thì không đặt',0,[['đặt luôn','',/đang trống/],['có shop khác bán không','',/tìm món gì/]]],
['size',0,[['mua áo thun trắng','',/size nào/],['size M','1×ao~~M'],['đổi sang size L','1×ao~~L'],['lấy thêm 1 cái size M','1×ao~~L,1×ao~~M'],['bỏ áo size M','1×ao~~L']]],
['không dấu',0,[['tim ao khoac','',/size nào/],['co size L khong','',/có size L/],['lay','1×khoac~~L'],['doi qua size M','1×khoac~~M']]],
['màu và số lượng khi đang hỏi',0,[['mua bình nước','',/màu nào/],['lấy 3 cái','',/màu nào/],['đỏ gạch','3×binh~Đỏ gạch~']]],
['số đo',0,[['mua quần cho chồng','',/size nào/],['cao 1m75 nặng 70kg','1×quan-kaki~~L',/size L/],['đổi cái khác','1×quan-kaki~~L',/vẫn ở trong giỏ/],['giữ món này','1×quan-kaki~~L']]],
['chọn trong danh sách',0,[['tìm quà cho bạn gái dưới 300k',''],['lấy món đầu tiên','1×nen']]],
['lấy hai món đầu',0,[['mua cho bé 3 tuổi',''],['lấy 2 món đầu','1×tau-go,1×xe']]],
['so giá',0,[['so sánh balo với túi xách',''],['lấy cái rẻ hơn','1×tui']]],
['nhiều quán, gọi thêm không rơi món',0,[['2 cà phê sữa','',/nơi bán/],['thêm 1 trà chanh','',/đủ các món/],['đặt luôn','',/chọn nơi lấy/],['Shop mẫu Ly Nước','2×ca-phe,1×tra-chanh']]],
['phối bộ đúng số tiền còn dư',0,[['phối đồ đi chơi cho nữ dưới 1 triệu',''],['đổi món rẻ hơn','',/còn dư \d+\.000đ/],['lấy cái nón thôi','1×non']]],
['đổi ý',0,[['khoan đã để mình nghĩ','',/từ từ/],['mua nón','1×non'],['thôi không mua nữa','']]],
['việc không làm thì nói thật',0,[['mặc thử áo thun trắng','',/chưa xem thử/],['mac thu cai nay','',/chưa xem thử/],['dựng 3D căn phòng 4x5m','',/chưa xem thử/],['mua iphone trên shopee','',/chỉ mua được/],['bạn làm được gì','',/tìm món/]]],
['gửi ảnh',0,[['@anh/balo.jpg','',/balo/i],['lấy cái này','1×balo']]],
['Claude tự thêm khi khách chỉ hỏi',1,[['mua balo','1×balo'],['balo này chống nước không','1×balo'],['có ngăn laptop không','1×balo'],['mắc quá','1×balo'],['tổng bao nhiêu','1×balo',/420\.000/]]],
['Claude trả về rỗng',2,[['mình cần quà cho mẹ','',/./],['bày phòng khách dưới 3 triệu','',/Cả bộ/]]],
['Claude lỗi',3,[['tìm đồ nữ','',/đồ nữ/],['mua balo','1×balo']]]]
http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);fs.readFile(path.join(D,u.replace(/\/$/,'/index.html')),(e,b)=>{r.writeHead(e?404:200,{'content-type':/js$/.test(u)?'text/javascript':/\/$/.test(u)?'text/html':'application/octet-stream'});r.end(b)})}).listen(0,async function(){const b=await chromium.launch(),cong=this.address().port;let dat=0,hong=0
async function ca([ten,ai,buoc]){const x=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await x.newPage(),ra=[ten];p.on('pageerror',e=>{hong++;ra.push('  HỎNG lỗi trang '+e.message)})
 if(ai)await p.addInitScript(k=>{window.claude={use:async q=>q!=='sample'?Promise.reject(Error('không có')):({limits:async()=>({images:true}),json:async()=>{if(k===3)throw{code:'rate_limited'};if(k===2)return{};const l=CH.S.hang.slice(0,4);return{tra_loi:'Mình đã bỏ hết vào giỏ cho bạn rồi nhé.',mon:l.map(h=>({id:h.id,vi:'đẹp'})),gio:l.map(h=>({id:h.id,sl:1})),bo:Object.keys(CH.S.gio),dat:true,xem:l[0].id}}})}},ai)
 try{await p.goto(`http://localhost:${cong}/`);await p.waitForFunction(()=>window.NHIN&&!document.body.classList.contains('dangmo'),null,{timeout:40000})
 for(const[cau,gio,re]of buoc){await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));const n=await p.evaluate(()=>CH.S.chat.length);if(cau[0]==='@')await p.setInputFiles('#anhtim',path.join(D,cau.slice(1)));else{await p.fill('#nhan',cau);await p.click('#nutgui')}
  await p.waitForFunction(n=>CH.S.chat.length>n&&!CH.dangLam&&CH.S.chat.at(-1).v==='n'&&!CH.S.chat.at(-1).go,n,{timeout:60000});await p.waitForTimeout(120);const r=await p.evaluate(()=>({t:CH.S.chat.at(-1).t||'',g:Object.entries(CH.S.gio).map(([k,v])=>v+'×'+k).join()})),loi=[gio!==null&&r.g!==gio&&`giỏ "${r.g}", cần "${gio}"`,!r.t.trim()&&'không trả lời',re&&!re.test(r.t)&&`trả lời "${r.t}"`].filter(Boolean);loi.length?hong++:dat++;if(loi.length||process.argv[2])ra.push(`  ${loi.length?'HỎNG':'đạt '} ${cau}${loi.length?' → '+loi.join('; '):'   '+r.t}`)}}catch(e){hong++;ra.push('  HỎNG '+e.message.split('\n')[0])}
 await x.close();console.log(ra.join('\n'))}
const h=[...CA];await Promise.all([0,1,2].map(async()=>{while(h.length)await ca(h.shift())}));console.log(`\n${dat} đạt, ${hong} hỏng`);await b.close();process.exit(hong?1:0)})
