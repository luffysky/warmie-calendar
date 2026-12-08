import {currentUser} from '../../../lib/auth';
import {storage} from '../../../lib/r2';
import {ListObjectsV2Command,GetObjectCommand} from '@aws-sdk/client-s3';
import {FontReadError,fontProfiles,fontMatches,readFontBytes,createFontCache} from '../../../lib/letter-font';
export const runtime='nodejs';export const dynamic='force-dynamic';
const cached=createFontCache();
const prefixes=['timebox/fonts/','/timebox/fonts/'];
const missing=e=>['NoSuchKey','NotFound','AccessDenied'].includes(e.name)||[403,404].includes(e.$metadata?.httpStatusCode);
const fail=(status,reason)=>new Response(reason,{status,headers:{'Cache-Control':'private, no-store','Content-Type':'text/plain; charset=utf-8'}});
async function load(family){const {client,bucket}=storage(),{names,max}=fontProfiles[family],signal=AbortSignal.timeout(15000);let item;
 const get=async key=>{try{return await client.send(new GetObjectCommand({Bucket:bucket,Key:key}),{abortSignal:signal})}catch(e){if(!missing(e))throw e;return null}};
 for(const prefix of prefixes){for(const name of names){item=await get(prefix+name);if(item)break}if(item)break}
 if(!item){for(const prefix of prefixes){let token;for(let page=0;page<10;page++){const list=await client.send(new ListObjectsV2Command({Bucket:bucket,Prefix:prefix,ContinuationToken:token,MaxKeys:1000}),{abortSignal:signal});const key=(list.Contents||[]).find(x=>fontMatches(family,x.Key)&&x.Size>0&&x.Size<=max)?.Key;if(key){item=await get(key);if(item)break}const next=list.IsTruncated?list.NextContinuationToken:undefined;if(!next||next===token)break;token=next}if(item)break}}
 if(!item?.Body)throw new FontReadError(404,'font-not-found');return readFontBytes(item.Body,max,item.ContentLength)
}
export async function GET(req){if(!await currentUser())return fail(401,'unauthorized');const family=new URL(req.url).searchParams.get('family')==='chen'?'chen':'honglei';try{const bytes=await cached(family,()=>load(family));return new Response(bytes,{headers:{'Content-Type':'font/ttf','Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}})}catch(e){if(e instanceof FontReadError)return fail(e.status,e.code);console.warn('letter-font storage error',e?.name,e?.$metadata?.httpStatusCode);return fail(503,'storage-read-failed')}}
