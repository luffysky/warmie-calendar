import {validDay} from './entry-validation.js';
export function celebrationActive(start,day){return validDay(start)&&validDay(day)&&day>=start&&day.slice(5)===start.slice(5)}
