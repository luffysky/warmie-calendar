export function celebrationActive(start,day){return typeof start==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(start)&&typeof day==='string'&&day>=start&&day.slice(5)===start.slice(5)}
