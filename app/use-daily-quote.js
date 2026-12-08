'use client';
import {useEffect,useState} from 'react';
import {createRefreshCoordinator} from '../lib/refresh-coordinator';
export function useDailyQuote(day,enabled=true){
 const [result,setResult]=useState(null);
 useEffect(()=>{if(!enabled)return;const c=new AbortController();
 const queue=createRefreshCoordinator(async()=>{const r=await fetch('/api/daily-quote?day='+encodeURIComponent(day),{cache:'no-store',signal:c.signal});const j=r.ok?await r.json():null;if(!c.signal.aborted)setResult({day,quote:j?.quote||null})},{minInterval:0});
 let dirty=true;const load=()=>{if(!document.hidden&&dirty){dirty=false;queue.refresh({force:true})}};const invalidate=()=>{dirty=true;load()};
 load();window.addEventListener('timebox-quotes',invalidate);document.addEventListener('visibilitychange',load);return()=>{queue.stop();c.abort();window.removeEventListener('timebox-quotes',invalidate);document.removeEventListener('visibilitychange',load)}
 },[day,enabled]);return result?.day===day?result.quote:null
}
