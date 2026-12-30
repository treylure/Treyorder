/* Sổ phiếu của từng quán, cất trong một tệp. Giá luôn lấy từ hàng của quán, không tin giá máy khách gửi. */
import fs from'node:fs';import{randomBytes}from'node:crypto';import{NGANH,GM}from'./nao.mjs'
const chu=(x,n)=>String(x??'').replace(/\s+/g,' ').trim().slice(0,n),loi=(ma,t)=>Object.assign(Error(t),{ma}),tong=p=>p.mon.reduce((a,m)=>a+m.gia*m.sl,0)+(p.phi||0)
export class SoPhieu{constructor(shop,tep){this.shop=shop;this.tep=tep;let co='';try{co=fs.readFileSync(tep,'utf8')}catch{}this.d=co?JSON.parse(co):{phieu:{},cai:{}};this.d.tien??={khoa:randomBytes(24).toString('hex'),gd:{},la:[],cuoi:0}}
 luu(){const l=Object.values(this.d.phieu).filter(p=>p.t>Date.now()-60*864e5).sort((a,b)=>b.t-a.t).slice(0,20000);this.d.phieu=Object.fromEntries(l.map(p=>[p.id,p]));fs.writeFileSync(this.tep+'.moi',JSON.stringify(this.d),{mode:0o600});fs.renameSync(this.tep+'.moi',this.tep)}
 /* khách chỉ thấy đơn của mình. Khoá nhận tiền và tiền lạ chỉ chủ shop thấy. */
 xem(chuShop,ids){const m=Date.now()-3*864e5,t=this.d.tien;return{cai:this.d.cai,phieu:Object.values(this.d.phieu).filter(p=>chuShop?p.t>m||!p.xong||p.dc:ids.includes(p.id)),tu:!!t.cuoi,...(chuShop?{tien:{khoa:t.khoa,la:t.la,cuoi:t.cuoi}}:{})}}
 them(x,chuShop){const mon=(Array.isArray(x.mon)?x.mon:[]).slice(0,30).map(m=>{const h=this.shop.hang.find(h=>h.id===m?.id);if(!h)throw loi(400,'Món này quán không có');const z=GM.sizes(h).includes(m.size)?m.size:'',pl=h.pl?.ds.some(x=>x.ten===m.pl)?m.pl:'';return{id:h.id,ten:h.ten,...(pl?{pl}:{}),size:z,gia:GM.gia(h,z,pl),sl:Math.min(50,Math.max(1,m.sl|0)),ghi:chu(m.ghi,120)}});if(!mon.length)throw loi(400,'Đơn chưa có món')
  if(!chuShop&&Object.values(this.d.phieu).filter(p=>p.b<0&&!p.xong).length>=200)throw loi(429,'Quán đang có quá nhiều đơn chờ')
  const t=Date.now(),tm=mon.reduce((a,m)=>a+m.gia*m.sl,0),giao=!!x.dc&&!chuShop,p={id:randomBytes(12).toString('hex'),khach:chu(x.khach,20),k:x.k==='rieng'||NGANH.MAU[x.k]?x.k:'giao',ban:Math.min(99,Math.max(0,x.ban|0)),b:-1,mon,loi:chu(x.loi,300),ghi:chu(x.ghi,120),phi:giao&&tm<(this.shop.mien??Infinity)?this.shop.phi||0:0,t,tu:t}
  if(giao){Object.assign(p,{ten:chu(x.ten,60),sdt:chu(x.sdt,15),dc:chu(x.dc,300),tr:x.tr==='ck'?'ck':'cod',vet:[{t,s:'Đã đặt hàng'}]});if(!/^0[\d .]{8,13}$/.test(p.sdt)||!p.ten)throw loi(400,'Thiếu tên hoặc số điện thoại chưa đúng')}
  if(chuShop)Object.assign(p,{b:Math.max(-1,x.b|0),so:x.so|0,tt:chu(x.tt,30),tien:x.tien?1:0});this.d.phieu[p.id]=p;this.luu();return p}
 qt(p){return p.k==='rieng'?NGANH.soat(this.d.cai.rieng)||NGANH.MAU.uong_ban:NGANH.MAU[p.k]||NGANH.MAU.giao}
 sua(id,x,chuShop){const p=Object.hasOwn(this.d.phieu,id)?this.d.phieu[id]:null;if(!p)throw loi(404,'Không có phiếu này')
  /* hai bên nhắn nhau trong từng đơn, ai gửi thì máy chủ tự ghi, không tin máy khách */
  if(x.nhan_tin){const s=chu(x.nhan_tin,300);if(!s||!p.dc)throw loi(400,'Tin trống');p.tin=[...(p.tin||[]),{a:chuShop?'q':'k',t:Date.now(),s}].slice(-40);this.luu();return p}
  if(chuShop&&x.trth){if(!p.th||!['dong_y','khong'].includes(x.trth))throw loi(409,'Đơn này không có yêu cầu trả hàng');p.th.tt=x.trth;this.luu();return p}
  if(!chuShop&&x.xin){if(!p.dc||p.th||NGANH.giai(this.qt(p),p)!=='da')throw loi(409,'Đơn này chưa trả hàng được');if(Date.now()-p.tu>7*864e5)throw loi(409,'Đơn đã nhận quá 7 ngày');p.th={ly:chu(x.xin,200),t:Date.now(),tt:'cho'};this.luu();return p}
  if(chuShop){for(const k of['k','b','so','tu','tt','da','tien','xong','huy','tra','bill','cach','dua','yc','vet','ship'])if(k in x)p[k]=x[k]}
  else if(x.huy){if(p.b>=0)throw loi(409,'Quán đang làm đơn rồi');p.huy='khach';p.xong=1;p.tu=Date.now()}
  else if(x.nhan){if(NGANH.giai(this.qt(p),p)!=='dang')throw loi(409,'Đơn này chưa giao');Object.assign(p,NGANH.sau(this.qt(p),p))}
  else if(x.yc){if(p.tra||p.huy)throw loi(409,'Đơn này không cần trả tiền nữa');if(p.b<0&&p.tr!=='ck')throw loi(409,'Quán chưa xác nhận đơn');
   /* mã chuyển khoản phải là mã của một đơn cùng khách, không thì dùng mã của chính đơn này */
   const nd=chu(x.yc.nd,25),q=Object.values(this.d.phieu).find(q=>GM.ma(q)===nd&&q.khach&&q.khach===p.khach);p.yc={l:x.yc.l==='qr'?'qr':'bill',t:Date.now(),nd:q?nd:GM.ma(p)}}else throw loi(403,'Khách không sửa được phần này')
  this.luu();return p}
 cai(x){for(const k of['nh','rieng','ban'])if(k in x)this.d.cai[k]=x[k];if(this.d.cai.nh&&!GM.nhOk(this.d.cai.nh))delete this.d.cai.nh;this.luu();return this.d.cai}
 tienLa(id){this.d.tien.la=this.d.tien.la.filter(x=>x.id!==id);this.luu();return{}}
 /* Ngân hàng báo có tiền (dạng tin của SePay). Mỗi giao dịch chỉ tính một lần. Đủ tiền mới coi là đã trả. */
 tienVe(g){const T=this.d.tien,so=Math.round(+g?.transferAmount);T.cuoi=Date.now();if(g?.transferType!=='in'||!(so>0)){this.luu();return{bo:1}}
  const gid=chu(g.id||g.referenceCode,60);if(!gid)throw loi(400,'Thiếu mã giao dịch');if(Object.hasOwn(T.gd,gid))return{trung:1}
  for(const[k,t]of Object.entries(T.gd))if(t<Date.now()-90*864e5)delete T.gd[k];T.gd[gid]=Date.now()
  const nd=String(g.content??'').toUpperCase().replace(/[^A-Z0-9]/g,''),ds=Object.values(this.d.phieu),goc=ds.find(p=>nd.includes(GM.ma(p))),nhom=goc?ds.filter(p=>!p.tra&&!p.huy&&(p===goc||p.yc?.nd===GM.ma(goc)&&p.khach===goc.khach)):[]
  if(!nhom.length){T.la=[{id:gid,so,nd:chu(g.content,120),t:Date.now()},...T.la].slice(0,50);this.luu();return{la:1}}
  goc.ve=(goc.ve||0)+so;const can=nhom.reduce((a,p)=>a+tong(p),0);if(goc.ve<can){this.luu();return{thieu:can-goc.ve}}
  const bill=Math.max(0,...ds.map(p=>p.bill||0))+1,tra=Date.now();for(const p of nhom){Object.assign(p,{tra,bill,cach:'Chuyển khoản',dua:0,tu_dong:1});if(p.b>=0&&!p.xong&&this.qt(p).buoc[p.b]?.tien)Object.assign(p,NGANH.sau(this.qt(p),p))}
  if(goc.ve>can)goc.thua=goc.ve-can;goc.ve=0;this.luu();return{du:nhom.length}}}
