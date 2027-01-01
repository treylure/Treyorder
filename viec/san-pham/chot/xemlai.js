/* Món khách đã xem: nhớ trên máy khách, không gửi đi đâu. Lần sau quay lại thì hiện lại, món giảm giá so với lúc xem hoặc có hàng lại thì nói rõ và xếp lên đầu. */
{const {$,esc,tien,nho,M}=CH,S=()=>CH.S,K='chot-xem',TOI=40,MC=()=>window.MAYCHU
const doc=()=>{try{const l=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(l)?l.filter(x=>x&&typeof x.i==='string'&&x.g>0&&x.t>0):[]}catch{return[]}},cat=l=>{try{localStorage.setItem(K,JSON.stringify(l.slice(0,TOI)))}catch{}}
/* trang chung ghi mã món là shop__món, trang riêng chỉ ghi mã món: quy về một kiểu để hai nơi nhớ chung */
const ma=i=>MC()?.id?MC().id+'__'+i:i,mon=i=>M(MC()?.id?i.startsWith(MC().id+'__')?i.slice(MC().id.length+2):'':i),laChu=()=>S().tai==='shop'||!!MC()&&!!window.KENH?.khoa?.()
/* hết: lúc xem món đang hết hàng */
function ghi(h){if(!h||laChu())return;const i=ma(h.id);cat([{i,g:h.gia,t:Date.now(),...(S().ton[h.id]===0?{het:1}:{})},...doc().filter(x=>x.i!==i)])}
function ds(){return doc().map(x=>{const h=mon(x.i);if(!h)return;const co=S().ton[h.id]!==0,giam=x.g-h.gia;return{h,co,bao:!co?'':giam>=1000?`Giảm ${tien(giam)} so với lúc bạn xem`:x.het?'Có hàng lại':''}}).filter(x=>x?.co).sort((a,b)=>!!b.bao-!!a.bao).slice(0,12)}
function ve(){const e=$('xemlai'),s=S(),l=(MC()||s.tai==='san')&&!laChu()&&!s.xemShop&&!s.loai&&!s.chon.length?ds():[];e.hidden=!l.length;if(!l.length){e.innerHTML='';return}
 const n=l.filter(x=>x.bao).length;e.innerHTML=`<div class="kedau"><h2 id="xemlai_">${n?'Món bạn xem có tin mới':'Món bạn đã xem'}</h2><button type="button" class="phu" data-xoaxem>Xoá</button></div><ul class="ngang">${l.map(({h,bao})=>`<li><button type="button" data-xem="${esc(h.id)}"><img src="${esc(nho(h))}" alt="" loading="lazy"><b>${esc(h.ten)}</b><span class="gia">${tien(h.gia)}</span>${bao?`<span class="bao_">${esc(bao)}</span>`:''}</button></li>`).join('')}</ul>`}
document.addEventListener('click',e=>{if(!e.target.closest?.('[data-xoaxem]'))return;try{localStorage.removeItem(K)}catch{}ve();$('hang').querySelector('button')?.focus({preventScroll:true})})
/* đóng hộp xem món thì hàng này cập nhật ngay */
$('xem').addEventListener('close',ve)
window.XEMLAI={ghi,ve,ds}}
