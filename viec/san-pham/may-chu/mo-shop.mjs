/* Mở một shop từ dòng lệnh: node mo-shop.mjs ma-shop "Tên shop". Chạy lại máy chủ thì shop mới hiện ra. */
import{KhoShop}from'./shop.mjs'
const E=process.env,[id,ten]=process.argv.slice(2),kho=new KhoShop({shop:new Map,themShop(){}},E.THU_MUC_SHOP||new URL('shop',import.meta.url).pathname,E.MIEN||'')
try{const s=kho.mo({id,ten});console.log(`Đã mở ${s.ten}.\nVào quản lý: ${E.MIEN?`https://${s.id}.${E.MIEN}/?chu=1`:`/${s.id}/?chu=1`}\nKhoá chủ shop: ${s.khoa}\nCất khoá này cho kỹ, ai có khoá là vào được shop.`)}catch(e){console.error(e.message);process.exit(1)}
