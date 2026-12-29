/* Phần tư vấn của agent: phiếu hỏi khách, luật tính bằng mã (size, tuổi, tiền, đơn cũ), phòng xem thử */
{
const NL=['S','M','L','XL'],bac=(x,m)=>{const i=m.findIndex(k=>x<=k);return i<0?9:i}
const VIEC={
 do:{ten:'Phối đồ đi chơi',anh:'vay',nut:'Phối đồ cho mình',mau:{dau:'Đi cà phê',kieu:'Nam',cao:'170',nang:'63',tien:'900000',them:'thích màu trầm'}},
 phong:{ten:'Bày phòng trống',anh:'sofa',nut:'Bày phòng cho mình',mau:{phong:'Phòng khách',tien:'8000000',them:'ấm, gọn, có cây'}},
 uong:{ten:'Uống gì hôm nay',anh:'cacao',nut:'Chọn đồ uống',mau:{tam:'Hơi buồn',nhiet:'Nóng',tien:'',them:''}},
 be:{ten:'Mua đồ cho con',anh:'gau',nut:'Chọn đồ cho bé',mau:{tuoi:'4',cao:'102',tien:'500000',them:'sinh nhật bé, bé mê xe cộ'}},
 cu:{ten:'Mua lại đồ cũ',anh:'khoac',nut:'Hỏi agent',mau:{mon:'khoac',them:'muốn mua lại món này'}}}
/* ---------- luật bằng mã ---------- */
const nguoiLon=(cao,nang)=>cao||nang?NL[Math.max(cao?bac(cao,[160,168,176,184]):0,nang?bac(nang,[52,62,72,84]):0)]||null:undefined
const treEm=(tuoi,cao)=>{const i=cao?(cao<75?9:bac(cao,[92,107,120])):tuoi?(tuoi<1?9:bac(tuoi,[2.9,4.9,6.9])):-1;return i<0?undefined:['1-2 tuổi','3-4 tuổi','5-6 tuổi'][i]||null}
/* undefined: chưa đủ thông tin, null: không có size vừa */
function size(h,x){if(!h.size||!x)return;const be=h.size.some(z=>/tuổi/.test(z));if(be)return x.viec==='be'?treEm(+x.tuoi||0,+x.cao||0):undefined;if(x.viec!=='do')return;const z=nguoiLon(+x.cao||0,+x.nang||0);return z===undefined?z:h.size.includes(z)?z:null}
function hop(h,x){if(!x)return'';if(size(h,x)===null)return'không có size vừa';if(x.viec==='be'){const t=+x.tuoi||0;if(h.loai==='Đồ uống'&&h.cf)return'có caffeine, không hợp trẻ nhỏ';if(h.tuoi&&t<h.tuoi)return`chỉ dành cho bé từ ${h.tuoi} tuổi`;if(NL.includes(h.size?.[0]))return'size người lớn'}if(x.viec==='uong'&&x.tam==='Khó ngủ'&&h.cf)return'có caffeine, không hợp khi khó ngủ';return''}
const KHO='chot-don-cu',doc=()=>{try{const a=JSON.parse(localStorage.getItem(KHO)||'[]');return Array.isArray(a)?a:[]}catch{return[]}},ghi=a=>{try{localStorage.setItem(KHO,JSON.stringify(a.slice(0,30)))}catch{}}
const ngay=t=>Math.max(0,Math.round((Date.now()-t)/864e5)),bao=t=>{const n=ngay(t);return n?n+' ngày trước':'hôm nay'}
/* món dùng lâu, mua chưa quá 90 ngày */
const moiMua=(cu,h)=>h&&!h.tieu&&cu.flatMap(d=>d.mon.map(m=>({...m,t:d.t}))).find(m=>m.id===h.id&&ngay(m.t)<=90)
const suThat=(S,tien)=>{const x=S.tv,o=[];if(S.cu.length)o.push('Khách đã mua: '+S.cu.slice(0,8).flatMap(d=>d.mon.map(m=>`[${m.id}] ${m.ten}${m.size?', size '+m.size:''}, ${m.sl} cái, ${bao(d.t)}, giá lúc đó ${tien(m.gia)}${S.hang.some(h=>h.id===m.id)?'':', shop không còn bán'}`)).join('; '));else o.push('Khách chưa có đơn cũ nào trên máy này.')
 o.push('Bảng size người lớn (lấy size lớn hơn nếu chiều cao và cân nặng lệch nhau): S đến 160cm, 52kg; M đến 168cm, 62kg; L đến 176cm, 72kg; XL đến 184cm, 84kg. Size trẻ em: 1-2 tuổi cao 75 đến 92cm, 3-4 tuổi đến 107cm, 5-6 tuổi đến 120cm.')
 if(x){for(const h of S.hang){const z=size(h,x),k=hop(h,x);if(z)o.push(`[${h.id}] size hợp khách: ${z}`);if(k)o.push(`[${h.id}] KHÔNG được chọn: ${k}`)}}return o.join('\n')}
const loiPhieu=(x,tien,S)=>{const t=+x.tien?`, có ${tien(+x.tien)}`:'',th=x.them?`. ${x.them}`:'';return{
 do:()=>`Phối đồ cho mình: ${x.dau||'đi chơi'}, đồ ${(x.kieu||'').toLowerCase()}${x.cao?`, cao ${x.cao}cm`:''}${x.nang?`, nặng ${x.nang}kg`:''}${t}${th}`,
 phong:()=>`Bày giúp mình ${(x.phong||'căn phòng').toLowerCase()} trống trong ảnh${t}${th}`,
 uong:()=>`Hôm nay mình ${(x.tam||'').toLowerCase()}, muốn uống đồ ${(x.nhiet||'').toLowerCase()}${t}${th}`,
 be:()=>`Mua đồ cho con ${x.tuoi} tuổi${x.cao?`, cao ${x.cao}cm`:''}${t}${th}`,
 cu:()=>{const m=S.cu.flatMap(d=>d.mon).find(m=>m.id===x.mon);return`Lần trước mình mua ${m?.ten||'một món'}. ${x.them||'Mình muốn mua lại'}`}}[x.viec]()}
const CACH={
 do:'Phối một bộ mặc được ngay: áo và quần, hoặc váy, thêm phụ kiện nếu còn tiền. Xét chỗ đi, màu với màu, có đi lại nhiều không. Không nhận xét về cân nặng hay vóc dáng của khách, chỉ nói size.',
 phong:'Ảnh đính kèm là phòng trống của khách. Nhìn màu tường, sàn, cửa sổ, ánh sáng, chỗ trống rồi chọn đồ [có hình cắt] hợp phòng và đủ tiền. Đo phòng để đặt đồ: "chan" là vị trí đường chân tường tính từ mép trên ảnh, theo % chiều cao ảnh; "met" là 1 mét thật ở chân tường dài bao nhiêu % chiều cao ảnh (cửa ra vào cao khoảng 2 mét, tường khoảng 2,7 mét). Mỗi món trong "dat": x là % ngang của tâm món, y là % dọc của đáy món chạm sàn, y lớn hơn "chan". Món nhỏ đặt trên bệ cửa sổ hoặc ghế thì y là mặt bệ và "tren" là true. Không che cửa, các món không đè lên nhau.',
 uong:'Chọn 1 đến 2 món trong loại Đồ uống theo tâm trạng, nóng lạnh. Nói một câu ấm áp, không dạy đời, không hứa đồ uống chữa buồn hay chữa bệnh. Khách khó ngủ thì tránh món có caffeine. Nếu khách nhắc đến chuyện tự làm hại mình: không bán gì, mon để trống, khuyên khách gọi ngay người thân hoặc 115.',
 be:'Chọn đồ đúng tuổi của bé, chia tiền cho hợp: món bé cần, rồi món bé thích.',
 cu:'Khách nói về món đã mua. Món dùng một lần (đồ uống, nến, túi) thì cho vào giỏ luôn. Món dùng lâu vừa mua thì đừng bỏ vào giỏ ngay: nhắc đã mua khi nào, size gì, rồi gợi ý 1 đến 2 món đi cùng món cũ thay vì mua trùng, và để khách quyết. Khách nói cũ hỏng, mất, mua tặng hoặc vẫn muốn thì bỏ vào giỏ đúng size cũ.'}
const LENH=`Khi khách cần phân tích (đi đâu mặc gì, bày phòng, tâm trạng uống gì, mua cho con, mua lại), hãy suy từ hoàn cảnh của khách:
${Object.entries(CACH).map(([k,v])=>`- ${k}: ${v}`).join('\n')}
Thiếu thông tin quan trọng (chiều cao, cân nặng để chọn size; ảnh phòng; tuổi bé) thì đặt "phieu" là do, phong, uong hoặc be để mở phiếu cho khách điền, tra_loi nói ngắn cần gì. Đã có phiếu khách điền thì "phieu" để trống và làm luôn.
"bo_ten": tên ngắn của bộ đồ. "phan_tich": 2 đến 4 ý, mỗi ý dưới 16 từ, nói vì sao hợp chỗ đi, màu, phòng, tuổi hay tâm trạng của khách này. "ngan_sach": số tiền khách nói, không có thì 0. "ca_bo": true nếu các món mua chung thành một bộ, false nếu là các lựa chọn thay nhau.`
const JS=',"bo_ten":"","phan_tich":[""],"ngan_sach":0,"ca_bo":false,"phieu":"","phong":{"chan":0,"met":0,"dat":[{"id":"","x":0,"y":0,"tren":false}]}'
/* ---------- phiếu ---------- */
const chon=(n,a,v)=>`<div class="chip" role="radiogroup">${a.map(t=>`<label><input type="radio" name="${n}" value="${t}" ${t===v?'checked':''}><span>${t}</span></label>`).join('')}</div>`
const o=(n,t,v,ex)=>`<label>${t}<input name="${n}" id="tv-${n}" value="${v||''}" ${ex||'maxlength="120"'}></label>`,soo=(p,m)=>`inputmode="numeric" pattern="[0-9 .]*" placeholder="${p}" ${m||''}`
const tienO=(v,p)=>o('tien','Có bao nhiêu tiền',v,soo(p))
const FORM={
 do:v=>`<fieldset><legend>Đi đâu</legend>${chon('dau',['Đi chơi phố','Đi biển','Đi cà phê','Đi tiệc','Đi làm'],v.dau)}</fieldset><fieldset><legend>Kiểu đồ</legend>${chon('kieu',['Nam','Nữ','Nam nữ đều được'],v.kieu)}</fieldset><div class="doi2">${o('cao','Chiều cao (cm)',v.cao,soo('165','required maxlength="3"'))}${o('nang','Cân nặng (kg)',v.nang,soo('55','required maxlength="3"'))}</div>${tienO(v.tien,'1000000')}${o('them','Thích gì, ngại gì',v.them)}`,
 phong:v=>`<div class="tha" id="anhphong"><span>Chọn ảnh phòng trống</span><input type="file" id="tepphong" accept="image/jpeg,image/png,image/webp" aria-label="Chọn ảnh phòng"></div><button type="button" class="phu" data-phongmau>Dùng phòng mẫu</button><fieldset><legend>Phòng gì</legend>${chon('phong',['Phòng khách','Phòng ngủ','Phòng trọ','Góc làm việc'],v.phong)}</fieldset>${tienO(v.tien,'8000000')}${o('them','Thích kiểu nào',v.them)}`,
 uong:v=>`<fieldset><legend>Hôm nay thấy sao</legend>${chon('tam',['Vui','Hơi buồn','Căng thẳng','Buồn ngủ','Khó ngủ'],v.tam)}</fieldset><fieldset><legend>Muốn uống</legend>${chon('nhiet',['Nóng','Lạnh','Gì cũng được'],v.nhiet)}</fieldset>${o('them','Kể thêm nếu muốn',v.them)}`,
 be:v=>`<div class="doi2">${o('tuoi','Bé mấy tuổi',v.tuoi,soo('4','required maxlength="2"'))}${o('cao','Bé cao (cm)',v.cao,soo('không bắt buộc','maxlength="3"'))}</div>${tienO(v.tien,'500000')}${o('them','Dịp gì, bé thích gì',v.them)}`}
/* ---------- phòng xem thử: đồ to nhỏ theo xa gần ---------- */
const kep=(x,a,b)=>Math.min(b,Math.max(a,x))
function chinhPhong(p,url,S){if(!p||!url)return null;const chan=kep(+p.chan||62,35,85),met=kep(+p.met||26,10,45);return{url,chan,met,dat:(p.dat||[]).filter(d=>S.hang.find(h=>h.id===d?.id)?.cat).slice(0,6).map(d=>{const h=S.hang.find(h=>h.id===d.id),tren=d.tren===true&&h.cao<40;return{id:d.id,tren,x:kep(+d.x||50,6,94),y:tren?kep(+d.y||50,10,96):kep(+d.y||80,chan+1.5,97)}})}}
/* mắt người cao khoảng 1,5 m nên đường chân trời nằm trên chân tường 1,5 m */
const tiLe=(p,d)=>{const tr=p.chan-p.met*1.5,s=d.tren?1:Math.max(.5,(d.y-tr)/(p.chan-tr));return p.met*s/100}
const veDo=(p,d,h,an)=>`<img src="anh/cat/${h.id}.webp" alt="${h.ten.replace(/"/g,'')}" draggable="false" data-do="${h.id}" class="${an?'cho':''}" style="left:${d.x}%;top:${d.y}%;height:${tiLe(p,d)*h.cao}%;z-index:${Math.round(d.tren?200+d.y:d.y)}">`
const vePhong=(p,M,an)=>`<figure class="phong"><div id="phong"><img class="nenp" src="${p.url}" alt="Phòng của bạn sau khi bày">${p.dat.filter(d=>M(d.id)).map(d=>veDo(p,d,M(d.id),an)).join('')}</div><figcaption class="nho">Kéo từng món để đổi chỗ. Kích thước ước theo ảnh, hãy đo phòng trước khi mua đồ lớn.</figcaption></figure>`
function keo(e,S,M){const i=e.target.closest?.('[data-do]');if(!i)return;e.preventDefault();const p=S.phong,d=p.dat.find(d=>d.id===i.dataset.do),k=i.parentElement.getBoundingClientRect(),x0=e.clientX,y0=e.clientY,a=d.x,b=d.y;i.setPointerCapture(e.pointerId);i.classList.add('keo')
 i.onpointermove=m=>{d.x=kep(a+(m.clientX-x0)/k.width*100,3,97);d.y=kep(b+(m.clientY-y0)/k.height*100,d.tren?8:p.chan+1.5,98);i.style.left=d.x+'%';i.style.top=d.y+'%';i.style.height=tiLe(p,d)*M(d.id).cao+'%';i.style.zIndex=Math.round(d.tren?200+d.y:d.y)}
 i.onpointerup=i.onpointercancel=()=>{i.onpointermove=null;i.classList.remove('keo')}}
/* ảnh khách đưa: thu nhỏ, bỏ thông tin kèm theo ảnh */
async function anhPhong(f){const i=new Image;i.src=typeof f==='string'?f:URL.createObjectURL(f);await i.decode();const k=Math.min(1,1100/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=i.naturalWidth*k;c.height=i.naturalHeight*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return{url:c.toDataURL('image/jpeg',.82),blob:await new Promise(r=>c.toBlob(r,'image/jpeg',.82))}}
window.TV={VIEC,FORM,size,hop,doc,ghi,bao,moiMua,suThat,loiPhieu,LENH,JS,chinhPhong,vePhong,keo,anhPhong}
}
