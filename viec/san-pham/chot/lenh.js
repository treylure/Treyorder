/* Đọc lời chủ shop nhắn thành việc cho agent. Chỉ dùng mã, không đụng tới trang. Câu nào không hiểu thì trả viec rỗng để AI đọc tiếp. */
{const T=GM.tron,co=(s,r)=>new RegExp(`(?<![a-z0-9])(?:${r})(?![a-z0-9])`).test(s)
/* 40k, 95.000, 1tr2, 1,2 triệu, 35 nghìn. cs: số có ghi rõ là tiền */
function tien(s){let r=null;for(const m of s.matchAll(/(?<![\d.,a-z])(\d+(?:[.,]\d+)*)\s*(trieu|tr|k|nghin|ngan|dong|d|vnd)?(\d)?(?![a-z\d%])/g)){const dv=m[2]||'',tho=m[1],kieu=/^(trieu|tr)$/.test(dv)?1e6:/^(k|nghin|ngan)$/.test(dv)?1e3:1,n=/^\d{1,3}([.,]\d{3})+$/.test(tho)?+tho.replace(/[.,]/g,''):parseFloat(tho.replace(',','.'));const v=Math.round(n*kieu+(m[3]&&kieu>1?+m[3]*kieu/10:0));const ro=!!dv||v>=1000;if(!r||ro||!r.ro)r={v:!dv&&v<1000?v*1000:v,tho:n,ro,i:m.index,n:m[0].length}}return r}
/* món được nhắc tới. Nhiều món cùng khớp thì trả hết để hỏi lại */
function mon(cau,hang){const c0=cau.normalize('NFC').toLowerCase();if(/[^\x00-\x7f]/.test(c0)){const w=new Set(c0.split(/[^\p{L}\d]+/u));hang=hang.filter(h=>[h.ten,...(h.goi||[])].some(t=>w.has(t.normalize('NFC').toLowerCase().split(/\s+/)[0])))}const r=GM.doc(cau,hang),l=[...r.mon.map(m=>m.id),...r.mo.flatMap(m=>m.ds)];if(l.length)return[...new Set(l)];const w=new Set(T(cau).split(/[^a-z0-9]+/));let cao=0,o=[];for(const h of hang){const t=T(h.ten).split(/\s+/);if(!w.has(t[0]))continue;const d=t.filter(x=>w.has(x)).length;if(d>cao){cao=d;o=[]}if(d===cao)o.push(h.id)}return o}
const sauTu=(cau,r)=>{const g=cau.normalize('NFC'),m=T(g).match(new RegExp(`(?:${r})[^:]*?(?:\\bthanh\\b|\\bla\\b|:)\\s*:?\\s*`))||T(g).match(new RegExp(`(?:${r})\\s+`));return m?g.slice(m.index+m[0].length).replace(/^["“']+|["”'.]+$/g,'').trim():''}
const MAU={'xanh la|xanh ngoc|xanh reu':'#0d5a44','xanh duong|xanh bien|xanh navy|xanh':'#14508c',do:'#b3261e',hong:'#b0306a',tim:'#5b3a96',cam:'#b04a00',vang:'#8a5a00',nau:'#6b4226',den:'#1c1f1e',xam:'#4a5350'}
const tenMoi=(cau,g)=>{let x=cau.normalize('NFC');if(g)x=x.slice(0,g.i)+' '+x.slice(g.i+g.n);return x.replace(/(?<!\p{L})(đưa|hãy|giùm|up|post|bày|sản phẩm|hàng mới|này lên (?:kệ|shop|web|sàn|chốt)|này lên|này|lên (?:kệ|shop|web|sàn|chốt)|thêm|đăng bán|đăng|bán thêm|tạo|nhập|lên kệ|vào kệ|món mới|món|giá bán|giá|bán|giúp mình|giúp tôi|cho mình|cho tôi|nhé|với|là|vào shop|đồng)(?!\p{L})/giu,' ').replace(/[,.:;"“”]+/g,' ').replace(/\s+/g,' ').trim().replace(/^./,c=>c.toUpperCase()).slice(0,60)}
/* "đen, xanh 60k và khói" thành danh sách màu, kèm giá riêng nếu có ghi */
const NHOM={mau:'Màu','phan loai':'Phân loại',mui:'Mùi',vi:'Vị',kieu:'Kiểu','dung tich':'Dung tích'}
function tachPl(t){return t.normalize('NFC').split(/\s*(?:,|;|\/|\n|(?<!\p{L})và(?!\p{L}))\s*/iu).map(x=>{const g=tien(T(x)),co=g?.ro&&g.v>=1000&&/k|tr|ngh|ng|đ|dong|\d{4}|\.\d{3}/i.test(x.slice(g.i,g.i+g.n));let n=co?x.slice(0,g.i)+x.slice(g.i+g.n):x;n=n.replace(/^(?:cái\s+)?(?:màu|mùi|vị|loại|kiểu)\s+/iu,'').replace(/\s+(?:giá|nhé|nha|ạ)$/iu,'').replace(/[~|"“”.]+/g,' ').trim().slice(0,24);return n?{ten:n[0].toUpperCase()+n.slice(1),...(co?{gia:g.v}:{})}:0}).filter(Boolean).slice(0,12)}
const tachSize=t=>[...new Set(t.toUpperCase().split(/[\s,;/]+|VÀ/).map(x=>x.trim()).filter(x=>/^(\d?X{0,3}[SL]|M|\d{1,3}(?:[.,]\d)?(?:CM|ML|L|G|KG)?|FREESIZE)$/.test(x)).map(x=>x.slice(0,8)))].slice(0,8)
function tuyChon(cau,s,hang){const c=cau.normalize('NFC'),cho_=s.search(/ cho (?!minh|toi)/),m0=s.match(/(?<![a-z])(?:them|co|gom|bo sung)\s+(?:cac\s+|nhieu\s+|\d+\s+)?(phan loai|dung tich|mau|mui|vi|kieu)(?![a-z])\s*:?/),mauThat=!m0||m0[1]!=='mau'||!/[^\x00-\x7f]/.test(c)||/màu/i.test(c.slice(m0.index,m0.index+m0[0].length))
 const z=!m0&&s.match(/(?<![a-z])(?:them|co|gom|bo sung|dat|doi)\s+(?:cac\s+)?size(?![a-z])\s*:?/),k=m0&&mauThat&&!/mau (shop|web|chinh)/.test(s)?m0:z;if(!k)return;const a=k.index+k[0].length,cuoi=cho_>a?cho_:c.length,ten=c.slice(a,cuoi),o=mon(cho_>=0?c.slice(cho_+5,cho_>a?undefined:k.index):c.slice(0,k.index),hang)
 return k===z?{viec:'size',mon:o,ds:tachSize(ten)}:{viec:'pl',mon:o,nhom:NHOM[m0[1]],ds:tachPl(ten)}}
/* "giá vốn 50k giá bán 120k": tách tiền vốn ra trước, phần còn lại đọc như câu thường */
function tachVon(cau){const g=cau.normalize('NFC'),s=T(g),k=s.match(/(?<![a-z])(?:gia |tien )?von(?![a-z])/);if(!k||/hoa von/.test(s)||s.length!==g.length)return null;const a=k.index+k[0].length,d=s.slice(a),h=d.search(/(?<![a-z])(?:gia ban|ban)(?![a-z])/),t=tien(h<0?d:d.slice(0,h));if(!t)return null;return{von:t.v,con:(g.slice(0,k.index)+' '+g.slice(a,a+t.i)+' '+g.slice(a+t.i+t.n)).replace(/\s+/g,' ').trim()}}
function doc(cau,hang,anh=0){const tv=tachVon(cau);if(tv&&tien(T(tv.con))?.ro)return{...doc(tv.con,hang,anh),von:tv.von,chu:cau};const s=T(cau),m=mon(cau,hang),g=tien(s),pt=s.match(/(\d{1,2})\s*(?:%|phan tram)/),r={mon:m,chu:cau},v=(viec,x={})=>({...r,viec,...x})
 /* "bật voucher 20k cho đơn từ 200k", "tắt voucher" */
 if(co(s,'voucher|ma giam gia|phieu giam gia')||/(?:^| )(?:mo|bat|tat|dong|dung|ngung|to chuc|ket thuc) (?:lai )?(?:mini ?games?|games?|tro choi)(?: (?:cho|di|nhe|giup|khach|moi|tang|giam|lai|cua|shop)\b|$)/.test(s)){const[a,...b]=s.split(/ tu /),g=tien(a),t=tien(b.join(' '));return v('voucher',{tat:co(s,'tat|dung|ngung|bo|xoa|huy|dong|ket thuc')&&!g?.v,giam:g?.v||0,tu:t?.v||0,cach:co(s,'khong can choi|khoi choi|moi khach|moi nguoi|tat ca khach|ai cung|lay luon|bam la')?'lay':co(s,'tro choi|choi game|choi xong|nguoi choi|khach choi|game')?'choi':''})}
 if(co(s,'(doi|dat|sua|thay) (lai )?ten')&&!co(s,'ten (shop|quan|tiem|cua hang|web|mien)')){const i=s.search(/ thanh | la /),t=i<0?cau:cau.normalize('NFC').slice(0,i);return{...v('tenmon',{gt:i<0?'':sauTu(cau,'ten')}),mon:mon(t,hang)}}
 {const c=cau.normalize('NFC'),i=c.search(/(^|\s)(thêm |sửa |ghi |đổi )?(lại )?mô tả(?=[\s:]|$)/i);if(i>=0&&!/viết/i.test(c.slice(0,i))){const k=c.indexOf(':');return{...v('mota',{gt:k>=0?c.slice(k+1).trim():''}),mon:mon(k>=0?c.slice(0,k):c,hang)}}}
 const tc=tuyChon(cau,s,hang);if(tc&&(tc.mon.length||!anh))return{...r,...tc}
 if(co(s,'(go|xoa|bo|don) (het |tat ca |sach )?(cac |may )?(hang|mon|san pham|do) mau'))return v('gomau')
 if(co(s,'(anh|hinh) (shop|quan|bia|tiem|cua hang|mat tien|dai dien)')&&!co(s,'logo|bai|video|clip|quang cao')&&(anh||co(s,'doi|dat|thay|them|treo|gan|cap nhat|dang|tai|up')))return v('bia')
 if(co(s,'logo')&&!co(s,'gan logo|them logo vao|chen logo|dong logo')&&(anh||co(s,'doi logo|dat logo|thay logo|lam logo|logo moi')))return v('logo')
 if(co(s,'nguoi mau|mac thu|uom|phoi do')&&!co(s,'bai|video|clip|quang cao|bao nhieu'))return{...v('agent',{ds:['dh']}),mon:mon(cau,hang)}
 if(co(s,'sua anh|sua hinh|chinh anh|chinh hinh|cat anh|xoa nen|tach nen|doi nen|bo nen|phong nen|nen (trang|den|xam|hong|kem|vang|xanh|trong suot)|gan logo|chen logo|lam net|khung vuong|anh (sang|net|dep|ro|tuoi) hon|sang anh|xoay anh')||anh&&co(s,'sang hon|net hon|tuoi hon|vuong|dep hon'))return v('agent',{ds:['anh']})
 const ds=[co(s,'video|clip|quay phim')&&'video',co(s,'quang cao|ads')&&'qc',co(s,'viet bai|bai dang|bai viet|bai ban|dang bai|caption|content|viet mo ta|viet status|viet (?:\\d |hai |ba )?bai')&&'bai'].filter(Boolean)
 if(co(s,'lich dang|len lich|marketing|ke hoach (dang|ban|tuan)|lich (7|bay|tuan)'))return v('agent',{ds:['mkt']});if(ds.length)return v('agent',{ds,tien:ds.includes('qc')&&g?.ro?g.v:0})
 if(co(s,'bao tri|kiem tra (cua hang|shop|web|trang|loi)|loi (trang|web)|do loi|soat (shop|web|cua hang)'))return v('agent',{ds:['bt']})
 {const k=s.match(/(?<![a-z])(?:gia )?von (?:cua |cai |mon )?/);if(k&&!co(s,'hoa von')&&(g?.v||co(s,'gia von|tien von|ghi von|nhap von')))return g?.v?v('von',{gt:tv?.von??g.v}):v('agent',{ds:['lai']})}
 if(co(s,'tinh lai(?! gio)|loi nhuan|hoa von|lo hay lai|lai hay lo|lai lo|loi lo|(con |duoc )?(lai|loi) bao nhieu|ban co (lai|loi)'))return v('agent',{ds:['lai']})
 if(!g?.ro&&!pt){const x=window.VATTU?.chuHoi(cau);if(x)return v('vattu',{gt:x.ten})}
 if(co(s,'phan tich (hang|mon|san pham|shop|ke|nganh)|(thuoc|xep|la|dung) (vao )?(nganh|loai hang|danh muc) (nao|gi)|xep (lai )?nganh|phan loai|soat nganh|nganh hang'))return v('agent',{ds:['pt']})
 if(co(s,'quy trinh|hoc cach|di hoc|xu huong|app con thieu'))return v('agent',{ds:['dt']})
 if(co(s,'viec hom nay|viec can lam|hom nay (lam gi|can lam)|ban cham|sap het|canh hang|e hang'))return v('agent',{ds:['ql']})
 if(co(s,'dung (?:lai )?gian hang|lam gian hang|trang tri (shop|gian)|thiet ke (shop|web|gian)|dat ten shop giup|bay (shop|gian hang)'))return v('agent',{ds:['gian']})
 if(co(s,'doanh thu|ban duoc (bao nhieu|gi|may)|thu (duoc )?bao nhieu|hom nay ban|tien hom nay'))return v('thu')
 if(co(s,'(xac nhan|duyet|nhan) (het |tat ca |cac |toan bo )?(don|phieu)'))return v('nhan')
 if(co(s,'ten mien'))return v('mien',{gt:(cau.match(/(?:[a-z0-9-]+\.)+[a-z]{2,24}/i)||[''])[0].toLowerCase()})
 if(co(s,'(doi|dat|sua|thay) (lai )?ten (shop|quan|tiem|cua hang|web)|ten (shop|quan|tiem) (la|moi)'))return v('ten',{gt:sauTu(cau,'ten (?:shop|quan|tiem|cua hang|web)')})
 if(co(s,'gioi thieu|slogan|cau chao')&&!m.length)return v('cau',{gt:sauTu(cau,'gioi thieu|slogan|cau chao')})
 if(co(s,'(doi|chon|dat|sua|thay) mau|mau (shop|web|chinh|chu dao)')){let gt=(cau.match(/#[0-9a-f]{6}(?![0-9a-f])/i)||[''])[0];if(!gt)for(const[k,x]of Object.entries(MAU))if(co(s,k)){gt=x;break}return v('mau',{gt})}
 if(co(s,'nguoi theo doi|khach theo doi|bao (co )?hang moi'))return v('trang',{gt:'khach'})
 if(co(s,'tai khoan (ngan hang|nhan tien)|so tai khoan'))return v('trang',{gt:globalThis.MAYCHU?'quay':'web'})
 if(co(s,'ma qr|man hinh quan|quay tai quan|(?:mo|vao|xem) quay|hoa don'))return v('trang',{gt:'quay'})
 const them=co(s,'dua (?!.*dau ke).*len|them|dang ban|ban them|len ke|mon moi|tao mon')&&!co(s,'nhap them|them (size|hang)')
 if(m.length&&!(them&&g?.ro)){if(co(s,'go|xoa|bo|ngung ban|ngung|thoi ban'))return v('go')
  if(co(s,'het hang|het mon|het roi|da het|het'))return v('ton',{gt:0});const n=s.match(/(?<![a-z])(con|nhap them|them|nhap|ton)\s+(?:lai\s+)?(\d{1,5})(?!\d|[.,]\d|\s*(?:k|nghin|ngan|tr|trieu|d|dong|%)(?![a-z]))/)
  if(n&&!co(s,'gia'))return v('ton',{gt:+n[2],cong:/nhap|them/.test(n[1])?1:0});const giam=co(s,'giam|bot|ha'),tang=co(s,'tang|len')
  if(pt&&(giam||tang))return v('gia',{pt:(giam?-1:1)*+pt[1]});if(g&&(co(s,'gia|ban|doi|sua|con|thanh')||giam||tang))return v('gia',(giam||tang)&&!co(s,'con|xuong|thanh|len|toi')?{lech:(giam?-1:1)*g.v}:{gt:g.v});if(co(s,'gia'))return v('gia')}
 if(co(s,'(go|xoa|doi gia|sua gia|giam gia|tang gia)')&&!m.length)return v(co(s,'go|xoa')?'go':'gia',g?{gt:g.v}:pt?{pt:-pt[1]}:{})
 if(co(s,'don hang|don online|don moi|don nao|don cho|xem don|co don|van don|giao hang'))return v('trang',{gt:'don'})
 if(co(s,'cai dat|web shop|xem web|trang web|xem shop'))return v('trang',{gt:'web'});if(co(s,'(xem|mo) (kho|mon|hang)|danh sach mon|dang ban nhung gi|mon hang'))return v('trang',{gt:'hang_'})
 if(them||anh)return v('them',{ten:tenMoi(cau,g),gt:g?.v||0});return v('')}
window.LENH={doc,mon,tien,tenMoi,tachPl,tachSize}}
