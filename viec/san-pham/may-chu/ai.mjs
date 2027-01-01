/* Cổng AI: đổi model mà không phải sửa agent. Mỗi cổng có hai việc:
   chon: xin đúng một chữ cái kèm độ chắc (nhanh, dùng cho khách). goi: xin một câu theo khuôn (chậm hơn). */
const doc=t=>JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))
/* bảng xác suất của chữ đầu tiên thành điểm cho từng chữ cái. Máy không trả bảng thì chỉ tin vừa phải chữ nó viết. */
export function bang(chu,top,viet=''){const o={};for(const l of top||[]){const k=String(l.token).trim();o[k]=Math.max(o[k]??-20,l.logprob)}if(chu.some(c=>c in o))return chu.map(c=>o[c]??-14);const v=(viet.trim().match(/[A-Z]/)||[])[0];if(!chu.includes(v))throw Error('model không chọn chữ cái');return chu.map(c=>c===v?0:-1.5)}
const goiMang=async(url,body,han)=>{const r=await fetch(url,{method:'POST',signal:AbortSignal.timeout(han),headers:{'content-type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Error('model lỗi '+r.status);return r.json()}
const loi=p=>[{role:'system',content:p.he},{role:'user',content:p.hoi}]
/* p.anh: ảnh JPEG dạng base64. Hai loại máy nhận ảnh theo hai khuôn khác nhau */
const loiO=p=>p.anh?[loi(p)[0],{...loi(p)[1],images:[p.anh]}]:loi(p),loiL=p=>p.anh?[loi(p)[0],{role:'user',content:[{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+p.anh}},{type:'text',text:p.hoi}]}]:loi(p)
/* Ollama: tắt suy nghĩ dài, ép đúng khuôn, giữ model trong máy. num_ctx phải giống nhau ở mọi lần gọi, khác là Ollama nạp lại model. */
export const ollama=({url='http://127.0.0.1:11434',model='qwen3.5:4b',han=45000}={})=>{const g=(p,x,o)=>goiMang(url+'/api/chat',{model,stream:false,think:false,keep_alive:-1,...x,options:{num_ctx:4096,...o},messages:loiO(p)},han);return{ten:model,
 async chon(p){const j=await g(p,{logprobs:true,top_logprobs:20},{temperature:0,num_predict:1});return{lp:bang(p.chu,j.logprobs?.[0]?.top_logprobs,j.message.content),vao:j.prompt_eval_count,ra:1}},
 async goi(p){const j=await g(p,{format:p.mau},{temperature:p.nhiet??.3,num_predict:Math.max(p.max,60)});return{r:doc(j.message.content),vao:j.prompt_eval_count,ra:j.eval_count}}}}
/* llama-server, LM Studio và máy chủ khác theo kiểu OpenAI */
export const local=({url='http://127.0.0.1:8081/v1',model='local',han=45000}={})=>{const g=(p,x)=>goiMang(url+'/chat/completions',{model,cache_prompt:true,reasoning_effort:'none',chat_template_kwargs:{enable_thinking:false},messages:loiL(p),...x},han);return{ten:model,
 async chon(p){const j=await g(p,{temperature:0,max_tokens:1,logprobs:true,top_logprobs:20}),c=j.choices[0];return{lp:bang(p.chu,c.logprobs?.content?.[0]?.top_logprobs,c.message.content||''),vao:j.usage?.prompt_tokens,ra:1}},
 async goi(p){const j=await g(p,{temperature:p.nhiet??.3,max_tokens:Math.max(p.max,60),response_format:{type:'json_schema',json_schema:{name:'tra_loi',strict:true,schema:p.mau}}});return{r:doc(j.choices[0].message.content),vao:j.usage?.prompt_tokens,ra:j.usage?.completion_tokens}}}}
/* Claude không nhận giới hạn số phần tử trong khuôn trả lời */
const bo=o=>JSON.parse(JSON.stringify(o,(k,v)=>/^(min|max)Items$/.test(k)?undefined:v))
/* Dự phòng khi máy bận. Cần: npm i @anthropic-ai/sdk và ANTHROPIC_API_KEY */
export async function claude({model='claude-haiku-5-5'}={}){const{default:A}=await import('@anthropic-ai/sdk'),c=new A({timeout:20000,maxRetries:1});const goi=async p=>{if(p.anh)throw Error('không gửi ảnh ra ngoài')
 const m=await c.messages.create({model,max_tokens:1024,thinking:{type:'disabled'},output_config:{effort:'low',format:{type:'json_schema',schema:bo(p.mau)}},system:p.he,messages:[{role:'user',content:p.hoi}]})
 if(m.stop_reason!=='end_turn')throw Error('Claude dừng: '+m.stop_reason);return{r:doc(m.content.find(b=>b.type==='text').text),vao:m.usage.input_tokens,ra:m.usage.output_tokens}}
 return{ten:model,goi,async chon(p){const o=await goi({...p,mau:{type:'object',properties:{c:{type:'string',enum:p.chu}},required:['c'],additionalProperties:false}});return{lp:p.chu.map(x=>x===o.r.c?0:-3),vao:o.vao,ra:o.ra}}}}
