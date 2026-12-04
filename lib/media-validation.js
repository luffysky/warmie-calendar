import {validDay} from './entry-validation.js';
export const mediaKinds=['character','wallpaper','scene','music'];
export const mimeTypes=['image/png','image/jpeg','image/webp','audio/mpeg','audio/ogg','audio/wav'];
export const maxMedia=3000000;
export function validMediaMeta({kind,title,theme,day,mime,size}){return mediaKinds.includes(kind)&&typeof title==='string'&&title.trim().length>0&&title.length<=100&&typeof theme==='string'&&/^[\p{L}\p{N}_-]{1,64}$/u.test(theme)&&validDay(day)&&mimeTypes.includes(mime)&&(kind==='music'?mime.startsWith('audio/'):mime.startsWith('image/'))&&Number.isInteger(size)&&size>0&&size<=maxMedia}
export function validMagic(mime,b){const s=(start,end)=>String.fromCharCode(...b.subarray(start,end));if(mime==='image/png')return b.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v);if(mime==='image/jpeg')return b.length>3&&b[0]===255&&b[1]===216&&b[2]===255;if(mime==='image/webp')return s(0,4)==='RIFF'&&s(8,12)==='WEBP';if(mime==='audio/wav')return s(0,4)==='RIFF'&&s(8,12)==='WAVE';if(mime==='audio/ogg')return s(0,4)==='OggS';if(mime==='audio/mpeg')return s(0,3)==='ID3'||(b.length>2&&b[0]===255&&(b[1]&224)===224);return false}
export function selectScene(rows,keys){for(const k of keys){const found=rows.find(x=>x.kind==='scene'&&x.theme_key===k);if(found)return found}return null}
