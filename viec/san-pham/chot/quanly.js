/* Quản lý: mã tự dò việc từ đơn hàng và số hàng còn, không cần gọi AI. Dùng chung cho trang này và máy chủ. */
{const NG=864e5,tien=n=>n.toLocaleString('vi-VN')+'đ',tron=n=>Math.round(n/1000)*1000
window.QL={
 /* s: {hang:[{id,ten,gia}], don:[{so,t,tong,xong,ten,hang:[{id,sl}]}], hoi:[], ton:{id:số còn}} */
 viec(s,nay=Date.now()){const o=[],ton=s.ton||{},ban=(id,ng)=>(s.don||[]).filter(d=>nay-(d.t||nay)<ng*NG).reduce((a,d)=>a+(d.hang||[]).filter(m=>m.id===id).reduce((b,m)=>b+m.sl,0),0)
  for(const d of[...s.don||[]].filter(d=>!d.xong).sort((a,b)=>(a.t||nay)-(b.t||nay))){const n=Math.floor((nay-(d.t||nay))/NG);o.push({loai:'don',k:'don'+d.so,so:d.so,t:`Đơn ${d.so} chưa giao${n?`, đã chờ ${n} ngày`:''}`,ly:`${tien(d.tong)}. Nhắn báo khách rồi gói hàng.`,nhap:`Chào ${d.ten||'bạn'}, shop đã nhận đơn ${d.so}, tổng ${tien(d.tong)}. Shop đang gói hàng và sẽ báo bạn khi gửi đi nhé.`})}
  for(const h of s.hang){const c=ton[h.id];if(!(c>=0))continue;const b=ban(h.id,7),m=ban(h.id,30)
   if(b&&c/(b/7)<=5){const them=Math.max(1,Math.ceil(b*2-c));o.push({loai:'ton',k:'ton'+h.id,mon:h.id,t:`${h.ten} sắp hết, còn ${c}`,ly:`7 ngày qua bán ${b}. Với đà này còn đủ bán khoảng ${Math.floor(c/(b/7))} ngày. Nhập thêm ${them} là đủ hai tuần.`,nhap:`Chào anh chị, cho shop đặt thêm ${them} ${h.ten.toLowerCase()}. Khi nào có hàng thì báo shop nhé.`})}
   else if(!m&&c>=10){const gia=tron(h.gia*.9);o.push({loai:'cham',k:'cham'+h.id,mon:h.id,gia,cu:h.gia,t:`${h.ten} bán chậm, còn ${c}`,ly:`30 ngày qua chưa bán được cái nào. Đề xuất giảm 10%, từ ${tien(h.gia)} còn ${tien(gia)}, và đăng một bài.`,nhap:''})}}
  for(const[ten,x]of Object.entries(s.thieu||{}).filter(([ten])=>!window.LOGIC?.LOAI[ten]||!s.hang.some(h=>window.LOGIC.hop(h,window.LOGIC.LOAI[ten]))).sort((a,b)=>b[1].n-a[1].n).slice(0,5))o.push({loai:'thieu',k:'thieu'+ten+x.n,t:`Khách tìm ${ten}, shop chưa có`,ly:`Đã có ${x.n} lần hỏi. Có hàng thì gửi ảnh, tên và giá để mình bày lên kệ.`,nhap:''})
  return o},
 /* số liệu mẫu để thử: ghi rõ là mẫu, gỡ được */
 mau(s,nay=Date.now()){const co=i=>s.hang.find(h=>h.id===i),a=co('ao')||s.hang[0],b=co('nen')||s.hang[1]||a,cham=[co('dong-ho')||s.hang[2],co('tau-go')||s.hang[3]].filter(Boolean),ton=Object.fromEntries(s.hang.map((h,i)=>[h.id,4+i%5]));ton[a.id]=3;ton[b.id]=20;for(const h of cham)ton[h.id]=14
  const d=(so,ng,l,xong)=>{const t=l.reduce((n,[h,sl])=>n+h.gia*sl,0),tong=t<500000?t+30000:t;return{so,t:nay-ng*NG,ten:'Khách mẫu '+so.slice(1),sdt:'không có',dc:'đơn mẫu',mau:1,xong,tong,hang:l.map(([h,sl])=>({id:h.id,sl})),mon:l.map(([h,sl])=>`${sl} × ${h.ten}`)}}
  return{ton,don:[d('M4',0,[[a,2]]),d('M3',2,[[a,1],[b,1]]),d('M2',4,[[a,2]],1),d('M1',6,[[b,1]],1)]}}}}
