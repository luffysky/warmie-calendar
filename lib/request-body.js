export class BodyTooLarge extends Error{}
export async function readBody(req,maxBytes){const declared=req.headers.get('content-length');if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>maxBytes))throw new BodyTooLarge();const reader=req.body?.getReader();if(!reader)return new Uint8Array();const chunks=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes){await reader.cancel().catch(()=>{});throw new BodyTooLarge()}chunks.push(value)}const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}return bytes}finally{reader.releaseLock()}}
export async function boundedForm(req,maxBytes=16384){const bytes=await readBody(req,maxBytes);return new Response(bytes,{headers:{'Content-Type':req.headers.get('content-type')||''}}).formData()}

export class BodyInvalid extends Error{}
export async function boundedJson(req,maxBytes){const bytes=await readBody(req,maxBytes);try{const p=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));if(!p||typeof p!=='object'||Array.isArray(p))throw Error();return p}catch{throw new BodyInvalid('Invalid JSON object')}}

// Preserve each route's existing character limit while bounding bytes before allocation.
export async function boundedText(req,maxChars){const bytes=await readBody(req,maxChars*4);let raw;try{raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{throw new BodyInvalid('Invalid UTF-8')}if(raw.length>maxChars)throw new BodyTooLarge();return raw}
export function parseJsonObject(raw){try{const p=JSON.parse(raw);if(!p||typeof p!=='object'||Array.isArray(p))throw Error();return p}catch{throw new BodyInvalid('Invalid JSON object')}}
