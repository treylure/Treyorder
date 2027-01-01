/* Khách chọn quán: các shop gần đây, và khi nhiều quán cùng bán một món thì hỏi khách lấy ở quán nào */
{const{$,esc,tien,huy}=CH,S=()=>CH.S,KV='chot-vitri',G=window.GAN;let me=(()=>{try{const x=JSON.parse(localStorage.getItem(KV));return{vt:G.vtOk(x?.vt)?x.vt:null,tinh:x?.tinh||''}}catch{return{vt:null,tinh:''}}})(),bao='',dangLay=0
/* chưa chọn vị trí thì lấy tỉnh của địa chỉ nhận hàng, khỏi hỏi lại */
const noi_=()=>me.vt||me.tinh?me:{...me,tinh:window.DON?.macDinh()?.tinh||''}
const cat=x=>{me={...me,...x};try{localStorage.setItem(KV,JSON.stringify(me))}catch{}CH.veHet()}
const toaDo=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok([+p.coords.latitude.toFixed(4),+p.coords.longitude.toFixed(4)]),no,{timeout:12000,maximumAge:3e5}):no())
const SAN=window.SAN,hangCua=i=>HANG.filter(h=>h.id.startsWith(i+'__')),dsSan=SAN?SAN.shops.map(s=>({...s,hang:hangCua(s.id)})):null
const ds=()=>{if(SAN)return dsSan;const l=window.WEB?.nap();return[...(l?.hang?.length&&!l.an?[{...l,hang:l.hang.filter(DUYET.monDuoc),id:'shop'}]:[]),...G.MAU]}
/* hàng mẫu trên trang chính chia về từng shop mẫu, để khách biết shop nào bán gì . Trò chơi chỉ shop thật mới mở, nên shop mẫu không có */
const SHOP_=[{id:'tu-do',ten:'Shop mẫu Tủ Đồ',cau:'Quần áo và phụ kiện',loai:['Quần áo','Phụ kiện'],mau:'#8d452b',vc:{giam:20000,tu:200000,sl:20,cach:'lay'}},{id:'goc-nha',ten:'Shop mẫu Góc Nhà',cau:'Đồ nhà, đèn và cây',loai:['Đồ nhà'],mau:'#2c5d3f',vc:{giam:25000,tu:250000,sl:20,cach:'lay'}},{id:'ly-nuoc',ten:'Shop mẫu Ly Nước',cau:'Cà phê, trà và nước ép',loai:['Đồ uống'],mau:'#0b6b8a',vc:{giam:10000,tu:60000,sl:20,cach:'lay'}},{id:'nha-be',ten:'Shop mẫu Nhà Bé',cau:'Đồ chơi và áo cho bé',loai:['Trẻ em'],mau:'#7a3b8f',vc:{giam:15000,tu:150000,sl:20,cach:'lay'}}].map(q=>({...q,laMau:1}))
const nhieu=()=>!window.MAYCHU&&S().tai==='san'
/* trả về hàm: món này của shop nào. Chỉ đọc kho một lần cho cả kệ */
const chuMon=()=>{if(!nhieu())return()=>null;if(SAN){const m=new Map(dsSan.map(s=>[s.id,s]));return h=>m.get(h.id.split('__')[0])||null}const l=window.WEB?.nap(),co=new Set((l?.hang||[]).map(h=>h.id)),toi=l&&{id:'shop',ten:l.ten,cau:l.cau,logo:l.logo,mau:l.mau};return h=>co.has(h.id)?toi:SHOP_.find(q=>q.loai.includes(h.loai))||null}
/* chia danh sách món theo shop, giữ thứ tự gặp */
const chia=ds=>{const f=chuMon(),m=new Map;for(const x of ds){const q=f(x.h||x),k=q?.id||'';if(!m.has(k))m.set(k,{q,ds:[]});m.get(k).ds.push(x)}return[...m.values()]}
const tenCac=ids=>chia(ids.map(i=>CH.M(i)).filter(Boolean)).map(n=>n.q?.ten).filter(Boolean).join(', ')
/* chia giỏ thành từng đơn: mỗi shop một đơn, tiền và phí giao tính riêng */
/* phí giao theo luật của đúng shop */
const luatQ=q=>q&&(SAN||q.id==='shop'&&q.phi!=null)?{phi:q.phi||0,mien:q.mien??1e15}:SHOP,phiQ=(q,t)=>{const l=luatQ(q);return!t||t>=l.mien?0:l.phi}
/* món này của shop nào, dùng cho đánh giá và nhắn tin */
const maShop=h=>{if(window.MAYCHU)return MAYCHU.id;const t=String(S().tai);return t.startsWith('q:')?t.slice(2):t==='shop'?'shop':h?chuMon()(h)?.id||'mau':''},tenShop=i=>[...SHOP_,...G.MAU].find(q=>q.id===i)?.ten||'Shop mẫu'
/* mọi shop đang có trên trang, để mở lại shop đã theo dõi */
const shopMa=i=>i==='shop'?(l=>l&&{...l,id:'shop'})(window.WEB?.nap()):SAN?dsSan.find(q=>q.id===i):[...SHOP_,...G.MAU].find(q=>q.id===i),cacShop=()=>SAN?dsSan:[...ds(),...SHOP_]
const nhom=ds=>(nhieu()?chia(ds):[{q:null,ds}]).map(n=>{const t=n.ds.reduce((a,m)=>a+m.gia*m.sl,0);const sh=window.MAYCHU?MAYCHU.id:cuaDon(n.q).sh;return{...n,t,sh,phi:phiQ(n.q,t),mien:luatQ(n.q).mien,giam:0,vc:'',...window.CHOI?.hop(sh,t)}})
const phiMon=ids=>nhom(ids.map(i=>CH.M(i)).filter(Boolean).map(h=>({h,id:h.id,gia:h.gia,sl:1}))).reduce((a,n)=>a+n.phi,0)
/* tên và mã shop ghi vào đơn, để đơn về đúng shop */
const cuaDon=q=>{if(window.MAYCHU)return{};const s=S(),t=String(s.tai);return q?{sh:q.id,shop:q.ten}:t==='san'?{sh:'mau',shop:'Hàng mẫu trên Chốt'}:{sh:t.startsWith('q:')?t.slice(2):'shop',shop:s.ten}}
const san=()=>({...SHOP_[2],id:'san',hang:S().hang})
const duoc=()=>!window.MAYCHU&&S().tai==='san'
const the=(x,h)=>{const q=x.q;return`<li><button data-quan="${esc(q.id)}">${huy(q)}<span><b>${esc(q.ten)}</b><small>${q.id==='san'?'Có ngay trên trang này':esc(G.noi(x))}</small>${h?`<span>${esc(h.ten)} <b class="gia">${tien(h.gia)}</b></span>`:q.hang?.length?`<span class="mini">${q.hang.slice(0,4).map(m=>`<img src="${esc(CH.nho(m))}" alt="" loading="lazy">`).join('')}</span><span class="banmon">${esc(q.hang.slice(0,3).map(m=>m.ten).join(', '))}${q.hang.length>3?` và ${q.hang.length-3} món nữa`:''}</span>`:''}</span></button></li>`}
/* hàng shop trên trang chính */
function veGan(){const dc=DON.so().filter(a=>a.nhan||DON.so().length>1),o_=noi_(),l=G.xep(ds(),o_).slice(0,24);return`<div class="gan"><div class="gan_"><h2>Shop gần bạn</h2><button class="phu" data-vitri ${dangLay?'disabled':''}>${dangLay?'Đang lấy vị trí':me.vt?'Cập nhật vị trí':'Dùng vị trí của tôi'}</button><select id="gantinh" aria-label="Tỉnh, thành phố của bạn"><option value="">Chọn tỉnh, thành</option>${dc.length?`<optgroup label="Chỗ của bạn">${dc.map(a=>`<option value="${esc(a.tinh)}">${esc(a.nhan||a.ten)}, ${esc(a.tinh)}</option>`).join('')}</optgroup>`:''}${DON.TINH.map(t=>`<option ${o_.tinh===t&&!me.vt?'selected':''}>${esc(t)}</option>`).join('')}</select></div>${bao?`<p class="loi" role="alert">${esc(bao)}</p>`:''}<ul class="dsquan">${l.map(x=>the(x)).join('')}</ul></div>`}
function ve(){const o=$('quan'),c=S().quan;o.hidden=!c||!duoc();o.innerHTML=o.hidden?'':`<h2>${esc(c.tua)}</h2><ul class="dsquan">${c.ds.map(x=>the(x,x.h)).join('')}</ul>`}
const tim=t=>{const k=G.tim(ds(),t),x=G.xep(k.map(y=>y.q),noi_());return x.map(y=>({...y,...(z=>({h:z.h,n:z.n}))(k.find(z=>z.q===y.q))}))}
const hien=(tua,cau,l)=>{S().quan={tua,cau,ds:l};ve();scrollTo({top:0,behavior:CH.TAY.it?'auto':'smooth'})}
/* nhiều shop thật cùng bán món khách gọi thì đưa các shop đó ra cho khách chọn */
function hoiSan(t,r){if(!duoc())return false;const can=r.mon.length+r.mo.length,l=tim(t).filter(x=>x.n>=can);if(!can||l.length<2)return false;const ten=window.LOGIC.hoi(t)?.ten||l[0].h.ten.toLowerCase();hien(`Shop có ${ten}`,t,l);CH.noiLai(`Có ${l.length} shop bán ${ten}${l[0].km!=null?`, gần nhất là ${l[0].q.ten}, ${G.noi(l[0])}`:''}. Bạn lấy ở đâu?`,l.slice(0,4).map(x=>x.q.ten));return true}
/* khách gọi đồ uống ở trang chung: nhiều quán cùng có thì để khách chọn, không tự chọn thay */
function hoi(t,r){if(SAN)return hoiSan(t,r);if(!duoc()||S().quanChon||!r.mon.length||!r.mon.every(m=>CH.M(m.id).loai==='Đồ uống'))return false;/* gọi nhiều món thì chỉ đưa quán có đủ, không để rơi món */const l=tim(t).filter(x=>x.n>=new Set(r.mon.map(m=>m.id)).size);if(!l.length)return false;const h=CH.M(r.mon[0].id),ten=window.LOGIC.hoi(t)?.ten||h.ten.toLowerCase();hien(`Quán có ${ten}`,t,[...l,{q:san(),km:null,h}]);CH.noiLai(`Có ${l.length+1} nơi bán ${ten}${l[0].km!=null?`, gần nhất là ${l[0].q.ten}, ${G.noi(l[0])}`:''}. Bạn lấy ở đâu?`,[...l.slice(0,3).map(x=>x.q.ten),san().ten]);return true}
/* Chốt không có đúng món thì chỉ quán có */
function them(r,t){if(!duoc())return;const l=tim(t);if(!l.length)return;hien(`Quán có ${r.khong}`,t,l);r.t=`Ở đây chưa có ${r.khong}. ${l[0].q.ten} có ${l[0].h.ten}, ${CH.tien(l[0].h.gia)}, ${G.noi(l[0])}.`;r.goi=[`Lấy ở ${l[0].q.ten}`,...r.goi].slice(0,4);S().quanChon='san'}
async function chon(id){const c=S().quan,cau=c?.cau;S().quan=null;DAT.gac();if(id==='san'){S().quanChon='san';ve()}else if(id==='shop'){window.WEB.shop();CH.veHet()}else{window.WEB.quan(SAN?dsSan.find(q=>q.id===id):G.MAU.find(q=>q.id===id));CH.veHet()}scrollTo(0,0);if(cau&&!/\?/.test(cau))return __t.noi(cau);CH.noiLai(`Bạn đang ở ${S().ten}. Bạn gọi món gì?`,S().goi)}
/* khách gõ tên quán thay vì bấm */
const goTen=t=>{const c=S().quan;if(!c)return false;const x=GM.tron(t).replace(/^(lay o|chon|o) /,'').trim(),q=c.ds.find(y=>GM.tron(y.q.ten)===x);if(!q)return false;chon(q.q.id);return true}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.quan)chon(b.dataset.quan);if('timanh'in b.dataset)$('anhtim').click()
 if('vitri'in b.dataset){dangLay=1;bao='';CH.veHet();let v=null;try{v=await toaDo()}catch{bao='Máy chưa cho lấy vị trí. Bạn chọn tỉnh, thành ở ô bên cạnh nhé.'}dangLay=0;v?cat({vt:v}):CH.veHet()}})
document.addEventListener('change',e=>{if(e.target.id==='gantinh'){bao='';cat({tinh:e.target.value,vt:null})}})
window.QUAN={shopMa,cacShop,maShop,tenShop,phiQ,phiMon,nhom,cuaDon,nhieu,chuMon,chia,tenCac,veGan,ve,hoi,them,goTen,chon,toaDo,get me(){return me}}}
