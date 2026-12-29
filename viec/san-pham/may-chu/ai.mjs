/* Cổng AI: đổi model mà không phải sửa agent. */
const doc=t=>JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))
/* Ollama: tắt suy nghĩ dài, ép đúng khuôn, giữ model trong máy */
export const ollama=({url='http://127.0.0.1:11434',model='qwen3.5:9b',han=45000}={})=>({ten:model,async goi(p){
 const r=await fetch(url+'/api/chat',{method:'POST',signal:AbortSignal.timeout(han),headers:{'content-type':'application/json'},body:JSON.stringify({model,stream:false,think:false,keep_alive:-1,format:p.mau,options:{temperature:.3,num_predict:Math.max(p.max,200),num_ctx:4096},messages:[{role:'system',content:p.he},{role:'user',content:p.hoi}]})})
 if(!r.ok)throw Error('Ollama lỗi '+r.status);const j=await r.json();return{r:doc(j.message.content),vao:j.prompt_eval_count,ra:j.eval_count}}})
/* LM Studio, llama-server và máy chủ khác theo kiểu OpenAI */
export const local=({url='http://127.0.0.1:11434/v1',model='qwen3.5:9b',han=45000}={})=>({ten:model,async goi(p){
 const r=await fetch(url+'/chat/completions',{method:'POST',signal:AbortSignal.timeout(han),headers:{'content-type':'application/json'},body:JSON.stringify({model,temperature:.3,max_tokens:Math.max(p.max,200),reasoning_effort:'none',chat_template_kwargs:{enable_thinking:false},messages:[{role:'system',content:p.he},{role:'user',content:p.hoi}],response_format:{type:'json_schema',json_schema:{name:'tra_loi',strict:true,schema:p.mau}}})})
 if(!r.ok)throw Error('model local lỗi '+r.status);const j=await r.json();return{r:doc(j.choices[0].message.content),vao:j.usage?.prompt_tokens,ra:j.usage?.completion_tokens}}})
/* Claude không nhận giới hạn số phần tử trong khuôn trả lời */
const bo=o=>JSON.parse(JSON.stringify(o,(k,v)=>/^(min|max)Items$/.test(k)?undefined:v))
/* Dự phòng khi máy bận. Cần: npm i @anthropic-ai/sdk và ANTHROPIC_API_KEY */
export async function claude({model='claude-haiku-5-5'}={}){const{default:A}=await import('@anthropic-ai/sdk'),c=new A({timeout:20000,maxRetries:1});return{ten:model,async goi(p){
 const m=await c.messages.create({model,max_tokens:1024,thinking:{type:'disabled'},output_config:{effort:'low',format:{type:'json_schema',schema:bo(p.mau)}},system:p.he,messages:[{role:'user',content:p.hoi}]})
 if(m.stop_reason!=='end_turn')throw Error('Claude dừng: '+m.stop_reason);return{r:doc(m.content.find(b=>b.type==='text').text),vao:m.usage.input_tokens,ra:m.usage.output_tokens}}}}
