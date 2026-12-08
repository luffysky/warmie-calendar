'use client';
import {useEffect,useRef,useState} from 'react';
import {mergePetState} from '../lib/pet-state-merge';
import {accountHeader} from '../lib/account-scope';
export default function usePetState({account,ready,config,apply}){
 const latest=useRef({config,apply}),[status,setStatus]=useState('正在读取云端');latest.current={config,apply};
 useEffect(()=>{if(!ready)return;let alive=true,busy=false,revision=null,baseline=null;const controller=new AbortController();const snapshot=()=>JSON.parse(JSON.stringify(latest.current.config));const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 function adopt(c){latest.current.config=c;latest.current.apply(c)}
 async function tick(){if(!alive||busy||document.hidden)return;busy=true;try{
 const r=await fetch('/api/pet-state',{cache:'no-store',signal:controller.signal,headers:{[accountHeader]:account}});if(r.status===403)throw Error('ACCOUNT_CHANGED');if(!r.ok)throw Error();const remote=await r.json();if(!alive)return;
 if(revision===null){revision=remote.revision;baseline=remote.config;if(baseline){adopt(baseline);setStatus('已读取云端');return}}
 else if(remote.revision!==revision&&remote.config){const merged=baseline?mergePetState(baseline,snapshot(),remote.config):{config:remote.config,conflicts:[]};baseline=remote.config;revision=remote.revision;adopt(merged.config);setStatus(merged.conflicts.length?'同一字段冲突，已采用云端值':'已合并其他设备状态')}
 const sent=snapshot();if(equal(sent,baseline))return;
 const w=await fetch('/api/pet-state',{method:'PUT',headers:{'Content-Type':'application/json',[accountHeader]:account},body:JSON.stringify({config:sent,revision}),signal:controller.signal});const j=await w.json();if(!alive)return;
 if(w.status===403)throw Error('ACCOUNT_CHANGED');if(w.status===409){setStatus('其他设备正在更新，下次自动合并');return}if(!w.ok)throw Error();revision=j.revision;baseline=j.config;setStatus('已同步');
 }catch(e){if(alive)setStatus(e.message==='ACCOUNT_CHANGED'?'当前账号已切换，请重新打开页面':'离线或同步失败，本机状态保留')}finally{busy=false}}
 tick();const timer=setInterval(tick,30000);window.addEventListener('online',tick);document.addEventListener('visibilitychange',tick);return()=>{alive=false;controller.abort();clearInterval(timer);window.removeEventListener('online',tick);document.removeEventListener('visibilitychange',tick)}
 },[account,ready]);return status
}
