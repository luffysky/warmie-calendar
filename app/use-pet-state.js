'use client';
import {useEffect,useRef,useState} from 'react';
export default function usePetState({account,ready,config,apply}){
 const latest=useRef({config,apply}),[status,setStatus]=useState('正在读取云端');latest.current={config,apply};
 useEffect(()=>{if(!ready)return;let alive=true,busy=false,revision=null,baseline='',conflict=false;const controller=new AbortController();const snapshot=()=>JSON.stringify(latest.current.config);
 async function tick(){if(!alive||busy||conflict||document.hidden)return;busy=true;try{
 if(revision===null){const r=await fetch('/api/pet-state',{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error();const j=await r.json();if(!alive)return;revision=j.revision;if(j.config){baseline=JSON.stringify(j.config);latest.current.apply(j.config);setStatus('已读取云端');return}}
 const sent=snapshot();if(sent===baseline){setStatus('已同步');return}
 const r=await fetch('/api/pet-state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({config:JSON.parse(sent),revision}),signal:controller.signal});const j=await r.json();if(!alive)return;
 if(r.status===409){conflict=true;setStatus('其他设备已更新，请重新打开页面读取云端；本机暂存仍保留');return}
 if(!r.ok)throw Error();revision=j.revision;baseline=sent;setStatus('已同步');
 }catch{if(alive)setStatus('离线或同步失败，本机状态保留')}finally{busy=false}}
 tick();const timer=setInterval(tick,30000);window.addEventListener('online',tick);return()=>{alive=false;controller.abort();clearInterval(timer);window.removeEventListener('online',tick)}
 },[account,ready]);return status
}
