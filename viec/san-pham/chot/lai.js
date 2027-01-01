/* Tính lãi: mỗi món còn lời bao nhiêu sau tiền vốn, tiền gói, phí kênh bán và phí giao shop chịu.
   Tiền vốn là chuyện riêng của chủ shop: chỉ nằm trên máy này, không theo món lên trang hay lên máy chủ. */
{const K='chot-von',tron=n=>Math.ceil(n/1000)*1000
function doc(){try{const x=JSON.parse(localStorage.getItem(K));return{von:{},phi:0,goi:0,...x}}catch{return{von:{},phi:0,goi:0}}}
const ghi=x=>{try{localStorage.setItem(K,JSON.stringify(x));return true}catch{return false}}
/* h: món, v: vốn, x: {phi: % kênh bán, goi: tiền gói}, sh: {phi, mien} phí giao của shop. Giá từ mức miễn phí giao thì shop chịu tiền giao */
function mot(h,v,x,sh){if(!(v>=0)||v===''||v==null)return null;const ship=sh.phi&&h.gia>=sh.mien?sh.phi:0,phi=Math.round(h.gia*x.phi/100),chi=v+x.goi+phi+ship,lai=h.gia-chi
 /* giá hoà vốn: thử không chịu phí giao trước, vượt mức miễn phí thì cộng vào */
 const san=s=>tron((v+x.goi+s)/(1-x.phi/100));let hoa=san(0);if(sh.phi&&hoa>=sh.mien)hoa=san(sh.phi)
 return{lai,chi,phi,ship,hoa,pt:h.gia>0?Math.round(lai/h.gia*100):0}}
/* lãi của các đơn đã thu: thiếu vốn một món thì nói thiếu, không đoán */
function don(l,x){let lai=0;const thieu=new Set;for(const p of l){const hang=p.mon.reduce((a,m)=>a+m.gia*m.sl,0);for(const m of p.mon){const v=x.von[m.id];if(v==null)thieu.add(m.ten);else lai+=(m.gia-v)*m.sl}lai-=x.goi+Math.round((hang-(p.giam||0))*x.phi/100)+(p.giam||0)}return{lai,thieu:[...thieu]}}
window.LAI={doc,ghi,mot,don,
 dat(id,v){const x=doc();if(v>=0&&v!=null)x.von[id]=v;else delete x.von[id];return ghi(x)}}}
