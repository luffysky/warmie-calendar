'use client';
import {useEffect,useState,useRef} from 'react';
import Link from 'next/link';
export default function BirthdayLetter({onReplay}){
 const [items,setItems]=useState(null),[opened,setOpened]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[preview,setPreview]=useState(false);
 const dialog=useRef(null),trigger=useRef(null),[retry,setRetry]=useState(0),opening=useRef(false);
 useEffect(()=>{const c=new AbortController();setError('');setItems(null);fetch('/api/birthday-letter',{cache:'no-store',signal:c.signal}).then(async r=>{const j=await r.json();if(!r.ok)throw Error(j.error);setItems(j.items);setPreview(j.preview)}).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>c.abort()},[retry]);
 useEffect(()=>{if(!opened)return;const d=dialog.current;if(!d)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';d.showModal();d.scrollTop=0;return()=>{if(d.open)d.close();document.body.style.overflow=old;trigger.current?.focus()}},[opened]);
 async function open(id,e){if(opening.current)return;opening.current=true;trigger.current=e.currentTarget;setBusy(true);setError('');try{const r=await fetch('/api/birthday-letter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})});const j=await r.json();if(!r.ok)throw Error(j.error);setOpened(j.item)}catch(e){setError(e.message)}finally{opening.current=false;setBusy(false)}}
 return <div className="birthday-letter">
 {preview&&<small>管理员预览 · 不会标记对方已读</small>}
 <div className={'birthday-envelope '+(busy?'envelope-opening':'')} aria-hidden="true"><i/><span>♡</span></div>
 {items===null&&!error?<p>正在寻找来信…</p>:items?.length?items.map(x=><button className="birthday-primary" key={x.id} disabled={busy} onClick={e=>open(x.id,e)}>{busy?'正在打开…':'打开 · '+x.title}</button>):<p>暂时没有已解锁的生日来信。</p>}
 {error&&<><p role="alert">{error}</p><button className="birthday-replay" disabled={busy} onClick={()=>setRetry(v=>v+1)}>重新读取来信</button></>}
 <div><Link prefetch={false} className="birthday-replay" href="/surprises">时光信箱</Link><button className="birthday-replay" onClick={onReplay}>重温仪式</button></div>
 {opened&&<dialog ref={dialog} className="birthday-reading-dialog" aria-labelledby="birthday-letter-title" onCancel={e=>{e.preventDefault();setOpened(null)}}><div className="birthday-reading-shell"><header className="birthday-reading-top"><span>TIMEBOX · 专属来信</span><button type="button" autoFocus onClick={()=>setOpened(null)} aria-label="收起信纸">×</button></header><article className="birthday-paper letter-paper birthday-reading-paper" data-paper={opened.paper_style||'rose'}><div className="section-tag">A LETTER FOR YOU</div><h2 id="birthday-letter-title">{opened.title}</h2><div className="birthday-letter-body">{opened.body}</div><footer className="birthday-letter-ending"><span className="birthday-heart-seal" aria-hidden="true">♡</span><p>生日快乐，暖宝 ♡</p></footer></article><button className="birthday-reading-close" onClick={()=>setOpened(null)}>收起信纸</button></div></dialog>}
 </div>
}
