/* Agent logic: biết loại hàng, soát giỏ, soát shop. Chỉ dùng luật, không cần AI, máy chủ dùng chung.
   Mỗi dòng: ngành | tên chung và tên khác | loại nhỏ và tên khác; loại nhỏ... Khách hỏi loại nhỏ thì chỉ món đúng loại nhỏ đó mới được đưa ra. */
{const BANG=`Phụ kiện|nón,mũ|nón lưỡi trai,mũ lưỡi trai,nón kết,mũ kết,nón phớt;nón bảo hiểm,mũ bảo hiểm,nón fullface,mũ fullface;nón len,mũ len;nón rộng vành,mũ rộng vành,nón cói,mũ cói,nón vành,mũ vành;nón lá;nón bơi,mũ bơi
Quần áo|áo|áo thun,áo phông;áo sơ mi,sơ mi;áo polo;áo khoác,áo gió,áo jacket,áo bomber,khoác bomber;áo hoodie,hoodie,áo nỉ;áo len;áo dài;áo ngực,áo lót,áo con;áo mưa;áo bé,áo em bé,áo cho bé,áo trẻ em;áo bơi;áo giữ nhiệt;áo chống nắng;áo ba lỗ,áo hai dây;áo bóng đá,áo đấu;áo phao,áo cứu sinh;áo vest
Quần áo|quần,quần dài|quần jean,quần bò;quần short,quần đùi,quần cộc;quần legging,legging;quần lót,đồ lót;quần bơi;quần tây,quần âu;quần kaki;quần jogger;quần yếm
Quần áo|váy,đầm|chân váy;váy cưới,đầm cưới;váy ngủ,đầm ngủ
Quần áo|đồ ngủ,đồ bộ,pijama|
Quần áo|đồ bơi,bikini|
Quần áo|vest,bộ vest,com lê|
Quần áo|tất,vớ|
Giày dép|giày|giày thể thao,giày sneaker,sneaker,giày chạy bộ;giày da,giày tây;giày cao gót,cao gót,guốc;giày búp bê;giày đá bóng,giày đá banh;giày leo núi;giày bảo hộ;giày bé,giày trẻ em
Giày dép|bốt,ủng|
Giày dép|dép,dép lê,dép tổ ong|sandal,dép quai hậu
Phụ kiện|kính,kiếng|kính mát,kính râm;kính gọng,kính cận,gọng kính;kính lúp;kính hiển vi;kính thiên văn;kính bơi;kính áp tròng;kính thực tế ảo,kính vr;kính cường lực
Phụ kiện|đồng hồ,đồng hồ đeo tay|đồng hồ thông minh,smartwatch;đồng hồ treo tường;đồng hồ báo thức
Phụ kiện|thắt lưng,dây nịt|
Phụ kiện|ví,bóp|
Phụ kiện|túi,túi xách,giỏ xách|túi ngủ;túi trống,túi du lịch;túi giữ nhiệt;túi rác;túi chống sốc
Phụ kiện|ba lô,balo,cặp sách,cặp|
Phụ kiện|vali|
Phụ kiện|khăn choàng,khăn quàng|
Đồ nhà|khăn tắm,khăn mặt|
Phụ kiện|cà vạt|
Phụ kiện|găng tay,bao tay|
Trang sức|dây chuyền,vòng cổ|vòng cổ thú cưng,vòng cổ chó,vòng cổ mèo
Trang sức|nhẫn|
Trang sức|bông tai,khuyên tai,hoa tai|
Trang sức|vòng tay,lắc tay|
Phụ kiện|ô dù,ô gấp,ô che,cây dù,dù che|
Điện tử|điện thoại,smartphone,iphone,điện thoại di động|ốp lưng điện thoại,ốp lưng,ốp điện thoại,bao da điện thoại;giá đỡ điện thoại;sim điện thoại,sim số;miếng dán màn hình,dán màn hình
Điện tử|máy tính bảng,ipad,tablet|
Điện tử|laptop,máy tính xách tay,macbook|
Điện tử|máy tính,máy tính bàn|máy tính cầm tay,máy tính casio
Điện tử|màn hình,màn hình máy tính|
Điện tử|bàn phím|
Điện tử|chuột máy tính,chuột không dây,chuột gaming|
Điện tử|tai nghe|tai nghe chụp tai;tai nghe nhét tai,tai nghe không dây,airpods
Điện tử|loa,loa bluetooth|
Điện tử|máy ảnh,camera|
Điện tử|sạc dự phòng,pin dự phòng|
Điện tử|cáp sạc,dây sạc|
Điện tử|củ sạc,cục sạc,đầu sạc|
Điện tử|tivi,ti vi|
Điện tử|tay cầm chơi game|
Điện tử|máy chơi game|
Đồ điện nhà|quạt,quạt máy|
Đồ điện nhà|nồi cơm điện|
Đồ điện nhà|nồi chiên không dầu|
Đồ điện nhà|ấm siêu tốc,ấm đun|
Đồ điện nhà|máy xay|
Đồ điện nhà|máy pha cà phê|
Đồ điện nhà|lò vi sóng|
Đồ điện nhà|tủ lạnh|
Đồ điện nhà|máy giặt|
Đồ điện nhà|máy lạnh,điều hoà,điều hòa|
Đồ điện nhà|máy lọc nước|
Đồ điện nhà|bàn ủi,bàn là|
Đồ điện nhà|máy hút bụi|
Đồ điện nhà|máy sấy tóc|
Đồ điện nhà|máy massage|
Đồ nhà|đèn|đèn bàn;đèn đứng,đèn cây,đèn đọc sách;đèn trần,đèn chùm;đèn pin;đèn ngủ;đèn led;đèn xe,đèn pha
Đồ nhà|ghế|ghế bành;ghế massage;ghế gaming;ghế văn phòng,ghế xoay;ghế đẩu;ghế ăn dặm;ghế ô tô cho bé
Đồ nhà|sofa,ghế sofa|giường sofa,sofa giường
Đồ nhà|bàn làm việc,bàn học,bàn ăn,bàn trà|bàn chải đánh răng,bàn chải;bàn cờ
Đồ nhà|giường|
Đồ nhà|tủ,tủ quần áo,tủ gỗ|
Đồ nhà|kệ,kệ sách,giá sách|
Đồ nhà|gương|
Đồ nhà|thảm|thảm tập yoga,thảm yoga
Đồ nhà|gối|gối ôm;gối cổ
Đồ nhà|chăn,mền|
Đồ nhà|rèm,rèm cửa|
Đồ nhà|nến,nến thơm,đèn cầy|
Đồ nhà|bình hoa,lọ hoa|
Đồ nhà|tranh treo tường|
Cây hoa|chậu cây,cây cảnh,sen đá|xương rồng
Cây hoa|hoa tươi,bó hoa|
Đồ bếp|cốc,cốc sứ,ly sứ|
Đồ bếp|ly thuỷ tinh,ly thủy tinh|
Đồ bếp|bình nước,bình giữ nhiệt|bình sữa;bình tưới;bình gas;bình xịt
Đồ bếp|tô,bát,chén,tô bát|
Đồ bếp|đĩa|
Đồ bếp|nồi|
Đồ bếp|chảo|
Đồ bếp|dao|
Đồ bếp|thớt|
Đồ bếp|hộp đựng,hộp cơm|
Đồ uống|cà phê,cafe,cà phê sữa đá|latte,cà phê latte;bạc xỉu;cappuccino,capuchino;americano;espresso
Đồ uống|trà|trà sữa;trà chanh,trà đen chanh;trà đào;trà vải;trà gừng;trà ô long
Đồ uống|matcha|
Đồ uống|cacao,ca cao,sôcôla nóng|
Đồ uống|sinh tố|
Đồ uống|nước ép,nước cam|nước ép táo;nước ép dứa,nước ép thơm;nước ép cà rốt;nước ép dưa hấu
Đồ uống|nước ngọt,coca,pepsi|
Đồ uống|nước suối,nước lọc|
Đồ uống|nước dừa|
Đồ uống|nước mía|
Đồ uống|bia|
Đồ uống|rượu,rượu vang|
Đồ ăn|bánh mì|
Đồ ăn|phở|
Đồ ăn|bún mì,bún,mì|
Đồ ăn|cơm|
Đồ ăn|gỏi cuốn|
Đồ ăn|pizza|
Đồ ăn|burger,hamburger|
Đồ ăn|gà rán|
Đồ ăn|khoai tây chiên|
Đồ ăn|sushi|
Đồ ăn|lẩu|
Đồ ăn|salad|
Đồ ăn|trứng|
Đồ ăn|bánh kem,bánh sinh nhật|
Đồ ăn|bánh ngọt|
Đồ ăn|bánh quy|
Đồ ăn|kem ly,cây kem,kem|kem dưỡng da,kem dưỡng;kem chống nắng;kem đánh răng;kem nền
Đồ ăn|sôcôla,socola|
Đồ ăn|kẹo|
Đồ ăn|trái cây,hoa quả|
Đồ ăn|rau củ|
Đồ ăn|thịt|
Đồ ăn|cá hải sản,hải sản|
Đồ ăn|gạo|
Đồ ăn|mật ong|
Đồ ăn|hạt khô,hạt điều|
Mỹ phẩm|son môi,son|son dưỡng
Mỹ phẩm|nước hoa|
Mỹ phẩm|sơn móng tay|
Mỹ phẩm|phấn trang điểm,phấn má|
Mỹ phẩm|dầu gội|
Mỹ phẩm|sữa rửa mặt|
Mỹ phẩm|xà phòng,xà bông|
Đồ chơi|gấu bông,thú bông|
Đồ chơi|búp bê|
Đồ chơi|xe đồ chơi,xe mô hình,ô tô đồ chơi|
Đồ chơi|tàu đồ chơi,tàu hoả gỗ,tàu hỏa gỗ|
Đồ chơi|đồ chơi xếp hình,lego,xếp hình|
Đồ mẹ bé|xe đẩy em bé,xe đẩy|
Đồ mẹ bé|tã,bỉm|
Đồ mẹ bé|sữa bột|
Sách, văn phòng|sách|sách nói
Sách, văn phòng|vở sổ tay,sổ tay,vở|
Sách, văn phòng|bút,bút bi,bút chì|
Đồ xe|xe đạp|
Đồ xe|xe máy|
Đồ xe|ô tô|
Đồ xe|lốp xe,vỏ xe|
Thể thao|bóng đá,quả bóng|
Thể thao|vợt cầu lông|
Thể thao|tạ tay|
Thể thao|lều,lều trại|
Nhạc cụ|đàn guitar,guitar|
Nhạc cụ|đàn piano,piano|
Thú cưng|thức ăn cho thú cưng,thức ăn cho mèo,thức ăn cho chó,hạt cho mèo,hạt cho chó|
Dụng cụ|búa đồ nghề,búa,đồ nghề|
Dụng cụ|máy khoan|`
const bo=s=>String(s).normalize('NFC').split('').map(c=>c.normalize('NFD')[0].toLowerCase().replace('đ','d')).join(''),sach=s=>String(s??'').normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
const LOAI={},TEN=[]
for(const d of BANG.split('\n')){const[nganh,cha,con]=d.split('|'),c=cha.split(','),k=c[0];LOAI[k]={ten:k,nganh,cha:''};for(const t of c)TEN.push({t,k});for(const z of con?con.split(';'):[]){const q=z.split(',');LOAI[q[0]]={ten:q[0],nganh:/thú cưng|chó|mèo/.test(q[0])?'Thú cưng':q[0]==='đồng hồ thông minh'?'Điện tử':q[0]==='đồng hồ treo tường'?'Đồ nhà':q[0]==='bình sữa'?'Đồ mẹ bé':/yoga/.test(q[0])?'Thể thao':/^kem (dưỡng|chống|đánh|nền)|^bàn chải/.test(q[0])?'Mỹ phẩm':/bảo hiểm|đèn xe/.test(q[0])?'Đồ xe':nganh,cha:/^(bàn chải|bàn cờ|kem|bình (sữa|tưới|gas|xịt)|ốp|giá đỡ|sim|miếng|vòng cổ thú|thảm tập|túi (rác|ngủ|giữ|chống))/.test(q[0])?'':k};for(const t of q)TEN.push({t,k:q[0]})}}
for(const x of TEN){x.b=bo(x.t);x.n=x.t.length}TEN.sort((a,b)=>b.n-a.n)
/* loại hàng đầu tiên nhắc tới trong câu. Câu gõ có dấu thì phải trùng dấu, câu không dấu thì chỉ nhận tên dài. */
function tim(cau){const s=' '+sach(cau)+' ',dau=/[^\x00-\x7f]/.test(s);let a=null;for(const x of TEN){const q=dau?x.t:x.b;if(!dau&&!x.t.includes(' ')&&x.t!==x.b)continue;const i=s.indexOf(' '+q+' ');if(i>=0&&!(x.t==='tất'&&s.startsWith(' tất cả',i))&&(!a||i<a.i||i===a.i&&x.n>a.n))a={i,n:q.length,k:x.k}}return a&&{...LOAI[a.k],i:a.i,sau:s.slice(a.i+a.n+1).trim(),truoc:s.slice(0,a.i).trim()}}
const nho=new Map;function cua(h){const k=h.id+'|'+h.ten+'|'+(h.goi||[]);if(!nho.has(k)){let r=tim(h.ten);if(h.loai==='Trẻ em'&&r?.ten==='áo thun')r=LOAI['áo bé'];r??=(h.goi||[]).map(tim).find(Boolean)??null;nho.set(k,r)}return nho.get(k)}
/* món h có đúng loại khách hỏi không. Món không rõ loại thì tìm tên loại trong mô tả của món. */
const TENCUA=k=>TEN.filter(x=>x.k===k).map(x=>x.t)
function hop(h,l){const c=cua(h);if(c&&(c.ten===l.ten||c.cha===l.ten))return true;const s=' '+sach([h.ten,...h.goi||[],...c?[]:[h.mo,h.loai,...h.tt||[]]].join(' '))+' ';return TENCUA(l.ten).some(t=>s.includes(' '+t+' '))}
/* khách đang hỏi mua đúng một loại hàng, không phải kể chuyện có nhắc tới món đó */
const DAU=/^(?:(?:mình|tôi|tui|em|anh|chị|cho|bán|có|cần|muốn|mua|tìm|kiếm|lấy|đặt|gọi|thêm|xem|hỏi|shop|ơi|ở đây|ạ|ad|bạn|với|một|hai|ba|vài|mấy|\d+|cái|chiếc|đôi|bộ|cây|ly|cốc|chai|con|quyển|cuốn|món|loại|mẫu|còn|không|toi|minh|can|muon|tim|lay|co|ban|cai|chiec|doi|mot|dat|goi|them)\s*)*$/u,CHUYEN=/^(của (mình|tôi|em|con)|bị|đang|hay|hết|hư|hỏng|vỡ|rớt|cũ|mình|này|đó|ở nhà|nhà|bạc màu)(?!\p{L})/u
function hoi(cau){if(String(cau).length>110)return null;const l=tim(cau);return l&&DAU.test(l.truoc)&&!CHUYEN.test(l.sau)?l:null}
/* shop không bán loại khách hỏi: nói thẳng là chưa có, kèm món cùng họ nếu có, để khách tự quyết */
function thieu(hang,cau){const l=typeof cau==='string'?hoi(cau):cau;if(!l||hang.some(h=>hop(h,l)))return null;const ho=l.cha||l.ten,gan=l.cha?hang.filter(h=>{const c=cua(h);return c&&(c.ten===ho||c.cha===ho)}).slice(0,3):[]
 return{loai:l,gan,t:`Shop chưa có ${l.ten}.${gan.length?` Chỉ có ${ho} khác loại: ${gan.slice(0,2).map(h=>h.ten).join(', ')}.`:''} Mình đã ghi lại cho chủ shop.`}}
/* tên món trùng trong câu có thật là món đó không: "nón bảo hiểm" không phải "nón lưỡi trai" */
function dung(h,cau,i){const s=sach(cau),dau=/[^\x00-\x7f]/.test(s),doan=bo(String(cau)).slice(i),x=TEN.find(x=>x.b.includes(' ')&&(doan===x.b||doan.startsWith(x.b)&&!/[a-z0-9]/.test(doan[x.b.length]))&&(!dau||String(cau).normalize('NFC').toLowerCase().slice(i).startsWith(x.t)));return!x||hop(h,LOAI[x.k])}
/* gộp món trùng: cùng món, cùng phân loại, size và ghi chú thì cộng số lượng */
const gop=ds=>{const m=new Map;for(const x of ds){const k=[x.id,x.pl||'',x.size||'',x.ghi||''].join('~'),c=m.get(k);c?c.sl+=x.sl:m.set(k,{...x})}return[...m.values()]}
/* soát giỏ trước khi đặt. Trả về câu cần khách biết, rỗng là ổn */
function soatGio(ds,ton={}){const o=[],n={};for(const m of ds)n[m.id]=(n[m.id]||0)+m.sl;for(const m of ds.filter((x,i)=>ds.findIndex(y=>y.id===x.id)===i)){const c=ton[m.id];if(c===0)o.push(`${m.h.ten} vừa hết hàng, bạn bỏ ra giúp mình.`);else if(c>0&&n[m.id]>c)o.push(`${m.h.ten} chỉ còn ${c}, giỏ đang có ${n[m.id]}.`)}for(const m of ds)if(!(m.gia>0))o.push(`${m.h.ten} chưa có giá, shop cần xem lại.`);return o}
/* ngành shop khai so với hàng đang bày */
/* tên ngành chủ shop hay ghi */
const GOI=[['noi that|gom|gia dung|trang tri nha',['Đồ nhà']],['thoi trang',['Quần áo','Phụ kiện']],['dien may|cong nghe|phu kien dien thoai',['Điện tử']],['quan nuoc|cafe|coffee',['Đồ uống']],['me va be|me be',['Trẻ em']]].map(([r,n])=>[RegExp(`(^| )(${r})( |$)`),n])
const nganhCua=t=>{const o=new Set,s=String(t||'').split(/,| và |;|\/|\.|&/);const kd=String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ');for(const[r,n]of GOI)if(r.test(kd))n.forEach(x=>o.add(x));for(const x of s){const l=tim(x);if(l)o.add(l.nganh);for(const n of new Set(Object.values(LOAI).map(l=>l.nganh)))if((' '+sach(x)+' ').includes(' '+sach(n)+' '))o.add(n)}return[...o]}
const dungNganh=(h,ng)=>{const c=cua(h);return!c||ng.includes(c.nganh)||ng.includes(h.loai)}
function soatShop(s){const o=[],ng=nganhCua((s.cau||'')+', '+(s.ten||'')),lac=ng.length?s.hang.filter(h=>!dungNganh(h,ng)):[]
 if(lac.length)o.push({k:'nganh',ids:lac.map(h=>h.id),t:`Shop ghi là bán ${ng.join(', ').toLowerCase()} nhưng kệ có ${lac.length} món ngành khác, như ${lac.slice(0,3).map(h=>h.ten).join(', ')}`})
 for(const h of s.hang){if(h.giacu&&h.giacu<=h.gia)o.push({k:'giacu',ids:[h.id],t:`${h.ten}: giá gạch ngang phải cao hơn giá bán`});const c=cua(h),an=c&&['Đồ uống','Đồ ăn'].includes(c.nganh);if(h.gia>0&&(h.gia<1000||h.gia>5e8||an&&h.gia>3e6))o.push({k:'gia',ids:[h.id],t:`${h.ten}: giá ${h.gia.toLocaleString('vi-VN')}đ có vẻ sai`})}return o}
const GIU=new Set(['admin','www','api','app','mail','shop','chot','cdn','static','login','root','test','support','help','thong-tin','duyet','tu'])
window.LOGIC={LOAI,tim,cua,hop,hoi,thieu,dung,gop,soatGio,soatShop,nganhCua,dungNganh,GIU}}
