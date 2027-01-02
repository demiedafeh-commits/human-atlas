import {useEffect,useState} from 'react';
import {CACHE} from './offline';
const ASSET=/(?:src|href)="(\/assets\/[^"]+)"/g;
/** True when a newer version is online and has been saved on this phone, ready to open. */
export async function newVersionSaved(){
 const running=Array.from(document.querySelectorAll('script[src],link[href]'),el=>el.getAttribute('src')??el.getAttribute('href'));
 const response=await fetch(`/?update-check=${Date.now()}`,{cache:'no-store'});
 if(!response.ok)return false;
 const html=await response.text(), files=Array.from(html.matchAll(ASSET),m=>m[1]);
 if(!files.length||files.every(file=>running.includes(file)))return false;
 // Save the new files first, so the update also opens if the data goes off.
 const cache=await caches.open(CACHE);
 for(const file of files)if(!await cache.match(file,{ignoreVary:true}))await cache.add(file);
 await cache.put('/',new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
 return true;
}
export function UpdateNotice(){
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  if(!import.meta.env.PROD||!('caches' in window))return;
  const check=()=>{if(document.visibilityState==='visible')newVersionSaved().then(found=>{if(found)setReady(true);}).catch(()=>{});};
  check();
  // An installed app often stays open in the background, so look again when it returns or data comes back.
  document.addEventListener('visibilitychange',check);
  window.addEventListener('online',check);
  return()=>{document.removeEventListener('visibilitychange',check);window.removeEventListener('online',check);};
 },[]);
 if(!ready)return null;
 return <div className="welcome-back update-notice"><section className="welcome glass" role="alertdialog" aria-modal="true" aria-labelledby="update-title" aria-describedby="update-text"><h2 id="update-title">New update available 🎉</h2><p id="update-text">Tap <strong>Update now</strong> and Body Learn will reload with the latest version. Your notes and saved items stay on your phone.</p><button type="button" autoFocus onClick={()=>location.reload()}>Update now</button><button type="button" className="later" onClick={()=>setReady(false)}>Later</button></section></div>;
}
