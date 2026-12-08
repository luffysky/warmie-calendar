import {validDay} from './entry-validation.js';
export const isBirthdayMedia=theme=>typeof theme==='string'&&(theme==='celebration'||theme.startsWith('celebration-'));
export function birthdayMediaReleased(start,day){return validDay(start)&&validDay(day)&&day>=start}
export function birthdayMediaAllowed(user,theme,start,day){return user==='owner'||!isBirthdayMedia(theme)||birthdayMediaReleased(start,day)}
