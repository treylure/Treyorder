/* Nạp bộ não dùng chung với trang (../chot/nao.js) vào máy chủ. */
import vm from 'node:vm';import fs from 'node:fs'
const D=new URL('../chot/',import.meta.url),ctx={window:{},document:{getElementById:()=>null,addEventListener(){}},localStorage:null,console};vm.createContext(ctx)
for(const f of['hang.js','tuvan.js','quanly.js','nganh.js','logic.js','baihoc.js','vattu.js','nghe.js','goimon.js','gan.js','nao.js','luat.js','timweb.js','tukhoa.js','duyet.js'])vm.runInContext(fs.readFileSync(new URL(f,D),'utf8'),ctx)
export const TV=ctx.window.TV,MAU={...JSON.parse(JSON.stringify(ctx.window.SHOP)),hang:JSON.parse(JSON.stringify(ctx.window.HANG))}
export const{tien,gon,hieu,monNoiToi,bangMa,coNhom,loc,tim,dungBo,CHUNG_BAN,soan,cong,soat,tuChon,CHU,baoTri,deMon,deNgan,deChu,CHUVIEC,deLenh,LENH,chiaNgan,tron,loiMon,loiBo,viecNgay,traLoi,viet,cauOk,DETHI,cam}=ctx.window.NAO
/* ---------- quản lý: tự xem shop, soạn sẵn, chờ chủ duyệt ---------- */
export const viecCanLam=s=>ctx.window.QL.viec(s).filter(v=>!(s.qua||[]).includes(v.k))
/* quy trình theo ngành, cùng một tệp với trang Chốt */
export const NGANH=ctx.window.NGANH,GM=ctx.window.GM,LOGIC=ctx.window.LOGIC,NGHE=ctx.window.NGHE,SUY=ctx.window.SUY,GAN=ctx.window.GAN,LUAT=ctx.window.LUAT,NAO=ctx.window.NAO,TIMWEB=ctx.window.TIMWEB,DUYET=ctx.window.DUYET,TUKHOA=ctx.window.TUKHOA
