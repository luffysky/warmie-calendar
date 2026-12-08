import {currentUser} from '../../../lib/auth';
import {scoped} from '../../../lib/entries';
import {today} from '../../../lib/calendar';
import {insightKinds,insightCursor,insightPageSize} from '../../../lib/insight-pagination';
export const dynamic='force-dynamic';
const json=(x,s=200)=>Response.json(x,{status:s,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req){const u=await currentUser();if(!u)return json({error:'未登录'},401);const day=today(),q=new URL(req.url).searchParams,kind=q.get('kind'),cursor=insightCursor(q);if(kind!==null&&!insightKinds.includes(kind)||cursor===false||kind===null&&cursor!==null)return json({error:'筛选条件无效'},400);
try{
const rows=await scoped(u,sql=>sql`SELECT id,day::text,kind,payload,to_char(created_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_at FROM public.calendar_entries WHERE user_id=${u}
AND ((kind='goal' AND (${kind}::text IS NULL OR ${kind}='goal')) OR (kind='habit' AND (${kind}::text IS NULL OR ${kind}='habit') AND day>=${day}::date-365 AND day<=${day}::date) OR (kind IN ('event','todo') AND (${kind}::text IS NULL OR ${kind}='reminder') AND day=${day}::date AND COALESCE(payload->>'done','false')<>'true' AND COALESCE(payload->>'remindAt','')<>''))
AND (${cursor?.id??null}::uuid IS NULL OR (day,created_at,id)<(${cursor?.day??null}::date,${cursor?.at??null}::timestamptz,${cursor?.id??null}::uuid))
ORDER BY day DESC,created_at DESC,id DESC LIMIT ${kind===null?10001:insightPageSize+1}`);
const clean=({cursor_at,...x})=>x;
if(kind===null){if(rows.length>10000)return json({error:'记录过多，请按类型分页读取'},413);return json({day,goals:rows.filter(x=>x.kind==='goal').map(clean),habits:rows.filter(x=>x.kind==='habit').map(clean),reminders:rows.filter(x=>['event','todo'].includes(x.kind)).map(clean)})}
const page=rows.slice(0,insightPageSize),last=page.at(-1);return json({day,items:page.map(clean),next:rows.length>insightPageSize?{day:last.day,at:last.cursor_at,id:last.id}:null});
}catch{return json({error:'读取失败'},503)}}
