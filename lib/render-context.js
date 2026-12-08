import 'server-only';
import {cache} from 'react';
import {currentUser} from './auth';
import {scoped} from './entries';
import {validLayout} from './widget-layout';

// React cache is scoped to the current server render, not a process cache.
// API handlers and proxy continue to validate the session independently.
export const renderContext=cache(async()=>{
 const user=await currentUser();
 if(!user)return {user:null,layout:null};
 try{
  const [r]=await scoped(user,sql=>sql`SELECT config FROM public.calendar_layouts WHERE user_id=${user}`);
  return {user,layout:validLayout(r?.config)?r.config:null};
 }catch{return {user,layout:null}}
});
