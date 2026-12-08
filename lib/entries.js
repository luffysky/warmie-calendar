import 'server-only';
import {businessDatabase} from './business-db';
export async function scoped(user, operation) {
  if(!['owner','guest'].includes(user)) throw new Error('Unauthorized');
  const sql=businessDatabase();
  const result=await sql.transaction([
    sql`SET LOCAL ROLE calendar_entry_runtime`,
    sql`SELECT set_config('app.calendar_user',${user},true)`,
    operation(sql)
  ]);
  return result[2];
}
export function listEntries(user,day) {return scoped(user,sql=>sql`SELECT id,day::text,kind,payload,created_at FROM public.calendar_entries WHERE user_id=${user} AND day=${day} ORDER BY created_at DESC LIMIT 200`)}
export function addEntry(user,day,kind,payload) {return scoped(user,sql=>sql`INSERT INTO public.calendar_entries(user_id,day,kind,payload) VALUES (${user},${day},${kind},${JSON.stringify(payload)}::jsonb) RETURNING id,day::text,kind,payload,created_at`)}
export function editEntry(user,id,payload) {return scoped(user,sql=>sql`UPDATE public.calendar_entries SET payload=${JSON.stringify(payload)}::jsonb WHERE id=${id} AND user_id=${user} RETURNING id,day::text,kind,payload,created_at`)}
export function removeEntry(user,id) {return scoped(user,sql=>sql`DELETE FROM public.calendar_entries WHERE id=${id} AND user_id=${user} RETURNING id`)}
