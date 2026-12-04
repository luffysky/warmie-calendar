import {currentUser,validOrigin} from '../../../lib/auth';
import {scoped} from '../../../lib/entries';
import {validId} from '../../../lib/entry-validation';

export const runtime='nodejs';export const dynamic='force-dynamic';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req){const user=await currentUser();if(!user)return json({error:'未登录'},401);const manage=new URL(req.url).searchParams.get('manage')==='1';try{const items=await scoped(user,sql=>sql`SELECT id,kind,title,theme_key,mime,unlock_day::text,published,COALESCE(byte_size,octet_length(content)) AS bytes,upload_state,original_name,uploader_id=${user} AS mine, CASE WHEN object_key IS NULL THEN 'neon' ELSE 'r2' END AS storage FROM public.calendar_media WHERE ((${manage} AND uploader_id=${user}) OR (uploader_id=${user} AND upload_state='ready') OR (published AND unlock_day<=(now() AT TIME ZONE 'Asia/Shanghai')::date AND upload_state='ready')) ORDER BY created_at DESC LIMIT 300`);return json({items})}catch{return json({error:'素材读取失败'},503)}}
export async function POST(){return json({error:'请使用新版 R2 上传流程'},410)}
export async function PATCH(req){const user=await currentUser();if(!validOrigin(req)||!user)return json({error:'无权限'},403);try{const p=await req.json();if(!validId(p?.id)||typeof p.published!=='boolean')return json({error:'操作无效'},400);const rows=await scoped(user,sql=>sql`UPDATE public.calendar_media SET published=${p.published} WHERE id=${p.id} AND uploader_id=${user} AND upload_state='ready' RETURNING id`);return rows.length?json({ok:true}):json({error:'素材不存在'},404)}catch{return json({error:'操作失败'},503)}}
