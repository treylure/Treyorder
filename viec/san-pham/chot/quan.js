/* Khách chọn quán: các shop gần đây, và khi nhiều quán cùng bán một món thì hỏi khách lấy ở quán nào */
{const{$,esc,tien,huy}=CH,S=()=>CH.S,KV='chot-vitri',G=window.GAN;let me=(()=>{try{const x=JSON.parse(localStorage.getItem(KV));return{vt:G.vtOk(x?.vt)?x.vt:null,tinh:x?.tinh||''}}catch{return{vt:null,tinh:''}}})(),bao='',dangLay=0
const cat=x=>{me={...me,...x};try{localStorage.setItem(KV,JSON.stringify(me))}catch{}CH.veHet()}
const toaDo=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok([+p.coords.latitude.toFixed(4),+p.coords.longitude.toFixed(4)]),no,{timeout:12000,maximumAge:3e5}):no())
const ds=()=>{const l=window.WEB?.nap();return[...(l?.hang?.length?[{...l,id:'shop'}]:[]),...G.MAU]}
const san=()=>({id:'san',ten:'Chốt',cau:'',hang:S().hang})
const duoc=()=>!window.MAYCHU&&S().tai==='san'
const the=(x,h)=>{const q=x.q;return`<li><button data-quan="${esc(q.id)}">${huy(q)}<span><b>${esc(q.ten)}</b><small>${q.id==='san'?'Cửa hàng bạn đang xem':esc(G.noi(x))}</small>${h?`<span>${esc(h.ten)} <b class="gia">${tien(h.gia)}</b></span>`:q.cau?`<span>${esc(q.cau)}</span>`:''}</span></button></li>`}
/* hàng shop trên trang chính */
function veGan(){const l=G.xep(ds(),me);return`<div class="gan"><div class="gan_"><h2>Shop gần bạn</h2><button class="phu" data-vitri ${dangLay?'disabled':''}>${dangLay?'Đang lấy vị trí':me.vt?'Cập nhật vị trí':'Dùng vị trí của tôi'}</button><select id="gantinh" aria-label="Tỉnh, thành phố của bạn"><option value="">Chọn tỉnh, thành</option>${DON.TINH.map(t=>`<option ${me.tinh===t?'selected':''}>${esc(t)}</option>`).join('')}</select></div>${bao?`<p class="loi" role="alert">${esc(bao)}</p>`:''}<ul class="dsquan">${l.map(x=>the(x)).join('')}</ul></div>`}
function ve(){const o=$('quan'),c=S().quan;o.hidden=!c||!duoc();o.innerHTML=o.hidden?'':`<h2>${esc(c.tua)}</h2><ul class="dsquan">${c.ds.map(x=>the(x,x.h)).join('')}</ul>`}
const tim=t=>{const k=G.tim(ds(),t),x=G.xep(k.map(y=>y.q),me);return x.map(y=>({...y,h:k.find(z=>z.q===y.q).h}))}
const hien=(tua,cau,l)=>{S().quan={tua,cau,ds:l};ve();scrollTo({top:0,behavior:CH.TAY.it?'auto':'smooth'})}
/* khách gọi đồ uống ở trang chung: nhiều quán cùng có thì để khách chọn, không tự chọn thay */
function hoi(t,r){if(!duoc()||S().quanChon||!r.mon.length||!r.mon.every(m=>CH.M(m.id).loai==='Đồ uống'))return false;const l=tim(t);if(!l.length)return false;const h=CH.M(r.mon[0].id),ten=window.LOGIC.hoi(t)?.ten||h.ten.toLowerCase();hien(`Quán có ${ten}`,t,[...l,{q:san(),km:null,h}]);CH.noiLai(`Có ${l.length+1} nơi bán ${ten}${l[0].km!=null?`, gần nhất là ${l[0].q.ten}, ${G.noi(l[0])}`:''}. Bạn lấy ở đâu?`,[...l.slice(0,3).map(x=>x.q.ten),'Chốt']);return true}
/* Chốt không có đúng món thì chỉ quán có */
function them(r,t){if(!duoc())return;const l=tim(t);if(!l.length)return;hien(`Quán có ${r.khong}`,t,l);r.t=`Ở đây chưa có ${r.khong}. ${l[0].q.ten} có ${l[0].h.ten}, ${CH.tien(l[0].h.gia)}, ${G.noi(l[0])}.`;r.goi=[`Lấy ở ${l[0].q.ten}`,...r.goi].slice(0,4);S().quanChon='san'}
async function chon(id){const c=S().quan,cau=c?.cau;S().quan=null;DAT.gac();if(id==='san'){S().quanChon='san';ve()}else if(id==='shop'){window.WEB.shop();CH.veHet()}else{window.WEB.quan(G.MAU.find(q=>q.id===id));CH.veHet()}scrollTo(0,0);if(cau&&!/\?/.test(cau))return __t.noi(cau);CH.noiLai(`Bạn đang ở ${S().ten}. Bạn gọi món gì?`,S().goi)}
/* khách gõ tên quán thay vì bấm */
const goTen=t=>{const c=S().quan;if(!c)return false;const x=GM.tron(t).replace(/^(lay o|chon|o) /,'').trim(),q=c.ds.find(y=>GM.tron(y.q.ten)===x);if(!q)return false;chon(q.q.id);return true}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.quan)chon(b.dataset.quan);if('timanh'in b.dataset)$('anhtim').click()
 if('vitri'in b.dataset){dangLay=1;bao='';CH.veHet();let v=null;try{v=await toaDo()}catch{bao='Máy chưa cho lấy vị trí. Bạn chọn tỉnh, thành ở ô bên cạnh nhé.'}dangLay=0;v?cat({vt:v}):CH.veHet()}})
document.addEventListener('change',e=>{if(e.target.id==='gantinh'){bao='';cat({tinh:e.target.value,vt:null})}})
window.QUAN={veGan,ve,hoi,them,goTen,chon,toaDo,get me(){return me}}}
