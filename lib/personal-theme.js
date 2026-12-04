export const defaultPalette={background:'#241c30',surface:'#48334f',field:'#2d2238',accent:'#d9a5c5',radius:24};
export const presetPalettes={violet:defaultPalette,sakura:{background:'#412a3f',surface:'#69455d',field:'#412e40',accent:'#efbed3',radius:24},ocean:{background:'#14283f',surface:'#30465b',field:'#1c2f45',accent:'#9bd7db',radius:24},forest:{background:'#233b33',surface:'#3b5148',field:'#293e36',accent:'#d4c3a2',radius:24}};
const hex=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
export function validPalette(x){return !!x&&Object.keys(x).every(k=>Object.hasOwn(defaultPalette,k))&&['background','surface','field','accent'].every(k=>hex(x[k]))&&Number.isInteger(x.radius)&&x.radius>=8&&x.radius<=32}
const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
const color=a=>'#'+a.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');
const blend=(a,b,t)=>color(rgb(a).map((x,i)=>x*(1-t)+rgb(b)[i]*t));
export function luminance(x){return rgb(x).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0)}
export const contrast=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
function darken(x){let a=x;for(let i=0;i<16&&contrast(a,'#f2e5ed')<6;i++)a=blend(a,'#17101e',.15);return a}
function accent(x){let a=x;for(let i=0;i<16&&contrast(a,'#241c30')<5;i++)a=blend(a,'#f5e5f0',.18);return a}
export function resolvedPalette(a){if(a?.theme==='custom')return validPalette(a.palette)?a.palette:defaultPalette;return presetPalettes[a?.theme]||null}
export function themeVars(a){const p=resolvedPalette(a);if(!p)return {};const bg=darken(p.background),surface=darken(p.surface),field=darken(p.field),ac=accent(p.accent);return {'--tb-bg':bg,'--tb-surface':surface,'--tb-field':field,'--tb-border':blend(surface,ac,.48),'--tb-text':'#f2e5ed','--tb-muted':'#e0c9dc','--tb-placeholder':'#c1a9c0','--tb-rose':ac,'--tb-lavender':blend(ac,'#c4a5e8',.5),'--tb-radius':p.radius+'px','--tb-accent-ink':'#241c30','--tb-personal-bg2':blend(bg,surface,.45),'--tb-personal-accent2':blend(ac,'#c4a5e8',.35)}}
