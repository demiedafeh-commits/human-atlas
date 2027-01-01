import type {Atlas} from './anatomy';
export const CACHE='body-learn-v1';
/** Stores every file the app needs, reporting 0-100. Files already saved are skipped. */
export async function saveForOffline(atlas:Atlas,onProgress:(n:number)=>void){
 await navigator.serviceWorker.ready;
 const cache=await caches.open(CACHE);
 const built=Array.from(document.querySelectorAll<HTMLScriptElement|HTMLLinkElement>('script[src],link[rel="stylesheet"]'),el=>'src' in el?el.src:el.href).filter(u=>u.startsWith(location.origin));
 const zipped=typeof DecompressionStream!=='undefined';
 const urls=['/','/manifest.webmanifest','/favicon.svg','/icon-192.png','/icon-512.png','/models/atlas.json',...built,...atlas.chunks.map(c=>zipped&&c.gzip?c.gzip:c.url)];
 let done=0;
 for(const url of urls){if(!await cache.match(url,{ignoreVary:true}))await cache.add(url);onProgress(Math.round(++done/urls.length*100));}
 // Ask the phone not to clear the saved files when space runs low.
 await navigator.storage?.persist?.().catch(()=>false);
}
