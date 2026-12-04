'use client';
import {createContext,useContext,useState,useEffect,useLayoutEffect,useCallback,useRef} from 'react';
import dynamic from 'next/dynamic';
import {usePathname} from 'next/navigation';
const Player=dynamic(()=>import('./player'),{ssr:false});
const MusicContext=createContext(null);
export function MusicSlot(){const ctx=useContext(MusicContext),ref=useRef(null);useLayoutEffect(()=>{if(!ctx?.attach||!ref.current)return;return ctx.attach(ref.current)},[ctx?.attach]);return <div className="music-widget-slot" ref={ref}/>}
export default function MusicHost({children}){const [slot,setSlot]=useState(null),[started,setStarted]=useState(false),[open,setOpen]=useState(false),[status,setStatus]=useState(null),[float,setFloat]=useState(null);const pathname=usePathname(),activeRef=useRef(null);const attach=useCallback(node=>{activeRef.current=node;setStarted(true);setSlot(node);return()=>{if(activeRef.current===node){activeRef.current=null;setSlot(null)}}},[]);const report=useCallback(s=>setStatus(s),[]);const floatRef=useCallback(node=>setFloat(node),[]);useEffect(()=>{setOpen(false)},[pathname]);const target=slot||((open&&!slot)?float:null);
return <MusicContext.Provider value={{attach}}>{children}{started&&<Player kind="music" persistent controlTarget={target} onStatus={report}/>}
{started&&!slot&&status?.id&&<aside className="floating-music" aria-label="迷你音乐播放器"><div className="floating-music-top"><span className={'mini-record '+(status.playing?'spinning':'')}>♪</span><button className="mini-title" onClick={()=>setOpen(v=>!v)} aria-expanded={open}><b>{status.title}</b><small>{status.playing?'正在播放':'已暂停'}</small></button><button aria-label="上一首" onClick={status.prev}>⏮</button><button aria-label={status.playing?'暂停':'播放'} onClick={status.play}>{status.playing?'Ⅱ':'▶'}</button><button aria-label="下一首" onClick={status.next}>⏭</button><button aria-label={open?'收起播放器':'展开播放器'} onClick={()=>setOpen(v=>!v)}>{open?'×':'⌃'}</button></div><div className="mini-progress"><i style={{width:(status.duration?Math.min(100,100*status.at/status.duration):0)+'%'}}/></div>{open&&<div className="floating-music-full" ref={floatRef}/>}</aside>}</MusicContext.Provider>
}
