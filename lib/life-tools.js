import {validDay} from './entry-validation.js';
import {categories} from './life-metadata.js';
export const tools=[
{id:'subscription',name:'订阅管理',icon:'↻',desc:'续费日期与每月订阅成本'},
{id:'bill',name:'账单管理',icon:'▤',desc:'缴费期限与完成状态'},
{id:'budget',name:'预算管理',icon:'¥',desc:'按月及分类追踪实际支出'},
{id:'repayment',name:'还款计划',icon:'↘',desc:'欠款余额与还款进度'},
{id:'wishlist',name:'愿望清单',icon:'☆',desc:'目标价格与购买计划'}];
export const cycles=['monthly','quarterly','yearly'];
export const money=n=>'¥'+(Number(n||0)/100).toFixed(2);
export const toFen=s=>/^\d+(\.\d{1,2})?$/.test(String(s))?Math.round(Number(s)*100):NaN;
const amount=n=>Number.isSafeInteger(n)&&n>=0&&n<=100000000000;
export function validMonth(s){return typeof s==='string'&&validDay(s+'-01')}
export function validateTool(kind,p){if(!tools.some(x=>x.id===kind)||!p||typeof p.title!=='string'||!p.title.trim()||p.title.length>160||typeof(p.note??'')!=='string'||(p.note??'').length>3000||!amount(p.amountFen)||p.amountFen===0)return null;const out={title:p.title.trim(),note:p.note??'',amountFen:p.amountFen};if(kind==='budget'){if(!validMonth(p.month)||!['all','未分类',...categories.expense].includes(p.category))return null;return {...out,month:p.month,category:p.category}}if(kind==='subscription'||kind==='bill'||kind==='repayment'){if(!validDay(p.dueDay))return null;out.dueDay=p.dueDay}if(kind==='subscription'){if(!cycles.includes(p.cycle))return null;out.cycle=p.cycle;out.active=p.active!==false;if(!Number.isInteger(p.anchor)||p.anchor<1||p.anchor>31)return null;out.anchor=p.anchor}if(kind==='bill'||kind==='wishlist')out.done=p.done===true;if(kind==='bill'&&p.cycle&&p.cycle!=='once'){if(!cycles.includes(p.cycle)||!Number.isInteger(p.anchor)||p.anchor<1||p.anchor>31)return null;out.cycle=p.cycle;out.anchor=p.anchor}if(kind==='repayment'&&p.installmentFen){if(!amount(p.installmentFen)||p.installmentFen>p.amountFen||!Number.isInteger(p.anchor)||p.anchor<1||p.anchor>31)return null;out.installmentFen=p.installmentFen;out.anchor=p.anchor}if(kind==='repayment'||kind==='wishlist'){if(!amount(p.savedFen)||p.savedFen>p.amountFen)return null;out.savedFen=p.savedFen}return out}
export function nextDue(day,cycle,anchor){if(!validDay(day)||!cycles.includes(cycle))return null;const d=new Date(day+'T00:00:00Z');const next=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+({monthly:1,quarterly:3,yearly:12}[cycle]),1));const last=new Date(Date.UTC(next.getUTCFullYear(),next.getUTCMonth()+1,0)).getUTCDate();next.setUTCDate(Math.min(last,anchor||d.getUTCDate()));return next.toISOString().slice(0,10)}
export function spentFor(rows,category){return rows.filter(x=>category==='all'||x.category===category).reduce((s,x)=>s+Number(x.fen||0),0)}

export function installmentPlan(p,max=60){if(!p.installmentFen||!p.dueDay)return [];let left=Math.max(0,p.amountFen-p.savedFen),day=p.dueDay;const result=[];while(left>0&&result.length<max&&validDay(day)){const fen=Math.min(left,p.installmentFen);result.push({day,fen});left-=fen;day=nextDue(day,'monthly',p.anchor)}return result}
