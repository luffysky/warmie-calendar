'use client';
import {useState,useEffect,useCallback,useRef} from 'react';
import {memoryLabels,memoryActions,memorySummary,validMemoryEvent} from '../lib/pet-memory';
import {projectMemory,sortOps,appendBatch} from '../lib/pet-memory-queue';
import {accountHeader} from '../lib/account-scope';
export function usePetMemory(account){
 const prefix='timebox-pet-memory-v3:'+account+':',legacy='timebox-pet-memory:'+account;
 const [pending,setPending]=useState([]),[items,setItems]=useState([]),[status,setStatus]=useState('正在读取'),[cloudSummary,setCloudSummary]=useState(null);
 const scope=useRef(null),epoch=useRef(null),busy=useRef(false),generation=useRef(0),scheduled=useRef(null),retryAt=useRef(0),controller=useRef(null);
 const read=useCallback(()=>{const rows=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(prefix+'op:'))continue;try{const x=JSON.parse(localStorage.getItem(k));if(x?.opId&&['POST','PATCH','DELETE'].includes(x.method))rows.push(x)}catch{}}return sortOps(rows)},[prefix]);
 const syncLocal=useCallback(()=>{try{const x=read();setPending(x);return x}catch{setStatus('本机存储不可用');return []}},[read]);
 const enqueue=useCallback((method,payload)=>{if(scope.current!==prefix)return false;try{const ops=read(),last=ops[ops.length-1],stored=localStorage.getItem(prefix+'epoch'),e=stored===null?epoch.current:Number(stored);if(e===null){setStatus('请先连接云端初始化回忆');return false}if(method==='POST'&&ops.length>=5000){setStatus('本机待同步记录已满，请先联网同步；旧回忆仍保留');return false}const opId=crypto.randomUUID(),reset=[...ops].reverse().find(x=>x.method==='DELETE'&&x.payload.reset),op={opId,method,payload,epoch:e,afterReset:reset?.opId||null,time:Math.max(Date.now(),(last?.time||0)+1)};localStorage.setItem(prefix+'op:'+opId,JSON.stringify(op));syncLocal();return true}catch{setStatus('本机存储不足，操作未保存');return false}},[prefix,read,syncLocal]);
 const refresh=useCallback(async signal=>{const r=await fetch('/api/pet-memory',{cache:'no-store',signal,headers:{[accountHeader]:account}});if(r.status===403)throw Error('ACCOUNT_CHANGED');if(!r.ok)throw Error();return r.json()},[account]);
 const flush=useCallback(async()=>{if(busy.current||scope.current!==prefix||document.hidden||Date.now()<retryAt.current)return;busy.current=true;const g=generation.current,signal=controller.current?.signal;try{
 const cloud=await refresh(signal);if(g!==generation.current)return;let current=cloud.epoch;epoch.current=current;localStorage.setItem(prefix+'epoch',String(current));setItems(cloud.items||[]);setCloudSummary(cloud.summary||null);
 let discarded=false,changed=false;const queued=read().slice(0,30);
 for(let i=0;i<queued.length;i++){const op=queued[i];if(g!==generation.current)return;const key=prefix+'op:'+op.opId;if(!localStorage.getItem(key))continue;
 let e=op.epoch;
 if(op.afterReset){const receipt=localStorage.getItem(prefix+'reset:'+op.afterReset);if(receipt===null)break;e=Number(receipt)}
 const reset=op.method==='DELETE'&&op.payload.reset===true;
 if(e<0||!reset&&e!==current){if(reset)localStorage.setItem(prefix+'reset:'+op.opId,String(-1));localStorage.removeItem(key);discarded=true;continue}
 const batch=op.method==='POST'?appendBatch(queued,i).filter(x=>localStorage.getItem(prefix+'op:'+x.opId)):[op];
 if(!batch.length)continue;
 const payload=op.method==='POST'?{events:batch.map(x=>x.payload),epoch:e}:{...op.payload,epoch:e,...(reset?{requestId:op.opId}:{})};
 const r=await fetch('/api/pet-memory',{method:op.method,headers:{'Content-Type':'application/json',[accountHeader]:account},body:JSON.stringify(payload),signal});const j=await r.json();if(g!==generation.current)return;
 if(r.status===403)throw Error('ACCOUNT_CHANGED');
 if(r.status===429){retryAt.current=Date.now()+Math.max(60000,(Number(j.retryAfter)||60)*1000);setStatus('云端同步繁忙，待同步记录仍保留');return}
 if(r.status===409){changed=true;current=j.epoch;epoch.current=current;localStorage.setItem(prefix+'epoch',String(current));if(reset)localStorage.setItem(prefix+'reset:'+op.opId,String(-1));localStorage.removeItem(key);discarded=true;continue}
 if(!r.ok)throw Error();changed=true;
 current=j.epoch;epoch.current=current;localStorage.setItem(prefix+'epoch',String(current));if(reset)localStorage.setItem(prefix+'reset:'+op.opId,String(j.resetEpoch));for(const x of batch)localStorage.removeItem(prefix+'op:'+x.opId);if(op.method==='POST')i+=appendBatch(queued,i).length-1;
 }
 const latest=changed?await refresh(signal):cloud;if(g!==generation.current)return;epoch.current=latest.epoch;localStorage.setItem(prefix+'epoch',String(latest.epoch));setItems(latest.items||[]);setCloudSummary(latest.summary||null);setStatus(discarded?'云端回忆已变化，旧世代操作未恢复':'已连接云端');
 }catch(e){if(g===generation.current)setStatus(e.message==='ACCOUNT_CHANGED'?'当前账号已切换，请重新打开页面；本机待同步记录仍保留':'云端暂不可用，待同步记录保存在本机')}finally{busy.current=false;if(g===generation.current)syncLocal()}},[prefix,account,read,refresh,syncLocal]);
 const run=useCallback(()=>{if(navigator.locks?.request)return navigator.locks.request(prefix+'sync',{ifAvailable:true},lock=>lock?flush():undefined).catch(()=>{});return flush()},[prefix,flush]);
 useEffect(()=>{generation.current++;const c=new AbortController();controller.current=c;scope.current=prefix;retryAt.current=0;setItems([]);setCloudSummary(null);epoch.current=null;try{const e=localStorage.getItem(prefix+'epoch');if(e!==null)epoch.current=Number(e);const old=JSON.parse(localStorage.getItem(legacy)||'[]');if(Array.isArray(old)){for(const x of old.filter(validMemoryEvent)){const k=prefix+'op:'+x.id;if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({opId:x.id,method:'POST',payload:x,epoch:0,time:Date.parse(x.created_at)||0}))}localStorage.removeItem(legacy)}}catch{}syncLocal();
 const storage=e=>{if(e.key?.startsWith(prefix))syncLocal()};run();const t=setInterval(run,30000);window.addEventListener('online',run);window.addEventListener('storage',storage);document.addEventListener('visibilitychange',run);return()=>{generation.current++;c.abort();scope.current=null;clearTimeout(scheduled.current);scheduled.current=null;clearInterval(t);window.removeEventListener('online',run);window.removeEventListener('storage',storage);document.removeEventListener('visibilitychange',run)}},[prefix,legacy,syncLocal,run]);
 const record=useCallback(action=>{if(memoryActions.includes(action)&&enqueue('POST',{id:crypto.randomUUID(),action,created_at:new Date().toISOString()})&&!scheduled.current){scheduled.current=setTimeout(()=>{scheduled.current=null;run()},2500)}},[enqueue,run]);
 const mutate=useCallback((method,payload)=>{const ok=enqueue(method,payload);if(ok)run();return ok},[enqueue,run]);
 const all=projectMemory(items,pending);return {record,items:all,pending:pending.length,status,summary:cloudSummary||memorySummary(all),summarySynced:!!cloudSummary,flush:run,mutate};
}
export default function PetMemory({memory}){return <section className="pet-diary"><h3>一起生活的回忆</h3><p role="status">{memory.status} · 待同步 {memory.pending} 条</p><p>{memory.summarySynced?'云端累计记录':'本机可见记录'} {memory.summary.total} 条 · 常做的互动：{memoryLabels[memory.summary.favorite]||'还没有'}</p>{memory.pending>0&&<small>累计统计将在待同步操作完成后更新。</small>}<button className="secondary" onClick={memory.flush}>立即同步</button><button className="secondary" onClick={()=>{if(confirm('清空小猫的互动回忆？不会删除小屋、收藏和名字。'))memory.mutate('DELETE',{reset:true})}}>清空回忆</button>{memory.items.slice(0,200).map(x=><article key={x.id}><small>{new Date(x.created_at).toLocaleString('zh-CN')}</small><p>{memoryLabels[x.action]}</p><label>更改记录<select value={x.action} onChange={e=>memory.mutate('PATCH',{id:x.id,action:e.target.value})}>{memoryActions.map(a=><option key={a} value={a}>{memoryLabels[a]}</option>)}</select></label><button className="secondary" onClick={()=>memory.mutate('DELETE',{id:x.id})}>删除</button></article>)}<small>仅记录虚拟互动类型，不保存聊天、日记正文或金额。</small></section>}
