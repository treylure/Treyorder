/* Phần tư vấn của agent: luật tính bằng mã (size, tuổi, tiền, đơn cũ) và lời dặn cho Claude */
{
const NL=['S','M','L','XL'],bac=(x,m)=>{const i=m.findIndex(k=>x<=k);return i<0?9:i}
const VIEC={
 do:{ten:'Phối đồ đi chơi',anh:'vay'},
 /* an: agent vẫn hiểu khi khách nhắn, chỉ không có nút */
 phong:{ten:'Chọn đồ trong nhà',anh:'sofa',an:1},
 uong:{ten:'Uống gì hôm nay',anh:'cacao'},
 be:{ten:'Mua đồ cho con',anh:'gau'},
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
const loiPhieu=(x,tien,S)=>{return{
 cu:()=>{const m=S.cu.flatMap(d=>d.mon).find(m=>m.id===x.mon);return`Lần trước mình mua ${m?.ten||'một món'}. ${x.them||'Mình muốn mua lại'}`}}[x.viec]()}
const CACH={
 do:'Phối một bộ mặc được ngay: áo và quần, hoặc váy, thêm phụ kiện nếu còn tiền. Xét chỗ đi, màu với màu, có đi lại nhiều không. Không nhận xét về cân nặng hay vóc dáng của khách, chỉ nói size.',
 phong:'Chọn 1 đến 4 món loại Đồ nhà hợp phòng khách nói và đủ tiền. Chỉ nói món, không nói vị trí đặt hay hứa dựng hình.',
 uong:'Chọn 1 đến 2 món trong loại Đồ uống theo tâm trạng, nóng lạnh. Nói một câu ấm áp, không dạy đời, không hứa đồ uống chữa buồn hay chữa bệnh. Khách khó ngủ thì tránh món có caffeine. Nếu khách nhắc đến chuyện tự làm hại mình: không bán gì, mon để trống, khuyên khách gọi ngay người thân hoặc 115.',
 be:'Chọn đồ đúng tuổi của bé, chia tiền cho hợp: món bé cần, rồi món bé thích.',
 cu:'Khách nói về món đã mua. Món dùng một lần (đồ uống, nến, túi) thì cho vào giỏ luôn. Món dùng lâu vừa mua thì đừng bỏ vào giỏ ngay: nhắc đã mua khi nào, size gì, rồi gợi ý 1 đến 2 món đi cùng món cũ thay vì mua trùng, và để khách quyết. Khách nói cũ hỏng, mất, mua tặng hoặc vẫn muốn thì bỏ vào giỏ đúng size cũ.'}
const LENH=`Khi khách cần phân tích (đi đâu mặc gì, chọn đồ trong nhà, tâm trạng uống gì, mua cho con, mua lại), hãy suy từ hoàn cảnh của khách:
${Object.entries(CACH).map(([k,v])=>`- ${k}: ${v}`).join('\n')}
Luôn chọn món ngay trong lượt này, không bắt khách điền hay trả lời trước. Chưa biết size hay tuổi bé thì vẫn chọn bộ hợp nhất với điều khách đã nói; chưa rõ tuổi bé thì chỉ lấy món không ghi tuổi tối thiểu. Đừng hỏi số đo trong tra_loi, trang tự mời khách nói thêm.
"bo_ten": tên ngắn của bộ đồ. "phan_tich": 2 đến 4 ý, mỗi ý dưới 16 từ, nói vì sao hợp chỗ đi, màu, phòng, tuổi hay tâm trạng của khách này. "ngan_sach": số tiền khách nói, không có thì 0. "ca_bo": true nếu các món mua chung thành một bộ, false nếu là các lựa chọn thay nhau.`
const JS=',"bo_ten":"","phan_tich":[""],"ngan_sach":0,"ca_bo":false'
window.TV={VIEC,size,hop,doc,ghi,bao,moiMua,suThat,loiPhieu,LENH,JS}
}
