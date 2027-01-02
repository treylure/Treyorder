/* Bàn tay của agent: tính đường đi, độ nghiêng, vệt đuôi. Trình duyệt tự chạy hình bằng transform nên trang bận vẫn mượt.
   Mỗi lần đổi hướng, con trỏ đi tiếp với đúng vận tốc đang có, không khựng lại. */
{const $=i=>document.getElementById(i),con=$('con'),mui=$('mui'),vet=[...document.querySelectorAll('#tay .vet')],it=matchMedia('(prefers-reduced-motion:reduce)').matches
let g=null,o_=null,chay=[]
/* đa thức bậc năm: biết chỗ đứng, vận tốc, gia tốc lúc này, dừng êm ở đích */
const bac5=(p,v,a,q,T)=>{const d=q-p,V=v*T,A=a*T*T,c3=10*d-6*V-1.5*A,c4=-15*d+8*V+1.5*A,c5=6*d-3*V-.5*A;return s=>p+s*(V+s*(A/2+s*(c3+s*(c4+s*c5))))}
const tai=(g,t)=>{if(t<0)return g.truoc?tai(g.truoc,g.lucTruoc+t):[g.a.x,g.a.y];const s=Math.min(1,t/g.ms),c=64*(s*(1-s))**3*g.cong;return[g.X(s)+c*g.ny,g.Y(s)-c*g.nx]}
const luc=()=>{const a=chay[0];if(!g||!a||a.playState!=='running')return g?g.ms:0;return Math.min(g.ms,Math.max(0,+a.currentTime||0))}
const D=p=>`translate3d(${p[0].toFixed(2)}px,${p[1].toFixed(2)}px,0)`
/* đi tới x,y; trả về số mili giây sẽ đi */
function di(x,y,nhanh=1){const t=luc(),h=6,cu=g;let a=o_||{x:innerWidth/2,y:innerHeight*.7},vx=0,vy=0,ax=0,ay=0
 if(cu&&t<cu.ms){const p=tai(cu,t),m=tai(cu,t-h),n=tai(cu,t+h);a={x:p[0],y:p[1]};vx=(n[0]-m[0])/2/h;vy=(n[1]-m[1])/2/h;ax=(n[0]-2*p[0]+m[0])/h/h;ay=(n[1]-2*p[1]+m[1])/h/h}
 for(const c of chay)c.cancel();chay=[];o_={x,y};con.style.transform=D([x,y]);const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy);if(it||d<2&&!vx&&!vy){g=null;return 0}
 const ms=Math.min(920,(230+23*Math.sqrt(d))*nhanh);if(cu)cu.truoc=null
 g={a,ms,X:bac5(a.x,vx,ax,x,ms),Y:bac5(a.y,vy,ay,y,ms),cong:Math.min(46,d*.1)*(dx<0?-1:1),nx:d?dx/d:0,ny:d?dy/d:0,truoc:cu,lucTruoc:t}
 const n=Math.ceil(ms/16),f=[],r=[],K={duration:ms,easing:'linear'};for(let i=0;i<=n;i++){const u=i/n*ms,m=tai(g,u-8),k=tai(g,u+8),v=(k[0]-m[0])/16;f.push({transform:D(tai(g,u))});r.push({transform:`rotate(${Math.max(-20,Math.min(20,v*11)).toFixed(1)}deg)`})}
 chay=[con.animate(f,K),mui.animate(r,K)]
 /* vệt đuôi: đi sau con trỏ, chỉ hiện khi con trỏ đi nhanh */
 vet.forEach((e,j)=>{const tre=(j+1)*30,q=[],N=Math.ceil((ms+tre)/24);for(let i=0;i<=N;i++){const u=i/N*(ms+tre)-tre,p=tai(g,u),m=tai(g,u-12);q.push({transform:D(p),opacity:Math.min(.55-.1*j,Math.hypot(p[0]-m[0],p[1]-m[1])/12*.45).toFixed(3)})}chay.push(e.animate(q,{duration:ms+tre,easing:'linear'}))})
 return ms}
/* bấm: con trỏ lún xuống rồi bật lên, vòng sóng loé ra */
function nhan(){if(it)return;mui.firstElementChild.animate([{transform:'none'},{transform:'scale(.68) rotate(-7deg)',offset:.35},{transform:'scale(1.12)',offset:.72},{transform:'none'}],{duration:340,easing:'ease-out'});for(const[e,tre]of[[$('song'),70],[$('song2'),150]])e.animate([{transform:'scale(.2)',opacity:.95},{transform:'scale(1.5)',opacity:0}],{duration:460,delay:tre,easing:'cubic-bezier(.2,.7,.3,1)'})}
/* nhãn nảy ra mỗi khi agent đổi việc */
const nay=e=>{if(!it)e.animate([{transform:'scale(.93)',opacity:.35},{transform:'none',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.7,.3,1)'})}
/* nhãn đi cùng nhịp với con trỏ và luôn nằm trong màn hình. cu: nhãn đang lệch con trỏ bao nhiêu */
const truot=(e,cu)=>{const moi=e.offsetLeft,w=e.offsetWidth;e._a?.cancel();const t0=luc(),con_=g?g.ms-t0:0;if(it||con_<20)return;const n=Math.ceil(con_/24),k=[];for(let i=0;i<=n;i++){const s=i/n,m=s*s*(3-2*s),x=tai(g,t0+s*con_)[0],o=Math.max(8-x,Math.min(innerWidth-8-w-x,cu+(moi-cu)*m));k.push({translate:`${(i===n?0:o-moi).toFixed(1)}px 0`})}e._a=e.animate(k,{duration:con_,easing:'linear'})}
/* cuộn trang cùng nhịp với con trỏ: món tới nơi đúng lúc con trỏ tới. Khách tự cuộn thì nhường */
const may_=()=>{let cuonSo=0;return function(k,dx,dy,ms){const w=k===window,x=w?scrollX:k.scrollLeft,y=w?scrollY:k.scrollTop,di_=(a,b)=>k.scrollTo({left:a,top:b,behavior:'instant'}),n=++cuonSo;if(it||ms<40)return di_(x+dx,y+dy);const e=w?document.documentElement:k,t0=performance.now(),cu=e.style.scrollSnapType,thoi=()=>{cuonSo++},nghe=['wheel','touchstart'];e.style.scrollSnapType='none';for(const g of nghe)addEventListener(g,thoi,{once:true,passive:true});const het=()=>{e.style.scrollSnapType=cu;for(const g of nghe)removeEventListener(g,thoi)},f=t=>{if(n!==cuonSo)return het();const s=Math.min(1,Math.max(0,(t-t0)/ms)),m=s*s*s*(10-15*s+6*s*s);di_(x+dx*m,y+dy*m);s<1?requestAnimationFrame(f):het()};requestAnimationFrame(f)}},cuon=may_(),cuon2=may_()
window.CONTRO={cuon,cuon2,truot,/* chỗ con trỏ đang đứng lúc này */cho:()=>g&&luc()<g.ms?tai(g,luc()):[o_?.x??innerWidth/2,o_?.y??innerHeight*.7],dau:()=>g&&luc()<g.ms?tai(g,luc())[0]:o_?.x??innerWidth/2,di,nhan,nay,it}

/* ---------- kệ hàng: món nào không đổi thì giữ nguyên thẻ và ảnh đang hiện ---------- */
const khoa=e=>e.querySelector('[data-them]')?.dataset.them||e.querySelector('[data-xem]')?.dataset.xem
function thay(o,html){const m=document.createElement('div'),cu=new Map;for(const e of o.querySelectorAll('li.the'))cu.set(khoa(e),e);const cuon=new Map([...o.querySelectorAll('.keshop')].map(e=>[e.ariaLabel,e.querySelector('.ngang')?.scrollLeft||0]));m.innerHTML=html;for(const e of m.querySelectorAll('li.the')){e._h=e.outerHTML;const c=cu.get(khoa(e));if(!c)continue;if(c._h===e._h)e.replaceWith(c);else{const a=e.querySelector('img'),b=c.querySelector('img');if(a&&b&&a.getAttribute('src')===b.getAttribute('src'))a.replaceWith(b)}}o.replaceChildren(...m.childNodes);for(const e of o.querySelectorAll('.keshop')){const x=cuon.get(e.ariaLabel);if(x)e.querySelector('.ngang').scrollLeft=x}}
/* đổi kệ: thẻ trượt từ chỗ cũ sang chỗ mới, không dừng cả trang để chụp hình như cách cũ */
function doi(f){if(it||document.hidden){f();return{finished:Promise.resolve()}}const thay_=r=>r.bottom>-80&&r.top<innerHeight+80,vt=()=>{const m=new Map;for(const e of document.querySelectorAll('#hang li.the')){const r=e.getBoundingClientRect();if(thay_(r))m.set(khoa(e),[e,r])}return m},a=vt();f();let i=0;const ds=[]
 for(const[k,[e,r]]of vt()){const c=a.get(k)?.[1],K={duration:460,easing:'cubic-bezier(.2,.8,.2,1)'};if(c){const x=c.left-r.left,y=c.top-r.top;if(Math.abs(x)+Math.abs(y)>1)ds.push(e.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],K))}else ds.push(e.animate([{transform:'translateY(26px) scale(.95)',opacity:0},{transform:'none',opacity:1}],{...K,delay:Math.min(i++,6)*45,fill:'backwards'}))}
 return{finished:Promise.allSettled(ds.map(x=>x.finished))}}
window.KE={thay,doi}}
