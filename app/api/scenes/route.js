import {currentUser} from '../../../lib/auth';
import {scoped} from '../../../lib/entries';
import {validDay} from '../../../lib/entry-validation';
import {dayInfo,parse,today} from '../../../lib/calendar';
import {stagedKeys,validBirthdayStage} from '../../../lib/birthday-stages';
import {sceneKeys} from '../../../lib/scene-keys';
import {selectWorld} from '../../../lib/world-selection';
import {dateTheme} from '../../../lib/theme';
import {celebrationActive} from '../../../lib/celebration-date';
export const dynamic='force-dynamic';
const json=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'private, no-store'}});
export async function GET(req){const user=await currentUser();if(!user)return json({error:'未登录'},401);const q=new URL(req.url).searchParams,day=q.get('day');if(!validDay(day))return json({error:'无效日期'},400);
 const actual=today(),preview=user==='owner'&&q.get('preview')==='1',celebrate=preview||day===actual&&celebrationActive(process.env.CELEBRATION_START_DATE,actual);
 const info=dayInfo(parse(day)),theme=dateTheme(day,info),keys=stagedKeys(sceneKeys(day,info,theme,celebrate),q.get('stage'),celebrate);
 if(q.has('stage')&&(!celebrate||!validBirthdayStage(q.get('stage'))))return json({error:'场景尚未开放'},404);
 try{const rows=await scoped(user,sql=>sql`SELECT id,kind,title,theme_key,mime,created_at FROM (SELECT id,kind,title,theme_key,mime,created_at,row_number() OVER(PARTITION BY theme_key,kind ORDER BY created_at DESC,id DESC) AS rn FROM public.calendar_media WHERE upload_state='ready' AND (published AND unlock_day<=(now() AT TIME ZONE 'Asia/Shanghai')::date OR ${preview} AND (theme_key='celebration' OR theme_key LIKE 'celebration-%')) AND theme_key=ANY(${keys}::text[]) AND ((theme_key<>'celebration' AND theme_key NOT LIKE 'celebration-%') OR ${celebrate}) AND kind IN ('scene','wallpaper','character','music','video') AND (kind<>'video' OR mime IN ('video/mp4','video/webm','video/ogg'))) ranked WHERE rn<=2 ORDER BY array_position(${keys}::text[],theme_key),CASE kind WHEN 'video' THEN 0 WHEN 'scene' THEN 1 WHEN 'wallpaper' THEN 2 WHEN 'character' THEN 3 ELSE 4 END,created_at DESC LIMIT 80`);return json(selectWorld(rows,keys))}catch{return json({error:'场景读取失败'},503)}
}
