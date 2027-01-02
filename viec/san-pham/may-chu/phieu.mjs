/* Sổ phiếu của từng quán, cất trong một tệp. Giá luôn lấy từ hàng của quán, không tin giá máy khách gửi. */
import fs from'node:fs';import{randomBytes}from'node:crypto';import{NGANH,GM,LUAT}from'./nao.mjs';import{giuDong}from'./shop.mjs'
const chu=(x,n)=>String(x??'').replace(/\s+/g,' ').trim().slice(0,n),loi=(ma,t)=>Object.assign(Error(t),{ma}),tong=p=>p.mon.reduce((a,m)=>a+m.gia*m.sl,0)+(p.phi||0)-(p.giam||0),ngayVn=(t=Date.now())=>new Date(t+7*36e5).toISOString().slice(0,10)
/* khách đã nhận hàng: đơn giao qua bước giao, đơn tại quán làm xong. Đơn trả lại thì không tính */
const daXong=p=>!p.huy&&p.th?.tt!=='dong_y'&&(!!p.xong||p.k!=='rieng'&&NGANH.giai(NGANH.MAU[p.k]||NGANH.MAU.giao,p)==='da')
export class SoPhieu{constructor(shop,tep){this.shop=shop;this.tep=tep;let co='';try{co=fs.readFileSync(tep,'utf8')}catch{}this.d=co?JSON.parse(co):{phieu:{},cai:{}};this.d.tien??={khoa:randomBytes(24).toString('hex'),gd:{},la:[],cuoi:0};this.d.tro??={};this.d.dg??=[];this.d.daBan??={};this.d.theo??={};this.d.vc??={}}
 /* người theo dõi: chỉ giữ mã ngẫu nhiên của máy khách để đếm, không giữ tên hay số điện thoại */
 theo(x){const T=this.d.theo,ma=String(x.ma||'');if(!/^[a-f0-9]{24}$/.test(ma))throw loi(400,'Mã chưa đúng');if(!x.co)delete T[ma];else if(!T[ma]){if(Object.keys(T).length>=100000)throw loi(429,'Đã đủ người theo dõi');T[ma]=Date.now()}else return{};this.luu();return{}}
 /* voucher từ trò chơi: ai chơi xong cũng nhận như nhau, không bốc thăm. Mỗi mã dùng một lần, giữ đúng mức lúc phát */
 choi(ip=''){const v=this.shop.vc,V=this.d.vc,n=ngayVn();if(!v)throw loi(409,'Shop này không phát voucher');if(!LUAT.conVc(v))throw loi(409,v.cach==='lay'?'Shop đã hết đợt tặng voucher':'Trò chơi của shop đã kết thúc');for(const[k,x]of Object.entries(V))if(x.het<Date.now()-864e5)delete V[k]
  if(this.vcNgay!==n){this.vcNgay=n;this.vcIp=new Map}if((this.vcIp.get(ip)||0)>=10)throw loi(429,'Hôm nay mạng này đã nhận nhiều voucher, mai bạn quay lại nhé');if(Object.values(V).filter(x=>ngayVn(x.t)===n).length>=v.sl)throw loi(409,'Hôm nay shop đã phát hết voucher, mai bạn quay lại nhé')
  const ma='v'+randomBytes(10).toString('hex'),t=Date.now();V[ma]={giam:v.giam,tu:v.tu,t,het:t+7*864e5};this.vcIp.set(ip,(this.vcIp.get(ip)||0)+1);this.luu();return{ma,...V[ma]}}
 /* số tiền giảm lấy từ mã đã phát, không lấy từ máy khách. Đơn bị huỷ thì mã dùng lại được */
 giam(ma,tm,sdt){const v=typeof ma==='string'&&Object.hasOwn(this.d.vc,ma)?this.d.vc[ma]:null,ds=Object.values(this.d.phieu).filter(p=>p.vc&&!p.huy);if(!v||v.het<Date.now())throw loi(409,'Voucher đã hết hạn');if(ds.some(p=>p.vc===ma))throw loi(409,'Voucher này đã dùng rồi');if(tm<v.tu)throw loi(409,'Đơn chưa đủ tiền để dùng voucher')
  const so=x=>String(x||'').replace(/\D/g,'');if(so(sdt)&&ds.some(p=>so(p.sdt)===so(sdt)&&ngayVn(p.t)===ngayVn()))throw loi(409,'Số điện thoại này hôm nay đã dùng một voucher của shop');return v.giam}
 luu(){this.nhoTk=null;/* đơn cũ bị dọn thì lượt mua vẫn phải còn */for(const p of Object.values(this.d.phieu))if(p.t<=Date.now()-60*864e5&&daXong(p))for(const m of p.mon)this.d.daBan[m.id]=(this.d.daBan[m.id]||0)+m.sl
  /* luật bắt giữ đơn: đơn cũ rời sổ đang dùng nhưng còn trong tệp .luutru đủ 3 năm */const giuT=new Set(Object.values(this.d.phieu).filter(p=>p.t>Date.now()-60*864e5).sort((a,b)=>b.t-a.t).slice(0,20000).map(p=>p.id)),roi=Object.values(this.d.phieu).filter(p=>!giuT.has(p.id));if(roi.length){const f=this.tep+'.luutru';fs.writeFileSync(f+'.moi',giuDong(f,3*365+1,roi),{mode:0o600});fs.renameSync(f+'.moi',f)}
  const l=Object.values(this.d.phieu).filter(p=>p.t>Date.now()-60*864e5).sort((a,b)=>b.t-a.t).slice(0,20000);this.d.phieu=Object.fromEntries(l.map(p=>[p.id,p]));fs.writeFileSync(this.tep+'.moi',JSON.stringify(this.d),{mode:0o600});fs.renameSync(this.tep+'.moi',this.tep)}
 /* khách chỉ thấy đơn của mình. Khoá nhận tiền và tiền lạ chỉ chủ shop thấy. */
 xem(chuShop,ids,tro=[]){const m=Date.now()-3*864e5,t=this.d.tien;return{cai:chuShop?this.d.cai:(({goi,...c})=>c)(this.d.cai),phieu:Object.values(this.d.phieu).filter(p=>chuShop?p.t>m||!p.xong||p.dc:ids.includes(p.id)),tro:chuShop?Object.values(this.d.tro):tro.filter(i=>Object.hasOwn(this.d.tro,i)).map(i=>this.d.tro[i]),...(chuShop?{dg:this.d.dg,theo:Object.keys(this.d.theo).length}:{}),tu:!!t.cuoi,...(chuShop?{tien:{khoa:t.khoa,la:t.la,cuoi:t.cuoi}}:{})}}
 them(x,chuShop){/* web ở nơi khác gửi lại vì mạng chập chờn, hoặc nhân viên chụp phiếu đã gửi: vẫn là một đơn */const cu=/^w[a-f0-9]{18}$/.test(x.khach)&&Object.values(this.d.phieu).find(p=>p.khach===x.khach&&p.t>Date.now()-864e5);if(cu)return cu;const mon=(Array.isArray(x.mon)?x.mon:[]).slice(0,30).map(m=>{const h=this.shop.hang.find(h=>h.id===m?.id);if(!h)throw loi(400,'Món này quán không có');const z=GM.sizes(h).includes(m.size)?m.size:'',pl=h.pl?.ds.some(x=>x.ten===m.pl)?m.pl:'';/* giữ lời tả lúc đặt, shop sửa sau cũng không đổi được */const mt=chu([h.mo,...h.tt||[]].filter(Boolean).join(' '),400);return{id:h.id,ten:h.ten,...(mt?{mt}:{}),...(pl?{pl}:{}),size:z,gia:GM.gia(h,z,pl),sl:Math.min(50,Math.max(1,m.sl|0)),ghi:chu(m.ghi,120)}});if(!mon.length)throw loi(400,'Đơn chưa có món')
  if(!chuShop&&Object.values(this.d.phieu).filter(p=>p.b<0&&!p.xong).length>=200)throw loi(429,'Quán đang có quá nhiều đơn chờ')
  const t=Date.now(),tm=mon.reduce((a,m)=>a+m.gia*m.sl,0),giao=!!x.dc&&!chuShop,p={id:randomBytes(12).toString('hex'),khach:chu(x.khach,20),k:x.k==='rieng'||NGANH.MAU[x.k]?x.k:'giao',ban:Math.min(99,Math.max(0,x.ban|0)),b:-1,mon,loi:chu(x.loi,300),ghi:chu(x.ghi,120),phi:giao&&tm<(this.shop.mien??Infinity)?this.shop.phi||0:0,t,tu:t}
  if(giao){Object.assign(p,{ten:chu(x.ten,60),sdt:chu(x.sdt,15),dc:chu(x.dc,300),tr:x.tr==='ck'?'ck':'cod',vet:[{t,s:'Đã đặt hàng'}],...(x.qc===1||x.qc===true?{qc:1}:{})});if(!/^0[\d .]{8,13}$/.test(p.sdt)||!p.ten)throw loi(400,'Thiếu tên hoặc số điện thoại chưa đúng')}
  if(x.vc&&!chuShop)Object.assign(p,{giam:this.giam(x.vc,tm,p.sdt),vc:x.vc})
  if(chuShop)Object.assign(p,{cs:1,b:Math.max(-1,x.b|0),so:x.so|0,tt:chu(x.tt,30),tien:x.tien?1:0});this.d.phieu[p.id]=p;this.luu();return p}
 /* trò chuyện giữa khách và chủ shop. Mã cuộc trò chuyện là khoá của khách, ai gửi thì máy chủ tự ghi. */
 chat(x,chuShop){const T=this.d.tro;let c=x.id&&Object.hasOwn(T,x.id)?T[x.id]:null;const s=chu(x.s,500);if(x.id&&!c)throw loi(404,'Không có cuộc trò chuyện này');if(x.doc&&c){c[chuShop?'dq':'dk']=Date.now();this.luu();return c}
  if(!s)throw loi(400,'Tin trống');if(!c){if(chuShop)throw loi(403,'Khách nhắn trước thì shop mới trả lời được');c={id:randomBytes(12).toString('hex'),ten:chu(x.ten,40)||'Khách',tin:[],t:0,dq:0,dk:0};const l=Object.values(T).sort((a,b)=>a.t-b.t);if(l.length>=2000)delete T[l[0].id];T[c.id]=c}
  if(!chuShop){let n=0;for(let i=c.tin.length-1;i>=0&&c.tin[i].a==='k';i--)n++;if(n>=20)throw loi(429,'Bạn đã nhắn nhiều tin, chờ shop trả lời nhé')}
  const t=Date.now(),mon=this.shop.hang.some(h=>h.id===x.mon)?x.mon:'';c.tin=[...c.tin,{a:chuShop?'q':'k',t,s,...(mon?{mon}:{})}].slice(-100);c.t=t;c[chuShop?'dq':'dk']=t;this.luu();return c}
 /* đánh giá: phải có đơn đã nhận và có món đó. Mỗi đơn một đánh giá cho mỗi món, gửi lại là sửa. Chủ shop chỉ trả lời được, không xoá được. */
 danhGia(x,chuShop){const D=this.d.dg;if(chuShop){const d=D.find(d=>d.id===x.id);if(!d)throw loi(404,'Không có đánh giá này');d.tl=chu(x.tl,400);this.luu();return d}
  const p=Object.hasOwn(this.d.phieu,x.phieu)?this.d.phieu[x.phieu]:null,m=p?.mon.find(m=>m.id===x.mon),sao=Math.round(+x.sao);if(!m||p.cs||!daXong(p))throw loi(409,'Nhận hàng rồi mới đánh giá được');if(!(sao>=1&&sao<=5))throw loi(400,'Bạn chọn số sao giúp mình')
  const cu=D.find(d=>d.p===p.id&&d.mon===m.id),ten=(p.ten||'').split(' ').pop(),moi={sao,s:chu(x.s,500),t:Date.now()};if(cu)Object.assign(cu,moi);else{D.unshift({id:randomBytes(6).toString('hex'),p:p.id,mon:m.id,ten:ten?ten[0].toUpperCase()+'***':'Khách',loai:[m.pl,m.size&&'size '+m.size].filter(Boolean).join(', '),...moi});D.length=Math.min(D.length,5000)}
  p.dg={...p.dg,[m.id]:sao};this.luu();return p}
 docDg(mon){return this.d.dg.filter(d=>!mon||d.mon===mon).slice(0,100).map(({p,...d})=>d)}
 /* điểm và lượt mua, tính từ đơn thật: {mon:{id:[sao trung bình, số đánh giá, đã bán]},sao,n,ban} */
 tk(){if(this.nhoTk)return this.nhoTk;const mon={},o=i=>mon[i]??=[0,0,0];let t=0;for(const d of this.d.dg){const x=o(d.mon);x[0]+=d.sao;x[1]++;t+=d.sao}for(const[i,n]of Object.entries(this.d.daBan))o(i)[2]+=n;for(const p of Object.values(this.d.phieu))if(daXong(p))for(const m of p.mon)o(m.id)[2]+=m.sl
  const n=this.d.dg.length,tb=(a,b)=>b?Math.round(a/b*10)/10:0;for(const x of Object.values(mon))x[0]=tb(x[0],x[1]);return this.nhoTk={mon,sao:tb(t,n),n,ban:Object.values(mon).reduce((a,x)=>a+x[2],0)}}
 qt(p){return p.k==='rieng'?NGANH.soat(this.d.cai.rieng)||NGANH.MAU.uong_ban:NGANH.MAU[p.k]||NGANH.MAU.giao}
 sua(id,x,chuShop){const p=Object.hasOwn(this.d.phieu,id)?this.d.phieu[id]:null;if(!p)throw loi(404,'Không có phiếu này')
  /* khách rút lại đồng ý và xin xoá: bỏ ngay phần luật không bắt giữ. Tên, số, địa chỉ ở lại cùng đơn theo thời hạn lưu trữ */
  if(x.xoa_tt){if(chuShop||!p.dc)throw loi(403,'Chỉ khách của đơn giao mới yêu cầu được');p.xoa_tt??=Date.now();delete p.qc;if(p.huy||p.xong||NGANH.giai(this.qt(p),p)==='da'){delete p.tin;p.ghi='';p.loi='';for(const d of this.d.dg)if(d.p===p.id)d.ten='Khách'}this.luu();return p}
  /* hai bên nhắn nhau trong từng đơn, ai gửi thì máy chủ tự ghi, không tin máy khách */
  if(x.nhan_tin){const s=chu(x.nhan_tin,300);if(!s||!p.dc)throw loi(400,'Tin trống');p.tin=[...(p.tin||[]),{a:chuShop?'q':'k',t:Date.now(),s}].slice(-40);this.luu();return p}
  if(chuShop&&x.trth){if(!p.th||!['dong_y','khong'].includes(x.trth))throw loi(409,'Đơn này không có yêu cầu trả hàng');p.th.tt=x.trth;this.luu();return p}
  if(!chuShop&&x.xin){if(!p.dc||p.th||NGANH.giai(this.qt(p),p)!=='da')throw loi(409,'Đơn này chưa trả hàng được');const han=LUAT.sachCs(this.shop.cs).doi;if(Date.now()-p.tu>han*864e5)throw loi(409,`Đơn đã nhận quá ${han} ngày`);p.th={ly:chu(x.xin,200),t:Date.now(),tt:'cho'};this.luu();return p}
  if(chuShop){for(const k of['k','b','so','tu','tt','da','tien','xong','huy','tra','bill','cach','dua','yc','vet','ship'])if(k in x)p[k]=x[k]}
  else if(x.huy){if(p.b>=0)throw loi(409,'Quán đang làm đơn rồi');p.huy='khach';p.xong=1;p.tu=Date.now()}
  else if(x.nhan){if(NGANH.giai(this.qt(p),p)!=='dang')throw loi(409,'Đơn này chưa giao');Object.assign(p,NGANH.sau(this.qt(p),p))}
  else if(x.yc){if(p.tra||p.huy)throw loi(409,'Đơn này không cần trả tiền nữa');if(p.b<0&&p.tr!=='ck')throw loi(409,'Quán chưa xác nhận đơn');
   /* mã chuyển khoản phải là mã của một đơn cùng khách, không thì dùng mã của chính đơn này */
   const nd=chu(x.yc.nd,25),q=Object.values(this.d.phieu).find(q=>GM.ma(q)===nd&&q.khach&&q.khach===p.khach);p.yc={l:x.yc.l==='qr'?'qr':'bill',t:Date.now(),nd:q?nd:GM.ma(p)}}else throw loi(403,'Khách không sửa được phần này')
  this.luu();return p}
 /* khách ở bàn bấm gọi nhân viên. Mỗi bàn một lời gọi, bấm nhiều lần cũng chỉ một */
 goiNv(x){const n=x?.ban|0;if(n<1||n>99)throw loi(400,'Bạn cho mình số bàn nhé');const g=this.d.cai.goi??={};if(!g[n]){g[n]=Date.now();this.luu()}return{ban:n,t:g[n]}}
 /* phần nhân viên thấy: đơn tại quán còn đang làm và đơn xong trong 12 tiếng. Không có đơn giao, tên, số điện thoại, tin nhắn hay khoá nhận tiền */
 xemNv(){const m=Date.now()-12*36e5;return{nv:1,cai:this.d.cai,phieu:Object.values(this.d.phieu).filter(p=>!p.dc&&(!p.xong||p.tu>m)),tro:[],tu:!!this.d.tien.cuoi}}
 suaNv(id,x){const p=Object.hasOwn(this.d.phieu,id)?this.d.phieu[id]:null;if(!p||p.dc)throw loi(403,'Nhân viên chỉ sửa được đơn tại quán');return this.sua(id,x,true)}
 xongGoi(n){if(this.d.cai.goi){delete this.d.cai.goi[n|0];this.luu()}return this.d.cai}
 cai(x){if(x.xong_goi&&this.d.cai.goi){delete this.d.cai.goi[x.xong_goi|0];this.luu()}for(const k of['nh','rieng','ban'])if(k in x)this.d.cai[k]=x[k];if(this.d.cai.nh&&!GM.nhOk(this.d.cai.nh))delete this.d.cai.nh;this.luu();return this.d.cai}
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
