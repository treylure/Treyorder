/* Những tệp Google, Bing và iPhone hỏi máy chủ: thẻ đầu trang, robots.txt, sitemap.xml, biểu tượng, tệp khai báo app. */
import fs from'node:fs';import zlib from'node:zlib';import{TIMWEB as W}from'./nao.mjs'
const HINH=new URL('../chot/bieu-tuong/',import.meta.url),x=W.esc
const anhMon=h=>h.anh||`anh/${h.id}.jpg`,co=f=>f.startsWith('tep/')||fs.existsSync(new URL('../'+f,HINH)),anh=h=>co(anhMon(h))?anhMon(h):''
export const dauShop=(s,url)=>{const a=s.logo||s.hang.map(anh).find(Boolean)||'icon.png';return W.the({ten:W.ten(s),mota:W.mota(s),app:s.ten,url,anh:url+a,to:!s.logo&&a!=='icon.png',icon:'icon.png',manifest:'app.webmanifest',mau:'#ffffff',an:!s.hang.length,ld:s.hang.length?W.ld(s,{url,anh,logo:s.logo||'icon.png'}):null})}
/* bản chữ cho máy đọc không chạy được mã. Cùng nội dung với trang */
export const chuShop=s=>`<noscript><h1>${x(s.ten)}</h1><p>${x(s.cau)}</p><p>${x(W.noi(s))}</p><ul>${s.hang.slice(0,100).map(h=>`<li>${x(h.ten)}, ${W.tien(W.giaCua(h))}. ${x(h.mo)}</li>`).join('')}</ul></noscript>`
const MT='Mua đồ và gọi món từ nhiều shop. Nhắn một câu, agent tìm món, phối đồ và bỏ vào giỏ giúp bạn.'
export const dauSan=(shops,url)=>W.the({ten:'Chốt, mua hàng từ nhiều shop',mota:MT,app:'Chốt',url,anh:url+'icon.png',icon:'icon.png',manifest:'app.webmanifest',ld:{'@context':'https://schema.org','@graph':[{'@type':'WebSite','@id':url+'#web',name:'Chốt',url,inLanguage:'vi'},{'@type':'ItemList',name:'Các shop trên Chốt',itemListElement:shops.map(([s,u],i)=>({'@type':'ListItem',position:i+1,name:s.ten,url:u}))}]}})
export const chuSan=shops=>`<noscript><h1>Các shop trên Chốt</h1><ul>${shops.map(([s,u])=>`<li><a href="${x(u)}">${x(s.ten)}</a> ${x(s.cau)}</li>`).join('')}</ul></noscript>`
/* đơn, tin nhắn và chỗ của chủ shop thì không cho lên Google */
export const robots=l=>`User-agent: *\nDisallow: /phieu\nDisallow: /chat\nDisallow: /hoi\nDisallow: /*?chu\nDisallow: /*quay$\n\n${l.map(u=>`Sitemap: ${u}`).join('\n')}\n`
export const sitemap=l=>`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${l.map(([u,t])=>`<url><loc>${x(u)}</loc>${t?`<lastmod>${new Date(t).toISOString().slice(0,10)}</lastmod>`:''}</url>`).join('\n')}\n</urlset>\n`
export const khaiApp=(ten,mota,chu)=>JSON.stringify({id:chu?'./?chu=1':'./',name:chu?ten+', chủ shop':ten,short_name:ten.slice(0,24),description:mota,lang:'vi',start_url:chu?'./?chu=1':'./',scope:'./',display:'standalone',background_color:'#ffffff',theme_color:'#ffffff',icons:[{src:'icon.png',sizes:'512x512',type:'image/png'}]})
/* chữ cái đầu trên nền màu của shop: chỉ thay bảng màu trong ảnh có sẵn */
export function bieuTuong(ten,mau){const c=String(ten||'').trim()[0]?.toLowerCase()||'c',k=c==='đ'?'dd':c.normalize('NFD')[0],f=new URL((/^[a-z0-9]$/.test(k)||k==='dd'?k:'c')+'.png',HINH),b=Buffer.from(fs.readFileSync(f)),m=(/^#[0-9a-f]{6}$/i.test(mau)?mau:'#0d5a44').slice(1).match(/../g).map(v=>parseInt(v,16)),toi=(m[0]*299+m[1]*587+m[2]*114)/1000>165?[28,31,30]:[255,255,255],i=b.indexOf('PLTE');if(i<0)return b
 const n=b.readUInt32BE(i-4);for(let j=0;j<n/3;j++)for(let q=0;q<3;q++)b[i+4+j*3+q]=Math.round(m[q]+(toi[q]-m[q])*Math.min(1,j/15));b.writeUInt32BE(zlib.crc32(b.subarray(i,i+4+n)),i+4+n);return b}
