import {boundedJson,BodyTooLarge,BodyInvalid} from '../../../../lib/request-body';
import {currentUser,validOrigin} from '../../../../lib/auth';
import {scoped} from '../../../../lib/entries';
import {celebrationUnlockAllowed} from '../../../../lib/scene-keys';
import {validId} from '../../../../lib/entry-validation';
import {plan,uploadMeta,checkParts} from '../../../../lib/upload-plan';
import {begin,partUrl,allParts,complete,abort,head,probe} from '../../../../lib/r2';
import {randomUUID} from 'node:crypto';
export const runtime='nodejs';export const dynamic='force-dynamic';export const maxDuration=60;
const json=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'private, no-store'}});
export async function POST(req){const user=await currentUser();if(!validOrigin(req)||!user)return json({error:'无权限'},403);let p;try{p=await boundedJson(req,16384)}catch(e){if(e instanceof BodyTooLarge)return json({error:'请求过大'},413);if(e instanceof BodyInvalid)return json({error:'格式无效'},400);return json({error:'格式无效'},400)}try{
 if(p.action==='test'){if(user!=='owner')return json({error:'无权限'},403);await probe();return json({ok:true})}
 if(p.action==='start'){const m=uploadMeta(user==='owner'?p:{...p,theme:'library'});if(!m||!celebrationUnlockAllowed(m.theme,m.day,process.env.CELEBRATION_START_DATE)||user==='guest'&&!['music','video','image'].includes(m.kind))return json({error:'请检查素材类型、大小、名称和日期'},400);const id=randomUUID(),key='timebox/media/'+id;const upload=await begin(key,m.mime);try{await scoped(user,sql=>sql`INSERT INTO public.calendar_media(id,kind,title,theme_key,mime,content,unlock_day,published,object_key,byte_size,upload_id,upload_state,original_name,uploader_id) VALUES(${id},${m.kind},${m.title},${m.theme},${m.mime},NULL,${m.day},false,${key},${m.size},${upload},'uploading',${m.name},${user})`)}catch(e){await abort(key,upload).catch(()=>{});throw e}return json({id,...plan(m.size)},201)}
 if(!validId(p.id))return json({error:'无效编号'},400);
 const [row]=await scoped(user,sql=>sql`SELECT object_key,byte_size,upload_id,upload_state FROM public.calendar_media WHERE id=${p.id} AND uploader_id=${user}`);
 if(!row||!row.object_key)return json({error:'素材不存在'},404);
 if(p.action==='finish'&&row.upload_state==='ready')return json({ok:true});
 if(row.upload_state!=='uploading'||!row.upload_id)return json({error:'上传已结束'},409);
 const key=row.object_key,upload=row.upload_id,size=Number(row.byte_size);
 if(p.action==='part'){const n=p.number;if(!Number.isInteger(n)||n<1||n>plan(size).parts)return json({error:'分段编号无效'},400);return json({url:await partUrl(key,upload,n)})}
 if(p.action==='cancel'){try{await abort(key,upload)}catch(e){if(e.name!=='NoSuchUpload')throw e}await scoped(user,sql=>sql`UPDATE public.calendar_media SET upload_state='cancelled',upload_id=NULL WHERE id=${p.id} AND uploader_id=${user} AND upload_state='uploading'`);return json({ok:true})}
 if(p.action==='finish'){let exists=false;try{const h=await head(key);exists=h.ContentLength===size}catch(e){if(e.name!=='NotFound'&&e.name!=='NoSuchKey'&&e.$metadata?.httpStatusCode!==404)throw e}if(!exists){const parts=(await allParts(key,upload)).sort((a,b)=>a.PartNumber-b.PartNumber);if(!checkParts(parts,size))return json({error:'分段不完整或大小不符'},409);await complete(key,upload,parts);const h=await head(key);if(h.ContentLength!==size)throw Error('Size mismatch')}await scoped(user,sql=>sql`UPDATE public.calendar_media SET upload_state='ready',upload_id=NULL WHERE id=${p.id} AND uploader_id=${user} AND upload_state='uploading'`);return json({ok:true})}
 return json({error:'操作无效'},400)
 }catch(e){console.error('R2 operation failed',p?.action,e?.name||'Error');return json({error:'R2 操作失败，请检查连接或 CORS 后重试'},503)}}
