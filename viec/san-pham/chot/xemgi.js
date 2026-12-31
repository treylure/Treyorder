/* Lướt xem: clip dọc và bài viết cho khách. Clip vẽ tại chỗ từ ảnh và giá thật của món nên giá đổi là clip đổi theo, không tải tệp video nặng.
   Chủ shop đăng clip và bài của mình lên cùng chỗ này. Không có lượt xem hay lượt thích ảo. */
{const phu=(g,i,x,y,w,h,z=1,dx=0,dy=0)=>{const t=Math.max(w/i.naturalWidth,h/i.naturalHeight)*z,a=i.naturalWidth*t,b=i.naturalHeight*t;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(i,x+(w-a)/2+dx*(a-w)/2,y+(h-b)/2+dy*(b-h)/2,a,b);g.restore()}
function dongChu(g,t,w){const o=[''];for(const x of t.split(' ')){const n=(o.at(-1)+' '+x).trim();if(g.measureText(n).width>w&&o.at(-1))o.push(x);else o[o.length-1]=n}return o}
/* viết chữ vừa khung, từng dòng trồi lên theo p từ 0 đến 1 */
function viet(g,t,x,y,w,co,mau,p=1,day){let l;do{g.font=`700 ${co}px "Be Vietnam Pro"`;l=dongChu(g,t,w);co-=4}while((l.length>3||l.some(d=>g.measureText(d).width>w))&&co>30);const h=co*1.28;if(day)y-=h*l.length;g.fillStyle=mau;g.textBaseline='top';l.forEach((d,i)=>{const q=Math.min(1,Math.max(0,p*2.2-i*.35)),e=1-(1-q)**3;g.save();g.beginPath();g.rect(x-10,y+i*h-co*.2,w+20,h*1.16);g.clip();g.fillText(d,x,y+i*h+(1-e)*h*1.2);g.restore()});return y+h*l.length}
/* clip của chủ shop: năm cảnh, mỗi cảnh một dòng chữ */
const DAI=2.6
function khung(g,d,t){const W=720,H=1280,n=Math.min(4,t/DAI|0),q=(t-n*DAI)/DAI,p=Math.min(1,q*2.4),e=1-(1-p)**3,V='#ffb01f';g.clearRect(0,0,W,H)
 if(n===0){phu(g,d.anh,0,0,W,H,1.05+q*.16);const l=g.createLinearGradient(0,560,0,H);l.addColorStop(0,'#0000');l.addColorStop(1,'#000d');g.fillStyle=l;g.fillRect(0,560,W,720);viet(g,d.c[0],48,1130,624,104,'#fff',p,1)}
 if(n===1){g.fillStyle=d.mau;g.fillRect(0,0,W,H);viet(g,d.c[1],48,110,624,84,'#fff',p);g.save();g.translate(W/2,850+(1-e)*600);g.rotate((-4+q*3)*Math.PI/180);phu(g,d.anh,-290,-330,580,660,1.04+q*.08);g.restore()}
 if(n===2){phu(g,d.anh,0,0,W,H,2-q*.25,-.35+q*.6,-.15);g.fillStyle=V;g.fillRect(0,850,W*e,250);viet(g,d.c[2],48,882,624,74,'#231700',p)}
 if(n===3){g.fillStyle=V;g.fillRect(0,0,W,H);phu(g,d.anh,0,0,W,720*e,1.02+q*.08);const y=viet(g,d.c[3]||d.c[2],48,770,624,60,'#231700',p);if(d.gia)viet(g,d.gia,48,Math.max(y+20,980),624,118,'#231700',p)}
 if(n===4){g.fillStyle=d.mau;g.fillRect(0,0,W,H);phu(g,d.anh,110,150,500,560,1.02+q*.06);viet(g,d.c[4],48,790,624,88,'#fff',p);viet(g,d.shop,48,1110,624,54,V,p)}
 const b=q<.09?1-q/.09:0;if(b&&n){g.fillStyle=n%2?V:'#fff';g.fillRect(0,0,W,H*b)}}
function moAm(){try{const a=new AudioContext;a.resume();return a}catch{return null}}
/* nhạc tự tạo: trống nhẹ và bốn hợp âm. k đổi giai điệu, nhịp giữ 112 để khớp chỗ cắt cảnh */
const HOA=[[[220,277,330],[185,220,277],[147,185,220],[165,208,247]],[[196,247,294],[165,196,247],[131,165,196],[147,185,220]],[[175,220,262],[147,175,220],[196,233,294],[131,165,196]]]
function nhac(a,ra,giay,k=0,tu=0){const t0=a.currentTime+.05-tu,b=60/112,bat=(t,f,d,v,k='triangle',f2)=>{if(t<a.currentTime)return;const o=a.createOscillator(),g=a.createGain();o.type=k;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(ra);o.start(t);o.stop(t+d)},H=HOA[k%HOA.length];for(let i=0;i*b<giay-.4;i++){const t=t0+i*b,h=H[(i/4|0)%4];bat(t,140,.22,.5,'sine',42);bat(t+b/2,h[(i+k)%3]*2,.3,.13);bat(t,h[0]/2,.42,.2);if(i%2)bat(t,h[2]*2,.35,.1)}}
window.CLIP={phu,viet,khung,moAm,nhac,DAI}

const{$,esc,tien,M,src,nho,TAY}=CH,S=()=>CH.S,MC=window.MAYCHU,SAN=window.SAN,it=matchMedia('(prefers-reduced-motion:reduce)').matches,o=$('luot'),W=540,H=960,B=60/112,KL='chot-luu-xem'
const giam=x=>1-(1-Math.max(0,Math.min(1,x)))**3,thuong=t=>t[0].toLowerCase()+t.slice(1),MAU_=[['#0d5a44','#ffb01f'],['#8a2d18','#ffd9b0'],['#143a66','#ffd166'],['#562a63','#ffc9e6'],['#3d3a12','#f4e285']]
let luuDs=(()=>{try{const x=JSON.parse(localStorage.getItem(KL));return Array.isArray(x)?x:[]}catch{return[]}})()
const luuLai=()=>{try{localStorage.setItem(KL,JSON.stringify(luuDs.slice(0,200)))}catch{}}
/* mỗi ngày một thứ tự khác, trong ngày thì giữ nguyên */
const ngay=()=>Math.floor((Date.now()+7*36e5)/864e5),boc=(l,k=0)=>{let h=ngay()*7919+k*104729+1;const r=()=>(h=h*48271%2147483647)/2147483647;r();const a=[...l];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const mauCua=id=>MAU_[[...id].reduce((a,c)=>a*31+c.charCodeAt()>>>0,7)%MAU_.length],conHang=h=>S().ton[h.id]!==0
/* ---------- các kiểu clip ---------- */
const nen=(g,m)=>{g.fillStyle=m;g.fillRect(0,0,W,H)},toi=(g,y=560,a='#000c')=>{const l=g.createLinearGradient(0,y,0,H);l.addColorStop(0,'#0000');l.addColorStop(1,a);g.fillStyle=l;g.fillRect(0,y,W,H-y)}
const DIP=[['Phối đồ đi cà phê cho nam','Đi cà phê, mặc vầy là gọn'],['Phối đồ đi biển cho nữ','Đi biển cuối tuần mặc gì'],['Phối đồ đi làm cho nam','Sáng đi làm khỏi đứng lựa đồ'],['Phối đồ đi chơi phố cho nữ','Dạo phố, chụp hình vẫn đẹp'],['Phối đồ đi tiệc cho nữ','Tối nay có tiệc'],['Bày phòng khách','Phòng khách trống, bắt đầu từ đây']]
/* bộ đồ: cảnh mở, từng món theo nhịp, cuối cùng xếp đủ bộ và tổng tiền */
function clipBo([cau,ten],k){const sh={...window.SHOP,ten:S().ten,hang:S().hang,ton:S().ton,day:[]},x=NAO.hieu(cau),a=(NAO.dungBo(sh,cau,x,NAO.loc(sh,cau,x).filter(conHang))[0]||[]).slice(0,4);if(a.length<2)return
 const n=a.length,m=mauCua(cau),tong=a.reduce((t,h)=>t+h.gia,0);return{nen:m[0],id:'bo-'+k,k:'bo',ten,cau,mon:a.map(h=>h.id),anh:a.map(src),giay:B*(4+n*2+7),ve(g,I,t){const c=t/B
  if(c<4){const q=c/4;nen(g,m[0]);viet(g,ten,36,70,468,72,'#fff',q*2.4);g.save();g.translate(W/2,660+(1-giam(q*3))*500);g.rotate((-5+q*4)*Math.PI/180);phu(g,I[0],-205,-255,410,510,1.04+q*.1);g.restore()}
  else if(c<4+n*2){const i=(c-4)/2|0,q=(c-4-i*2)/2,e=giam(q*3.4);if(i)phu(g,I[i-1],0,0,W,H,1.12);else nen(g,m[0]);i%2?phu(g,I[i],0,H*(1-e),W,H,1.03+q*.09):phu(g,I[i],W*(1-e),0,W,H,1.03+q*.09);toi(g);viet(g,a[i].ten,36,905,468,58,'#fff',q*3,1)}
  else{const c2=c-4-n*2,hg=n>2?2:1,w=(W-108)/2,h=n>2?270:420;nen(g,m[0]);a.forEach((_,i)=>{const e=giam((c2-i*.5)*1.5);if(e>0)phu(g,I[i],36+(i%2)*(w+36),60+(i/2|0)*(h+28)+(1-e)*80,n===3&&i===2?W-72:w,h*e,1.03)});viet(g,'Cả bộ',36,n>2?690:590,468,46,m[1],(c2-1.5)*.7);viet(g,tien(tong),36,n>2?745:645,468,84,'#fff',(c2-1.8)*.7)}}}}
/* một món nhiều màu: đổi màu đúng nhịp */
function clipMau(h){const v=h.pl.ds.filter(x=>x.anh).slice(0,5),m=mauCua(h.id);if(v.length<2||new Set(v.map(x=>x.anh)).size<2)return;return{nen:m[0],id:'mau-'+h.id,k:'mau',ten:`${h.ten}, chọn màu nào?`,mon:[h.id],anh:v.map(x=>x.anh),giay:B*(v.length*4+6),ve(g,I,t){const c=t/B,n=v.length
  if(c<n*4){const i=c/2|0,j=i%n,q=c/2-i,e=giam(q*2.6);phu(g,I[(j+n-1)%n],0,0,W,H,1.1);g.save();g.beginPath();g.arc(W/2,H*.46,e*1100,0,7);g.clip();phu(g,I[j],0,0,W,H,1.02+q*.08);g.restore();toi(g);viet(g,v[j].ten,36,905,468,84,'#fff',q*3,1)}
  else{const q=c-n*4;nen(g,m[0]);viet(g,`${n} màu, một giá`.replace('một giá',v.some(x=>x.gia&&x.gia!==h.gia)?'xem giá từng màu':'một giá'),36,70,468,70,'#fff',q*.6);v.forEach((_,i)=>{const e=giam(q*1.2-i*.3),w=(W-72-(n-1)*12)/n;phu(g,I[i],36+i*(w+12),340+(1-e)*640,w,520,1.05)})}}}}
/* soi gần một món: ba thông tin thật, mỗi cái một góc máy */
function clipSoi(h){const l=(h.tt||[]).filter(x=>x.length<46).slice(0,3),m=mauCua(h.id);if(l.length<2||S().giu)return;const n=l.length;return{nen:m[0],id:'soi-'+h.id,k:'soi',ten:`Soi gần ${thuong(h.ten)}`,mon:[h.id],anh:[src(h)],giay:B*(4+n*4+5),ve(g,I,t){const c=t/B
  if(c<4){const q=c/4;phu(g,I[0],0,0,W,H,1.45-giam(q)*.4);toi(g,500);viet(g,h.ten,36,905,468,70,'#fff',q*2.4,1)}
  else if(c<4+n*4){const i=(c-4)/4|0,q=(c-4-i*4)/4,G=[[-.28,-.25],[.28,.1],[0,.3]][i];phu(g,I[0],0,0,W,H,1.62-q*.16,G[0]+q*.2*(i%2?-1:1),G[1]);g.fillStyle=m[i%2?1:0];const e=giam(q*3.5);g.fillRect(i%2?W-W*e:0,640,W*e,210);viet(g,l[i],36,672,468,52,i%2?'#1c1f1e':'#fff',(q-.16)*3.4)}
  else{const q=(c-4-n*4)/5;nen(g,m[0]);phu(g,I[0],36,60,468,560*giam(q*3),1.02+q*.07);viet(g,h.ten,36,660,468,50,'#fff',q*2.4);viet(g,tien(h.gia),36,800,468,84,m[1],q*2)}}}}
/* đoán món nào đắt hơn, hoặc chọn một trong hai. Khách bấm vào hình để trả lời */
function clipHai(a,b,kieu){const doan=kieu==='gia',m=mauCua(a.id+b.id);return{nen:m[0],id:`hai-${a.id}-${b.id}`,k:'hai',doan,ten:doan?'Món nào mắc hơn?':'Chọn một ly thôi',mon:[a.id,b.id],hai:[a,b],anh:[src(a),src(b)],giay:B*16,ve(g,I,t,c){const q=c.chon==null?0:giam((t-c.luc)*2.4),nh=1+Math.sin(t/B*Math.PI)*.012;nen(g,m[0])
  for(const i of[0,1]){const y=i?H/2+4:0,mo=c.chon!=null&&(doan?i!==c.kq:i!==c.chon);phu(g,I[i],0,y,W,H/2-4,1.06*nh,0,0);const l=g.createLinearGradient(0,y+220,0,y+H/2);l.addColorStop(0,'#0000');l.addColorStop(1,'#000c');g.fillStyle=l;g.fillRect(0,y+220,W,H/2-224);if(mo){g.fillStyle=`rgba(0,0,0,${.5*q})`;g.fillRect(0,y,W,H/2-4)}viet(g,[a,b][i].ten,30,y+H/2-(q&&doan?100:i||c.chon!=null?26:72),470,40,'#fff',1,1);if(q&&doan)viet(g,tien([a,b][i].gia),30,y+H/2-96,470,68,i===c.kq?'#ffb01f':'#fff',q)}
  if(c.chon==null){g.fillStyle=m[0];g.beginPath();g.roundRect(70,H/2-48,400,96,48);g.fill();g.font='700 42px "Be Vietnam Pro"';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(this.ten,W/2,H/2+2,370);g.textAlign='left'}}}}
const vaoClip=x=>({...x,ve(g,I,t){g.save();g.scale(W/720,H/1280);khung(g,{...x.d,anh:I[0]},Math.min(t,DAI*5-.01));g.restore()}})
/* bài và clip chủ shop đăng */
function baiShop(){const s=S(),l=[];const vao=(bv,ten,mau,p,sh)=>{for(const x of bv||[]){const h=M(p+x.mon);if(h)l.push(x.k==='v'?vaoClip({id:'s-'+p+x.id,goc:x.id,k:'shop',sh,shop:ten,ten:x.c[0]||h.ten,mon:[h.id],anh:[src(h)],giay:DAI*5,d:{c:[...x.c,'','','','',''].slice(0,5),gia:tien(h.gia),shop:ten,mau:mau||'#0d5a44'}}):{id:'s-'+p+x.id,goc:x.id,k:'bai',sh,shop:ten,td:x.td||h.ten,anh:src(h),doan:[{p:x.td&&x.td.length<90&&x.chu.startsWith(x.td)&&x.chu.slice(x.td.length).trim()||x.chu,mon:[h.id]}]})}}
 if(MC||s.tai==='shop')vao(s.bv,s.ten,s.mau,'',MC?MC.id:'shop');else if(SAN)for(const q of SAN.shops)vao(q.bv,q.ten,q.mau,q.id+'__',q.id);else{const n=WEB.nap();if(n&&!n.an)vao(n.bv,n.ten,n.mau,'','shop')}return l}
let kho_=null,khoa_='';function kho(){const s=S(),k=[ngay(),s.tai,JSON.stringify([s.bv||0,s.tai==='san'&&!MC?WEB.nap()?.bv||0:0]),s.hang.map(h=>h.id+h.gia+(s.ton[h.id]===0?'x':'')).join()].join('|');if(k===khoa_)return kho_;khoa_=k
 const co=s.hang.filter(h=>conHang(h)&&h.gia>0),bs=baiShop(),bo=DIP.map(clipBo).filter(Boolean),mau=co.filter(h=>h.pl).map(clipMau).filter(Boolean),soi=co.map(clipSoi).filter(Boolean),hai=[],uong=boc(co.filter(h=>h.loai==='Đồ uống'),3),do_=boc(co.filter(h=>h.loai!=='Đồ uống'),4),da=new Set
 for(const a of do_){if(da.has(a.id)||hai.length>=5)continue;const b=do_.find(x=>x!==a&&!da.has(x.id)&&x.gia!==a.gia&&Math.max(a.gia,x.gia)/Math.min(a.gia,x.gia)<2.2);if(b){da.add(a.id);da.add(b.id);hai.push(clipHai(a,b,'gia'))}}
 if(uong.length>1&&uong[0].ten!==uong[1].ten)hai.splice(1,0,clipHai(uong[0],uong[1],'chon'))
 const cot=[boc(bo,1),hai,boc(mau,2),boc(soi,5).slice(0,6)],xen=[];for(let i=0;cot.some(c=>c[i]);i++)for(const c of cot)if(c[i])xen.push(c[i])
 return kho_={clip:[...bs.filter(x=>x.k==='shop'),...xen],het:[...bs.filter(x=>x.k==='shop'),...bo,...mau,...soi],bai:[...bs.filter(x=>x.k==='bai'),...boc(BAI,6).filter(b=>b.doan.some(d=>monBai(d).length))]}}
/* ---------- bài viết của Chốt ---------- */
const BAI=[
{id:'b-it-do',td:'Ít đồ mà ngày nào cũng khác',anh:'anh/khoac.jpg',mo:'Không cần mua nhiều. Cần mua món nào cũng ghép được với món kia.',doan:[
 {h:'Bắt đầu từ một áo trơn',p:'Áo thun trắng hay đen, không hình, không chữ. Nó đi được với gần như mọi cái quần bạn đang có, nên mua một mà mặc được nhiều bộ.',re:/áo thun(?!.*bé)/i},
 {h:'Quần chọn màu đất',p:'Nâu, rêu, be, xanh đen. Mấy màu này không chỏi nhau, sáng vội vơ cái nào cũng được.',re:/quần kaki|quần tây|quần jean/i},
 {h:'Một món làm điểm nhấn',p:'Chỉ một thôi. Áo khoác màu nổi, hay cái nón, hay đôi giày lạ. Hai món nổi cùng lúc thì mắt người ta không biết nhìn vào đâu.',re:/khoác|giày|nón/i},
 {h:'Thử đếm trước khi mua',p:'Đứng trước món muốn mua, kể ra ba bộ mặc được với đồ ở nhà. Kể không đủ ba thì khoan mua.'}],hoi:'Phối một bộ đi chơi'},
{id:'b-size',td:'Mua áo quần qua mạng cho khỏi phải đổi size',anh:'anh/ao.jpg',mo:'Đừng đo người. Đo cái áo bạn đang mặc vừa nhất.',doan:[
 {h:'Trải áo ra bàn',p:'Vuốt phẳng, cài hết nút. Đo ngang từ nách này sang nách kia, rồi đo từ cổ áo xuống lai. Ghi lại hai số đó, lần sau mua khỏi đo nữa.',re:/^áo(?!.*bé)/i},
 {h:'Quần thì đo lưng và dài ống',p:'Đo ngang lưng quần rồi nhân đôi. Dài ống đo từ đáy quần xuống lai. Quần lưng thun thì chừa rộng hơn một chút cũng không sao.',re:/^quần/i},
 {h:'Lưng chừng giữa hai size',p:'Áo khoác lấy size lớn để còn mặc áo bên trong. Áo thun thích ôm thì lấy size nhỏ, thích rộng thì lấy lớn. Vải không co giãn thì nên lấy lớn.',re:/khoác|váy/i},
 {h:'Hỏi shop đúng một câu',p:'Đừng hỏi "em 50 ký mặc size gì". Hỏi "size M ngang ngực bao nhiêu phân", rồi so với số bạn vừa đo.'}]},
{id:'b-tro',td:'Phòng trọ nhỏ nên mua gì trước',anh:'anh/phong.jpg',mo:'Đèn trước, ghế sau, đồ trang trí cuối cùng.',doan:[
 {h:'Đèn vàng đặt thấp',p:'Phòng trọ thường chỉ có một bóng trắng giữa trần nên nhìn lạnh. Thêm một đèn đứng ánh vàng ở góc, tối tắt đèn trần đi là phòng khác hẳn.',re:/đèn/i},
 {h:'Đo cửa trước khi mua ghế',p:'Đo cửa phòng, cầu thang và chỗ định đặt. Chừa lối đi khoảng 60 phân để không phải lách người. Nhiều người mua ghế vừa phòng mà không lọt cửa.',re:/ghế|sofa/i},
 {h:'Một chậu cây dễ sống',p:'Sen đá, xương rồng chịu được bỏ quên vài ngày. Đặt gần cửa sổ, tưới ít. Cây hay chết vì tưới nhiều hơn là vì khát.',re:/sen đá|xương rồng|chậu/i},
 {h:'Chừa trống một góc',p:'Phòng nhỏ mà chỗ nào cũng có đồ thì càng chật. Để trống một mảng tường hoặc một góc sàn, phòng sẽ thoáng hơn.'}],hoi:'Bày phòng khách'},
{id:'b-uong',td:'Sáng, trưa, chiều, tối nên uống gì',anh:'anh/matcha.jpg',mo:'Cùng một ly mà uống sai giờ là tối nằm đếm cừu.',doan:[
 {h:'Buổi sáng cần tỉnh',p:'Cà phê sữa đá đậm và béo. Nên ăn gì đó trước rồi hãy uống, bụng rỗng nhiều người bị cồn cào.',re:/cà phê/i},
 {h:'Trưa nắng, ăn xong bị ngấy',p:'Đồ chua nhẹ hợp hơn đồ sữa. Trà chanh hay nước cam uống mát, đỡ ngấy.',re:/chanh|cam vắt|nước cam/i},
 {h:'Chiều ngồi làm hoặc đọc sách',p:'Matcha uống chậm được, vị đắng nhẹ. Matcha và trà vẫn có caffeine, ai khó ngủ thì uống trước xế chiều.',re:/matcha|trà sữa/i},
 {h:'Tối muốn ấm bụng',p:'Cacao nóng ngọt và sánh. Cacao cũng có chút ít caffeine, nhưng thường ít hơn cà phê nhiều.',re:/cacao|ca cao/i}],hoi:'Uống gì hôm nay cho hợp'},
{id:'b-qua',td:'Quà dưới 300 nghìn mà người ta dùng thật',anh:'anh/nen.jpg',mo:'Quà bị cất tủ thường vì đẹp mà không dùng được vào việc gì.',doan:[
 {h:'Tặng thứ họ dùng mỗi ngày',p:'Cốc, bình nước, ví. Ngày nào cũng cầm tới thì ngày nào cũng nhớ người tặng.',re:/^cốc|bình giữ nhiệt|^ví /i,max:3e5},
 {h:'Tặng thứ dùng hết được',p:'Nến thơm, trà, bánh. Người ở phòng nhỏ rất ngại quà to, còn quà dùng hết thì không chiếm chỗ.',re:/nến/i,max:3e5},
 {h:'Chưa thân thì tránh ba thứ',p:'Quần áo vì dễ sai size, nước hoa vì mỗi người thích một mùi, đồ trang trí lớn vì không biết nhà họ bày ở đâu.'},
 {h:'Viết tay một câu',p:'Một câu có chuyện chung của hai người. Món quà vài chục nghìn có câu đó vẫn được giữ lâu.'}],hoi:'Quà cho bạn nữ, dưới 300k'},
{id:'b-be',td:'Mua đồ chơi cho bé: nhìn ba chỗ này trước',anh:'anh/tau-go.jpg',mo:'Đẹp hay không để sau. Tuổi ghi trên hộp là thứ nhìn đầu tiên.',doan:[
 {h:'Số tuổi trên hộp',p:'Chữ "từ 3 tuổi" thường là vì có chi tiết nhỏ bé nuốt được, không phải vì trò chơi khó. Bé lanh hơn tuổi cũng không nên mua sớm.',re:/tàu|xe mô hình/i},
 {h:'Dấu hợp quy CR',p:'Đồ chơi trẻ em bán ở Việt Nam phải có dấu CR trên sản phẩm hoặc bao bì. Mua qua mạng thì nhờ shop chụp cho xem.'},
 {h:'Bé nhỏ thì chọn đồ mềm',p:'Gấu bông nên chọn loại giặt được, kéo thử mắt và nút áo xem có chắc không. Bé còn rất nhỏ thì đừng để thú bông trong nôi lúc ngủ.',re:/gấu/i}],hoi:'Mua đồ cho bé 4 tuổi'}]
const monBai=d=>d.mon?d.mon.map(M).filter(Boolean):d.re?S().hang.filter(h=>d.re.test(h.ten)&&conHang(h)&&(!d.max||h.gia<=d.max)).slice(0,2):[]
/* ---------- máy chiếu: chỉ một clip chạy một lúc ---------- */
const anhDa=new Map,taiAnh=u=>{let p=anhDa.get(u);if(!p){p=new Promise((ok,hong)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>{anhDa.delete(u);hong(0)};i.src=u});anhDa.set(u,p);if(anhDa.size>80)anhDa.delete(anhDa.keys().next().value)}return p}
let phong_;const phongChu=()=>phong_??=Promise.all(['700 80px "Be Vietnam Pro"'].map(f=>document.fonts.load(f,'Đặt hàng ưỡ'))).catch(()=>{})
/* t là giây trong clip. Dừng thì giữ nguyên chỗ, chạy lại thì đi tiếp */
function chieu(c,x,{nho_=0,tien_=null}={}){const m={x,t:0,luc:0,chon:null,chay:0,bo:0,async san(){if(this.I)return 1;try{[this.I]=await Promise.all([Promise.all(x.anh.map(taiAnh)),phongChu()])}catch{this.hong=1;return 0}c.width=nho_?270:W;c.height=nho_?480:H;this.g=c.getContext('2d');this.g.scale(c.width/W,c.height/H);this.ve();return 1},
 ve(){if(this.g)try{x.ve(this.g,this.I,this.t,this)}catch(e){console.error(e);this.bo=1}},
 async phat(){if(this.chay||this.bo)return;this.chay=1;if(!await this.san()||!this.chay){this.chay=0;return}if(it&&x.k!=='hai'){this.chay=0;return}let cu=performance.now(),le=0;const b=n=>{if(!this.chay||!c.isConnected){this.chay=0;return}requestAnimationFrame(b);le+=n-cu;cu=n;if(le<(nho_?48:15))return;this.t+=Math.min(le,200)/1000;le=0;if(this.t>=x.giay&&!(x.k==='hai'&&this.chon!=null)){this.t=0;this.lap?.()}this.ve();tien_?.(Math.min(1,this.t/x.giay))};requestAnimationFrame(b)},
 dung(){this.chay=0}};return m}
/* ---------- màn hình lướt ---------- */
const TIM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v16l-6-4.500L6 20z"/></svg>',LOA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="song_" d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="cam_" d="M16 9.500l5 5M21 9.500l-5 5"/></svg>'
let the_='clip',doc=null,ds=[],may_=[],dang=-1,coAm=0,am=null,diem=[0,0],chuShop=()=>S().tai==='shop'||!!MC&&!!KENH.khoa()
const daLuu=id=>luuDs.includes(id),nutLuu=id=>`<button type="button" class="phu tron_" data-luuxem="${esc(id)}" aria-pressed="${daLuu(id)}" aria-label="Lưu để xem lại" title="Lưu để xem lại">${TIM}</button>`,nutGo=x=>x.goc&&chuShop()?`<button type="button" class="phu" data-goxem="${esc(x.goc)}">Gỡ bài này</button>`:''
const chip=h=>`<li><button type="button" class="mochip" data-xem="${esc(h.id)}"><img src="${esc(nho(h))}" alt=""><span><b>${esc(h.ten)}</b><i class="gia">${tien(h.gia)}</i></span></button><button type="button" class="phu" data-them="${esc(h.id)}" aria-label="Thêm ${esc(h.ten)} vào giỏ">Thêm</button></li>`
const canh=(x,i)=>`<article class="canh" data-i="${i}" aria-label="${esc(x.ten)}"><div class="man" style="background:${x.nen||'#111816'}"><canvas role="img" aria-label="Clip: ${esc(x.ten)}"></canvas>${x.k==='hai'?`<div class="haio">${x.hai.map((h,j)=>`<button type="button" data-hai="${j}" aria-label="${esc(h.ten)}"></button>`).join('')}</div>`:'<button type="button" class="tamdung" aria-label="Dừng hoặc chạy tiếp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg></button>'}<i class="vach"><b></b></i></div><div class="duoiclip"><div class="tenclip"><div><b>${esc(x.ten)}</b><span aria-live="polite">${x.k==='shop'?`Clip của ${esc(x.shop)}`:x.k==='hai'?'Bấm vào hình để chọn':'Dựng từ ảnh sản phẩm'}</span></div>${x.k==='hai'?'':nutLuu(x.id)}<button type="button" class="phu tron_" data-loa aria-pressed="${!!coAm}" aria-label="Nhạc" title="Nhạc">${LOA}</button></div><ul class="chipmon"${x.k==='hai'&&x.doan?' hidden':''}>${x.mon.map(M).filter(Boolean).map(chip).join('')}</ul>${x.k==='bo'?`<button type="button" data-bonay>Nhờ agent lấy bộ này</button>`:''}${nutGo(x)}</div></article>`
const oBai=b=>`<li><button type="button" class="obai" data-docbai="${esc(b.id)}"><img src="${esc(CH.nhoCua(b.anh))}" alt="" loading="lazy"><span><b>${esc(b.td)}</b><small>${esc(b.shop||'Chốt viết')}</small></span></button></li>`
const trangBai=b=>`<article class="docbai"><button type="button" class="phu" data-raibai>Các bài khác</button><img src="${esc(b.anh)}" style="background:url(&quot;${esc(CH.nhoCua(b.anh))}&quot;) center/cover" alt=""><h2>${esc(b.td)}</h2><p class="nho">${esc(b.shop?`Bài của ${b.shop}`:'Chốt viết')}</p>${b.mo?`<p class="mobai">${esc(b.mo)}</p>`:''}${b.doan.map(d=>`<section>${d.h?`<h3>${esc(d.h)}</h3>`:''}<p>${esc(d.p)}</p>${(l=>l.length?`<ul class="chipmon">${l.map(chip).join('')}</ul>`:'')(monBai(d))}</section>`).join('')}<div class="hang">${b.hoi?`<button type="button" data-hoibai="${esc(b.hoi)}">Nhờ agent chọn giúp</button>`:''}${nutLuu(b.id)}${nutGo(b)}</div></article>`
function dungHet(){for(const m of may_)m?.dung();am?.close();am=null}
function tatAm(){am?.close();am=null}
function phatNhac(m){tatAm();if(!coAm||!m?.chay||!(am=moAm()))return;const l=am.createGain();l.gain.value=.55;l.connect(am.destination);nhac(am,l,m.x.k==='hai'?60:m.x.giay,[...m.x.id].length%3,m.t%m.x.giay)}
async function den(i){if(i===dang&&may_[i]?.chay)return;may_[dang]?.dung();tatAm();dang=i;const m=may_[i];if(!m)return;may_[i+1]?.san();may_[i-1]?.san();o.querySelectorAll('.canh')[i]?.classList.remove('nghi');await m.phat();if(dang===i)phatNhac(m)}
function ve(){dungHet();may_=[];dang=-1;const k=kho(),luu_=k.het.filter(x=>daLuu(x.id)),baiLuu=k.bai.filter(x=>daLuu(x.id));ds=the_==='clip'?(dau_?[dau_,...k.clip.filter(x=>x.id!==dau_.id)]:k.clip):[]
 const tab=[['clip','Clip'],['bai','Bài viết'],['luu','Đã lưu']];o.innerHTML=`<div class="khungluot"><div class="dauluot"><div class="vai" role="group" aria-label="Loại nội dung">${tab.map(([i,t])=>`<button type="button" class="phu" data-theluot="${i}" aria-pressed="${the_===i}">${t}</button>`).join('')}</div><button type="button" class="phu" data-dong>Đóng</button></div>${doc?`<div class="cuonbai">${trangBai(doc)}</div>`:the_==='clip'?ds.length?`<div class="daiclip" tabindex="0" aria-label="Clip, vuốt lên để xem tiếp">${ds.map(canh).join('')}</div>`:'<p class="trong_">Shop chưa đủ món có ảnh để dựng clip.</p>':the_==='bai'?`<div class="cuonbai"><ul class="dsbai">${k.bai.map(oBai).join('')||'<li>Chưa có bài nào.</li>'}</ul></div>`:`<div class="cuonbai">${luu_.length||baiLuu.length?`${luu_.length?`<ul class="luoiclip">${luu_.map(x=>theClip(x)).join('')}</ul>`:''}<ul class="dsbai">${baiLuu.map(oBai).join('')}</ul>`:'<p>Chưa lưu gì. Bấm dấu trang ở clip hay bài viết để cất lại đây.</p>'}</div>`}</div>`
 const d=o.querySelector('.daiclip');if(!d)return;const c=[...d.children];may_=c.map((e,i)=>{const v=e.querySelector('.vach b'),m=chieu(e.querySelector('canvas'),ds[i],{tien_:p=>v.style.transform=`scaleX(${p})`});m.lap=()=>phatNhac(m);return m})
 const nhin=new IntersectionObserver(l=>{for(const x of l)if(x.isIntersecting)den(c.indexOf(x.target))},{root:d,threshold:.6});c.forEach(e=>nhin.observe(e))}
let dau_=null
function mo(t='clip',id=''){if(CH.dangLam)return;TAY.luot();TAY.an();the_=t;doc=t==='bai'&&id?kho().bai.find(b=>b.id===id)||null:null;dau_=t==='clip'&&id?[...kho().clip,...kho().het].find(x=>x.id===id)||null:null;ve();if(!o.open)o.showModal();o.querySelector('.daiclip')?.focus({preventScroll:true})}
/* ---------- dải trên trang chủ ---------- */
const theClip=(x,song)=>`<li><button type="button" class="theclip" data-moclip="${esc(x.id)}"><span class="hinhclip${x.anh.length>1?' doi_':''}" style="background:${x.nen||'#111816'}">${x.anh.slice(0,2).map(u=>`<img src="${esc(CH.nhoCua(u))}" alt="" loading="lazy">`).join('')}${song?'<canvas aria-hidden="true"></canvas>':''}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg></span><b>${esc(x.ten)}</b>${x.shop?`<small>${esc(x.shop)}</small>`:''}</button></li>`
const theBai=b=>`<li><button type="button" class="theclip baiviet" data-mobai="${esc(b.id)}"><span class="hinhclip"><img src="${esc(CH.nhoCua(b.anh))}" alt="" loading="lazy"></span><b>${esc(b.td)}</b><small>${esc(b.shop||'Bài viết')}</small></button></li>`
let khoaNha='',mayNha=null,nhinNha=null
function veNha(){const e=$('luotxem'),s=S(),q=s.xemShop;let k=null;if((MC||s.tai==='san')&&!s.loai&&document.fonts)k=kho();let cl=k?.clip||[],b=k?.bai||[];if(q){cl=cl.filter(x=>x.sh===q);b=b.filter(x=>x.sh===q)}const key=k?khoa_+q:'';if(key===khoaNha)return;khoaNha=key;mayNha?.dung();mayNha=null;nhinNha?.disconnect();e.hidden=!(cl.length+b.length);if(e.hidden){e.innerHTML='';return}
 cl=cl.slice(0,6);b=b.slice(0,4);const l=[];for(let i=0;i<6;i++){if(cl[i])l.push(theClip(cl[i],!i&&!it));if(i%2&&b[i>>1])l.push(theBai(b[i>>1]))}if(!cl.length)l.push(...b.map(theBai));e.innerHTML=`<div class="kedau"><h2>${q?'Clip và bài của shop':'Lướt xem'}</h2><button type="button" class="phu" data-moclip="">Xem hết</button></div><ul class="ngang">${[...new Set(l)].join('')}</ul>`
 /* thẻ đầu tiên tự chạy nhỏ, chỉ khi đang nằm trong màn hình */const c=e.querySelector('canvas');if(c){const m=mayNha=chieu(c,cl[0],{nho_:1});nhinNha=new IntersectionObserver(l=>{if(mayNha!==m)return;l.at(-1).isIntersecting&&!o.open&&!document.hidden?setTimeout(()=>mayNha===m&&m.phat().then(()=>m.g&&c.classList.add('len_')),400):m.dung()},{threshold:.4});nhinNha.observe(c)}}
/* chủ shop bấm đăng ở kết quả của agent Làm video, Viết bài */
const coDang=(k,mon,c)=>(S().bv||[]).find(x=>x.k===k&&x.mon===mon&&(k==='v'?x.c.join('|')===c.join('|'):x.chu===c))
const sachBai=t=>t.replace(/\s*Giá:? [\d.]+đ\.?/g,'').replace(/^- Giá.*$/gm,'').replace(/\n{3,}/g,'\n\n').trim()
async function dangShop(k,mon,c){const s=S();s.bv??=[];const noi=k==='v'?c:sachBai(c),cu=coDang(k,mon,noi);if(cu)s.bv=s.bv.filter(x=>x!==cu);else s.bv=[{id:Date.now().toString(36),k,mon,...(k==='v'?{c:noi}:{td:noi.split(/\n|(?<=[.!?])\s/)[0].slice(0,90),chu:noi.slice(0,1500)}),t:Date.now()},...s.bv].slice(0,20);await WEB.kiem();return!cu}
const daDang=(k,mon,c)=>!!coDang(k,mon,k==='v'?c:sachBai(c))
o.addEventListener('close',()=>{dungHet();o.innerHTML='';may_=[];doc=null;dau_=null})
document.addEventListener('visibilitychange',()=>{if(document.hidden){dungHet();mayNha?.dung()}else if(o.open&&dang>=0){const i=dang;dang=-1;den(i)}})
document.addEventListener('close',e=>{if(e.target!==o&&o.open&&dang>=0&&!document.querySelector('dialog[open]:not(#luot)')){const i=dang;dang=-1;den(i)}},true)
o.addEventListener('keydown',e=>{const d=o.querySelector('.daiclip');if(!d||!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();d.children[Math.max(0,Math.min(ds.length-1,dang+(e.key==='ArrowDown'?1:-1)))]?.scrollIntoView({behavior:it?'auto':'smooth'})})
document.addEventListener('click',async e=>{const b=e.target.closest?.('button');if(!b)return;const d=b.dataset
 if(d.moclip!==undefined)return mo('clip',d.moclip);if(d.mobai)return mo('bai',d.mobai);if(!b.closest('#luot'))return;const m=may_[dang],x=ds[dang]
 if(d.xem||d.them){m?.dung();tatAm();if(d.them&&!document.querySelector('dialog[open]:not(#luot)'))den(dang);return}
 if(d.theluot){the_=d.theluot;doc=null;dau_=null;return ve(),o.querySelector(`[data-theluot="${the_}"]`)?.focus()}
 if(d.docbai){doc=kho().bai.find(y=>y.id===d.docbai);ve();return}if('raibai'in d){doc=null;return ve()}
 if(d.luuxem){const i=d.luuxem;luuDs=daLuu(i)?luuDs.filter(y=>y!==i):[i,...luuDs];luuLai();b.setAttribute('aria-pressed',daLuu(i));return}
 if('loa'in d){coAm=!coAm;o.querySelectorAll('[data-loa]').forEach(y=>y.setAttribute('aria-pressed',coAm));return phatNhac(m)}
 if(b.classList.contains('tamdung')){const k=b.closest('.canh');if(m.chay){m.dung();tatAm();k.classList.add('nghi')}else{k.classList.remove('nghi');await m.phat();phatNhac(m)}return}
 if(d.hai!==undefined){const k=b.closest('.canh'),mm=may_[+k.dataset.i],y=ds[+k.dataset.i];if(mm.chon!=null)return;mm.chon=+d.hai;mm.luc=mm.t;const[a,c]=y.hai;mm.kq=a.gia>c.gia?0:1;const s=k.querySelector('.tenclip span');if(y.doan){const dung=mm.chon===mm.kq;diem[1]++;if(dung)diem[0]++;s.textContent=`${dung?'Đúng rồi':'Sai rồi'}. Hai món chênh ${tien(Math.abs(a.gia-c.gia))}. Bạn đoán trúng ${diem[0]} trên ${diem[1]}.`}else{const h=y.hai[mm.chon];s.textContent=(h.mo||h.ten).slice(0,110)}k.querySelector('.chipmon').hidden=false;if(!y.doan)k.querySelector('.chipmon').innerHTML=chip(y.hai[mm.chon]);if(!mm.chay)mm.ve();return}
 if('bonay'in d){const l=x.mon.map(M).filter(Boolean),t=l.reduce((a,h)=>a+h.gia,0);o.close();S().tv=null;return CH.noi(`Lấy bộ trong clip: ${x.ten}`,null,async()=>({t:`Bộ trong clip gồm ${l.map(h=>thuong(h.ten)).join(', ')}. Tiền hàng ${tien(t)}. Bạn xem lại, ưng thì bấm Lấy cả bộ.`,khong:'',mon:l.map(h=>({id:h.id,vi:(h.mo||'').split(/(?<=[.!?])\s/)[0]})),gio:[],bo:[],size:{},xem:'',dong:'',dat:false,hoi:'',goi:['Lấy cả bộ','Bộ khác'],doi:false,y:[],bo_ten:x.ten,ns:0,ca:true,phong:null}))}
 if(d.hoibai){o.close();return CH.noi(d.hoibai)}
 if(d.goxem){S().bv=(S().bv||[]).filter(y=>y.id!==d.goxem);doc=null;dau_=null;await WEB.kiem();ve();veNha()}})
window.LUOT={mo,ve:veNha,dang:dangShop,daDang,kho}}
