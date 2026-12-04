import lunar from 'lunar-javascript';
const {Solar}=lunar;
export const key=d=>d.toISOString().slice(0,10);
export const parse=s=>new Date(s+'T00:00:00Z');
export const addDays=(d,n)=>new Date(d.getTime()+n*86400000);
export function today(now=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
export function monthDays(y,m){const first=new Date(Date.UTC(y,m-1,1));const start=addDays(first,-((first.getUTCDay()+6)%7));return Array.from({length:42},(_,i)=>addDays(start,i))}
export function weekDays(d){const first=addDays(d,-((d.getUTCDay()+6)%7));return Array.from({length:7},(_,i)=>addDays(first,i))}
export function shiftMonth(d,n){const next=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n,1));const last=new Date(Date.UTC(next.getUTCFullYear(),next.getUTCMonth()+1,0)).getUTCDate();next.setUTCDate(Math.min(d.getUTCDate(),last));return next}
const ranges=[['2027-01-01','2027-01-03','元旦'],['2027-02-05','2027-02-13','春节'],['2027-04-03','2027-04-05','清明节'],['2027-05-01','2027-05-05','劳动节'],['2027-06-09','2027-06-09','端午节'],['2027-09-15','2027-09-15','中秋节'],['2027-10-01','2027-10-07','国庆节']];
const work=new Set(['2027-01-31','2027-02-14','2027-05-08','2027-09-26','2027-10-09']);
export function holiday(s){if(work.has(s))return {status:'班',name:'调休补班'};const r=ranges.find(([a,b])=>s>=a&&s<=b);if(r)return {status:'休',name:r[2]};return {status:'',name:''}}
export function dayInfo(d){const s=Solar.fromYmd(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate());const l=s.getLunar();const h=holiday(key(d));return {lunar:l.getMonthInChinese()+'月'+l.getDayInChinese(),short:l.getDay()===1?l.getMonthInChinese()+'月':l.getDayInChinese(),term:l.getJieQi(),festivals:[...new Set([...s.getFestivals(),...l.getFestivals()])],ganzhi:l.getYearInGanZhi()+'年 '+l.getDayInGanZhi()+'日',animal:l.getYearShengXiao(),yi:l.getDayYi(),ji:l.getDayJi(),...h}}
