/* Kênh nối máy khách với màn hình quán. Ba nơi cất phiếu, cùng một cách gọi:
   - máy chủ của quán (window.MAYCHU), cho khách thật
   - kho của trang trong Claude (db), cho các máy cùng tài khoản
   - trình duyệt này, khi không có hai cái trên */
{const KHO='chot-kenh',nghe=[],moi=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);let phieu={},cai={},noi='may',db=null,tien=null,tu=false
const bao=()=>nghe.forEach(f=>f()),doc=()=>{try{const x=JSON.parse(localStorage.getItem(KHO));phieu=x?.phieu||{};cai=x?.cai||{}}catch{}},ghi=()=>{const l=Object.values(phieu).sort((a,b)=>b.t-a.t).slice(0,400);phieu=Object.fromEntries(l.map(p=>[p.id,p]));try{localStorage.setItem(KHO,JSON.stringify({phieu,cai}))}catch{}}
const MC=window.MAYCHU,KK='chot-khoa-'+(MC?.id||''),khoa=()=>{try{return localStorage.getItem(KK)||''}catch{return''}},cuaToi=()=>{try{return JSON.parse(localStorage.getItem('chot-toi'))||[]}catch{return[]}}
async function goi(d,b){const r=await fetch(`${MC.goc}/${d}`,{method:b?'POST':'GET',headers:{'content-type':b instanceof Blob?b.type:'application/json',...(khoa()?{'x-khoa':khoa()}:{})},...(b?{body:b instanceof Blob?b:JSON.stringify(b)}:{})}),j=await r.json();if(!r.ok)throw Object.assign(Error(j.loi),{code:'may',noi:j.loi});return j}
let cu='';async function hoi(){try{const j=await goi('phieu?ids='+cuaToi().slice(0,20).join()),s=JSON.stringify(j);if(s!==cu){cu=s;phieu=Object.fromEntries(j.phieu.map(p=>[p.id,p]));cai=j.cai;tien=j.tien||null;tu=j.tu;bao()}}catch{}}
const san=(async()=>{if(MC){noi='quan';await hoi();setInterval(hoi,2000);return}
 doc();addEventListener('storage',e=>{if(e.key===KHO){doc();bao()}})
 db=await Promise.race([Promise.resolve(window.claude?.use?.('db')).catch(()=>null),new Promise(r=>setTimeout(r,8000,null))])??null
 if(db){noi='claude';phieu={};cai={};const hong=()=>{noi='may';db=null;doc();bao()};await new Promise(ok=>{setTimeout(ok,8000);db.collection('phieu').where('t','>',Date.now()-2*864e5).onSnapshot(s=>{phieu=Object.fromEntries(s.docs.map(d=>[d.id,{...structuredClone(d.data()),id:d.id}]));bao();ok()},()=>{hong();ok()})});db?.doc('cai/shop').onSnapshot(s=>{cai=s.exists?structuredClone(s.data()):{};bao()},()=>{})}})()
/* đơn của shop đang chạy trên máy này. Đơn khách đặt ở shop khác thì quầy không thấy, không thu tiền giúp */
const donToi=p=>!!MC||(p.sh?p.sh==='shop':!/(^|, )(Shop|Quán|Hàng) mẫu/.test(p.shop||''))
window.KENH={cuaToi:donToi,dsShop:()=>KENH.ds().filter(donToi),goi,get tien(){return tien},get tu(){return tu},san,ds:()=>Object.values(phieu).sort((a,b)=>a.t-b.t),lay:i=>phieu[i],get cai(){return cai},get noi(){return noi},khoa,khi:f=>nghe.push(f),
 async them(p){await san;if(MC){const q=await goi('phieu',p);phieu[q.id]=q;setTimeout(bao);return q.id}const id=moi();p={...p,id,t:Date.now(),tu:Date.now()};if(db)await db.doc('phieu/'+id).set(p);phieu[id]=p;if(!db)ghi();bao();return id},
 async sua(id,x){await san;if(!phieu[id])return;if(!MC&&x.nhan)x=NGANH.sau(NGANH.MAU[phieu[id].k]||NGANH.MAU.giao,phieu[id]);if(!MC&&x.nhan_tin){const a=x.ai==='q'?'q':'k';x={tin:[...(phieu[id].tin||[]),{a,t:Date.now(),s:String(x.nhan_tin).slice(0,300)}].slice(-40)}}if(!MC&&x.xin)x={th:{ly:String(x.xin).slice(0,200),t:Date.now(),tt:'cho'}};if(!MC&&x.trth)x={th:{...phieu[id].th,tt:x.trth}};if(MC){phieu[id]=await goi('phieu/'+id,x)}else{if(db)await db.doc('phieu/'+id).update(x);phieu[id]={...phieu[id],...x};if(!db)ghi()}bao()},
 async datCai(x){await san;if(MC)cai=await goi('cai',x);else{const c={...cai,...x};if(db)await db.doc('cai/shop').set(c);cai=c;if(!db)ghi()}bao()},
 nhapKhoa(k){try{localStorage.setItem(KK,k)}catch{}cu='';return hoi()}}}
