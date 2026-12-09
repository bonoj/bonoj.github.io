// Private trial candidate. Only imported by an explicitly started disposable worker.
const id="SmolLM2-360M-Instruct-q4f16_1-MLC";
const appConfig={model_list:[{model_id:id,model:"https://huggingface.co/mlc-ai/SmolLM2-360M-Instruct-q4f16_1-MLC/resolve/e4b2015e6034c4a8cb16c1da440cd4d03b569850/",model_lib:"https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/5b7251f3bdce957be2a7bf73a6f6c560d9874df4/web-llm-models/v0_2_87/base/SmolLM2-360M-Instruct-q4f16_1_cs1k-webgpu.wasm",required_features:["shader-f16"],overrides:{context_window_size:4096}}]};
let engine=null,busy=false,count=0;
self.onmessage=async({data:m})=>{
 if(busy)return;busy=true;
 try{
 if(m.kind==="load"&&m.consent===true&&!engine){
 const lib=await import("https://esm.run/@mlc-ai/web-llm@0.2.89");
 engine=await lib.CreateMLCEngine(id,{appConfig,initProgressCallback:p=>self.postMessage({kind:"progress",text:p.text})});
 self.postMessage({kind:"ready"});
 }else if(m.kind==="infer"&&engine&&count<12){
 count++;await engine.resetChat();
 const r=await engine.chat.completions.create({messages:[{role:"system",content:m.instruction},{role:"user",content:JSON.stringify(m.packet)}],max_tokens:192,temperature:0.2,stream:false});
 self.postMessage({kind:"result",raw:r.choices[0].message.content,usage:r.usage??null});
 }else throw Error("not admitted");
 }catch(e){self.postMessage({kind:"error",text:String(e)})}finally{busy=false}
};
