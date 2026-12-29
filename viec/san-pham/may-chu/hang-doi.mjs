/* Hàng đợi chung: khách trước, chủ shop sau, việc nền cuối. Các shop được chia lượt đều nhau. */
export class HangDoi{
 constructor({luong=1,choToiDa=20000,nay=()=>Date.now()}={}){Object.assign(this,{luong,choToiDa,nay,dang:0,q:[[],[],[]],luot:new Map,tk:{chay:0,tran:0}})}
 get dai(){return this.q.reduce((a,b)=>a+b.length,0)}
 /* uocLuong: mili giây dự kiến; chờ quá lâu thì báo tràn ngay thay vì để khách đợi */
 them(shop,uu,lam,uocLuong=5000){const truoc=this.q.slice(0,uu+1).flat().reduce((a,v)=>a+v.u,0)/this.luong+(this.dang>=this.luong?uocLuong/2:0)
  if(uu===0&&truoc>this.choToiDa){this.tk.tran++;return Promise.reject(Object.assign(Error('bận'),{tran:true}))}
  return new Promise((ok,no)=>{this.q[uu].push({shop,lam,ok,no,u:uocLuong});this.chay()})}
 lay(){for(const l of this.q)if(l.length){let k=0;for(let i=1;i<l.length;i++)if((this.luot.get(l[i].shop)||0)<(this.luot.get(l[k].shop)||0))k=i;return l.splice(k,1)[0]}}
 async chay(){while(this.dang<this.luong){const v=this.lay();if(!v)return;this.dang++;this.luot.set(v.shop,Math.max(this.luot.get(v.shop)||0,...[...this.luot.values()].map(x=>x-20))+1);this.tk.chay++;Promise.resolve().then(v.lam).then(v.ok,v.no).finally(()=>{this.dang--;this.chay()})}}}
