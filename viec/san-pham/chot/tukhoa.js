/* Từ khoá gợi ý: chữ khách hay gõ khi tìm đồ. Chỉ đưa ra từ mà shop đang có hàng khớp.
   Nguồn theo thứ tự: từ nhiều khách tìm thật (máy chủ đếm), từ máy này hay tìm, rồi nhu cầu thường gặp theo giờ trong ngày.
   Chỉ đếm từ khoá đã có trong danh sách, không cất nguyên câu khách gõ. Trang và máy chủ dùng chung. */
{const tron=t=>window.GM.tron(String(t||'')).replace(/[^a-z0-9]+/g,' ').trim(),co=(h,r)=>r.test(` ${tron(h.ten)} ${tron(h.loai)} `)
/* nhu cầu hay gặp: [chữ, hàng phải có, giờ hợp] */
const NHU=[['cà phê sữa đá',/ ca phe /,[5,11]],['trà chanh',/ tra.* chanh /,[11,17]],['nước cam',/ nuoc cam /,[10,16]],['trà sữa',/ tra sua /,[13,23]],['cơm trưa',/ com (?!bo)/,[10,13]],['bánh mì',/ banh mi /,[5,10]],['phối đồ đi chơi',[/ ao (?!be|thun trang cho)/,/ quan (?!an)| chan vay /]],['quà sinh nhật',/ nen thom | dong ho | gau bong | vi da | hop qua /],['đồ chơi cho bé',/ tre em /],['váy đi tiệc',/ vay hoa | dam | vay dai /],['đèn đọc sách',/ den (dung|ban|doc)/,[18,24]],['bình giữ nhiệt',/ giu nhiet /],['áo khoác',/ ao khoac /],['áo thun',/ ao thun /],['balo đi học',/ balo /]]
/* tên món rút còn phần khách hay gõ */
const DAI=/^(xe mô hình|xe đạp|xe máy|bình giữ nhiệt|sạc dự phòng|nồi cơm điện|máy xay sinh tố|áo sơ mi|áo len|cà phê sữa đá|trà sữa \S+|bún \S+|bánh \S+ \S+)/,ngan=h=>{if(h.goi?.[0])return h.goi[0].toLowerCase();const t=(h.ten||'').normalize('NFC').toLowerCase().trim(),m=DAI.exec(t);if(m)return m[1];const b=/^bộ (?:đồ|quần áo)[^,]*? (?:nam|nữ)(?!\p{L})/u.exec(t);if(b)return b[0];const n=t.split(/[,(]/)[0].split(/\s+/).slice(0,2).join(' ');return/^bộ đồ$| (gồm|có|cho|của|và|với|màu|size|tay|in|hình|từ|kèm|dài|ngắn|hai|một|\d+)$/.test(n)?'':n}
let khoa_='',ds_=[]
/* mọi từ khoá dùng được với kệ hàng này, không trùng */
function tu(hang){const k=hang.length+'|'+(hang[0]?.id||'')+'|'+(hang.at(-1)?.ten||'')+'|'+hang.reduce((a,h)=>a+(h.ten||'').length,0);if(k===khoa_)return ds_;const m=new Map,them=(t,loai,x={})=>{const s=tron(t);if(s.length>1&&s.length<=40&&!m.has(s))m.set(s,{t,s,loai,...x})}
 for(const[t,r,gio]of NHU){const h=hang.find(h=>co(h,[].concat(r)[0]));if(h&&[].concat(r).every(r=>hang.some(h=>co(h,r))))them(t,h.loai,{nhu:1,gio,id:h.id})}for(const h of hang)them(ngan(h),h.loai,{id:h.id});khoa_=k;return ds_=[...m.values()]}
/* câu khách gõ thành một từ khoá có sẵn, dài nhất khớp được. Không khớp thì bỏ qua */
const rut=(t,hang)=>{const s=` ${tron(t).slice(0,200)} `;return tu(hang).filter(x=>s.includes(` ${x.s} `)).sort((a,b)=>b.s.length-a.s.length)[0]?.t||''}
window.TUKHOA={tu,rut,tron}
if(window.CH&&document.body){const{$,esc}=CH,S=()=>CH.S,MC=window.MAYCHU,SAN=window.SAN,K='chot-tu-tim',conHang=()=>S().hang.filter(h=>S().ton[h.id]!==0)
 const doc=()=>{try{return JSON.parse(localStorage.getItem(K))||{}}catch{return{}}}
 function ghi(t){const k=rut(t,S().hang);if(!k)return;const d=doc();d[k]={n:(d[k]?.n||0)+1,t:Date.now()};try{localStorage.setItem(K,JSON.stringify(Object.fromEntries(Object.entries(d).sort((a,b)=>b[1].t-a[1].t).slice(0,30))))}catch{}if(MC||SAN)fetch(SAN?'/tu':MC.goc+'/tu',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({tu:k}),keepalive:true}).catch(()=>{})}
 /* chọn vài từ, không để một loại hàng chiếm hết */
 function goiY(n=7){const l=tu(conHang()),g=new Date().getHours(),d=doc(),hot=(MC||SAN)?.tu||[],diem=x=>{const h=hot.indexOf(x.t);return(h>=0?100-h:0)+(d[x.t]?.n>1?40+Math.min(9,d[x.t].n):0)+(x.nhu?10:0)+(x.gio?(g>=x.gio[0]&&g<x.gio[1]?12:-14):0)},xep=l.map((x,i)=>[x,diem(x)-i*.01]).sort((a,b)=>b[1]-a[1]),dem={},r=[],mon=new Set;for(const[x,v]of xep){if(r.length>=n)break;if(v<40&&mon.has(x.id))continue;if(r.some(y=>` ${tron(y)} `.includes(` ${x.s} `)||` ${x.s} `.includes(` ${tron(y)} `)))continue;if(v<40&&(dem[x.loai]||0)>=2)continue;dem[x.loai]=(dem[x.loai]||0)+1;mon.add(x.id);r.push(x.t)}return r}
 /* đang gõ dở thì đưa từ khớp: đầu từ khoá trước, rồi tới đầu một chữ bên trong */
 function tiep(t,n=6){const s=tron(t);if(!s||s.length>30)return[];return tu(conHang()).map(x=>[x,x.s===s?0:x.s.startsWith(s)?3:` ${x.s}`.includes(` ${s}`)?2:0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]||a[0].s.length-b[0].s.length).slice(0,n).map(x=>x[0].t)}
 /* đang xem món này thì hay tìm thêm gì: cùng loại hàng, khác món */
 function lienQuan(ids,n=2,kieu=''){const h=ids.map(CH.M).filter(Boolean),l=new Set(h.map(x=>x.loai)),bo=new Set(h.map(x=>tron(ngan(x))));return tu(conHang()).filter(x=>!x.nhu&&l.has(x.loai)&&!bo.has(x.s)&&!h.some(y=>` ${tron(y.ten)} `.includes(` ${x.s} `))&&!(kieu&&(p=>p&&p!==kieu)(window.LOGIC.phai(CH.M(x.id))))).slice(0,n).map(x=>x.t)}
 $('nhan').addEventListener('input',()=>CH.veGoi())
 Object.assign(window.TUKHOA,{ghi,goiY,tiep,lienQuan})}}
