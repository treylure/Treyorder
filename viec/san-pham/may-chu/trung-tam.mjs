/* Ghép lại: mã trả lời trước, rồi trí nhớ, rồi model chọn một chữ cái. Model yếu, bận hay hỏng thì mã vẫn trả lời. */
import*as N from './nao.mjs';import{HangDoi}from'./hang-doi.mjs';import*as MAT from'./mat.mjs';import fs from'node:fs';import{createHash}from'node:crypto'
const HAN_NHIN=10000,chuan=n=>n>=.8?1:n>=.6?.5:0
export class TrungTam{
 constructor({ai,duPhong=null,luong=1,choToiDa=8000,tranNgay=300}={}){Object.assign(this,{ai,duPhong,tranNgay,hd:new HangDoi({luong,choToiDa}),shop:new Map,nho:new Map,bay:new Map,nen:new Map,tk:{ma:0,nho:0,local:0,duphong:0,tuchon:0,vao:0,ra:0},dp:{ngay:'',n:new Map},nang:{mon:1,chu:1,viet:false,ms:600,msViet:9999,nhin:false,msNhin:0},dangNhin:0})}
 themShop(s){this.shop.set(s.id,{don:[],hoi:[],ton:{},duyet:[],...s,ban:1})}
 doiHang(id,hang){const s=this.shop.get(id);s.hang=hang;s.ban++;this.am(id)}
 dem(k,o){this.tk[k]++;if(o?.vao){this.tk.vao+=o.vao;this.tk.ra+=o.ra}}
 /* cho model thi trước khi nhận việc: làm được bao nhiêu thì tin bấy nhiêu */
 async thi(){const D=N.DETHI,p=N.deMon(D.shop,D.shop.hang),g=[],hoc=async(p,ds,dung)=>{let d=0;const nen=(await this.ai.chon({...p,hoi:p.nen})).lp;this.nen.set(p.he,nen);for(const[c,k]of ds){const t=Date.now(),{lp}=await this.ai.chon({...p,hoi:c});g.push(Date.now()-t);const z=lp.map((v,i)=>v-.3*nen[i]);if(dung(z.indexOf(Math.max(...z)),k))d++}return d/ds.length}
  try{const m=await hoc(p,D.cau,(i,k)=>i===k),c=await hoc(N.deChu,D.chu,(i,k)=>N.CHUVIEC[i][0]===k);g.sort((a,b)=>a-b);Object.assign(this.nang,{mon:chuan(m),chu:chuan(c),ms:g[g.length>>1],diem:[m,c]})}catch(e){Object.assign(this.nang,{mon:0,chu:0,loi:e.message})}
  if(this.nang.mon)try{await this.ai.goi({...N.deLenh,hoi:'chào shop'});const t=Date.now();let d=0;for(const h of D.shop.hang.slice(0,3))if(await this.cau1(D.shop,h,x=>this.ai.goi(x)))d++;Object.assign(this.nang,{msViet:(Date.now()-t)/3|0,viet:d===3})}catch{}
  /* thi mắt: máy không có phần nhìn ảnh, nhìn sai hoặc quá chậm thì để trang tự nhìn như cũ */
  if(this.nang.mon)try{let d=0,t=0;for(const x of MAT.DETHI){const ds=MAT.DETHI.map(y=>y.dung).concat('Nồi','Đèn bàn');t=Date.now();if(MAT.sach((await this.ai.goi(MAT.de(fs.readFileSync(x.f).toString('base64'),ds))).r,ds).chon===x.dung)d++}const ms=Date.now()-t;Object.assign(this.nang,{msNhin:ms,nhin:d===MAT.DETHI.length&&ms<HAN_NHIN})}catch{this.nang.nhin=false}
  return this.nang}
 /* xem lại ảnh mà mắt nhỏ chưa chắc. Xếp sau câu hỏi của khách, đông quá thì từ chối, không bao giờ nhờ AI bên ngoài. Chỉ nhớ kết quả, không nhớ ảnh. */
 async nhin(id,anh,ds){if(!this.nang.nhin||!this.shop.has(id))return{chon:'',ten:''};ds=MAT.docDs(ds);const k='nhin:'+createHash('sha1').update(anh+ds.join()).digest('base64url');if(this.nho.has(k)){this.dem('nho');return this.nho.get(k)}if(this.bay.has(k))return this.bay.get(k)
  if(this.dangNhin>=3)throw Object.assign(Error('bận'),{tran:true});this.dangNhin++;const v=this.hd.them(id,1,()=>this.ai.goi(MAT.de(anh,ds)),this.nang.msNhin).then(o=>{this.dem('local',o);const r=MAT.sach(o.r,ds);this.nho.set(k,r);if(this.nho.size>5000)this.nho.delete(this.nho.keys().next().value);return r}).finally(()=>{this.dangNhin--;this.bay.delete(k)});this.bay.set(k,v);return v}
 /* đọc sẵn kệ hàng lúc rảnh để khách đầu tiên không phải chờ */
 async am(id){const s=this.shop.get(id);if(!s||!this.nang.mon||!this.ai.chon)return;const k=N.chiaNgan(s),de=s.hang.length<=16?[N.deMon(s,s.hang)]:k.length<=16?[N.deNgan(s,k),...k.map(n=>N.deMon(s,n.ds))]:[];for(const p of de.slice(0,20))if(p.chu.length>1&&!this.nen.has(p.he))try{const lp=(await this.hd.them(id,2,()=>this.ai.chon({...p,hoi:p.nen}),this.nang.ms*4)).lp;this.nen.set(p.he,lp);if(this.nen.size>2000)this.nen.delete(this.nen.keys().next().value)}catch{return}}
 async model(shop,uu,viec,p){const u=viec==='chon'?this.nang.ms:700+p.hoi.length*2+p.max*30;try{const o=await this.hd.them(shop,uu,()=>this.ai[viec](p),u);this.dem('local',o);return o}catch(e){
  const ng=new Date().toISOString().slice(0,10);if(this.dp.ngay!==ng)this.dp={ngay:ng,n:new Map};const n=this.dp.n.get(shop)||0
  if(uu<2&&this.duPhong&&n<this.tranNgay){this.dp.n.set(shop,n+1);const o=await this.duPhong[viec](p);this.dem('duphong',o);return o}throw e}}
 async chon(id,p,cau,uu=0){return(await this.model(id,uu,'chon',{...p,hoi:cau.slice(0,300)})).lp}
 /* khách ra lệnh bằng câu lạ: chỉ đoán việc cần làm. Trang vẫn hỏi lại trước khi gửi đơn */
 async lenh(id,cau){if(!this.shop.has(id)||!this.nang.mon)return{viec:''};const k='lenh:'+N.gon(cau);if(this.nho.has(k)){this.dem('nho');return this.nho.get(k)}const o=await this.model(id,0,'goi',{...N.deLenh,hoi:cau}),r={viec:N.LENH[o.r.viec]?.[0]||''};this.nho.set(k,r);if(this.nho.size>5000)this.nho.delete(this.nho.keys().next().value);return r}
 /* khách hỏi. da: các món đang hiện trước mặt khách, truoc: câu tìm món trước đó */
 async hoi(id,cau,phieu={},truoc='',da=[],bo=false){const s=this.shop.get(id);if(!s)throw Error('không có shop');const dinh=N.viecNgay(cau,da,bo)&&[da,truoc,bo],k=JSON.stringify([id,s.ban,N.gon(cau),phieu,dinh]);if(this.nho.has(k)){this.dem('nho');return{...this.nho.get(k),nguon:'nhớ'}}
  if(this.bay.has(k)){this.dem('nho');return{...await this.bay.get(k),nguon:'nhớ'}}
  const m=this.nang.mon?{tin:this.nang.mon,nen:p=>this.nen.get(p.he),chon:(p,c)=>this.chon(id,p,c)}:null
  const viec=N.traLoi(s,cau,{phieu,truoc,da,bo,m}).then(r=>{if(r.khong)r.hoiChu=`Khách tìm ${r.khong}, shop chưa có.`;if(r.hoiChu&&!s.hoi.includes(r.hoiChu)&&s.hoi.length<200)s.hoi.push(r.hoiChu);delete r.hoiChu;if(r.nguon!=='model')this.dem(r.nguon==='mã'?'ma':'tuchon');else{this.nho.set(k,r);if(this.nho.size>5000)this.nho.delete(this.nho.keys().next().value)}return r}).finally(()=>this.bay.delete(k));this.bay.set(k,viec);return viec}
 /* một câu mở bài. Chỉ model thi đậu phần viết mới được làm, viết xong vẫn phải qua cửa soát của mã. */
 async cau1(s,h,goi){const o=await goi({he:'Viết tiếng Việt tự nhiên. Chỉ dùng điều có trong thông tin.',hoi:`Viết một câu hỏi mở đầu bài bán hàng, dưới 14 từ, gọi khách là bạn, gợi lúc cần đến món này.\nMón: ${h.ten}. ${h.mo}`,mau:{type:'object',properties:{cau:{type:'string'}},required:['cau'],additionalProperties:false},max:60});return N.cauOk(o.r.cau,[h.ten,h.mo,...h.tt].join(' '))}
 /* chủ shop giao việc */
 async lam(id,agent,v={},uu=1){const s=this.shop.get(id),mon=s.hang.find(h=>h.id===v.mon)||s.hang[0];if(agent==='bt')return{loi:N.baoTri(s)}
  if(agent==='hieu'){if(!this.nang.chu)return{viec:'',goi:[]};const p=N.deChu,lp=await this.chon(id,p,String(v.chu||''),uu),nen=this.nen.get(p.he),r=N.tron(N.CHUVIEC,new Map,lp,nen,1);return{viec:r[0].p>=(this.nang.chu<1?.6:.45)?r[0].h[0]:'',goi:r.filter(y=>y.h[0]!=='khac').slice(0,3).map(y=>y.h[0])}}
  if(!['gian','bai','video','mkt','qc'].includes(agent))throw Error('không có agent '+agent);if(!mon&&agent!=='gian')throw Error('shop chưa có món');let cau='';if(this.nang.viet&&['bai','video','qc'].includes(agent))try{cau=await this.cau1(s,mon,async p=>this.model(id,uu,'goi',p))}catch{}return N.viet(agent,s,mon,{cau})}
 /* quản lý chạy nền: chỉ soạn, không tự gửi hay tự đổi giá */
 async quanLy(id){const s=this.shop.get(id),o=N.viecCanLam(s);for(const v of o.filter(v=>v.loai==='cham').slice(0,3))try{v.nhap=(await this.lam(id,'bai',{mon:v.mon},2)).bai[0].chu}catch{}s.duyet=o;return o}}
