/* Tính lãi: mỗi món còn lời bao nhiêu sau tiền vốn, tiền gói, phí kênh bán và phí giao shop chịu.
   Tiền vốn là chuyện riêng của chủ shop: chỉ nằm trên máy này, không theo món lên trang hay lên máy chủ. */
{const K='chot-von',tron=n=>Math.ceil(n/1000)*1000
function doc(){try{const x=JSON.parse(localStorage.getItem(K));return{von:{},phi:0,goi:0,...x}}catch{return{von:{},phi:0,goi:0}}}
const ghi=x=>{try{localStorage.setItem(K,JSON.stringify(x));return true}catch{return false}}
/* đọc số tiền người ta hay gõ: 90, 90k, 90.000, 1,5tr, 1tr2. Gõ gọn dưới 1000 thì hiểu là nghìn. Không đọc được thì trả null */
function so(t){const m=String(t??'').normalize('NFC').toLowerCase().replace(/\s+/g,'').match(/^(\d+(?:[.,]\d+)*)(triệu|trieu|tr|nghìn|nghin|ngàn|ngan|k|đồng|dong|đ|d|vnd)?(\d{1,3})?$/u);if(!m)return null;const dv=m[2]||'',he=/^tr/.test(dv)?1e6:/^(ng|k)/.test(dv)?1e3:1;if(m[3]&&he===1)return null
 const n=/^\d{1,3}([.,]\d{3})+$/.test(m[1])?+m[1].replace(/[.,]/g,''):/^\d+([.,]\d+)?$/.test(m[1])?parseFloat(m[1].replace(',','.')):NaN;let v=Math.round(n*he+(m[3]?+('0.'+m[3])*he:0));if(!dv&&v<1000)v=Math.round(n*1000);return v>=0&&v<=1e9?v:null}
/* phần trăm phí, từ 0 tới 90 */
function pt(t){const m=String(t??'').replace(/\s+/g,'').match(/^(\d+(?:[.,]\d+)?)%?$/),n=m?parseFloat(m[1].replace(',','.')):NaN;return n>=0&&n<=90?n:null}
/* h: món, v: vốn, x: {phi: % kênh bán, goi: tiền gói}, sh: {phi, mien} phí giao của shop. Giá từ mức miễn phí giao thì shop chịu tiền giao */
function mot(h,v,x,sh){if(!(v>=0)||v===''||v==null)return null;const ship=sh.phi&&h.gia>=sh.mien?sh.phi:0,phi=Math.round(h.gia*x.phi/100),chi=v+x.goi+phi+ship,lai=h.gia-chi
 /* hoa: giá hoà vốn khi shop chịu phí giao (nếu có). thap: giá thấp hơn mức miễn phí giao mà vẫn đủ vốn, vì lúc đó khách trả phí giao */
 const san=s=>tron((v+x.goi+s)/(1-x.phi/100)),k=san(0);let hoa=k,thap=0;if(sh.phi&&(ship||k>=sh.mien)){hoa=Math.max(sh.mien,san(sh.phi));if(k<sh.mien)thap=k}
 return{lai,chi,phi,ship,hoa,thap,mien:sh.mien,pt:h.gia>0?Math.round(lai/h.gia*100):0}}
/* món có màu, size giá khác nhau: tính từng mức giá, xếp từ lời ít tới lời nhiều */
function cac(h,v,x,sh){const G=window.GM,o=new Map;if(G)for(const p of h.pl?.ds.length?h.pl.ds.map(p=>p.ten):[''])for(const z of h.ly?Object.keys(h.ly):[''])
  {const g=G.gia(h,z,p);if(!o.has(g))o.set(g,[p,z].filter(Boolean).join(', '))}
 if(!o.size)o.set(h.gia,'');return[...o].map(([gia,ten])=>({...mot({gia},v,x,sh),gia,ten})).filter(k=>k.lai!==undefined).sort((a,b)=>a.lai-b.lai)}
/* lãi của các đơn đã thu: thiếu vốn một món thì nói thiếu, không đoán */
function don(l,x){let lai=0;const thieu=new Set;for(const p of l){const hang=p.mon.reduce((a,m)=>a+m.gia*m.sl,0);for(const m of p.mon){const v=x.von[m.id];if(v==null)thieu.add(m.ten);else lai+=(m.gia-v)*m.sl}lai-=x.goi+Math.round((hang-(p.giam||0))*x.phi/100)+(p.giam||0)}return{lai,thieu:[...thieu]}}
window.LAI={doc,ghi,mot,cac,don,so,pt,
 dat(id,v){const x=doc();if(v>=0&&v!=null)x.von[id]=v;else delete x.von[id];return ghi(x)}}}
