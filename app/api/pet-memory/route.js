import {apiJson as json} from '../../../lib/api-response';
import {boundedText,parseJsonObject,BodyTooLarge,BodyInvalid} from '../../../lib/request-body';
import {currentUser,validOrigin} from '../../../lib/auth';
import {accountMatches} from '../../../lib/account-scope';
import {scoped} from '../../../lib/entries';
import {validMemoryEvent,validMemoryId,memoryActions,memorySummaryFromCounts} from '../../../lib/pet-memory';
export const dynamic='force-dynamic';export const runtime='nodejs';

export async function GET(req){const u=await currentUser();if(!u)return json({error:'未登录'},401);if(!accountMatches(req,u))return json({error:'当前账号已切换，请重新打开页面',code:'ACCOUNT_CHANGED'},403);try{const [row]=await scoped(u,sql=>sql`SELECT COALESCE((SELECT epoch FROM public.calendar_pet_memory_epoch WHERE user_id=${u}),0) AS epoch,COALESCE((SELECT jsonb_agg(to_jsonb(m) ORDER BY m.created_at DESC,m.id DESC) FROM (SELECT id,action,created_at FROM public.calendar_pet_memory WHERE user_id=${u} AND deleted_at IS NULL ORDER BY created_at DESC,id DESC LIMIT 200) m),'[]'::jsonb) AS items,COALESCE((SELECT jsonb_object_agg(action,n) FROM (SELECT action,count(*)::integer AS n FROM public.calendar_pet_memory WHERE user_id=${u} AND deleted_at IS NULL GROUP BY action) totals),'{}'::jsonb) AS counts`);return json({epoch:row.epoch,items:row.items,summary:memorySummaryFromCounts(row.counts)})}catch(e){if(e instanceof BodyTooLarge)return json({error:'请求过大'},413);if(e instanceof BodyInvalid)return json({error:'格式无效'},400);return json({error:'记忆暂不可用'},503)}}
async function write(req,method){const u=await currentUser();if(!u||!validOrigin(req))return json({error:'无权限'},403);if(!accountMatches(req,u))return json({error:'当前账号已切换，请重新打开页面',code:'ACCOUNT_CHANGED'},403);let p,op;try{const raw=await boundedText(req,12000);if(raw.length>12000)throw Error();p=parseJsonObject(raw);if(!Number.isSafeInteger(p.epoch)||p.epoch<0||p.epoch>2147483647)throw Error();
if(method==='POST'){op='append';if(!Array.isArray(p.events)||p.events.length<1||p.events.length>30||!p.events.every(validMemoryEvent))throw Error();p.events=p.events.map(({id,action})=>({id,action}))}
else if(method==='PATCH'){op='edit';if(!validMemoryId(p.id)||!memoryActions.includes(p.action))throw Error()}
else if(p.reset===true){op='reset';if(!validMemoryId(p.requestId))throw Error()}
else {op='delete';if(!validMemoryId(p.id))throw Error()}
}catch(e){if(e instanceof BodyTooLarge)return json({error:'请求过大'},413);if(e instanceof BodyInvalid)return json({error:'格式无效'},400);return json({error:'格式无效，请刷新页面'},400)}
try{const [row]=await scoped(u,sql=>sql`SELECT public.calendar_memory_apply(${u},${p.epoch},${op},${JSON.stringify(p)}::jsonb) AS result`);return json(row.result,row.result.ok?200:row.result.code==='RATE_LIMITED'?429:409)}catch(e){if(e instanceof BodyTooLarge)return json({error:'请求过大'},413);if(e instanceof BodyInvalid)return json({error:'格式无效'},400);return json({error:'同步失败'},503)}}
export const POST=req=>write(req,'POST');export const PATCH=req=>write(req,'PATCH');export const DELETE=req=>write(req,'DELETE');
