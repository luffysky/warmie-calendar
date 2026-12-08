import {validDay,validId} from './entry-validation.js';
export const insightKinds=['goal','habit','reminder'];
export const insightPageSize=250;
export function insightCursor(q){const day=q.get('afterDay'),at=q.get('afterAt'),id=q.get('afterId');if(day===null&&at===null&&id===null)return null;if(!validDay(day)||!validId(id)||typeof at!=='string'||!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d\.\d{6}Z$/.test(at)||!validDay(at.slice(0,10)))return false;return {day,at,id}}
