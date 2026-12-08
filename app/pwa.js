'use client';
import {useEffect,useState} from 'react';
let registration;
function ensureWorker(){
 if(!('serviceWorker' in navigator))return;
 // Reuse the browser's existing registration. Navigation already checks for SW updates.
 // A shared promise avoids concurrent register() calls during React remounts.
 if(!registration)registration=navigator.serviceWorker.getRegistration('/').then(r=>r||navigator.serviceWorker.register('/sw.js',{scope:'/'})).catch(()=>{registration=undefined});
 return registration;
}
export default function Pwa(){
 const [prompt,setPrompt]=useState(null);
 useEffect(()=>{
  const start=()=>{ensureWorker()};
  if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
  const capture=e=>{e.preventDefault();setPrompt(e)},installed=()=>setPrompt(null);
  window.addEventListener('beforeinstallprompt',capture);window.addEventListener('appinstalled',installed);
  return()=>{window.removeEventListener('load',start);window.removeEventListener('beforeinstallprompt',capture);window.removeEventListener('appinstalled',installed)};
 },[]);
 if(!prompt)return null;
 return <button className="pwa-install" onClick={async()=>{const p=prompt;setPrompt(null);try{await p.prompt()}catch{}}}>安装 TimeBox</button>
}
