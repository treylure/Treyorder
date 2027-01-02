/* Kênh nối máy khách với màn hình quán. Bốn nơi cất phiếu, cùng một cách gọi:
   - máy chủ của quán (window.MAYCHU), web riêng của một shop
   - máy chủ của trang chung (window.SAN), nhiều shop thật, đơn nào gửi đúng shop đó
   - kho của trang trong Claude (db), cho các máy cùng tài khoản
   - trình duyệt này, khi không có mấy cái trên */
{const KHO='chot-kenh',nghe=[],moi=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);let nguoiTheo=null,phieu={},cai={},tro={},dgShop=[],noi='may',db=null,tien=null,tu=false
const bao=()=>nghe.forEach(f=>f()),doc=()=>{try{const x=JSON.parse(localStorage.getItem(KHO));phieu=x?.phieu||{};cai=x?.cai||{}}catch{}},ghi=()=>{const l=Object.values(phieu).sort((a,b)=>b.t-a.t).slice(0,400);phieu=Object.fromEntries(l.map(p=>[p.id,p]));try{localStorage.setItem(KHO,JSON.stringify({phieu,cai}))}catch{}}
const MC=window.MAYCHU,SAN=window.SAN,KK='chot-khoa-'+(MC?.id||''),khoa=()=>{try{return localStorage.getItem(KK)||''}catch{return''}},lay_=(k,m)=>{try{return JSON.parse(localStorage.getItem(k))||m}catch{return m}},cat_=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},cuaToi=()=>lay_('chot-toi',[])
/* khoá nhân viên cất riêng và chỉ dùng ở trang Quầy, nên mở trang chủ shop bằng máy này vẫn là khách */
const KNV='chot-nv-'+(MC?.id||''),khoaNv=()=>{try{return MC?.quay?localStorage.getItem(KNV)||'':''}catch{return''}},vao_=()=>khoa()||khoaNv();let laNv=false,saiK=false,kNv=''
async function goi(d,b,goc=MC.goc){const r=await fetch(`${goc}/${d}`,{method:b?'POST':'GET',headers:{'content-type':b instanceof Blob?b.type:'application/json',...(MC&&vao_()?{'x-khoa':vao_()}:{})},...(b?{body:b instanceof Blob?b:JSON.stringify(b)}:{})}),j=await r.json();if(!r.ok)throw Object.assign(Error(j.loi),{code:'may',noi:j.loi});return j}
/* mã cuộc trò chuyện của khách với từng shop: {mã shop: mã trò chuyện}. Trang của một shop thì khoá là id của shop đó */
const KT='chot-tro',maTro=()=>lay_(KT,{}),nhoTro=(sh,id)=>cat_(KT,{...maTro(),[sh]:id})
/* ---------- trang chung: mã món có kèm mã shop, gửi đi thì bỏ, nhận về thì ghép lại ---------- */
/* gửi tệp lớn, báo được đã gửi tới đâu */
const guiTep=(d,b,bao,sg)=>new Promise((ok,no)=>{const x=new XMLHttpRequest,bo=()=>x.abort();x.open('POST',`${MC.goc}/${d}`);x.setRequestHeader('content-type',b.type);x.setRequestHeader('x-khoa',khoa());x.upload.onprogress=e=>e.lengthComputable&&bao?.(e.loaded/e.total);x.onload=()=>{let j={};try{j=JSON.parse(x.responseText)}catch{}x.status===200?ok(j):no({noi:j.loi||'Máy chủ chưa nhận được video. Bạn thử lại nhé.'})};x.onerror=()=>no({noi:'Mất mạng khi đang gửi. Bạn thử lại nhé.'});x.onabort=()=>no({huy:1});sg?.addEventListener('abort',bo);x.onloadend=()=>sg?.removeEventListener('abort',bo);x.send(b)})
const KSD='chot-san-don',bo=i=>String(i).split('__').pop(),shopSan=i=>SAN.shops.find(s=>s.id===i),goiS=(sh,d,b)=>goi(d,b,'/'+encodeURIComponent(sh)),vao=(sh,p)=>({...p,sh,shop:shopSan(sh)?.ten||sh,mon:p.mon.map(m=>({...m,id:`${sh}__${m.id}`})),...(p.dg?{dg:Object.fromEntries(Object.entries(p.dg).map(([k,v])=>[`${sh}__${k}`,v]))}:{})}),caiS={}
async function hoiSan(){const don=lay_(KSD,{}),ch=maTro(),cac=new Set([...Object.values(don),...Object.keys(ch).filter(shopSan)]);let doi=0
 await Promise.all([...cac].slice(0,20).map(async sh=>{const ids=cuaToi().filter(i=>don[i]===sh).slice(0,20);try{const j=await goiS(sh,`phieu?ids=${ids.join()}&tro=${ch[sh]||''}`),s=JSON.stringify(j);if(caiS[sh]?.s===s)return;caiS[sh]={s,cai:j.cai,tu:j.tu};for(const p of j.phieu)phieu[p.id]=vao(sh,p);for(const c of j.tro||[])tro[c.id]={...c,sh,shop:shopSan(sh)?.ten||sh};doi=1}catch{}}));if(doi)bao()}
let cu='';async function hoi(){try{const j=await goi(`phieu?ids=${cuaToi().slice(0,20).join()}&tro=${maTro()[MC.id]||''}`),s=JSON.stringify(j);if(s!==cu){cu=s;phieu=Object.fromEntries(j.phieu.map(p=>[p.id,p]));tro=Object.fromEntries((j.tro||[]).map(c=>[c.id,{...c,sh:MC.id,shop:MC.ten}]));dgShop=j.dg||[];nguoiTheo=j.theo??null;cai=j.cai;tien=j.tien||null;tu=j.tu;duyet=j.duyet||null;laNv=!!j.nv;kNv=j.kNv||'';saiK=!!vao_()&&!j.tien&&!j.nv;bao()}}catch{}}
const san=(async()=>{if(MC){noi='quan';await hoi();setInterval(hoi,2000);return}
 if(SAN){noi='san';await hoiSan();setInterval(()=>document.hidden||hoiSan(),4000);return}
 doc();addEventListener('storage',e=>{if(e.key===KHO){doc();bao()}})
 db=await Promise.race([Promise.resolve(window.claude?.use?.('db')).catch(()=>null),new Promise(r=>setTimeout(r,8000,null))])??null
 if(db){noi='claude';phieu={};cai={};const hong=()=>{noi='may';db=null;doc();bao()};await new Promise(ok=>{setTimeout(ok,8000);db.collection('phieu').where('t','>',Date.now()-60*864e5).onSnapshot(s=>{phieu=Object.fromEntries(s.docs.map(d=>[d.id,{...structuredClone(d.data()),id:d.id}]));bao();ok()},()=>{hong();ok()})});db?.doc('cai/shop').onSnapshot(s=>{cai=s.exists?structuredClone(s.data()):{};bao()},()=>{})}})()
/* đơn của shop đang chạy trên máy này. Đơn khách đặt ở shop khác thì quầy không thấy, không thu tiền giúp */
const donToi=p=>!!MC||!!SAN||(p.sh?p.sh==='shop':!/(^|, )(Shop|Quán|Hàng) mẫu/.test(p.shop||''))
const ds=()=>Object.values(phieu).filter(p=>!p.tro).sort((a,b)=>a.t-b.t),shP=p=>p.sh||(donToi(p)?'shop':'mau'),xongT=p=>!p.huy&&p.th?.tt!=='dong_y'&&(!!p.xong||p.k!=='rieng'&&Array.isArray(p.mon)&&NGANH.giai(NGANH.MAU[p.k]||NGANH.MAU.giao,p)==='da')
/* cất một phiếu hay một cuộc trò chuyện ở máy này hoặc kho trong Claude */
async function cat(id,p){if(db)await db.doc('phieu/'+id).set(p);phieu[id]=p;if(!db)ghi();bao();return p}
async function datCai(x){await san;if(MC)cai=await goi('cai',x);else{const c={...cai,...x};if(db)await db.doc('cai/shop').set(c);cai=c;if(!db)ghi()}bao()}
/* ---------- trò chuyện với chủ shop ---------- */
const tros=()=>MC||SAN?Object.values(tro):Object.values(phieu).filter(p=>p.tro)
async function nhan(sh,ten,s,o={}){await san;const ai=o.ai==='q'?'q':'k';if(MC||SAN){const g=MC?goi:(d,b)=>goiS(sh,d,b),c=await g('chat',{id:o.id||maTro()[sh]||undefined,s,ten:o.ten,mon:o.mon?bo(o.mon):''}).catch(e=>{/* shop đã xoá cuộc cũ thì mở cuộc mới */if(/Không có cuộc/.test(e.noi)&&ai==='k'){nhoTro(sh,'');return g('chat',{s,ten:o.ten,mon:o.mon?bo(o.mon):''})}throw e});if(ai==='k')nhoTro(sh,c.id);tro[c.id]={...c,sh,shop:ten};bao();return c.id}
 const id=o.id||maTro()[sh]||moi(),c=phieu[id]||{id,tro:1,sh,shop:ten,ten:o.ten||'Khách',tin:[],dq:0,dk:0},t=Date.now();if(ai==='k')nhoTro(sh,id);await cat(id,{...c,shop:ten,tin:[...c.tin,{a:ai,t,s:String(s).slice(0,500),...(o.mon?{mon:o.mon}:{})}].slice(-100),t,[ai==='q'?'dq':'dk']:t});return id}
async function daDoc(id,ai){const c=MC||SAN?tro[id]:phieu[id],k=ai==='q'?'dq':'dk';if(!c||(c[k]||0)>=c.t)return;if(MC||SAN){c[k]=Date.now();await(MC?goi:(d,b)=>goiS(c.sh,d,b))('chat',{id,doc:1}).catch(()=>{});bao()}else await cat(id,{...c,[k]:Date.now()})}
/* ---------- đánh giá và lượt mua, chỉ tính từ đơn thật ---------- */
let nhoTk=null,dauTk='';const tb=(a,n)=>n?Math.round(a/n*10)/10:0
function tkMay(){const l=ds(),d=l.length+'|'+l.filter(xongT).length+'|'+(cai.dg||[]).length+'|'+(cai.dg?.[0]?.t||0);if(d===dauTk&&nhoTk)return nhoTk;const o={},g=k=>o[k]??=[0,0,0];for(const x of cai.dg||[]){for(const k of[`${x.sh}|${x.mon}`,`${x.sh}|`]){g(k)[0]+=x.sao;g(k)[1]++}}for(const p of l)if(xongT(p)&&Array.isArray(p.mon))for(const m of p.mon)for(const k of[`${shP(p)}|${m.id}`,`${shP(p)}|`])g(k)[2]+=m.sl;for(const v of Object.values(o))v[0]=tb(v[0],v[1]);dauTk=d;return nhoTk=o}
const DG={
 /* [sao trung bình, số đánh giá, đã bán] của một món, hoặc của cả shop khi không có món */
 tk(sh,h){if(SAN){if(h)return h.dg||[0,0,0];const s=shopSan(sh);return s?[s.sao,s.n,s.ban]:[0,0,0]}if(MC){const k=MC.dg;return h?k?.mon[h.id]||[0,0,0]:k?[k.sao,k.n,k.ban]:[0,0,0]}return tkMay()[`${sh}|${h?.id||''}`]||[0,0,0]},
 async ds(sh,mon){await san;if(MC||SAN)return MC?goi('danh-gia?mon='+encodeURIComponent(mon||'')):goiS(sh,'danh-gia?mon='+encodeURIComponent(mon?bo(mon):''));return(cai.dg||[]).filter(d=>d.sh===sh&&(!mon||d.mon===mon))},
 duoc:p=>!p.cs&&xongT(p),
 async gui(pid,mon,sao,s){await san;const p=phieu[pid];if(!p||!DG.duoc(p))throw{noi:'Nhận hàng rồi mới đánh giá được.'};if(MC||SAN){const q=await(MC?goi:(d,b)=>goiS(p.sh,d,b))('danh-gia',{phieu:pid,mon:bo(mon),sao,s});phieu[pid]=SAN?vao(p.sh,q):q;return bao()}
  const m=p.mon.find(m=>m.id===mon),l=[...(cai.dg||[])],i=l.findIndex(d=>d.p===pid&&d.mon===mon),ten=(p.ten||'').split(' ').pop(),x={...(l[i]||{id:moi(),p:pid,sh:shP(p),mon,ten:ten?ten[0].toUpperCase()+'***':'Khách',loai:[m.pl,m.size&&'size '+m.size].filter(Boolean).join(', ')}),sao,s:String(s||'').slice(0,500),t:Date.now()};if(i>=0)l.splice(i,1);await datCai({dg:[x,...l].slice(0,500)});await cat(pid,{...phieu[pid],dg:{...p.dg,[mon]:sao}})},
 cuaShop:()=>MC?dgShop:(cai.dg||[]).filter(d=>d.sh==='shop'),
 async traLoi(id,tl){if(MC){const d=await goi('danh-gia',{id,tl});dgShop=dgShop.map(x=>x.id===id?d:x);cu='';return bao()}await datCai({dg:(cai.dg||[]).map(d=>d.id===id?{...d,tl:String(tl).slice(0,400)}:d)})}}
/* báo máy chủ có thêm hay bớt một người theo dõi, chỉ gửi mã ngẫu nhiên của máy này */
const theo=(sh,co)=>{if(!SAN)return;let ma=lay_('chot-ma-theo','');if(!ma)cat_('chot-ma-theo',ma=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join(''));goiS(sh,'theo',{ma,co:co?1:0}).catch(()=>{})}
/* báo vi phạm: dùng mã ngẫu nhiên riêng, không dính tới mã theo dõi shop */
const baoBai=(sh,d)=>{let ma=lay_('chot-ma-bao','');if(!ma)cat_('chot-ma-bao',ma=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join(''));return SAN?goiS(sh,'bao',{...d,ma}):goi('bao',{...d,ma})}
let duyet=null
window.KENH={guiTep,bao:baoBai,xemPhim:'',get duyet(){return duyet},theo,get nguoiTheo(){return nguoiTheo},cuaToi:donToi,dsShop:()=>KENH.ds().filter(donToi),goi,get tien(){return tien},get tu(){return tu},san,ds,lay:i=>phieu[i],get cai(){return cai},get noi(){return noi},khoa,khi:f=>nghe.push(f),
 /* tài khoản nhận tiền của đúng shop trong đơn */
 nhCua:p=>SAN?caiS[p?.sh]?.cai?.nh:cai.nh,tuCua:p=>SAN?!!caiS[p?.sh]?.tu:tu,DG,tros,nhan,daDoc,troCua:sh=>tros().find(c=>c.id===maTro()[sh]),troToi:()=>{const m=new Set(Object.values(maTro()));return tros().filter(c=>m.has(c.id)).sort((a,b)=>b.t-a.t)},
 /* xin mã voucher sau khi chơi xong. Bản xem thử không có máy chủ thì tự tạo mã trên máy này */
 async layVc(sh,vc){if(MC)return goi('choi',{});if(SAN)return goiS(sh,'choi',{});const t=Date.now();return{ma:'v'+moi(),giam:vc.giam,tu:vc.tu,t,het:t+7*864e5}},
 /* nhờ model trên máy chủ đoán việc khách muốn làm, chờ quá 4 giây thì thôi */
 /* nhờ máy chủ xem lại ảnh mà máy này chưa chắc. Máy chủ không có phần nhìn ảnh thì trả về rỗng */
 get coMat(){return!!(MC?.mat||SAN?.mat&&SAN.shops?.length)},
 async nhin(anh,ds){const g=MC?.mat?goi('nhin',{anh,ds}):SAN?.mat&&SAN.shops?.length?goiS(SAN.shops[0].id,'nhin',{anh,ds}):null;return g?Promise.race([g,new Promise(k=>setTimeout(k,15000,null))]).catch(()=>null):null},
 lenh(cau,sh){const g=MC?goi('lenh',{cau}):SAN&&sh?goiS(sh,'lenh',{cau}):null;return g?Promise.race([g.then(r=>r.viec||''),new Promise(k=>setTimeout(k,4000,''))]).catch(()=>''):Promise.resolve('')},
 async them(p){await san;if(SAN){const q=vao(p.sh,await goiS(p.sh,'phieu',{...p,mon:p.mon.map(m=>({...m,id:bo(m.id)}))}));cat_(KSD,Object.fromEntries([[q.id,p.sh],...Object.entries(lay_(KSD,{}))].slice(0,40)));phieu[q.id]=q;setTimeout(()=>{bao();hoiSan()});return q.id}if(MC){const q=await goi('phieu',p);phieu[q.id]=q;setTimeout(bao);return q.id}const id=moi();await cat(id,{...p,mon:p.mon.map(m=>{const h=window.CH?.M?.(m.id),mt=h&&[h.mo,...h.tt||[]].filter(Boolean).join(' ').slice(0,400);return mt?{...m,mt}:m}),id,t:Date.now(),tu:Date.now()});return id},
 async sua(id,x){await san;if(!phieu[id])return;const xa=MC||SAN;if(!xa&&x.nhan)x=NGANH.sau(NGANH.MAU[phieu[id].k]||NGANH.MAU.giao,phieu[id]);if(!xa&&x.xoa_tt){const p=phieu[id],xong=p.xong||p.huy||NGANH.giai(NGANH.MAU[p.k]||NGANH.MAU.giao,p)==='da';x={xoa_tt:Date.now(),qc:0,...(xong?{tin:[],ghi:'',loi:''}:{})}}if(!xa&&x.nhan_tin){const a=x.ai==='q'?'q':'k';x={tin:[...(phieu[id].tin||[]),{a,t:Date.now(),s:String(x.nhan_tin).slice(0,300)}].slice(-40)}}if(!xa&&x.xin)x={th:{ly:String(x.xin).slice(0,200),t:Date.now(),tt:'cho'}};if(!xa&&x.trth)x={th:{...phieu[id].th,tt:x.trth}};if(SAN){const sh=phieu[id].sh;phieu[id]=vao(sh,await goiS(sh,'phieu/'+id,x))}else if(MC){phieu[id]=await goi('phieu/'+id,x)}else{if(db)await db.doc('phieu/'+id).update(x);phieu[id]={...phieu[id],...x};if(!db)ghi()}bao()},
 datCai,get laNv(){return laNv},get saiKhoa(){return saiK},get kNv(){return kNv},vao:()=>vao_(),
 async khoaNv(viec){kNv=(await goi('khoa-nv',{viec})).khoa;bao()},
 async nhapKhoa(k){const d=(a,b)=>{try{b?localStorage.setItem(a,b):localStorage.removeItem(a)}catch{}};d(KNV);d(KK,k);cu='';await hoi();if(laNv){d(KK);if(MC.quay)d(KNV,k)}}}}
