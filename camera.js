'use strict';
const CONFIG={"eventName":"AR PHOTO BOOTH","tagline":"為此刻留下一張回憶","frameUrl":"assets/frame.png","defaultCamera":"user","captionMode":"C","captions":["留住此刻的美好","讓今天成為珍貴的回憶","綻放屬於自己的光芒"],"defaultCaption":"留住此刻的美好","captionColor":"#ffffff","captionFontSize":48,"captionY":1830};
const $=id=>document.getElementById(id), W=1080,H=1920;
const video=$('video'), demo=$('demo'), frame=$('frame'), preview=$('preview'), status=$('status');
let stream=null,facing='user',mirrored=false,source='demo',photoURL=null,photoFile=null,frameImage=null,busy=false;
function say(s){status.textContent=s;}
function cover(ctx,img,w,h,mirror=false){const iw=img.videoWidth||img.naturalWidth||img.width, ih=img.videoHeight||img.naturalHeight||img.height;const k=Math.max(w/iw,h/ih);ctx.save();if(mirror){ctx.translate(w,0);ctx.scale(-1,1);}ctx.drawImage(img,(w-iw*k)/2,(h-ih*k)/2,iw*k,ih*k);ctx.restore();}
function sample(){const c=demo.getContext('2d');let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#a4c7cf');g.addColorStop(.55,'#e6d5bb');g.addColorStop(1,'#b7a58d');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#edf0df';c.fillRect(680,240,400,1000);c.strokeStyle='#a1b1ad';c.lineWidth=18;c.beginPath();c.moveTo(870,240);c.lineTo(870,1240);c.moveTo(680,680);c.lineTo(1080,680);c.stroke();c.fillStyle='#c4b69d';c.beginPath();c.moveTo(0,1450);c.quadraticCurveTo(520,1250,1080,1420);c.lineTo(1080,H);c.lineTo(0,H);c.fill();function ellipse(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();}ellipse(540,840,198,256,'#493e3a');c.fillStyle='#829a95';c.beginPath();c.moveTo(200,1640);c.lineTo(200,1400);c.quadraticCurveTo(200,1200,440,1195);c.lineTo(640,1195);c.quadraticCurveTo(880,1200,880,1400);c.lineTo(880,1640);c.fill();c.fillStyle='#d7a88b';c.fillRect(477,1060,126,190);ellipse(540,900,160,210,'#e8b99b');c.fillStyle='#493e3a';c.beginPath();c.moveTo(380,850);c.quadraticCurveTo(355,625,585,686);c.quadraticCurveTo(725,720,710,885);c.quadraticCurveTo(630,830,610,765);c.quadraticCurveTo(470,900,380,850);c.fill();ellipse(485,909,12,14,'#51423f');ellipse(595,909,12,14,'#51423f');c.beginPath();c.moveTo(508,1000);c.quadraticCurveTo(540,1030,572,1000);c.strokeStyle='#9f655c';c.lineWidth=10;c.lineCap='round';c.stroke();}
let activeCaption='';
function normalizeCaption(s){return Array.from(String(s||'').replace(/[\r\n]+/g,' ').trim()).slice(0,40).join('');}
function randomCaption(){const other=CONFIG.captions.filter(s=>s!==activeCaption);const list=other.length?other:CONFIG.captions;activeCaption=list[Math.floor(Math.random()*list.length)]||'';}
function setupCaptions(){
  const mode=CONFIG.captionMode, select=$('caption-select'), input=$('caption-custom');
  select.replaceChildren();
  CONFIG.captions.forEach(s=>{const opt=document.createElement('option');opt.value=s;opt.textContent=s;select.appendChild(opt);});
  activeCaption=mode==='A'?CONFIG.defaultCaption:(CONFIG.defaultCaption||CONFIG.captions[0]||'');
  if(mode==='C'&&!CONFIG.captions.includes(activeCaption))activeCaption=CONFIG.captions[0]||'';
  if(mode==='B')randomCaption();
  select.value=activeCaption; input.value=activeCaption;
  $('caption-choice').hidden=mode!=='C';$('caption-custom-panel').hidden=mode!=='D';$('caption-random').hidden=mode!=='B';$('caption-panel').hidden=mode==='A';
  select.onchange=()=>{if(busy)return;activeCaption=select.value;renderFrame();};
  input.oninput=()=>{if(busy)return;activeCaption=normalizeCaption(input.value);renderFrame();};
  $('caption-random').onclick=()=>{if(busy)return;randomCaption();renderFrame();};
}
function drawFrame(c){
  c.save();
  if(frameImage)c.drawImage(frameImage,0,0,W,H);
  else {c.fillStyle='#f1d9d1';c.fillRect(0,0,W,14);c.fillRect(0,H-14,W,14);c.fillRect(0,0,14,H);c.fillRect(W-14,0,14,H);}
  if(activeCaption){
    c.textAlign='center';c.textBaseline='middle';c.font='600 '+CONFIG.captionFontSize+'px system-ui, "PingFang TC", "Microsoft JhengHei", sans-serif';
    c.lineJoin='round';c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.7)';c.fillStyle=CONFIG.captionColor;
    c.strokeText(activeCaption,W/2,CONFIG.captionY,W-112);c.fillText(activeCaption,W/2,CONFIG.captionY,W-112);
  }
  c.restore();
}
function renderFrame(){const c=frame.getContext('2d');c.clearRect(0,0,W,H);drawFrame(c);}
function stopCamera(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;}
async function startCamera(next=facing){if(busy)return;busy=true;$('start').disabled=$('flip').disabled=$('shoot').disabled=$('upload').disabled=true;stopCamera();try{if(!navigator.mediaDevices?.getUserMedia)throw Error('SECURE');say('正在開啟相機…');stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:next},width:{ideal:1920},height:{ideal:1080}}});facing=stream.getVideoTracks()[0].getSettings().facingMode||next;mirrored=facing==='user';video.srcObject=stream;await video.play();video.style.transform=mirrored?'scaleX(-1)':'none';video.hidden=false;demo.hidden=true;source='camera';$('mode').textContent='LIVE';$('start').hidden=true;$('flip').hidden=false;say('相機已就緒，按白色快門拍照。');}catch(e){stopCamera();video.hidden=true;demo.hidden=false;source='demo';$('mode').textContent='DEMO';$('start').hidden=false;$('flip').hidden=true;say('未能開啟相機。請使用 HTTPS 網站及 Safari／Chrome，確認相機權限後再試。亦可使用示範或選擇相片。');}finally{busy=false;$('start').disabled=$('flip').disabled=$('shoot').disabled=$('upload').disabled=false;}}
function clearPhoto(){if(photoURL)URL.revokeObjectURL(photoURL);photoURL=null;photoFile=null;preview.removeAttribute('src');$('download').removeAttribute('href');}
async function shoot(){if(busy)return;if(source==='camera'&&(!stream||video.readyState<2||!video.videoWidth)){say('相機尚未準備好，請再試。');return;}busy=true;$('shoot').disabled=$('start').disabled=$('flip').disabled=$('upload').disabled=true;try{const out=document.createElement('canvas');out.width=W;out.height=H;const ctx=out.getContext('2d');cover(ctx,source==='camera'?video:demo,W,H,source==='camera'&&mirrored);drawFrame(ctx);const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));if(!blob)throw Error('No image');clearPhoto();photoURL=URL.createObjectURL(blob);photoFile=new File([blob],'AR-Photo.png',{type:'image/png'});preview.src=photoURL;preview.hidden=false;$('mode').hidden=true;$('live').hidden=true;$('caption-panel').hidden=true;$('review').hidden=false;$('download').href=photoURL;stopCamera();say('拍攝完成！可儲存、下載或重新拍攝。');}catch(e){say('未能產生相片，請再試。');}finally{busy=false;$('shoot').disabled=$('start').disabled=$('flip').disabled=$('upload').disabled=false;}}
async function retake(){preview.hidden=true;clearPhoto();$('mode').hidden=false;$('review').hidden=true;$('live').hidden=false;$('caption-panel').hidden=CONFIG.captionMode==='A';if(CONFIG.captionMode==='B'){randomCaption();renderFrame();}if(source==='camera'){await startCamera(facing);}else{say('準備好再拍一張。');}}
async function save(){if(!photoFile)return;try{if(navigator.share&&navigator.canShare?.({files:[photoFile]})){await navigator.share({files:[photoFile]});say('請在系統分享選單選擇儲存圖片或儲存至檔案（如有提供）。');return;}}catch(e){if(e.name==='AbortError')return;}say('請按「下載 PNG」，或長按預覽相片並選擇儲存圖片（視乎瀏覽器）。');}
$('start').onclick=()=>startCamera();$('flip').onclick=()=>startCamera(facing==='user'?'environment':'user');$('shoot').onclick=shoot;$('retake').onclick=retake;$('save').onclick=save;$('upload').onclick=()=>$('file').click();$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||busy)return;busy=true;$('start').disabled=$('flip').disabled=$('shoot').disabled=$('upload').disabled=true;const u=URL.createObjectURL(f);try{const img=new Image();img.src=u;await img.decode();stopCamera();cover(demo.getContext('2d'),img,W,H);source='upload';video.hidden=true;demo.hidden=false;$('mode').textContent='PHOTO';$('start').hidden=false;$('flip').hidden=true;say('已載入本機相片，按快門預覽合成效果。');}catch(err){say('未能讀取此相片格式，請選擇 JPG 或 PNG。');}finally{URL.revokeObjectURL(u);busy=false;$('start').disabled=$('flip').disabled=$('shoot').disabled=$('upload').disabled=false;}};
window.addEventListener('pagehide',stopCamera);window.addEventListener('pageshow',e=>{if(e.persisted&&source==='camera'&&!stream&&preview.hidden){source='demo';video.hidden=true;demo.hidden=false;$('start').hidden=false;$('flip').hidden=true;$('mode').textContent='DEMO';say('請重新開啟相機。');}});
async function init(){
  sample();
  let warning='';
  try{
    const response=await fetch('./config.json',{cache:'no-cache'});
    if(!response.ok) throw Error('Config unavailable');
    const settings=await response.json();
    for(const key of Object.keys(CONFIG)) if(typeof CONFIG[key]==='string'&&typeof settings[key]==='string') CONFIG[key]=settings[key];
    if(Array.isArray(settings.captions)){const list=settings.captions.filter(s=>typeof s==='string').map(normalizeCaption).filter(Boolean);if(list.length)CONFIG.captions=[...new Set(list)];}
    if(Number.isFinite(settings.captionFontSize))CONFIG.captionFontSize=Math.min(80,Math.max(24,settings.captionFontSize));
    if(Number.isFinite(settings.captionY))CONFIG.captionY=Math.min(1870,Math.max(60,settings.captionY));
  }catch(e){warning='未能讀取 config.json，使用預設設定。';}
  $('event-name').textContent=CONFIG.eventName; $('tagline').textContent=CONFIG.tagline;
  document.title=CONFIG.eventName; facing=CONFIG.defaultCamera==='environment'?'environment':'user';
  if(CONFIG.frameUrl){try{const img=new Image();const frameURL=new URL(CONFIG.frameUrl,location.href);if(frameURL.origin!==location.origin)throw Error('Frame must be hosted locally');img.src=frameURL.href;await img.decode();if(img.naturalWidth!==W||img.naturalHeight!==H)throw Error('Wrong dimensions');frameImage=img;}catch(e){warning+=' 相框載入失敗或尺寸不符，使用預設相框。';}}
  CONFIG.captionMode=['A','B','C','D'].includes(CONFIG.captionMode)?CONFIG.captionMode:'C';CONFIG.defaultCaption=normalizeCaption(CONFIG.defaultCaption);setupCaptions();renderFrame(); $('start').disabled=$('shoot').disabled=$('upload').disabled=false;
  say(warning+' 示範模式：可直接按白色快門試拍，或開啟相機。');
}
init();
