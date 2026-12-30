/* Máy chủ cho nhiều shop. Chạy: node may.mjs   Xem HUONG-DAN.md */
import http from 'node:http';import fs from 'node:fs';import{timingSafeEqual}from'node:crypto'
import{TrungTam}from'./trung-tam.mjs';import{ollama,local,claude}from'./ai.mjs';import{SoPhieu}from'./phieu.mjs'
const E=process.env,THU=E.THU_MUC_SHOP||new URL('shop',import.meta.url).pathname
const CHOT=new URL('../chot/',import.meta.url).pathname,LOAI={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json',jpg:'image/jpeg',webp:'image/webp',txt:'text/plain; charset=utf-8'}
/* trang của quán: cùng tệp với Chốt, chỉ thêm tên quán và hàng của quán. Không đưa khoá ra ngoài. */
function trang(s,duong,r){const f=duong||'index.html',d=LOAI[f.split('.').pop()];if(!d||!/^[\w\-/]+\.\w+$/.test(f)||f.includes('..')||!fs.existsSync(CHOT+f)){r.writeHead(404);return r.end()}
 r.writeHead(200,{'content-type':d,'x-content-type-options':'nosniff','cache-control':'no-cache'});if(f!=='index.html')return r.end(fs.readFileSync(CHOT+f));r.end(fs.readFileSync(CHOT+f,'utf8').replace('<script src="hang.js">',()=>`<script>window.MAYCHU=${JSON.stringify({id:s.id,ten:s.ten,hang:s.hang}).replace(/</g,'\\u003c')}</script><script src="hang.js">`))}
export async function mo({ai=(E.AI_KIEU==='openai'?local:ollama)({url:E.AI_URL,model:E.AI_MODEL}),duPhong=null,cong=8080,thu=THU,phut=20,nghe=E.NGHE||'127.0.0.1'}={}){
 const T=new TrungTam({ai,duPhong,luong:+E.LUONG||1,tranNgay:+E.TRAN_NGAY||300});for(const f of fs.readdirSync(thu).filter(f=>f.endsWith('.json'))){const s=JSON.parse(fs.readFileSync(`${thu}/${f}`,'utf8'));if(!s.id||!s.hang?.length||!(s.khoa?.length>=16))throw Error(`${f}: cần id, hang và khoa dài từ 16 ký tự`);if(T.shop.has(s.id))throw Error(`${f}: trùng id ${s.id}`);T.themShop(s)}
 const so=new Map([...T.shop.values()].map(s=>[s.id,new SoPhieu(s,`${thu}/${s.id}.phieu`)]))
 const dem=new Map,doi=setInterval(()=>dem.clear(),6e4);doi.unref()
 const dung=(a,b)=>{const x=Buffer.from(String(a||'')),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
 const sv=http.createServer(async(q,r)=>{const[,id,viec,ma]=q.url.split('?')[0].split('/').map(decodeURIComponent.bind(null)),s=T.shop.get(id),o=q.headers.origin,tra=(m,d)=>{r.writeHead(m,{'content-type':'application/json; charset=utf-8',...(s&&o&&s.trang?.includes(o)?{'access-control-allow-origin':o,'access-control-allow-headers':'content-type,x-khoa',vary:'origin'}:{})});r.end(JSON.stringify(d))}
  try{if(!s)return tra(404,{loi:'Không có shop này'});if(q.method==='OPTIONS')return tra(204,'');const u=new URL(q.url,'http://x');if(q.method==='GET'){if(viec===undefined){r.writeHead(302,{location:`/${encodeURIComponent(id)}/${u.search}`});return r.end()}
    if(viec!=='phieu')return trang(s,decodeURIComponent(u.pathname.split('/').slice(2).join('/')),r);const k=q.headers['x-khoa'];return tra(200,so.get(id).xem(!!k&&dung(k,s.khoa),(u.searchParams.get('ids')||'').split(',').slice(0,20)))}
   if(q.method!=='POST')return tra(405,{loi:'Dùng POST'})
   const laKhoa=!!q.headers['x-khoa']&&dung(q.headers['x-khoa'],s.khoa),chu=viec==='phieu'?laKhoa:viec!=='hoi';if(viec!=='phieu'&&chu&&!dung(q.headers['x-khoa'],s.khoa))return tra(401,{loi:'Sai khoá chủ shop'})
   const ip=(E.SAU_DUONG_HAM?q.headers['cf-connecting-ip']:0)||q.socket.remoteAddress,k=id+(viec==='phieu')+ip,n=(dem.get(k)||0)+(chu?0:1);dem.set(k,n);if(!chu&&n>(viec==='phieu'?phut*4:phut))return tra(429,{loi:'Bạn hỏi hơi nhanh, chờ một phút nhé'})
   let b='';for await(const c of q){b+=c;if(b.length>8000)return tra(413,{loi:'Tin quá dài'})}let d;try{d=JSON.parse(b||'{}')}catch{return tra(400,{loi:'Sai định dạng'})}
   if(viec==='hoi'){if(typeof d.cau!=='string'||!d.cau.trim())return tra(400,{loi:'Thiếu câu hỏi'});const p=d.phieu||{},sach={};for(const x of['cao','nang','tien','tuoi'])if(+p[x]>0)sach[x]=+p[x];if(['Nam','Nữ'].includes(p.kieu))sach.kieu=p.kieu;return tra(200,await T.hoi(id,d.cau.slice(0,300),sach,String(d.truoc||'').slice(0,200)))}
   if(viec==='phieu')return tra(200,ma?so.get(id).sua(ma,d,laKhoa):so.get(id).them(d,laKhoa));if(viec==='cai')return tra(200,so.get(id).cai(d))
   if(viec==='quan-ly')return tra(200,await T.quanLy(id));if(viec==='so-lieu')return tra(200,{...T.tk,cho:T.hd.dai});if(viec==='agent')return tra(200,await T.lam(id,d.agent,{mon:d.mon,chu:String(d.chu||'').slice(0,500)}));tra(404,{loi:'Không có việc này'})}
  catch(e){if(e.ma)return tra(e.ma,{loi:e.message});console.error(e.message);tra(500,{loi:'Có lỗi, thử lại sau'})}})
 await new Promise(k=>sv.listen(cong,nghe,k));return{sv,T}}
if(import.meta.url===`file://${process.argv[1]}`){await mo({cong:+E.CONG||8080,duPhong:E.DU_PHONG==='claude'?await claude():null});console.log('Đang chạy ở cổng',+E.CONG||8080)}
