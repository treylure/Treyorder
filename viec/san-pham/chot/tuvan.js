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
 do:()=>`Phối đồ cho ${x.ai&&x.ai!=='Mình'?x.ai:'mình'}: ${x.dau||'đi chơi'}, đồ ${(x.kieu||'').toLowerCase()}${x.cao?`, cao ${x.cao}cm`:''}${x.nang?`, nặng ${x.nang}kg`:''}${t}${th}`,
 phong:()=>`Bày giúp mình ${(x.phong||'căn phòng').toLowerCase()} trống${x.rong&&x.dai?`, ngang ${x.rong}m, sâu ${x.dai}m`:''}${t}${th}`,
 uong:()=>`Hôm nay mình ${(x.tam||'').toLowerCase()}, muốn uống đồ ${(x.nhiet||'').toLowerCase()}${t}${th}`,
 be:()=>`Mua đồ cho con ${x.tuoi} tuổi${x.cao?`, cao ${x.cao}cm`:''}${t}${th}`,
 cu:()=>{const m=S.cu.flatMap(d=>d.mon).find(m=>m.id===x.mon);return`Lần trước mình mua ${m?.ten||'một món'}. ${x.them||'Mình muốn mua lại'}`}}[x.viec]()}
const CACH={
 do:'Phối một bộ mặc được ngay: áo và quần, hoặc váy, thêm phụ kiện nếu còn tiền. Xét chỗ đi, màu với màu, có đi lại nhiều không. Không nhận xét về cân nặng hay vóc dáng của khách, chỉ nói size.',
 phong:'Shop dựng phòng khách thành 3D rồi bày đồ vào. Có ảnh đính kèm thì đó là phòng trống của khách: nhìn màu tường, sàn, cửa sổ, chỗ trống. Chỉ chọn món [có 3D], hợp phòng và đủ tiền. Trong "phong": rong, dai, cao là số mét thật (khách cho số đo thì dùng đúng số đó, không thì ước theo ảnh: cửa ra vào cao khoảng 2 mét). tuong và san là mã màu giống ảnh; san_loai là go, gach hoặc xi mang. cua_so: ben là sau, trai, phai hoặc để trống nếu không có; x là số mét từ mép trái của bức tường đó tới tâm cửa; rong là bề ngang cửa. Tường sau là tường đối diện người nhìn. Mỗi món trong dat: gx là mét từ tường trái, gz là mét từ tường sau, tới tâm món; xoay là độ, 0 quay mặt ra phía người nhìn, 90 quay mặt sang phải, 270 quay sang trái, món tựa tường nào thì quay lưng vào tường đó; tren_mon là be nếu đặt trên bệ cửa sổ, ghe nếu đặt trên ghế đẩu, trống nếu đứng dưới sàn. Có ảnh thì thêm vị trí trên ảnh: chan là đường chân tường theo % chiều cao ảnh, met là 1 mét ở chân tường bằng bao nhiêu % chiều cao ảnh, x là % ngang tâm món, y là % dọc đáy món. Chừa lối đi 0,6 mét, không che cửa, các món không đè nhau.',
 uong:'Chọn 1 đến 2 món trong loại Đồ uống theo tâm trạng, nóng lạnh. Nói một câu ấm áp, không dạy đời, không hứa đồ uống chữa buồn hay chữa bệnh. Khách khó ngủ thì tránh món có caffeine. Nếu khách nhắc đến chuyện tự làm hại mình: không bán gì, mon để trống, khuyên khách gọi ngay người thân hoặc 115.',
 be:'Chọn đồ đúng tuổi của bé, chia tiền cho hợp: món bé cần, rồi món bé thích.',
 cu:'Khách nói về món đã mua. Món dùng một lần (đồ uống, nến, túi) thì cho vào giỏ luôn. Món dùng lâu vừa mua thì đừng bỏ vào giỏ ngay: nhắc đã mua khi nào, size gì, rồi gợi ý 1 đến 2 món đi cùng món cũ thay vì mua trùng, và để khách quyết. Khách nói cũ hỏng, mất, mua tặng hoặc vẫn muốn thì bỏ vào giỏ đúng size cũ.'}
const LENH=`Khi khách cần phân tích (đi đâu mặc gì, bày phòng, tâm trạng uống gì, mua cho con, mua lại), hãy suy từ hoàn cảnh của khách:
${Object.entries(CACH).map(([k,v])=>`- ${k}: ${v}`).join('\n')}
Thiếu thông tin quan trọng (chiều cao, cân nặng để chọn size; ảnh hoặc số đo phòng; tuổi bé) thì đặt "phieu" là do, phong, uong hoặc be để mở phiếu cho khách điền, tra_loi nói ngắn cần gì. Đã có phiếu khách điền thì "phieu" để trống và làm luôn.
"bo_ten": tên ngắn của bộ đồ. "phan_tich": 2 đến 4 ý, mỗi ý dưới 16 từ, nói vì sao hợp chỗ đi, màu, phòng, tuổi hay tâm trạng của khách này. "ngan_sach": số tiền khách nói, không có thì 0. "ca_bo": true nếu các món mua chung thành một bộ, false nếu là các lựa chọn thay nhau.`
const JS=',"bo_ten":"","phan_tich":[""],"ngan_sach":0,"ca_bo":false,"phieu":"","phong":{"rong":0,"dai":0,"cao":0,"tuong":"#","san":"#","san_loai":"","cua_so":{"ben":"","x":0,"rong":0},"chan":0,"met":0,"dat":[{"id":"","gx":0,"gz":0,"xoay":0,"tren_mon":"","x":0,"y":0}]}'
/* ---------- phiếu ---------- */
const chon=(n,a,v)=>`<div class="chip" role="radiogroup">${a.map(t=>`<label><input type="radio" name="${n}" value="${t}" ${t===v?'checked':''}><span>${t}</span></label>`).join('')}</div>`
const o=(n,t,v,ex)=>`<label>${t}<input name="${n}" id="tv-${n}" value="${v||''}" ${ex||'maxlength="120"'}></label>`,soo=(p,m)=>`inputmode="numeric" pattern="[0-9 .]*" placeholder="${p}" ${m||''}`
const tienO=(v,p)=>o('tien','Có bao nhiêu tiền',v,soo(p))
const FORM={
 do:v=>`<fieldset><legend>Đi đâu</legend>${chon('dau',['Đi chơi phố','Đi biển','Đi cà phê','Đi tiệc','Đi làm'],v.dau)}</fieldset><fieldset><legend>Kiểu đồ</legend>${chon('kieu',['Nam','Nữ','Nam nữ đều được'],v.kieu)}</fieldset><div class="doi2">${o('cao','Chiều cao (cm)',v.cao,soo('165','required maxlength="3"'))}${o('nang','Cân nặng (kg)',v.nang,soo('55','required maxlength="3"'))}</div>${tienO(v.tien,'1000000')}${o('them','Thích gì, ngại gì',v.them)}`,
 phong:v=>`<div class="tha" id="anhphong"><span>Chọn ảnh phòng trống</span><input type="file" id="tepphong" accept="image/jpeg,image/png,image/webp" aria-label="Chọn ảnh phòng"></div><button type="button" class="phu" data-phongmau>Dùng phòng mẫu</button><fieldset><legend>Phòng gì</legend>${chon('phong',['Phòng khách','Phòng ngủ','Phòng trọ','Góc làm việc'],v.phong)}</fieldset><div class="doi2">${o('rong','Ngang (m)',v.rong,'inputmode="decimal" maxlength="4" placeholder="3,6"')}${o('dai','Sâu (m)',v.dai,'inputmode="decimal" maxlength="4" placeholder="4"')}</div><p class="nho">Có ảnh hoặc có số đo là đủ. Có cả hai thì chính xác hơn.</p>${tienO(v.tien,'8000000')}${o('them','Thích kiểu nào',v.them)}`,
 uong:v=>`<fieldset><legend>Hôm nay thấy sao</legend>${chon('tam',['Vui','Hơi buồn','Căng thẳng','Buồn ngủ','Khó ngủ'],v.tam)}</fieldset><fieldset><legend>Muốn uống</legend>${chon('nhiet',['Nóng','Lạnh','Gì cũng được'],v.nhiet)}</fieldset>${o('them','Kể thêm nếu muốn',v.them)}`,
 be:v=>`<div class="doi2">${o('tuoi','Bé mấy tuổi',v.tuoi,soo('4','required maxlength="2"'))}${o('cao','Bé cao (cm)',v.cao,soo('không bắt buộc','maxlength="3"'))}</div>${tienO(v.tien,'500000')}${o('them','Dịp gì, bé thích gì',v.them)}`}
/* ---------- phòng xem thử: đồ to nhỏ theo xa gần ---------- */
const kep=(x,a,b)=>Math.min(b,Math.max(a,x))
const mau=(x,m)=>/^#[0-9a-f]{6}$/i.test(x)?x:m,KT_=h=>h?.cat
function chinhPhong(p,url,S,cu){p={...(cu?.p3||{}),...(p||{})};const M=id=>S.hang.find(h=>h.id===id),ds=S.chon.map(c=>M(c.id)).filter(KT_).slice(0,6);if(!ds.length)return null
 const x=S.tv||{},rong=kep(+x.rong||+p.rong||3.6,2,9),dai=kep(+x.dai||+p.dai||3.6,2,9),c=p.cua_so,vt=(p.dat||[]).filter(d=>d?.id),cu_=cu?.p3?.dat||[]
 const p3={rong,dai,cao:kep(+p.cao||2.7,2.3,3.6),tuong:mau(p.tuong,'#e4dfd6'),san:mau(p.san,'#b98f66'),san_loai:['go','gach','xi mang'].includes(p.san_loai)?p.san_loai:'go',cua_so:['sau','trai','phai'].includes(c?.ben)?{ben:c.ben,x:+c.x||1,rong:+c.rong||1.2}:null,dat:ds.map((h,i)=>({gx:rong*(i+1)/(ds.length+1),gz:dai*.4,xoay:0,...(vt.find(d=>d.id===h.id)||cu_.find(d=>d.id===h.id)||{}),id:h.id}))}
 const chan=kep(+p.chan||62,35,85),met=kep(+p.met||26,10,45),dat=url?vt.filter(d=>+d.y>0&&ds.some(h=>h.id===d.id)).map(d=>{const h=M(d.id),tren=!!d.tren_mon&&h.cao<40;return{id:d.id,tren,x:kep(+d.x||50,6,94),y:tren?kep(+d.y,10,96):kep(+d.y,chan+1.5,97)}}):[]
 return{url:dat.length?url:null,chan,met,dat,p3,xem:'3d'}}
/* mắt người cao khoảng 1,5 m nên đường chân trời nằm trên chân tường 1,5 m */
const tiLe=(p,d)=>{const tr=p.chan-p.met*1.5,s=d.tren?1:Math.max(.5,(d.y-tr)/(p.chan-tr));return p.met*s/100}
const veDo=(p,d,h,an)=>`<img src="anh/cat/${h.id}.webp" alt="${h.ten.replace(/"/g,'')}" draggable="false" data-do="${h.id}" class="${an?'cho':''}" style="left:${d.x}%;top:${d.y}%;height:${tiLe(p,d)*h.cao}%;z-index:${Math.round(d.tren?200+d.y:d.y)}">`
const nutP=(k,t,a)=>`<button type="button" class="phu" data-p3="${k}" ${a?`aria-label="${a}"`:''}>${t}</button>`
const vePhong=(p,M,an)=>`<figure class="phong"><div class="nut3">${p.url&&!p.hong?`<div class="chip2" role="group" aria-label="Cách xem">${[['3d','Phòng 3D'],['anh','Trên ảnh']].map(([k,t])=>`<button type="button" data-p3="${k}" aria-pressed="${p.xem===k}">${t}</button>`).join('')}</div>`:''}${p.xem==='3d'?`${nutP('xoay','Xoay món')}${nutP('dem','Ban đêm')}${nutP('tren','Nhìn từ trên')}${nutP('dau','Nhìn thẳng')}${nutP('gan','+','Lại gần')}${nutP('xa','−','Ra xa')}`:''}</div>${p.xem==='3d'?`<div id="cho3d"></div><figcaption class="nho" id="do3d" aria-live="polite">Phòng ${String(p.p3.rong).replace('.',',')} × ${String(p.p3.dai).replace('.',',')}m. Kéo nền để xoay phòng, kéo món để đổi chỗ, bấm món để xem kích thước.</figcaption>`:`<div id="phong"><img class="nenp" src="${p.url}" alt="Phòng của bạn sau khi bày">${p.dat.filter(d=>M(d.id)).map(d=>veDo(p,d,M(d.id),an)).join('')}</div><figcaption class="nho">Kéo từng món để đổi chỗ. Kích thước ước theo ảnh.</figcaption>`}</figure>`
/* giữ nguyên khung 3D khi trang vẽ lại */
let P3=null
async function mo3d(p,ten){
 /* cùng dáng người thì giữ người mẫu đang đứng, chỉ thay đồ */
 if(p.nguoi&&P3?.api?.hopDang?.(p.nguoi)){P3.p=p;$_('cho3d')?.append(P3.el);P3.api.dat(p.nguoi.mon);return P3.api}
 dong3d();try{const m=await import(p.nguoi?'./mau3d.js':'./phong3d.js'),el=document.createElement('div');el.className='khung3';$_('cho3d')?.append(el);if(p.nguoi){el.className+=' ng';const api=await m.mo(el,p.nguoi,{bao:t=>{const q=P3?.p?.nguoi?P3.p:p;q.tt=t;p.tt=t;const c=$_('do3d');if(c)c.textContent='Bấm hình bên phải để thử món khác. '+chuNg(q)}});P3={p,el,api};return api}P3={p,el,api:m.mo(el,p.p3,{ten,bao:(id,t)=>{const c=$_('do3d');if(c&&t)c.textContent=t}})};const a=P3.api;await a.sanSang;return a}catch(e){console.warn('Không mở được 3D',e);dong3d();return null}}
const $_=i=>document.getElementById(i),dong3d=()=>{const x=P3;P3=null;x?.el.remove();x?.api?.huy()}
/* ---------- mặc thử trên người mẫu 3D ---------- */
const MAC3=['ao','khoac','quan-kaki','quan-hong','vay','giay-xanh','non','kinh','balo','dong-ho','tui']
function chinhNguoi(S){const x=S.tv||{},mon=S.chon.map(c=>c.id).filter(i=>MAC3.includes(i));return mon.length?{nguoi:{cao:+x.cao||0,nang:+x.nang||0,kieu:x.kieu||'',mon},goc:[...mon],xem:'3d'}:null}
const chuNg=p=>{const n=p.nguoi,t=p.tt||{};return`${n.cao?`Dáng theo ${n.cao}cm${n.nang?`, ${n.nang}kg`:''} bạn nhập${t.lech?', lấy dáng gần nhất':''}.`:'Dáng trung bình vì bạn chưa nhập chiều cao.'}${t.nen?' Đồ màu xám là đồ nền, không nằm trong bộ.':''} Đồ 3D dựng theo ảnh để xem cách phối, không thay cho mặc thử thật.`}
const veNguoi=(p,S)=>{const mac=p.nguoi.mon,khac=mac.length!==p.goc.length||mac.some(i=>!p.goc.includes(i)),nam=p.nguoi.kieu==='Nam';return`<figure class="phong"><div class="nut3">${nutP('vong','Xoay một vòng')}${nutP('ca','Cả người')}${nutP('nua','Nửa trên')}${nutP('duoi','Nửa dưới')}</div><div class="khungng"><div id="cho3d" class="ng"></div><div class="thu3" role="group" aria-label="Mặc thử món khác">${S.hang.filter(h=>MAC3.includes(h.id)&&!(nam&&(h.id==='vay'||h.id==='quan-hong'))).map(h=>`<button type="button" data-thu="${h.id}" aria-pressed="${mac.includes(h.id)}" aria-label="${mac.includes(h.id)?'Cởi':'Mặc'} ${h.ten.replace(/"/g,'')}"><img src="${CH.nhoCua(S.src(h))}" alt=""></button>`).join('')}</div>${khac&&mac.length?`<button type="button" class="laymac" data-laymac>Cho ${mac.length} món đang mặc vào giỏ</button>`:''}</div><figcaption class="nho" id="do3d" aria-live="polite">Bấm hình bên phải để thử món khác. ${chuNg(p)}</figcaption></figure>`}
/* làm nóng phần 3D khi khách vừa chạm vào ô nhắn, để lúc phối đồ không phải chờ */
let daNong=0;function nong(){if(daNong)return;daNong=1;import('./mau3d.js').then(m=>m.nong()).catch(()=>{})}
function gan3d(p,giu){if(!P3)return;if(!p||p!==P3.p){if(giu&&p?.nguoi&&P3.p.nguoi)return;return dong3d()}const c=$_('cho3d');if(c&&P3.el.parentElement!==c)c.append(P3.el);nhanDem()}
const nhanDem=()=>{const b=document.querySelector('[data-p3=dem]');if(b&&P3?.api)b.textContent=P3.api.dem?'Ban ngày':'Ban đêm'}
function lenh3d(k){const a=P3?.api;if(!a)return;({vong:a.xoay,ca:()=>a.nhin(0),nua:()=>a.nhin(1),duoi:()=>a.nhin(2),xoay:a.xoay,dem:()=>{a.ngayDem(!a.dem);nhanDem()},tren:()=>a.goc('tren'),dau:()=>a.goc('dau'),gan:()=>a.gan(.8),xa:()=>a.gan(1.25)})[k]?.()}
function keo(e,S,M){if(S.phong.xem==='3d')return;const i=e.target.closest?.('[data-do]');if(!i)return;e.preventDefault();const p=S.phong,d=p.dat.find(d=>d.id===i.dataset.do),k=i.parentElement.getBoundingClientRect(),x0=e.clientX,y0=e.clientY,a=d.x,b=d.y;i.setPointerCapture(e.pointerId);i.classList.add('keo')
 i.onpointermove=m=>{d.x=kep(a+(m.clientX-x0)/k.width*100,3,97);d.y=kep(b+(m.clientY-y0)/k.height*100,d.tren?8:p.chan+1.5,98);i.style.left=d.x+'%';i.style.top=d.y+'%';i.style.height=tiLe(p,d)*M(d.id).cao+'%';i.style.zIndex=Math.round(d.tren?200+d.y:d.y)}
 i.onpointerup=i.onpointercancel=()=>{i.onpointermove=null;i.classList.remove('keo')}}
/* ảnh khách đưa: thu nhỏ, bỏ thông tin kèm theo ảnh */
async function anhPhong(f){const i=new Image;i.src=typeof f==='string'?f:URL.createObjectURL(f);await i.decode();const k=Math.min(1,1100/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=i.naturalWidth*k;c.height=i.naturalHeight*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return{url:c.toDataURL('image/jpeg',.82),blob:await new Promise(r=>c.toBlob(r,'image/jpeg',.82))}}
window.TV={macDuoc:i=>MAC3.includes(i),nong,async doiDo(p,mon){p.nguoi.mon=[...mon];p.goc=[...mon];if(P3?.p!==p)return;if(P3.api.macDuoc(mon))P3.api.dat(mon);else return mo3d(p)},chinhNguoi,veNguoi,thu(p,id){if(P3?.p!==p)return;const l=P3.api.thu(id),du=P3.api.macDuoc(l);p.nguoi.mon=l;if(!du)mo3d(p)},VIEC,FORM,size,hop,doc,ghi,bao,moiMua,suThat,loiPhieu,LENH,JS,chinhPhong,vePhong,keo,mo3d,gan3d,lenh3d,hien3d:()=>P3?.api.hien(),get p3(){return P3?.api},anhPhong}
}
