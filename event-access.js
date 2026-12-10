'use strict';
// M06.3: visitor guidance only; no telemetry or photo uploads.
const EventAccess=(()=>{
 const URL_HOME='https://chi0116.github.io/mobile-ar-photo-booth/';
 const KEY='photo-booth-guide-v1';
 function browser(ua=''){if(/FBAN|FBAV|Instagram|Line\/|MicroMessenger|TikTok|BytedanceWebview|Snapchat|WhatsApp|; wv\)/i.test(ua))return 'embedded';return 'unknown';}
 function cameraError(e,secure=true){
  const n=e?.name;
  if(!secure||e?.message==='SECURE')return {title:'未能使用相機',text:'請用 HTTPS 網址，在 Safari（iPhone）或 Chrome（Android）開啟。亦可選擇本機相片。'};
  if(['NotAllowedError','PermissionDeniedError','SecurityError'].includes(n))return {title:'相機權限未開啟',text:'請在瀏覽器網址列的網站設定允許相機，再按「開啟相機」。iPhone 可檢查 Safari 網站設定及系統相機權限；Android 可檢查 Chrome 網站設定及系統 App 權限。若使用 App 內置瀏覽器，請改用 Safari／Chrome。'};
  if(['NotFoundError','DevicesNotFoundError','OverconstrainedError'].includes(n))return {title:'未找到合適相機',text:'請確認裝置有可用相機，或使用「選擇相片」繼續。'};
  if(['NotReadableError','TrackStartError','AbortError'].includes(n))return {title:'相機暫時未能啟動',text:'請關閉其他使用相機的 App，再試一次；亦可選擇本機相片。'};
  return {title:'未能開啟相機',text:'請確認相機權限、改用 Safari／Chrome，再試一次，或選擇本機相片。'};
 }
 function seen(storage){try{return storage.getItem(KEY)==='1';}catch(_){return false;}}
 function mark(storage){try{storage.setItem(KEY,'1');}catch(_){}}
 function deadline(p,ms=12000,schedule=setTimeout,cancel=clearTimeout){
  return new Promise((resolve,reject)=>{const id=schedule(()=>reject(Error('Load timeout')),ms);Promise.resolve(p).then(v=>{cancel(id);resolve(v);},e=>{cancel(id);reject(e);});});
 }
 async function fetchConfig(fetcher,ms=12000){const c=typeof AbortController==='function'?new AbortController():null;
  try{return await deadline((async()=>{const r=await fetcher('./config.json',{cache:'no-cache',...(c?{signal:c.signal}:{})});if(!r.ok)throw Error('Config unavailable');return await r.json();})(),ms);}
  finally{c?.abort();}
 }
 return {URL_HOME,KEY,browser,cameraError,seen,mark,deadline,fetchConfig};
})();
