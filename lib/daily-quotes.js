export const quoteGoal=36500;
const epoch=Date.UTC(2026,11,5),ms=86400000;
export function quoteIndex(day){const t=Date.parse(day+'T00:00:00Z');if(!Number.isFinite(t))return -1;const n=Math.floor((t-epoch)/ms);return n>=0&&n<quoteGoal?n:-1}
export function normalizedQuote(s){return s.normalize('NFKC').replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase()}
export const quoteCategories=['生活','工作','财富','幽默','关怀','成长','猫咪','美食','旅行','四季','节日','梦想','阅读','健康','友情','自然','创意','日常'];
