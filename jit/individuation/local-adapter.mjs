// B047.0005 — foreground-only local inference adapter. No imports or network at boot.
export async function diagnose(gpu=globalThis.navigator?.gpu, secure=globalThis.isSecureContext){
 if(!secure)return {ok:false,reason:"secure context required"};
 if(!gpu)return {ok:false,reason:"WebGPU unavailable"};
 try{const a=await gpu.requestAdapter();if(!a)return {ok:false,reason:"no GPU adapter"};
 return {ok:true,f16:a.features.has("shader-f16"),maxBuffer:Number(a.limits.maxBufferSize),maxStorage:Number(a.limits.maxStorageBufferBindingSize),note:"adapter availability is not model fit"}}
 catch(e){return {ok:false,reason:String(e)}}}
export function localAdapter({loadModule,visible=()=>globalThis.document?.visibilityState==="visible",diagnostic}){
 let engine=null,busy=false,epoch=0,count=0,model=null;
 const check=()=>{if(!visible())throw Error("foreground required")};
 return {
 async load(id,consent,progress=()=>{}){
 check();if(!diagnostic?.ok||consent!==true||busy||engine||typeof id!=="string")throw Error("load not admitted");
 busy=true;const e=epoch;let candidate;
 try{const m=await loadModule();check();if(e!==epoch)throw Error("cancelled");
 const entry=m.prebuiltAppConfig.model_list.find(x=>x.model_id===id);
 if(!entry)throw Error("unknown model");
 if(entry.required_features?.includes("shader-f16")&&!diagnostic.f16)throw Error("shader-f16 unavailable");
 candidate= new m.MLCEngine({initProgressCallback:progress});engine=candidate;
 await candidate.reload(id);check();if(e!==epoch)throw Error("cancelled");model=id;return {model:id,estimatedVRAM:entry.vram_required_MB??null};
 }catch(err){if(candidate){try{await candidate.unload()}catch{} }engine=null;model=null;throw err}finally{busy=false}
 },
 async invoke(instruction,packet){
 check();if(!engine||!model||busy||count>=12)throw Error("invocation not admitted");
 busy=true;count++;const e=epoch;const current=engine;
 try{await current.resetChat();check();if(e!==epoch)throw Error("cancelled");
 const result=await current.chat.completions.create({messages:[{role:"system",content:instruction},{role:"user",content:JSON.stringify(packet)}],max_tokens:192,temperature:0.2,stream:false});
 check();if(e!==epoch)throw Error("cancelled");
 const raw=result.choices?.[0]?.message?.content;if(typeof raw!=="string")throw Error("empty response");
 return {model,raw,usage:result.usage??null,attempt:count};
 }finally{busy=false}
 },
 async cancel(){epoch++;if(engine){engine.interruptGenerate();if(!model){await engine.unload();engine=null}} },
 async unload(){if(busy)throw Error("cancel and await first");epoch++;if(engine)await engine.unload();engine=null;model=null},
 status:()=>({loaded:!!model,busy,count,model})
 }}
