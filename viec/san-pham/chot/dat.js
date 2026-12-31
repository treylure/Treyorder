/* Phía khách: nhắn agent để gọi món, theo dõi đơn, tính tiền */
{const{$,esc,tien,M,phi}=CH,S=()=>CH.S,KT='chot-toi'
const nho={},dauVet=p=>[p.b,p.huy||'',!!p.tra,!!p.xong].join()
const toi=()=>{try{return JSON.parse(localStorage.getItem(KT))||[]}catch{return[]}},nhoId=i=>{try{localStorage.setItem(KT,JSON.stringify([i,...toi()].slice(0,30)))}catch{}const p=KENH.lay(i);if(p)nho[i]=dauVet(p);window.DON?.veNut()}
let sid;try{sid=localStorage.getItem('chot-khach')||'k'+Math.random().toString(36).slice(2,10);localStorage.setItem('chot-khach',sid)}catch{sid='k'+Math.random().toString(36).slice(2,10)}
const banQR=+(new URLSearchParams(location.search).get('ban'))||0;let nd=null,ban=banQR
const cua=()=>{const t=toi();return KENH.ds().filter(p=>t.includes(p.id))},tong=p=>p.mon.reduce((a,m)=>a+m.gia*m.sl,0)+(p.phi||0),noi=p=>p.dc?`Đơn ${DON.ma(p)}`:p.ban?`Bàn ${p.ban}`:p.so?`Phiếu số ${p.so}`:`Đơn ${DON.ma(p)}`,canTra=het=>cua().filter(p=>!p.tra&&!p.huy&&(p.dc?p.tr==='ck'||het&&p.b>=0:p.b>=0))
const tenM=m=>`${m.sl} ${m.ten}${m.pl?' '+m.pl.toLowerCase():''}${m.size?' size '+m.size:''}${m.ghi?` (${m.ghi})`:''}`
const noi_=(t,g=[])=>CH.noiLai(t,g)
const uong=m=>NGANH.cua(M(m.id))==='uong'
/* khách đổi ý: món agent vừa bỏ vào thì lấy ra, món có sẵn trong giỏ thì giữ */
const THOI=/^(?:thoi|huy|khong|ko|bo|xoa)(?: (?:thoi|huy|khong|ko|bo|xoa|don|mon|het|di|nay|lay|mua|dat|can|nua|nhe|nha|dau|giup|minh|em|anh|a))*$/
function boDon(){const co=nd.da.length;for(const[k,n]of nd.da)CH.them(k,-n);nd=null;noi_(co?'Mình bỏ các món vừa gọi ra khỏi giỏ rồi.':'Mình bỏ món đang hỏi rồi. Bạn cần gì cứ nhắn.')}
/* còn thiếu gì thì hỏi đúng một điều, đủ thì gửi quán luôn */
async function tiep(){const s=S();
 /* chỉ vào món khách vừa gọi trước khi hỏi thêm, để khách thấy agent hiểu đúng món */
 const m0=nd,moi_=[...nd.mon.map(m=>m.id),...nd.mo.flatMap(x=>x.ds)].filter(i=>!(nd.xem??=[]).includes(i));if(moi_.length&&(nd.mo.length||!nd.ban&&!nd.nhan||nd.mon.some(m=>m.sai||!m.size&&M(m.id).size))){nd.xem.push(...moi_);await CH.chi(moi_,i=>nd?.mo.length?M(i).ten:'Có '+M(i).ten.toLowerCase(),0);if(nd!==m0)return}
 if(nd.mo.length){const x=nd.mo[0];nd.cho='mon';return noi_('Bạn lấy món nào?',x.ds.map(i=>M(i).ten))}
 nd.mon=window.LOGIC.gop(nd.mon);const sai=nd.mon.find(m=>m.sai||!m.size&&M(m.id).size);if(sai){const h=M(sai.id);nd.cho='size';nd.o=sai;return noi_(sai.sai?`${h.ten} không có size ${sai.sai}. Bạn chọn size khác nhé.`:`${h.ten}, bạn lấy size nào?`,GM.sizes(h).map(z=>'Size '+z))}
 const pl=nd.mon.find(m=>M(m.id).pl&&!m.pl);if(pl){const h=M(pl.id),c=h.pl.ds.filter(x=>nd.loi.some(l=>GM.tron(l).includes(GM.tron(x.ten))));if(c.length===1)pl.pl=c[0].ten;else{nd.cho='pl';nd.o=pl;return noi_(`${h.ten}, bạn lấy ${h.pl.ten.toLowerCase()} nào?`,h.pl.ds.map(x=>x.ten))}return tiep()}
 if(nd.ban>99||nd.ban&&nd.ban>NGANH.MAU.uong_ban.ban&&!KENH.cai.ban||KENH.cai.ban&&nd.ban>KENH.cai.ban){const n=KENH.cai.ban||NGANH.MAU.uong_ban.ban;nd.ban=0;nd.cho='ban';return noi_(`Quán có ${n} bàn. Bạn xem lại số bàn giúp mình.`)}
 if(!nd.ban&&!nd.nhan){if([...nd.mon,...CH.dongGio()].every(uong)){nd.cho='ban';return noi_('Bạn ngồi bàn số mấy, hay mang đi?',['Mang đi','Giao tận nơi'])}nd.cho='nhan';return noi_('Bạn lấy tại shop hay giao tận nơi?',['Lấy tại shop','Giao tận nơi'])}
 const cho=nd;await CH.chi(nd.mon.map(m=>m.id),m=>{const x=nd?.mon.find(y=>y.id===m);return x?tenM({...x,ten:M(m).ten}):''});if(nd!==cho)return
 /* món vào giỏ trước, giỏ lưu lại tới khi khách chốt */
 const bao=[];for(const m of nd.mon){const k=MUA.khoa(m.id,m.pl,m.size,m.ghi),n=Math.max(0,CH.them(k,m.sl)),t=M(m.id).ten,c=s.ton[m.id];if(n)nd.da.push([k,n]);if(n<m.sl)bao.push(c===0?`${t} vừa hết hàng.`:c>0&&c<=20?`${t} chỉ còn ${c}.`:`${t} mỗi đơn lấy tối đa 20.`)}nd.mon=[]
 if(!CH.dem()){nd=null;return noi_(bao.join(' ')+' Bạn chọn món khác giúp mình nhé.')}const bao_=bao.length?bao.join(' ')+' ':''
 if(nd.nhan==='giao'){nd=null;noi_(bao_+'Mình bỏ vào giỏ rồi. Bạn điền chỗ nhận hàng rồi bấm Đặt hàng nhé.',['Mở giỏ hàng','Gọi thêm món']);return CH.moGio(1)}
 if(nd.luon&&!bao_)return chot();nd.cho='xac';noi_(`${bao_}Trong giỏ: ${CH.dongGio().map(m=>tenM({...m,ten:m.h.ten})).join(', ')}${cachNhan()}. Hết ${tien(CH.tam())}. Bạn đặt luôn chứ?`,['Đặt luôn','Gọi thêm món','Bỏ đơn'])}
const cachNhan=()=>!nd?'':nd.ban?`, bàn ${nd.ban}`:nd.nhan==='di'?', mang đi':nd.nhan==='shop'?', lấy tại shop':''
/* khách đồng ý: cả giỏ thành đơn */
async function chot(){const s=S(),d=nd,nhom={};if(!d||!CH.dem())return noi_('Giỏ đang trống. Bạn gọi món giúp mình nhé.',s.goi);const loiG=window.LOGIC.soatGio(CH.dongGio(),s.ton);if(loiG.length)return noi_(loiG.join(' '),['Mở giỏ hàng']);d.mon=CH.dongGio().map(m=>({id:m.id,sl:m.sl,pl:m.pl,size:m.size,ghi:m.ghi}));const t0=d.mon.find(m=>M(m.id).size&&!m.size||M(m.id).pl&&!m.pl);if(t0)return CH.moGio()
 for(const m of d.mon){const h=M(m.id),z=m.size||(h.ly?Object.keys(h.ly)[0]:''),k=d.ban?(uong(m)?'uong_ban':'tai_shop'):d.nhan==='di'?(uong(m)?'uong_di':'tai_shop'):d.nhan==='shop'?(uong(m)?'uong_di':'tai_shop'):'';(nhom[k]??=[]).push({id:m.id,ten:h.ten,...(m.pl?{pl:m.pl}:{}),size:z,gia:GM.gia(h,z,m.pl),sl:m.sl,ghi:m.ghi||''})}
 nd=null;let n=0;const gui=[];try{for(const[k,mon]of Object.entries(nhom)){const t=mon.reduce((a,m)=>a+m.gia*m.sl,0);nhoId(await KENH.them({khach:sid,...(String(s.tai).startsWith('q:')?{shop:s.ten}:window.QUAN?.nhieu()?{shop:QUAN.tenCac(mon.map(m=>m.id))}:{}),k:k||NGANH.theoDon(mon,s.hang),b:-1,ban:k==='uong_ban'||k==='tai_shop'?d.ban:0,mon,loi:d.loi.join(' / ').slice(0,300),phi:k?0:phi(t),...(k?{}:{...d.dc,vet:[{t:Date.now(),s:'Đã đặt hàng'}]})}));n+=t+(k?0:phi(t));gui.push(...mon);if(!k)WEB.truTon(mon,-1)}}catch(e){/* phần đã gửi thì lấy khỏi giỏ, để gửi lại không bị trùng đơn */for(const m of gui){const g=CH.dongGio().find(g=>g.id===m.id&&(g.pl||'')===(m.pl||'')&&(!g.size||g.size===m.size)&&(g.ghi||'')===m.ghi);if(g)CH.them(g.k,-g.sl)}nd=Object.assign(d,{cho:'xac',mon:[],da:gui.length?[]:d.da});return noi_((gui.length?`Quán đã nhận ${gui.map(tenM).join(', ')}. Các món còn lại chưa gửi được, vẫn ở trong giỏ. ${e?.noi||'Bạn thử lại nhé.'}`:e?.noi||'Chưa gửi được đơn tới quán. Bạn thử lại nhé.'),['Gửi lại'])}
 CH.xoaGio();noi_(`Đã gửi quán: ${d.mon.map(m=>tenM({...m,ten:M(m.id).ten})).join(', ')}${d.ban?`, bàn ${d.ban}`:''}. Hết ${tien(n)}. Chờ quán xác nhận, bạn xem ở mục Đơn hàng.`,['Xem đơn hàng','Gọi thêm món']);CH.chiDon()}
/* "bỏ", "gỡ", "xoá" ở đầu câu là lệnh xoá. "Bộ tàu hoả gỗ", "bò kho" là tên món, "bỏ vào giỏ" là lấy thêm, "bỏ món này lấy món kia" là đổi */
const laXoa=(t,x)=>/^(xoa|go|bo|bot) (?!gio )/.test(x)&&!/ (vao|lay|doi|thay|them|goi|mua) /.test(` ${x} `)&&!/\?/.test(t)&&(!/[^\x00-\x7f]/.test(t.normalize('NFC'))||/^(xoá|xóa|xoa|gỡ|bỏ|bớt)(?!\p{L})/iu.test(t.normalize('NFC').trim()))&&!S().hang.some(h=>GM.tron(h.ten)===x)
async function xoaMon(t,x){const s=S(),r=GM.doc(t,s.hang),ids=new Set([...r.mon.map(m=>m.id),...r.mo.flatMap(m=>m.ds)]),z=r.mon.length===1&&r.mon[0].size||'',c=x.match(/^(?:xoa|go|bo|bot)(?: mon| ly| cai| chiec)? (.+?)(?: (?:ra khoi|khoi|ra|di|trong))?(?: gio(?: hang)?)?(?: di| nhe| giup minh)*$/),g=CH.dongGio()
 let k=c?g.filter(m=>[m.h.ten,...(m.h.goi||[])].map(GM.tron).some(n=>n===c[1]||n.startsWith(c[1]+' '))):[];if(!k.length)k=g.filter(m=>ids.has(m.id)&&(!z||!m.size||m.size===z))
 const so=x.match(/^\S+(?: bot)? (\d{1,2}|mot|hai|ba) /)?.[1],n=+so||{mot:1,hai:2,ba:3}[so]||0
 if(k.length){if(n&&k.length===1&&n<k[0].sl){CH.them(k[0].k,-n);noi_(`Mình bớt ${n} ${k[0].h.ten.toLowerCase()}, trong giỏ còn ${k[0].sl-n}.`,['Mở giỏ hàng'])}else await CH.xoaGiup(k.map(m=>m.k));return true}
 if(!ids.size)return false
 /* món vừa gọi nhưng chưa vào giỏ */
 if(nd?.mon.some(m=>ids.has(m.id))){nd.mon=nd.mon.filter(m=>!ids.has(m.id));if(nd.mon.length||nd.mo.length)await tiep();else boDon();return true}
 noi_(`Trong giỏ không có ${M([...ids][0]).ten.toLowerCase()} nên mình không xoá gì.`,CH.dem()?['Mở giỏ hàng']:s.goi);return true}
/* khách huỷ đơn: báo rõ khi quán đã làm hoặc mất mạng */
async function huyDon(ids){try{for(const i of ids){await KENH.sua(i,{huy:'khach',xong:1});const p=KENH.lay(i);if(p?.dc)WEB.truTon(p.mon,1,p.shop)}return true}catch(e){noi_(e?.noi?`Chưa huỷ được đơn. ${e.noi}.`:'Chưa huỷ được đơn. Kiểm tra mạng rồi thử lại nhé.',['Xem đơn hàng']);return false}}
/* trả về true nếu agent gọi món lo được câu này */
async function xu(t){const s=S(),x=GM.tron(t).trim();if(x==='xem don hang'){DON.moKhach();return true}if(x==='mo gio hang'){CH.moGio();return true}
 /* xoá món trong giỏ theo lời khách */
 if(CH.dem()&&!/ vao /.test(` ${x} `)){const g=CH.dongGio();if(/^(xoa|bo|don|lam trong)( het| sach| ca)+( gio)?( hang)?( di)?$|^(xoa|don|lam trong) gio( hang)?( di)?$/.test(x)&&!nd){await CH.xoaGiup(g.map(m=>m.k));return true}}
 if(laXoa(t,x)&&await xoaMon(t,x))return true
 if(nd?.cho==='xac'){if(x==='gui lai'||/^(ok|oke|u|uh|vang|da|dung roi|dong y|duoc|dat|chot|gui)?\s*(dat|chot|gui|lay)?\s*(luon|don|di|nhe|nha|hang|roi)?$/.test(x)&&x){await chot();return true}
  }if(nd&&THOI.test(x)){boDon();return true}
 /* giỏ còn món từ trước mà chưa biết nhận ở đâu thì hỏi, không đoán */
 if(!nd&&CH.dem()&&/^(ok )?(dat|chot|gui) (luon|don)( di| nhe| nha)?$/.test(x)){nd={da:[],luon:1,mon:[],mo:[],ban:0,nhan:'',loi:[t],cho:''};await tiep();return true}if(x==='goi them mon'){noi_(ban?`Bạn gọi thêm món gì cho bàn ${ban}?`:'Bạn gọi thêm món gì?',['1 trà chanh ít ngọt','1 cacao nóng']);return true}
 if(window.QUAN?.goTen(t))return true;s.quan=null;QUAN.ve();let r=GM.doc(t,s.hang,nd?.cho);const y=r.y
 /* khách nói kiểu mà shop không có: để agent logic trả lời, không gọi thay */
 if(r.khac){nd=null;return false}
 if(y==='tien'){if(nd){noi_('Đơn này chưa gửi quán. Bạn trả lời giúp mình câu trước đã nhé.',s.goi);return true}if(!canTra(1).length){const c=cua().some(p=>p.b<0&&!p.huy);if(!c&&Object.keys(s.gio).length)return false;noi_(c?'Quán chưa xác nhận đơn. Chờ một chút rồi mình tính tiền cho bạn.':'Bạn chưa có đơn nào cần trả tiền.');return true}moTra(r.cach);return true}
 if(y==='hoidon'&&cua().some(p=>!p.xong&&!p.huy)){noi_(cua().filter(p=>!p.xong&&!p.huy).map(p=>`${noi(p)}: ${p.b<0?'chờ quán xác nhận':(p.tt||'').toLowerCase()}`).join('. ')+'.',['Tính tiền']);return true}
 if(y==='huy'){if(nd){boDon();return true}const p=cua().filter(p=>p.b<0&&!p.huy);if(p.length){if(await huyDon(p.map(q=>q.id)))noi_('Đã huỷ đơn chưa làm.');return true}if(cua().some(p=>!p.xong)){noi_('Quán đang làm món rồi. Bạn nhờ nhân viên giúp nhé.');return true}return false}
 if(nd){const c=nd.cho;let duoc=0;if(r.ban){nd.ban=ban=r.ban;nd.nhan='';duoc=1}if(r.nhan){nd.nhan=r.nhan;duoc=1}
  if(c==='pl'&&!r.mon.length){const k=M(nd.o.id).pl.ds.filter(p=>x.includes(GM.tron(p.ten)));if(k.length===1){nd.o.pl=k[0].ten;duoc=1}}
  if(c==='size'&&!r.mon.length){const z=GM.timSize(' '+x+' ',M(nd.o.id));if(z.size||z.sai){delete nd.o.sai;Object.assign(nd.o,z);duoc=1}}
  if(c==='mon'&&r.mon.length){const q=nd.mo.shift();nd.mon.push({...r.mon[0],sl:q.sl,ghi:q.ghi,...GM.timSize(q.d,M(r.mon[0].id))});r.mon=[];duoc=1}
  if(duoc||y==='goi'){if(y==='goi'){nd.mon.push(...r.mon);nd.mo.push(...r.mo);nd.luon=0}nd.loi.push(t);await tiep();return true}
  if(!CH.sample){noi_('Mình chưa hiểu ý này. '+(s.chat.findLast(c=>c.v==='n'&&c.t)?.t||'').replace(/^(Mình chưa hiểu ý này\. )+/,''),s.goi);return true}return false}
 if(y!=='goi')return false
 if(!r.ban&&!ban&&window.QUAN?.hoi(t,r))return true
 nd={da:[],luon:/(dat|chot|goi|gui) (hang )?luon/.test(x)&&!/khong/.test(x),mon:r.mon,mo:r.mo,ban:r.ban||(r.nhan||!r.mon.length||!r.mon.every(uong)?0:ban),nhan:r.nhan,loi:[t],cho:''};if(r.ban)ban=r.ban;await tiep();return true}
/* ---------- tính tiền ---------- */
let tr=null
const hop=()=>{let d=$('tra');if(!d){d=document.createElement('dialog');d.id='tra';d.className='giua';d.setAttribute('aria-label','Tính tiền');document.body.append(d)}return d}
const anhQR=s=>{const q=qrcode(0,'M');q.addData(s);q.make();return q.createSvgTag({cellSize:4,margin:8,scalable:true})}
function maQR(t,nd){const n=KENH.cai.nh;return GM.nhOk(n)?{svg:anhQR(GM.vietqr(n,t,nd)),n}:{svg:anhQR('Mã mẫu, chưa nhận tiền'),n:null}}
function moTra(cach,chi){const l=chi||canTra(1);tr={ids:l.map(p=>p.id),cach:'',t:l.reduce((a,p)=>a+tong(p),0),mon:l.flatMap(p=>p.mon),phi:l.reduce((a,p)=>a+(p.phi||0),0),nd:GM.ma(l[0])};veTra();if(!hop().open)hop().showModal();const c=cua().filter(p=>p.b<0&&!p.huy&&!p.dc).length;noi_(`Của bạn hết ${tien(tr.t)}.${c?` Còn ${c} đơn quán chưa xác nhận, chưa tính vào đây.`:''} Bạn quét mã QR, hay lấy hoá đơn in?`,['Đưa mã QR','In hoá đơn']);if(cach)chon(cach)}
async function chon(c){const l=tr.ids;try{if(c==='qr'&&!window.qrcode)await window.CANCHU();for(const i of l)await KENH.sua(i,{yc:{l:c,t:Date.now(),nd:tr.nd}})}catch(e){$('loitra').textContent=e?.noi||'Chưa báo được cho quán. Bạn thử lại nhé.';return}tr.cach=c;veTra();noi_(c==='qr'?`Mã QR đây, số tiền ${tien(tr.t)}. ${KENH.tu?'Tiền về là máy tự xác nhận.':'Trả xong quán sẽ xác nhận.'}`:'Đã báo quán in hoá đơn. Bạn trả tiền mặt hoặc chuyển khoản đều được.',c==='qr'?['In hoá đơn']:['Đưa mã QR'])}
function veTra(){const x=tr,ve=x.ids.reduce((a,i)=>a+(KENH.lay(i)?.ve||0),0),giao=x.ids.some(i=>KENH.lay(i)?.dc),q=x.cach==='qr'&&maQR(x.t,x.nd),xong=x.ids.every(i=>KENH.lay(i)?.tra);hop().innerHTML=`<div class="ngan"><div class="tua"><h2>${xong?'Quán đã nhận tiền':'Tính tiền'}</h2><button type="button" class="phu" data-dong>Đóng</button></div><ul>${x.mon.map(m=>`<li class="dongmon"><span>${esc(tenM(m))}</span><span>${tien(m.gia*m.sl)}</span></li>`).join('')}${x.phi?`<li class="dongmon"><span>Phí giao</span><span>${tien(x.phi)}</span></li>`:''}<li class="dongmon to"><b>Tổng</b><b class="gia">${tien(x.t)}</b></li></ul>${xong?'<p>Cảm ơn bạn.</p>':q?`<div class="qr ${q.n?'':'thu'}">${q.svg}</div>${q.n?`<p class="ck"><b>${esc(GM.NH[q.n.nh])}, ${esc(q.n.stk)}</b><br>${esc(q.n.ten||'')}<br>Nội dung: <b>${esc(x.nd)}</b></p>`:'<p class="loi">Đây là mã mẫu, không trả tiền được. Chủ shop điền tài khoản ở Quầy thì khách có mã thật.</p>'}${ve?`<p class="loi">Đã nhận ${tien(ve)}, còn thiếu ${tien(x.t-ve)}. Bạn chuyển thêm với cùng nội dung.</p>`:''}<p>Quét bằng ứng dụng ngân hàng, giữ nguyên nội dung. ${KENH.tu?'Tiền về là trang này tự đổi.':'Tiền về tài khoản thì quán bấm xác nhận.'}</p>`:x.cach==='bill'?'<p>Quán đã nhận yêu cầu in hoá đơn. Nhân viên sẽ đưa cho bạn, trả tiền mặt hoặc chuyển khoản đều được.</p>':''}<p class="loi" id="loitra" role="alert"></p>${xong?'':`<div class="hang">${x.cach!=='qr'?'<button data-tc="qr">Quét mã QR</button>':''}${x.cach!=='bill'&&!giao?`<button class="${x.cach?'phu':''}" data-tc="bill">In hoá đơn, trả tại quán</button>`:''}</div>`}</div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if('tt'in b.dataset)moTra();if(b.dataset.tc)chon(b.dataset.tc);if(b.dataset.dh){b.disabled=true;if(await huyDon([b.dataset.dh]))noi_('Đã huỷ đơn.');else{b.disabled=false;b.textContent='Chưa huỷ được, thử lại'}}})
/* ---------- quán đổi trạng thái thì agent báo khách ---------- */
let lan1=true
function nghe(){if(!window.DON)return;const l=cua();for(const p of l){const c=nho[p.id],k=dauVet(p);if(c!==undefined&&c!==k&&!lan1){const[b0,,t0]=c.split(',');if(p.huy==='quan')noi_(`${noi(p)}: quán báo hết món. Bạn chọn món khác giúp quán nhé.`,['Gọi thêm món']);else if(p.tra&&t0==='false'){const chung=tr?.ids.includes(p.id);if(!chung||tr.ids.every(i=>KENH.lay(i)?.tra))noi_(`Quán đã nhận ${tien(chung?tr.t:tong(p))}. Cảm ơn bạn.`)}else if(p.dc&&p.b!==+b0&&!p.huy)noi_(+b0<0?`Shop đã xác nhận ${noi(p).toLowerCase()} và đang chuẩn bị hàng.`:DON.giai(p)==='dang'?`${noi(p)} đang giao${p.ship?`, ${p.ship.hang}${p.ship.ma?' mã '+p.ship.ma:''}`:''}.`:DON.giai(p)==='da'?`${noi(p)} đã giao xong. Cảm ơn bạn.`:`${noi(p)}: ${p.da}.`);else if(p.b!==+b0&&!p.huy)noi_(+b0<0?`Quán đã xác nhận ${noi(p).toLowerCase()}. ${p.tt}.`:p.xong?`${noi(p)}: ${p.da}. Đơn đã xong.`:`${noi(p)}: ${p.da}.${p.tien?' Khi nào trả tiền thì nhắn mình "tính tiền".':` Tiếp theo: ${(p.tt||'').toLowerCase()}.`}`,p.xong?[]:['Gọi thêm món','Tính tiền'])}nho[p.id]=k}lan1=false;if(tr&&hop().open)veTra()}
KENH.khi(nghe);addEventListener('DOMContentLoaded',()=>KENH.san.then(nghe))
window.DAT={/* đổi shop: quên câu đang hỏi và số bàn. Gửi ảnh: chỉ quên câu đang hỏi, món đã vào giỏ thì còn */quen(){nd=null;ban=banQR},gac(){nd=null},cua,traDon(id){const p=KENH.lay(id);if(p&&!p.tra)moTra('qr',[p])},xu,maQR,anhQR,sid,nhoId,chot,noi,tenM,canTra,tong,cach:cachNhan,get nd(){return nd}}}
