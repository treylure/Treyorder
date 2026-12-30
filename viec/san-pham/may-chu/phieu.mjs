/* Sổ phiếu của từng quán, cất trong một tệp. Giá luôn lấy từ hàng của quán, không tin giá máy khách gửi. */
import fs from'node:fs';import{randomBytes}from'node:crypto';import{NGANH,GM}from'./nao.mjs'
const chu=(x,n)=>String(x??'').replace(/\s+/g,' ').trim().slice(0,n),loi=(ma,t)=>Object.assign(Error(t),{ma})
export class SoPhieu{constructor(shop,tep){this.shop=shop;this.tep=tep;try{this.d=JSON.parse(fs.readFileSync(tep,'utf8'))}catch{this.d={phieu:{},cai:{}}}}
 luu(){const l=Object.values(this.d.phieu).filter(p=>p.t>Date.now()-30*864e5).sort((a,b)=>b.t-a.t).slice(0,20000);this.d.phieu=Object.fromEntries(l.map(p=>[p.id,p]));fs.writeFileSync(this.tep+'.moi',JSON.stringify(this.d));fs.renameSync(this.tep+'.moi',this.tep)}
 xem(chuShop,ids){const m=Date.now()-2*864e5;return{cai:this.d.cai,phieu:Object.values(this.d.phieu).filter(p=>chuShop?p.t>m:ids.includes(p.id))}}
 them(x,chuShop){const mon=(Array.isArray(x.mon)?x.mon:[]).slice(0,30).map(m=>{const h=this.shop.hang.find(h=>h.id===m?.id);if(!h)throw loi(400,'Món này quán không có');const z=GM.sizes(h).includes(m.size)?m.size:'';return{id:h.id,ten:h.ten,size:z,gia:GM.gia(h,z),sl:Math.min(50,Math.max(1,m.sl|0)),ghi:chu(m.ghi,120)}});if(!mon.length)throw loi(400,'Đơn chưa có món')
  if(!chuShop&&Object.values(this.d.phieu).filter(p=>p.b<0&&!p.xong).length>=200)throw loi(429,'Quán đang có quá nhiều đơn chờ')
  const t=Date.now(),tong=mon.reduce((a,m)=>a+m.gia*m.sl,0),giao=!!x.dc&&!chuShop,p={id:randomBytes(12).toString('hex'),khach:chu(x.khach,20),k:x.k==='rieng'||NGANH.MAU[x.k]?x.k:'giao',ban:Math.min(99,Math.max(0,x.ban|0)),b:-1,mon,loi:chu(x.loi,300),ghi:chu(x.ghi,120),phi:giao&&tong<(this.shop.mien??Infinity)?this.shop.phi||0:0,t,tu:t}
  if(giao)Object.assign(p,{ten:chu(x.ten,60),sdt:chu(x.sdt,15),dc:chu(x.dc,200)});if(chuShop)Object.assign(p,{b:Math.max(-1,x.b|0),so:x.so|0,tt:chu(x.tt,30),tien:x.tien?1:0});this.d.phieu[p.id]=p;this.luu();return p}
 sua(id,x,chuShop){const p=this.d.phieu[id];if(!p)throw loi(404,'Không có phiếu này')
  if(chuShop){for(const k of['k','b','so','tu','tt','da','tien','xong','huy','tra','bill','cach','dua','yc'])if(k in x)p[k]=x[k]}
  else if(x.huy){if(p.b>=0)throw loi(409,'Quán đang làm món rồi');p.huy='khach';p.xong=1}
  else if(x.yc){if(p.b<0)throw loi(409,'Quán chưa xác nhận đơn');p.yc={l:x.yc.l==='qr'?'qr':'bill',t:Date.now(),nd:chu(x.yc.nd,25).replace(/[^A-Z0-9 ]/g,'')}}else throw loi(403,'Khách không sửa được phần này')
  this.luu();return p}
 cai(x){for(const k of['nh','rieng','ban'])if(k in x)this.d.cai[k]=x[k];if(this.d.cai.nh&&!GM.nhOk(this.d.cai.nh))delete this.d.cai.nh;this.luu();return this.d.cai}}
