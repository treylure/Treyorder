/* Quán gần bạn: khoảng cách, xếp quán, quán mẫu. Dùng chung cho trang Chốt và trang chung của máy chủ. Vị trí của khách chỉ nằm trên máy khách. */
{const R=6371,rad=x=>x*Math.PI/180
const km=(a,b)=>{const x=Math.sin(rad(b[0]-a[0])/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(rad(b[1]-a[1])/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const vtOk=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&Math.abs(v[0])<=90&&Math.abs(v[1])<=180
const chuKm=k=>k<1?`${Math.max(50,Math.round(k*20)*50)} m`:`${(k<10?Math.round(k*10)/10:Math.round(k)).toLocaleString('vi-VN')} km`
/* me: {vt:[vĩ độ, kinh độ], tinh}. Có vị trí thì gần xếp trước, không thì cùng tỉnh xếp trước */
function xep(ds,me){const o=ds.map((q,i)=>({q,i,km:vtOk(me?.vt)&&vtOk(q.vt)?km(me.vt,q.vt):null,cung:!!me?.tinh&&q.tinh===me.tinh}));return o.sort((a,b)=>(a.km??1e9)-(b.km??1e9)||b.cung-a.cung||a.i-b.i)}
const noi=x=>x.km!=null?`cách bạn ${chuKm(x.km)}`:x.q.tinh?`${x.cung?'cùng ở':'ở'} ${x.q.tinh}`:'chưa ghi địa chỉ'
/* quán nào có đúng món khách nhắn */
const tim=(ds,cau)=>ds.map(q=>{const r=window.GM.doc(cau,q.hang),ids=[...r.mon.map(m=>m.id),...r.mo.map(m=>m.ds[0])];return!r.khac&&ids.length?{q,h:q.hang.find(h=>h.id===ids[0]),n:ids.length}:null}).filter(Boolean)
/* bốn quán mẫu để thử cảnh nhiều quán. Tên ghi rõ là mẫu, toạ độ là trung tâm thành phố. */
const u=(id,ten,gia,mo,goi)=>({id,ten,gia,loai:'Đồ uống',ly:{M:0,L:7000},mo,tt:['Size M hoặc L, size L thêm 7.000đ'],anh:`anh/${id}.jpg`,...(goi?{goi}:{})})
const MAU=[
{id:'hue',ten:'Quán mẫu Huế',cau:'Trà và cà phê',mau:'#6b3fa0',tinh:'Huế',vt:[16.4637,107.5909],hang:[u('tra-sua','Trà sữa truyền thống',32000,'Trà đen pha sữa, ngọt vừa.',['trà sữa']),u('tra-chanh','Trà chanh đá',22000,'Chua nhẹ, uống lạnh.',['trà chanh']),u('ca-phe','Cà phê sữa đá',25000,'Đậm, uống lạnh.',['cà phê','cafe'])]},
{id:'da-nang',ten:'Quán mẫu Đà Nẵng',cau:'Trà sữa và matcha',mau:'#0b6b8a',tinh:'Đà Nẵng',vt:[16.0544,108.2022],hang:[u('tra-sua','Trà sữa latte',39000,'Trà sữa thêm sữa nóng đánh bọt.',['trà sữa']),u('matcha','Matcha latte',42000,'Matcha pha sữa nóng.',['matcha']),u('nuoc-cam','Nước cam vắt',35000,'Cam vắt trong ngày.',['nước cam'])]},
{id:'sai-gon',ten:'Quán mẫu Sài Gòn',cau:'Cà phê và nước ép',mau:'#a3260f',tinh:'TP. Hồ Chí Minh',vt:[10.7769,106.7009],hang:[u('ca-phe','Cà phê sữa đá',29000,'Đậm, béo, uống lạnh.',['cà phê','cafe']),u('nuoc-cam','Nước cam vắt',38000,'Cam vắt trong ngày.',['nước cam']),u('tra-sua','Trà sữa nóng',36000,'Trà sữa ấm, ngọt nhẹ.',['trà sữa'])]},
{id:'ha-noi',ten:'Quán mẫu Hà Nội',cau:'Đồ uống nóng',mau:'#7a4b10',tinh:'Hà Nội',vt:[21.0285,105.8542],hang:[u('cacao','Cacao nóng',38000,'Ấm, ngọt, sánh.',['cacao','ca cao']),u('tra-chanh','Trà chanh đá',20000,'Chua nhẹ, uống lạnh.',['trà chanh']),u('matcha','Matcha sữa nóng',45000,'Béo, thơm trà xanh.',['matcha'])]}].map(q=>({...q,laMau:1}))
window.GAN={km,chuKm,vtOk,xep,noi,tim,MAU}}
