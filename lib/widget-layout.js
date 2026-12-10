import {recapTools} from './recap-tools.js';
import {dailyTools} from './daily-tools.js';
import {tools as lifeTools} from './life-tools.js';
import {validPalette} from './personal-theme.js';
import {sceneCatalog} from './scene-catalog.js';
export const modules=[...recapTools.map(t=>[t.id,t.name,6,7]),...dailyTools.map(t=>[t.id,t.name,6,7]),...lifeTools.map(t=>[t.id,t.name,6,7]),
 ['hero','小妍主场景',12,7],['calendar','时光日历',12,7],['music','音乐播放器',6,6],['video','视频播放器',6,6],['shortcuts','生活快捷入口',12,3],['life','生活手账',12,8],['event','日程',6,7],['todo','待办清单',6,7],['journal','私人日记',6,7],['mood','心情记录',6,7],['habit','习惯追踪',6,7],['finance','收支记账',6,7],['goal','存钱计划',6,7],['upload','媒体上传',12,8],['stats','生活统计',6,2],['surprise','时光信箱',6,2],['collection','收藏馆',6,2],['appearance','主题与背景',6,6],['savings','暴富计划',6,6],['streak','习惯连续打卡',6,6],['reminders','时光提醒',6,5]];
export const cols={desktop:12,tablet:8,mobile:1};
export const packages=[...sceneCatalog,...recapTools.map(t=>({id:t.id,name:t.name,desc:t.desc,group:'小工具',widget:t.id})),...dailyTools.map(t=>({id:t.id,name:t.name,desc:t.desc,group:'小工具',widget:t.id})),...lifeTools.map(t=>({id:t.id,name:t.name,desc:t.desc,group:'小工具',widget:t.id})),
 {id:'music',name:'音乐时光',group:'播放器',desc:'唱片、歌单与播放控制',widget:'music'},
 {id:'video',name:'私人影院',group:'播放器',desc:'视频播放、倍速、全屏',widget:'video'},
 {id:'life-tools',name:'生活工具箱',group:'小工具',desc:'独立日程、待办、日记、心情、习惯、记账、目标',widgets:['event','todo','journal','mood','habit','finance','goal']},
 {id:'savings',name:'暴富计划',group:'小工具',desc:'跨日期存钱目标与累积进度',widget:'savings'},
 {id:'streak',name:'习惯连续打卡',group:'小工具',desc:'连续天数和每日打卡',widget:'streak'},
 {id:'reminders',name:'时光提醒',group:'小工具',desc:'网页开启时提醒今日安排',widget:'reminders'},
 {id:'media',name:'媒体工作台',group:'小工具',desc:'上传、收藏与分享',widgets:['upload','collection']},
 {id:'links',name:'时光助手',group:'小工具',desc:'统计与时光信箱',widgets:['stats','surprise']},
 {id:'studio',name:'外观工作室',group:'外观',desc:'选择背景、主题与粒子',widget:'appearance'},
 {id:'custom-theme',name:'自定义主题',group:'主题',desc:'调色、卡片圆角及实时预览',theme:'custom'},
 {id:'sakura',name:'樱花奶油',group:'主题',desc:'粉樱与暖白',theme:'sakura',colors:['#f9e4e9','#eed8e8','#a7658a']},
 {id:'violet',name:'紫夜星河',group:'主题',desc:'深紫与香槟金',theme:'violet',colors:['#221b35','#48324e','#e0b78f']},
 {id:'ocean',name:'月光海洋',group:'主题',desc:'静谧蓝与薄荷',theme:'ocean',colors:['#14283f','#315468','#9bd7db']},
 {id:'forest',name:'森林茶屋',group:'主题',desc:'森林绿与奶茶',theme:'forest',colors:['#233b33','#465f4f','#d4c3a2']},
 ...[['aurora','极光'],['sunset','落日'],['moon','月夜'],['forest','森林']].map(([id,name])=>({id:'bg-'+id,name,group:'背景',desc:'可独立套用的渐层背景',background:id})),
 ...[['stars','星光'],['petals','花瓣'],['snow','飘雪'],['rain','细雨'],['hearts','爱心'],['bubbles','泡泡']].map(([id,name])=>({id:'particle-'+id,name,group:'粒子',desc:'可调节密度的独立动画层',particle:id}))
];
const core=['hero','calendar','shortcuts','life'];
const initialIds=['hero','calendar','music','video','shortcuts','life'];
export const defaultAppearance={theme:'auto',particle:'stars',density:1,background:null,backgroundPreset:'none'};
export const defaults=()=>({enabled:[...initialIds],installed:['music','video','particle-stars'],appearance:{...defaultAppearance},desktop:flow(initialIds,12),tablet:flow(initialIds,8),mobile:flow(initialIds,1)});
export function allowedWidgets(installed){return [...new Set([...core,...packages.filter(p=>installed.includes(p.id)).flatMap(p=>p.widgets||[p.widget].filter(Boolean))])]}
export function flow(ids,columns){let x=0,y=0,h=0;return ids.map(id=>{const d=modules.find(m=>m[0]===id);const w=columns===1?1:Math.min(columns,Math.max(3,Math.round(d[2]*columns/12)));const ht=d[3];if(x+w>columns){y+=h;x=0;h=0}const item={id,x,y,w,h:ht};x+=w;h=Math.max(h,ht);return item})}
export function overlap(a,b){return a.id!==b.id&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
export function move(items,id,patch,columns){const src=items.find(x=>x.id===id);if(!src)return items;const t={...src,...patch};t.w=Math.max(columns===1?1:3,Math.min(columns,t.w));t.h=Math.max(2,Math.min(20,t.h));t.x=Math.max(0,Math.min(columns-t.w,t.x));t.y=Math.max(0,Math.min(300,t.y));const placed=[t];for(const a of items.filter(x=>x.id!==id).sort((a,b)=>a.y-b.y||a.x-b.x)){const b={...a};while(placed.some(p=>overlap(p,b)))b.y=Math.max(...placed.filter(p=>overlap(p,b)).map(p=>p.y+p.h));placed.push(b)}return placed.sort((a,b)=>a.y-b.y||a.x-b.x)}
export function compact(items){const placed=[];for(const a of [...items].sort((a,b)=>a.y-b.y||a.x-b.x)){const b={...a};while(b.y>0&&!placed.some(p=>overlap(p,{...b,y:b.y-1})))b.y--;placed.push(b)}return placed}
export function toggle(config,id){if(!allowedWidgets(config.installed).includes(id))return config;const enabled=config.enabled.includes(id)?config.enabled.filter(x=>x!==id):[...config.enabled,id];const result={...config,enabled};for(const [bp,c] of Object.entries(cols)){let items=config[bp].filter(x=>enabled.includes(x.id));if(enabled.includes(id)&&!items.some(x=>x.id===id)){const t=flow([id],c)[0];t.y=items.reduce((n,x)=>Math.max(n,x.y+x.h),0);items=[...items,t]}result[bp]=enabled.includes(id)?items:compact(items)}return result}
export function install(config,id){const p=packages.find(x=>x.id===id);if(!p||config.installed.includes(id))return config;let c={...config,installed:[...config.installed,id]};if(p.widget&&!c.enabled.includes(p.widget))c=toggle(c,p.widget);return c}
export function uninstall(config,id){const p=packages.find(x=>x.id===id);if(!p)return config;let c=config;for(const w of p.widgets||[p.widget].filter(Boolean))if(c.enabled.includes(w))c=toggle(c,w);const appearance={...c.appearance};if(p.theme===appearance.theme)appearance.theme='auto';if(p.particle===appearance.particle)appearance.particle='off';if(p.background===appearance.backgroundPreset)appearance.backgroundPreset='none';return {...c,appearance,installed:c.installed.filter(x=>x!==id)}}
export function validLayout(c){if(!c||!Array.isArray(c.installed)||new Set(c.installed).size!==c.installed.length||c.installed.some(id=>!packages.some(p=>p.id===id))||!Array.isArray(c.enabled)||new Set(c.enabled).size!==c.enabled.length||c.enabled.some(id=>!allowedWidgets(c.installed).includes(id)))return false;const a=c.appearance;if(!a||(a.palette!==undefined&&!validPalette(a.palette))||!['auto',...packages.filter(p=>p.theme&&c.installed.includes(p.id)).map(p=>p.theme)].includes(a.theme)||!['off',...packages.filter(p=>p.particle&&c.installed.includes(p.id)).map(p=>p.particle)].includes(a.particle)||!['none',...packages.filter(p=>p.background&&c.installed.includes(p.id)).map(p=>p.background)].includes(a.backgroundPreset??'none')||typeof a.density!=='number'||!Number.isFinite(a.density)||a.density<.25||a.density>2||!(a.background===null||typeof a.background==='string'&&/^[a-f0-9-]{36}$/i.test(a.background)))return false;for(const [bp,n] of Object.entries(cols)){const items=c[bp];if(!Array.isArray(items)||items.length!==c.enabled.length||new Set(items.map(x=>x?.id)).size!==items.length)return false;for(const x of items){if(!x||!c.enabled.includes(x.id)||![x.x,x.y,x.w,x.h].every(Number.isInteger)||x.x<0||x.y<0||x.y>600||x.w<(n===1?1:3)||x.x+x.w>n||x.h<2||x.h>20||items.some(b=>overlap(x,b)))return false}}return true}
