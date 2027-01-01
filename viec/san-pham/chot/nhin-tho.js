/* Luồng riêng cho mắt nhìn ảnh: tính nặng nằm ở đây nên con trỏ và trang không bị khựng. */
let m=null
onmessage=async({data:d})=>{try{if(d.mo){importScripts(d.nen+'ort.wasm.min.js');ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=d.nen;m=await ort.InferenceSession.create(d.mo,{executionProviders:['wasm']});postMessage({i:d.i})}else{const r=await m.run({pixel_values:new ort.Tensor('float32',d.x,[1,3,224,224])});postMessage({i:d.i,v:Float32Array.from(r.image_embeds.data)})}}catch(e){postMessage({i:d.i,loi:String(e?.message||e)})}}
