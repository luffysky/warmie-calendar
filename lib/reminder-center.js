import {validDay} from './entry-validation.js';
import {occurs,occurrence,shiftDay} from './recap-tools.js';
import {anniversaryNext} from './daily-tools.js';
export const reminderLabels={event:'日程',todo:'待办',recurring:'周期日程',subscription:'订阅续费',bill:'账单',repayment:'还款',goal:'存钱目标',anniversary:'纪念日'};
export function reminderItems({entries=[],finance=[],recurring=[],anniversaries=[],day,now='00:00'}){if(!validDay(day))return [];const last=shiftDay(day,7),first=shiftDay(day,-30),out=[];function add(kind,id,p,d,time=''){if(!validDay(d)||d<first||d>last)return;const clock=/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time)?time:'';out.push({id:kind+':'+id+':'+d+':'+clock,kind,title:p.title,day:d,time:clock,status:d<day?'overdue':d===day?(clock&&clock>now?'upcoming':'today'):'upcoming'})}
for(const x of entries){const p=x.payload;if(p.done||x.kind==='goal'&&p.savedFen>=p.amountFen)continue;const due=x.kind==='event'?x.day:p.dueDay||x.day;if(x.kind==='event'&&due<day)continue;if(x.kind==='goal'&&!p.dueDay)continue;add(x.kind,x.id,p,due,due===x.day?p.remindAt||p.time||'':'')}
for(const x of finance){const p=x.payload;if(p.active===false||p.done||x.kind==='repayment'&&p.savedFen>=p.amountFen)continue;add(x.kind,x.id,p,p.dueDay)}
for(const x of recurring)for(let i=0;i<=7;i++){const d=shiftDay(day,i);const p=occurrence(x.payload,d);if(p)add('recurring',x.id,p,d,p.remindAt||p.time||'')}
for(const x of anniversaries){const p=x.payload,a=anniversaryNext(p.date,day,p.yearly);if(a&&a.days>=0)add('anniversary',x.id,p,a.date)}
return out.sort((a,b)=>a.day.localeCompare(b.day)||a.time.localeCompare(b.time)||a.id.localeCompare(b.id))}
export function countRecurring(rows,from,to){let count=0;for(let day=from;day<=to;day=shiftDay(day,1))for(const row of rows)if(occurs(row.payload,day))count++;return count}
