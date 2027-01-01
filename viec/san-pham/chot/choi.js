/* Trò chơi: Lật hình, Hứng hàng, Ghép ba, chơi bằng chính hàng đang bày. Trò nào cũng tự tay chơi được, hoặc để agent chơi, đổi qua lại giữa chừng.
   Chơi xong thì nhận voucher của shop. Không may rủi: ai xong cũng nhận đúng một mức, tự chơi hay agent chơi như nhau.
   Agent chỉ chơi khi khách bấm, và chơi thật bằng con trỏ: không nhìn trước thẻ úp, không được đi nhanh hơn luật. */
{const{$,esc,tien,nho,TAY}=CH,S=()=>CH.S,MC=window.MAYCHU,KV='chot-vc',it=TAY.it,thuong=t=>t.charAt(0).toLowerCase()+t.slice(1)
const tron=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l},con=()=>S().hang.filter(h=>S().ton[h.id]!==0),ngay=t=>new Date(t+7*36e5).toISOString().slice(0,10),ngayDoc=t=>(d=>`${d.getDate()}/${d.getMonth()+1}`)(new Date(t))
/* ---------- voucher ---------- */
const doc=()=>{try{return(JSON.parse(localStorage.getItem(KV))||[]).filter(v=>v.ma&&v.giam>0)}catch{return[]}},cat=l=>{try{localStorage.setItem(KV,JSON.stringify(l.slice(0,60)))}catch{}}
/* đã dùng hay chưa thì nhìn vào đơn thật: đơn bị huỷ thì voucher tự quay lại */
const donVc=()=>KENH.ds().filter(p=>p.vc&&!p.huy),conHan=()=>{const d=new Set(donVc().map(p=>p.vc));return doc().filter(v=>v.het>Date.now()&&!d.has(v.ma))}
const bo=new Set,homNay=sh=>doc().some(v=>v.sh===sh&&ngay(v.t)===ngay(Date.now()))
const dungDuoc=sh=>{const ma=new Set(doc().filter(v=>v.sh===sh).map(v=>v.ma));return donVc().some(p=>ma.has(p.vc)&&ngay(p.t)===ngay(Date.now()))?[]:conHan().filter(v=>v.sh===sh).sort((a,b)=>b.giam-a.giam)}
/* voucher tốt nhất cho đơn này của shop. Khách bấm Bỏ thì thôi */
function hop(sh,t){if(bo.has(sh))return;const v=dungDuoc(sh).find(v=>t>=v.tu);return v&&{giam:v.giam,vc:v.ma,vcTu:v.tu}}
/* dòng voucher trong giỏ của một shop */
function dongVc(n){if(n.vc)return`<p class="dongvc"><span>Voucher trò chơi <b>−${tien(n.giam)}</b></span><button type="button" class="lk" data-bovc="${esc(n.sh)}">Để dành</button></p>`
 const l=dungDuoc(n.sh);if(bo.has(n.sh)&&l.some(v=>n.t>=v.tu))return`<p class="dongvc"><span>Bạn có voucher của shop này</span><button type="button" class="lk" data-dungvc="${esc(n.sh)}">Dùng voucher</button></p>`
 if(l.length){const v=l.reduce((a,b)=>b.tu<a.tu?b:a);return`<p class="dongvc"><span>Mua thêm ${tien(v.tu-n.t)} ở shop này để dùng voucher giảm ${tien(v.giam)}</span></p>`}
 const q=phat().find(q=>q.id===n.sh);return q&&!homNay(n.sh)&&co()&&n.t>=q.vc.tu?`<p class="dongvc"><span>Chơi xong một trò được giảm ${tien(q.vc.giam)} cho đơn này</span><button type="button" class="lk" data-mochoi>Chơi lấy voucher</button></p>`:''}
/* máy chủ báo voucher không dùng được: thôi áp cho giỏ này, hỏng hẳn thì bỏ khỏi máy */
function loiVc(ma,noi){if(!ma||!/voucher/i.test(noi||''))return false;const l=doc(),v=l.find(v=>v.ma===ma);if(/hết hạn|đã dùng rồi/.test(noi))cat(l.filter(v=>v.ma!==ma));else if(v)bo.add(v.sh);return true}
/* shop nào đang phát voucher ở chỗ khách đang đứng */
function phat(){const s=S(),t=String(s.tai);if(MC)return MC.vc?[{id:MC.id,ten:s.ten,vc:MC.vc,mau:s.mau,logo:s.logo}]:[];if(t==='shop')return s.vc?[{id:'shop',ten:s.ten,vc:s.vc,mau:s.mau,logo:s.logo}]:[];const l=QUAN.cacShop().filter(q=>q.vc);if(t.startsWith('q:'))return l.filter(q=>q.id===t.slice(2));return l.sort((a,b)=>(b.id===s.xemShop)-(a.id===s.xemShop))}
const noiVc=v=>`Giảm ${tien(v.giam)} cho đơn từ ${tien(v.tu)}`
/* ---------- khung chung ---------- */
let o,san,T=null,kieu='tay',lan=0,daNhan=null,dangXin=0
/* mỗi loại hàng lấy một món cho dễ phân biệt */
const chonHang=n=>{const l=tron(con()),loai=new Set,a=[];for(const h of l){const k=window.CUATOI?.loai(h)||h.loai;if(a.length<n&&!loai.has(k)){loai.add(k);a.push(h)}}for(const h of l)if(a.length<n&&!a.includes(h))a.push(h);return a}
const tamCua=e=>{const c=e.getBoundingClientRect();return[c.left+c.width/2,c.top+c.height/2]},cho=(ms,n)=>TAY.cho(ms,n)
const toi=async(x,y,n,nhanh=1)=>{await cho(TAY.den(x,y,nhanh)*.94+10,n)}
/* ---------- Lật hình ---------- */
const lat={id:'lat',ten:'Lật hình',mo:'Tìm hết các cặp giống nhau',
 dung(){const l=chonHang(6);this.bai=tron([...l,...l]).map(h=>({h,xong:0,mo:0}));this.biet=new Map;this.luot=0;this.khoa=0;san.className='sanchoi sanlat';san.innerHTML=this.bai.map((b,i)=>`<button type="button" class="la" data-la="${i}" aria-label="Thẻ ${i+1}, đang úp"><span><i></i><img src="${esc(nho(b.h))}" alt="" draggable="false"></span></button>`).join('')},
 chu(){const n=this.bai.filter(b=>b.xong).length/2;return n<6?`Còn ${6-n} cặp`:`Xong sau ${this.luot} lượt lật`},
 het(){return this.bai.every(b=>b.xong)},
 doi(i,mo){const b=this.bai[i],e=san.children[i];b.mo=mo;e.classList.toggle('ngua',!!mo);e.setAttribute('aria-label',`Thẻ ${i+1}, ${mo?b.h.ten:'đang úp'}`)},
 async lat(i){const b=this.bai[i],m=lan;if(this.khoa||!b||b.mo||b.xong)return;this.doi(i,1);this.biet.set(i,b.h.id);const mo=this.bai.map((b,j)=>b.mo&&!b.xong?j:-1).filter(j=>j>=0);if(mo.length<2)return;this.luot++;const[x,y]=mo;if(this.bai[x].h===this.bai[y].h){for(const j of mo){this.bai[j].xong=1;san.children[j].classList.add('trung_');san.children[j].setAttribute('aria-label',`Thẻ ${j+1}, ${this.bai[j].h.ten}, đã ghép xong`)}return bao()}
  this.khoa=1;await new Promise(r=>setTimeout(r,900));if(m!==lan)return;for(const j of mo)this.doi(j,0);this.khoa=0},
 bam(e){const i=e.target.closest('[data-la]')?.dataset.la;if(i!=null)this.lat(+i)},
 /* chỉ nhớ những thẻ đã lật ra trước mắt */
 async agent(n){const o_=()=>this.bai.map((b,i)=>i).filter(i=>!this.bai[i].xong&&!this.bai[i].mo),ban=i=>o_().find(j=>j!==i&&this.biet.get(j)===this.biet.get(i)),la=()=>tron(o_().filter(i=>!this.biet.has(i)))[0]
  const di=async i=>{await toi(...tamCua(san.children[i]),n,.9);CONTRO.nhan();this.lat(i);await cho(430,n)}
  while(!this.het()){while(this.khoa)await cho(120,n);let a=this.bai.findIndex(b=>b.mo&&!b.xong);if(a<0){a=o_().find(i=>this.biet.has(i)&&ban(i)!=null)??la()??o_()[0];TAY.noi(this.biet.has(a)?'Nhớ cặp này rồi':'Lật thử');await di(a)}const b=ban(a)??la()??o_()[0];TAY.noi(ban(a)!=null?'Cặp của nó đây':'Tìm cặp');await di(b)}}}
/* ---------- Hứng hàng ---------- */
const CAN=15,hung={id:'hung',ten:'Hứng hàng',mo:`Đưa giỏ hứng đủ ${CAN} món rơi xuống`,
 dung(){this.l=chonHang(10);this.roi=[];this.co=0;this.hut=0;this.moi=.3;san.className='sanchoi sanhung';san.innerHTML='<div class="gio_hung"><svg viewBox="0 0 96 60" aria-hidden="true"><path d="M20 22 36 3M76 22 60 3" stroke="var(--xanhdam)" stroke-width="5" stroke-linecap="round"/><path d="M4 20h88l-9 34a6 6 0 0 1-6 4H19a6 6 0 0 1-6-4z" fill="var(--xanh)"/><path d="M4 20h88l-2 8H6z" fill="var(--xanhdam)"/></svg></div>';this.g=san.firstChild;san.tabIndex=0;san.setAttribute('role','application');san.setAttribute('aria-label','Sân hứng hàng, bấm mũi tên trái phải để đưa giỏ');this.do_();this.x=this.dich=this.W/2;this.ve();this.t=0;const m=lan,f=t=>{if(m!==lan||!o.open)return;this.r=requestAnimationFrame(f);const d=this.t?Math.min(.034,(t-this.t)/1e3):0;this.t=t;this.buoc(d)};this.r=requestAnimationFrame(f)},
 do_(){const c=san.getBoundingClientRect();this.W=c.width;this.H=c.height;this.k=Math.min(108,c.width*.27);this.r_=Math.min(30,c.width*.075);this.g.style.width=this.k+'px'},
 chu(){return this.co<CAN?`Hứng được ${this.co} trên ${CAN}`:this.hut?`Đủ ${CAN} món, rơi mất ${this.hut}`:`Đủ ${CAN} món, không rơi món nào`},
 het(){return this.co>=CAN},
 ve(){this.g.style.transform=`translate3d(${(this.x-this.k/2).toFixed(1)}px,0,0)`;for(const q of this.roi)q.e.style.transform=`translate3d(${(q.x-this.r_).toFixed(1)}px,${(q.y-this.r_).toFixed(1)}px,0) rotate(${q.a.toFixed(2)}rad)`},
 buoc(d){if(this.het()||!d)return;if(kieu==='agent'&&TAY.dang)this.dich=CONTRO.cho()[0]-san.getBoundingClientRect().left;this.dich=Math.max(this.k/2,Math.min(this.W-this.k/2,this.dich));this.x+=(this.dich-this.x)*(1-Math.exp(-d*20));const day=this.H-this.k*.5
  this.moi-=d;if(this.moi<=0&&this.roi.length<4){this.moi=.95-.03*this.co;const h=this.l[Math.random()*this.l.length|0],e=document.createElement('img');e.src=nho(h);e.alt='';e.className='roi_';e.style.width=e.style.height=this.r_*2+'px';san.prepend(e);this.roi.push({h,e,x:this.r_+Math.random()*(this.W-2*this.r_),y:-this.r_,v:this.H*(.3+.014*this.co),a:0,w:(Math.random()-.5)*3})}
  for(const q of[...this.roi]){const cu=q.y;q.y+=q.v*d;q.a+=q.w*d;if(cu<day&&q.y>=day&&Math.abs(q.x-this.x)<this.k/2+this.r_*.35){this.bo(q);this.co++;if(!it)this.g.firstChild.animate([{transform:'none'},{transform:'scale(1.1,.84)',offset:.4},{transform:'none'}],{duration:220,easing:'ease-out'});bao()}else if(q.y>this.H+this.r_){this.bo(q);this.hut++}}this.ve()},
 bo(q){this.roi=this.roi.filter(y=>y!==q);q.e.remove()},
 tro(e){this.dich=e.clientX-san.getBoundingClientRect().left},
 phim(e){const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(!k)return;e.preventDefault();this.dich=this.x+k*this.W*.14},
 async agent(n){while(!this.het()){const c=san.getBoundingClientRect(),y=c.top+c.height-this.k*.34,day=this.H-this.k*.5,x0=CONTRO.cho()[0]-c.left,kip=this.roi.filter(q=>q.y<day).map(q=>({q,t:(day-q.y)/q.v,c:(230+23*Math.sqrt(Math.abs(q.x-x0)))/1e3*.8})).filter(z=>z.t>z.c).sort((a,b)=>a.t-b.t)[0];if(!kip){await cho(90,n);continue}TAY.noi(`Hứng ${thuong(kip.q.h.ten)}`);await cho(TAY.den(c.left+kip.q.x,y,.8),n);while(this.roi.includes(kip.q)&&kip.q.y<day)await cho(30,n);await cho(40,n)}},
 thoi(){cancelAnimationFrame(this.r)}}
/* ---------- Ghép ba ---------- */
const N=6,DU=40,VIEN=[1,2,3,4,5].map(i=>`var(--o${i})`),ghep={id:'ghep',ten:'Ghép ba',mo:`Đổi chỗ hai món cạnh nhau, ba món giống nhau thì gom. Gom đủ ${DU} món`,
 dung(){this.l=chonHang(5);this.co=0;this.ban=0;this.chon=-1;this.luot=0;this.vt=0;san.className='sanchoi sanghep';san.tabIndex=-1;san.setAttribute('role','group');san.setAttribute('aria-label','Bàn ghép ba. Mũi tên để đi, Enter để chọn rồi chọn ô bên cạnh để đổi chỗ');san.innerHTML='<div class="luoi_"></div>';this.e=san.firstChild;do{this.o=[];for(let i=0;i<N*N;i++){let k;do k=Math.random()*this.l.length|0;while(i%N>1&&this.o[i-1].k===k&&this.o[i-2].k===k||i>=2*N&&this.o[i-N].k===k&&this.o[i-2*N].k===k);this.o.push({k})}}while(!this.nuoc());this.o.forEach((x,i)=>this.vien(x,i));this.neo()},
 vien(x,i,tu=i){const e=x.e=document.createElement('button');e.type='button';e.className='vien_';e.tabIndex=-1;e.setAttribute('aria-pressed','false');e.style.setProperty('--v',VIEN[x.k]);e.innerHTML=`<img src="${esc(nho(this.l[x.k]))}" alt="" draggable="false">`;e._x=x;this.e.append(e);this.dat(x,tu);if(tu!==i){e.getBoundingClientRect();this.dat(x,i)}},
 dat(x,i){x.e.style.transform=`translate(${(i%N+N)%N*100}%,${Math.floor(i/N)*100}%)`;if(i>=0)x.e.setAttribute('aria-label',`${this.l[x.k].ten}, hàng ${Math.floor(i/N)+1} cột ${i%N+1}`)},
 chu(){return this.co<DU?`Gom được ${this.co} trên ${DU}`:`Gom ${this.co} món sau ${this.luot} lượt`},
 het(){return this.co>=DU&&!this.ban},
 hang(o=this.o){const r=new Set;for(let i=0;i<N*N;i++){const k=o[i].k;if(i%N<N-2&&o[i+1].k===k&&o[i+2].k===k)for(const j of[0,1,2])r.add(i+j);if(i<N*(N-2)&&o[i+N].k===k&&o[i+2*N].k===k)for(const j of[0,1,2])r.add(i+j*N)}return r},
 /* nước đi gom được nhiều nhất */
 nuoc(){let tot=null;for(let i=0;i<N*N;i++)for(const j of[i%N<N-1?i+1:-1,i<N*(N-1)?i+N:-1]){if(j<0)continue;const o=[...this.o];[o[i],o[j]]=[o[j],o[i]];const n=this.hang(o).size;if(n&&(!tot||n>tot.n))tot={a:i,b:j,n}}return tot},
 canh:(a,b)=>Math.abs(a-b)===N||Math.abs(a-b)===1&&Math.floor(a/N)===Math.floor(b/N),
 danh(i){const d=(x,c)=>{x?.e.classList.toggle('chon_',c);x?.e.setAttribute('aria-pressed',c)};d(this.o[this.chon],false);this.chon=i;d(this.o[i],true);if(i>=0)this.neo(i)},
 /* cả bàn chỉ là một chặng Tab, đi trong bàn bằng phím mũi tên */
 neo(i=this.vt,dung=0){this.vt=i;this.o.forEach((x,j)=>x.e.tabIndex=j===i?0:-1);if(dung)this.o[i].e.focus({preventScroll:true})},
 /* bàn đứng yên rồi mới xếp lại thứ tự ô cho trình đọc màn hình */
 xep(){if(this.o.every((x,i)=>this.e.children[i]===x.e))return;const f=this.e.contains(document.activeElement)&&document.activeElement;this.e.append(...this.o.map(x=>x.e));if(f)f.focus({preventScroll:true})},
 phim(e){const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!d)return;e.preventDefault();const r=Math.floor(this.vt/N)+d[0],c=this.vt%N+d[1];if(r<0||c<0||r>=N||c>=N)return;const i=r*N+c;this.ban?this.vt=i:this.neo(i,1)},
 async doi(a,b){if(this.ban||this.co>=DU||!this.canh(a,b))return;const m=lan,nghi=ms=>new Promise((ok,no)=>setTimeout(()=>m===lan?ok():no(0),it?Math.min(ms,90):ms)),O=this.o,tr=()=>{[O[a],O[b]]=[O[b],O[a]];this.dat(O[a],a);this.dat(O[b],b)};this.ban=1;this.danh(-1);const coNeo=san.contains(document.activeElement);this.vt=b;if(coNeo)san.focus({preventScroll:true});const yen=()=>{this.ban=0;this.xep();this.neo(this.vt,coNeo&&document.activeElement===san)};try{tr();await nghi(230);if(!this.hang().size){tr();await nghi(230);return yen()}this.luot++
  for(let r;(r=this.hang()).size;){for(const i of r)O[i].e.classList.add('gom_');this.co+=r.size;bao();await nghi(210);for(const i of r)O[i].e.remove();for(let c=0;c<N;c++){const cot=[];for(let h=N-1;h>=0;h--)if(!r.has(h*N+c))cot.push(O[h*N+c]);let moi=0;for(let h=N-1;h>=0;h--){const i=h*N+c,x=cot[N-1-h];if(x){O[i]=x;this.dat(x,i)}else{moi++;O[i]={k:Math.random()*this.l.length|0};this.vien(O[i],i,c-moi*N)}}}await nghi(290)}
  if(!this.nuoc()){/* hết nước đi thì xáo lại */do{const k=tron(O.map(x=>x.k));O.forEach((x,i)=>x.k=k[i])}while(this.hang().size||!this.nuoc());for(const x of O){x.e.style.setProperty('--v',VIEN[x.k]);x.e.firstChild.src=nho(this.l[x.k])}O.forEach((x,i)=>this.dat(x,i))}yen();bao()}catch(e){if(e)throw e}},
 o_(e){const b=e.target.closest?.('.vien_');return b?this.o.indexOf(b._x):-1},
 cham(i){if(i<0||this.ban)return;if(this.chon>=0&&this.canh(this.chon,i))return this.doi(this.chon,i);this.danh(this.chon===i?-1:i)},
 nhan(e){const i=this.o_(e);this.p=i<0?null:{i,x:e.clientX,y:e.clientY}},
 tro(e){const p=this.p;if(!p||!e.buttons)return;const dx=e.clientX-p.x,dy=e.clientY-p.y,c=this.e.clientWidth/N;if(Math.max(Math.abs(dx),Math.abs(dy))<c*.42)return;this.p=null;const j=Math.abs(dx)>Math.abs(dy)?p.i+Math.sign(dx):p.i+N*Math.sign(dy);if(j>=0&&j<N*N)this.doi(p.i,j)},
 tha(){const p=this.p;this.p=null;if(p)this.cham(p.i)},
 bam(e){if(!e.detail)this.cham(this.o_(e))},
 async agent(n){while(this.co<DU||this.ban){if(this.ban){await cho(110,n);continue}const x=this.nuoc();TAY.noi(x.n>3?`Gom được ${x.n} món`:`Ghép ${thuong(this.l[this.o[x.a].k].ten)}`);await toi(...tamCua(this.o[x.a].e),n,.85);if(this.ban)continue;CONTRO.nhan();this.danh(x.a);await cho(130,n);await toi(...tamCua(this.o[x.b].e),n,.7);CONTRO.nhan();this.doi(x.a,x.b);await cho(260,n)}}}
const TRO=[lat,hung,ghep]
/* ---------- màn chọn trò ---------- */
const nut=(id,a,b)=>`<div class="haicach"><button type="button" class="phu" data-choi="${id}|tay">${a}</button><button type="button" data-choi="${id}|agent">${b}</button></div>`
const hinh=l=>`<span class="hinhtro" aria-hidden="true">${l.map(h=>`<img src="${esc(nho(h))}" alt="">`).join('')}</span>`
function veVc(){const l=conHan(),s=phat();return`${l.length?`<section class="vccua"><h3>Voucher của bạn</h3><ul>${l.map(v=>`<li><b>${esc(v.shop)}</b><span>${noiVc(v)}, dùng tới ${ngayDoc(v.het)}</span></li>`).join('')}</ul><p class="nho">Giỏ đủ tiền là voucher tự trừ, bạn không phải nhập mã.</p></section>`:''}${s.length?`<section class="vccua"><h3>Shop đang tặng</h3><ul>${s.slice(0,8).map(q=>`<li><b>${esc(q.ten)}</b><span>${noiVc(q.vc)}${homNay(q.id)?'. Hôm nay bạn đã nhận':''}</span></li>`).join('')}</ul></section>`:''}`}
function sanh(){const cu=T?.id;thoi();T=null;const l=chonHang(12),p=phat();o.innerHTML=`<div class="ngan sanhchoi">${KHACH.tua('Trò chơi')}<p>${p.length?'Chơi xong một trò là chọn một voucher. Tự chơi hay để agent chơi đều nhận như nhau.':'Chơi bằng hàng đang bày. Ở đây chưa có shop nào tặng voucher.'}</p><ul class="dstro">${TRO.map((t,i)=>`<li>${hinh(l.slice(i*3,i*3+3))}<div><b>${t.ten}</b><p>${t.mo}.</p></div>${nut(t.id,'Tự chơi','Agent chơi')}</li>`).join('')}<li>${hinh(l.slice(9,12))}<div><b>Bốc đồ</b><p>Chưa biết mua gì thì bốc thử một mâm. Trò này không có voucher.</p></div>${nut('boc','Tự bốc','Agent bốc')}</li></ul>${veVc()}</div>`;if(cu)o.querySelector(`[data-choi="${cu}|${kieu}"]`)?.focus({preventScroll:true})}
/* ---------- đang chơi ---------- */
const bao=()=>{const e=$('choidong');if(!T||!e)return;if(e.textContent!==T.chu())e.textContent=T.chu();if(T.het()&&!o.querySelector('.thang_'))thang()}
function thoi(){lan++;TAY.luot();TAY.an();T?.thoi?.();TAY.dang=0}
const veNut=()=>o.querySelectorAll('[data-kieu]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kieu===kieu))
function vao(id,k){thoi();T=TRO.find(t=>t.id===id);kieu=k;daNhan=null;o.innerHTML=`<div class="choi"><div class="tua"><h2>${T.ten}</h2><span class="hang"><button type="button" class="phu" data-tro="">Trò khác</button><button type="button" class="phu" data-dong>Đóng</button></span></div><p id="choidong" aria-live="polite"></p><div class="sanchoi"></div><div class="vai" role="group" aria-label="Ai chơi"><button type="button" class="phu" data-kieu="tay">Tự chơi</button><button type="button" class="phu" data-kieu="agent">Agent chơi</button></div></div>`;san=o.querySelector('.sanchoi');T.dung();bao();datKieu(k);(k==='agent'?o.querySelector('[data-kieu=agent]'):T===hung?san:san.querySelector('[tabindex="0"],.la')).focus({preventScroll:true})}
async function datKieu(k){kieu=k;veNut();const n=TAY.luot(),t=T;TAY.dang=0;if(k!=='agent'){TAY.an();return}TAY.len();TAY.dang=1;try{await cho(200,n);await t.agent(n)}catch(e){if(e?.code!=='cancelled')throw e}}
/* chơi xong: chọn voucher của shop nào thì nhận của shop đó, mỗi lần chơi một cái */
function thang(){TAY.luot();TAY.an();TAY.dang=0;const d=document.createElement('div');d.className='thang_';san.after(d);o.querySelector('.choi').classList.add('xong_');o.querySelector('.choi .vai').hidden=true;veThang();if(!it)d.animate([{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});d.querySelector('button')?.focus({preventScroll:true})}
function veThang(loi=''){const d=o.querySelector('.thang_');if(!d)return;const p=phat(),l=p.filter(q=>!homNay(q.id)),lai=`<div class="hang"><button type="button" class="phu" data-tro="${T.id}|tay">Tự chơi lại</button><button type="button" class="phu" data-tro="${T.id}|agent">Agent chơi lại</button></div>`
 d.innerHTML=daNhan?`<p><b>Đã cất voucher của ${esc(daNhan.shop)}</b></p><p>${noiVc(daNhan)}. Dùng tới ${ngayDoc(daNhan.het)}, giỏ đủ tiền là tự trừ.</p><div class="hang"><button type="button" data-xemvc="${esc(daNhan.sh)}">Xem hàng shop này</button><button type="button" class="phu" data-tro="">Trò khác</button></div>`:l.length?`<p><b>Chọn một voucher</b></p><ul class="chonvc">${l.slice(0,8).map(q=>`<li><button type="button" class="phu" data-nhanvc="${esc(q.id)}" ${dangXin?'disabled':''}><b>${esc(q.ten)}</b><span>${noiVc(q.vc)}</span></button></li>`).join('')}</ul>${loi?`<p class="loi" role="alert">${esc(loi)}</p>`:''}${lai}`:`<p>${p.length?'Hôm nay bạn đã nhận đủ voucher, mai lại có.':'Ở đây chưa có shop nào tặng voucher.'}</p>${lai}`}
async function nhanVc(sh){const q=phat().find(q=>q.id===sh);if(!q||!T?.het()||daNhan||dangXin||homNay(sh))return;dangXin=1;veThang();let loi='';try{const v=await KENH.layVc(sh,q.vc);daNhan={ma:v.ma,sh,shop:q.ten,giam:v.giam,tu:v.tu,t:v.t,het:v.het};cat([daNhan,...doc().filter(v=>v.het>Date.now()-864e5)]);bo.delete(sh)}catch(e){loi=e?.noi||'Chưa nhận được. Bạn thử lại nhé.'}dangXin=0;veThang(loi);o.querySelector('.thang_ button')?.focus({preventScroll:true})}
function mo(id='',k='tay'){if(CH.dangLam||!co())return;if(o?.open&&id!=='boc')return id?vao(id,k):sanh();document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(id==='boc')return BOC.mo(0,k==='tay');o=KHACH.hop('hopchoi','giua','Trò chơi');if(!o._nghe){o._nghe=1;nghe_()}o.showModal();id?vao(id,k):sanh()}
/* khách chạm vào sân thì agent nhường tay ngay */
function nghe_(){const trong=e=>T&&!T.het()&&san?.contains(e.target)
 o.addEventListener('pointerdown',e=>{if(!trong(e))return;if(kieu==='agent')datKieu('tay');T.nhan?.(e);T.tro&&T===hung&&T.tro(e)});o.addEventListener('pointermove',e=>{if(trong(e)&&kieu==='tay')T.tro?.(e)});o.addEventListener('pointerup',e=>{if(trong(e))T.tha?.(e);else if(T)T.p=null});o.addEventListener('pointercancel',()=>{if(T)T.p=null})
 o.addEventListener('keydown',e=>{if(!T?.phim||T.het()||!/^Arrow/.test(e.key)||!trong(e)&&T!==hung)return;if(T===hung&&!/Left|Right/.test(e.key))return;if(kieu==='agent')datKieu('tay');T.phim(e)})
 o.addEventListener('click',e=>{if(!trong(e))return;if(kieu==='agent')datKieu('tay');T.bam?.(e)})
 o.addEventListener('close',()=>{/* vừa đóng đã mở lại thì bỏ qua */if(o.open)return;thoi();T=null;o.innerHTML='';CH.veDau();if(CH.dangLam)return;TAY.len();TAY.noi('');const b=$('gui').getBoundingClientRect();TAY.den(b.left+b.width*.66,b.top+10)})
 addEventListener('resize',()=>{if(o.open&&T===hung)hung.do_()})}
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b)return;const d=b.dataset;if(b.id==='choi_'||'mochoi'in d)return mo();if(d.choi)return mo(...d.choi.split('|'));if(d.tro!==undefined)return d.tro?vao(...d.tro.split('|')):sanh();if(d.kieu){if(d.kieu!==kieu)datKieu(d.kieu);return}if(d.nhanvc)return nhanVc(d.nhanvc);if(d.bovc||d.dungvc){d.bovc?bo.add(d.bovc):bo.delete(d.dungvc);const sh=d.bovc||d.dungvc;CH.moGio(!!$('dat'));return[...$('hopgio').querySelectorAll('[data-bovc],[data-dungvc]')].find(x=>(x.dataset.bovc||x.dataset.dungvc)===sh)?.focus({preventScroll:true})}if(d.xemvc){o.close();if(!MC&&S().tai==='san')KHACH.moShop(d.xemvc)}})
const co=()=>con().length>=6,ve=()=>{$('choi_').hidden=!co()}
/* khách nhắn "chơi game", "lật hình", "agent chơi ghép ba giúp mình", "có voucher không" */
const DAU='(?:cho|minh|toi|tui|em|anh|chi|agent|ban|oi|muon|hay|mo|vao|choi|giup|di|ho|lay|nhan|co|xem|may|cai|mot|van|nhe|shop)',RE=new RegExp(`^(?:${DAU} )*(tro choi|mini ?game|games?|lat hinh|hung hang|ghep ba|voucher|ma giam gia|phieu giam gia)(?: (.{0,40}))?$`)
function nghe(t){const s=GM.tron(t).replace(/[^a-z0-9]+/g,' ').trim(),m=RE.exec(s);if(!m||!co()||/(?:^| )(thu|tay cam|may|ghe|ban phim|chuot|cho be|tre em)(?: |$)/.test(m[2]||''))return false;if(/voucher|giam gia/.test(m[1])&&!phat().length&&!conHan().length)return false;const id={'lat hinh':'lat','hung hang':'hung','ghep ba':'ghep'}[m[1]]||'';mo(id,/(?:^| )(agent|giup|ho)(?: |$)/.test(s)?'agent':'tay');return true}
window.CHOI={mo,nghe,ve,hop,dongVc,loiVc,phat,conHan,get dang(){return T},get kieu(){return kieu}}}
