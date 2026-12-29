/* Ghép lại: mã trả lời trước, rồi trí nhớ, rồi model local, tràn thì sang dự phòng, cuối cùng mã tự chọn. */
import*as N from './nao.mjs';import{HangDoi}from './hang-doi.mjs'
export class TrungTam{
 constructor({ai,duPhong=null,luong=1,choToiDa,tranNgay=300}={}){Object.assign(this,{ai,duPhong,tranNgay,hd:new HangDoi({luong,choToiDa}),shop:new Map,nho:new Map,bay:new Map,tk:{ma:0,nho:0,local:0,duphong:0,tuchon:0,vao:0,ra:0},dp:{ngay:'',n:new Map}})}
 themShop(s){this.shop.set(s.id,{don:[],hoi:[],ton:{},duyet:[],...s,ban:1})}
 doiHang(id,hang){const s=this.shop.get(id);s.hang=hang;s.ban++}
 dem(k,o){this.tk[k]++;if(o?.vao){this.tk.vao+=o.vao;this.tk.ra+=o.ra}}
 async model(shop,uu,p){const u=700+p.hoi.length*2+p.max*30;try{const o=await this.hd.them(shop,uu,()=>this.ai.goi(p),u);this.dem('local',o);return o.r}catch(e){
  const ng=new Date().toISOString().slice(0,10);if(this.dp.ngay!==ng)this.dp={ngay:ng,n:new Map};const n=this.dp.n.get(shop)||0
  if(uu<2&&this.duPhong&&n<this.tranNgay){this.dp.n.set(shop,n+1);const o=await this.duPhong.goi(p);this.dem('duphong',o);return o.r}throw e}}
 /* khách hỏi */
 async hoi(id,cau,phieu={},truoc=''){const s=this.shop.get(id);if(!s)throw Error('không có shop');const b=!phieu.viec&&!truoc&&N.bangMa(s,cau);if(b){this.dem('ma');if(b.hoiChu&&!s.hoi.includes(b.hoiChu))s.hoi.push(b.hoiChu);delete b.hoiChu;return{...b,nguon:'mã'}}
  const x=N.hieu(cau,phieu),k=JSON.stringify([id,s.ban,N.gon(cau),phieu,truoc]);if(this.nho.has(k)){this.dem('nho');return{...this.nho.get(k),nguon:'nhớ'}}
  if(this.bay.has(k)){this.dem('nho');return{...await this.bay.get(k),nguon:'nhớ'}}
  const viec=this.nghi(s,cau,x,truoc).then(r=>{if(r.nguon==='model'){this.nho.set(k,r);if(this.nho.size>5000)this.nho.delete(this.nho.keys().next().value)}return r}).finally(()=>this.bay.delete(k));this.bay.set(k,viec);return viec}
 async nghi(s,cau,x,truoc){const ds=N.loc(s,cau,x);if(ds.length<2){this.dem('ma');return{...N.tuChon(s,cau,x,ds),nguon:'mã'}}
  const p=N.soan(s,cau,x,ds,truoc);try{const r=await this.model(s.id,0,p);const c=(p.chon(r)||[]).filter(Boolean);if(!c.length)throw Error('model không chọn món');return{...N.soat(s,cau,x,ds,c,r.noi),nguon:'model'}}catch(e){this.dem('tuchon');return{...N.tuChon(s,cau,x,ds),nguon:'mã tự chọn'}}}
 /* chủ shop giao việc */
 async lam(id,agent,v={},uu=1){const s=this.shop.get(id);if(agent==='bt')return{loi:N.baoTri(s)};if(!N.CHU[agent])throw Error('không có agent '+agent);const mon=s.hang.find(h=>h.id===v.mon)||s.hang[0];return this.model(id,uu,N.CHU[agent](s,{...v,mon}))}
 /* quản lý chạy nền: chỉ soạn, không tự gửi hay tự đổi giá */
 async quanLy(id){const s=this.shop.get(id),o=N.viecCanLam(s);for(const v of o.filter(v=>v.loai==='cham').slice(0,3))try{v.nhap=(await this.lam(id,'bai',{mon:v.mon},2)).bai}catch{}s.duyet=o;return o}}
