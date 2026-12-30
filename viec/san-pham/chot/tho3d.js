/* Luồng riêng dựng người mẫu 3D: việc nặng nằm ở đây nên trang và con trỏ không bị đứng. */
import * as N from './nguoi3d.js'
let K=null,api=null,lan=0
/* bộ xoay hình cần một phần tử để nghe chuột; ở luồng riêng thì dựng phần tử giả, trang chuyển sự kiện sang */
class Khung extends EventTarget{constructor(cv,w,h,dpr){super();Object.assign(this,{w,h,dpr,that:cv,style:{},hien:true})}get clientWidth(){return this.w}get clientHeight(){return this.h}get ownerDocument(){return this}getRootNode(){return this}getBoundingClientRect(){return{left:0,top:0,width:this.w,height:this.h}}setPointerCapture(){}releasePointerCapture(){}hasPointerCapture(){return false}}
const V={
 async nong(d){await N.nong(d.nu)},
 async mo(d){const n=++lan;api?.huy();api=null;const o=K=new Khung(d.cv,d.w,d.h,d.dpr);const a=await N.mo({cv:d.cv,xoay:o,dpr:d.dpr,kich:()=>({width:o.w,height:o.h}),song:()=>o.hien},d.X,{bao:t=>postMessage({bao:t,phien:d.phien})});if(n!==lan){a.huy();throw Error('Đã mở hình khác')}api=a},
 co(d){if(!K)return;K.w=d.w;K.h=d.h;api?.doiCo()},hien(d){if(K)K.hien=d.co},
 chuot(d){const e=new Event(d.loai);Object.assign(e,d.e,{preventDefault(){},stopPropagation(){}});K?.dispatchEvent(e)},
 goi(d){return api?.[d.ten]?.(...d.a)}}
onmessage=async e=>{const d=e.data;try{const kq=await V[d.v](d);if(d.so)postMessage({so:d.so,kq})}catch(x){if(d.so)postMessage({so:d.so,loi:String(x?.message||x)})}}
postMessage({san:1})
