import {boundedText,parseJsonObject,BodyTooLarge,BodyInvalid} from '../../../../lib/request-body';
import {currentUser,validOrigin} from '../../../../lib/auth';
import {scoped} from '../../../../lib/entries';
import {validId} from '../../../../lib/entry-validation';
export const dynamic='force-dynamic';
const json=(x,s=200)=>Response.json(x,{status:s,headers:{'Cache-Control':'private, no-store'}});
export async function POST(req){const u=await currentUser();if(!u||!validOrigin(req))return json({error:'无权限'},403);
let p;try{const raw=await boundedText(req,2000);if(raw.length>2000)return json({error:'内容过长'},413);p=parseJsonObject(raw)}catch(e){if(e instanceof BodyTooLarge)return json({error:'请求过大'},413);if(e instanceof BodyInvalid)return json({error:'格式无效'},400);return json({error:'格式无效'},400)}
if(!validId(p?.id)||!validId(p?.requestId)||!Number.isSafeInteger(p.amountFen)||p.amountFen<=0||p.amountFen>100000000000)return json({error:'金额或请求编号无效，请刷新页面'},400);
try{const [row]=await scoped(u,sql=>sql`SELECT public.calendar_add_contribution(${u},${p.requestId}::uuid,${p.id}::uuid,${p.amountFen}::bigint) AS result`);const r=row.result;return r.ok?json(r):json({error:r.code==='request_conflict'?'请求编号已用于其他操作':'目标不存在或超过金额上限',code:r.code},409)}catch(e){if(e instanceof BodyTooLarge)return json({error:'请求过大'},413);if(e instanceof BodyInvalid)return json({error:'格式无效'},400);return json({error:'保存失败，请使用原请求重试'},503)}}
