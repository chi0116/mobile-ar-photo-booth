'use strict';
const CONFIG=PhotoDesign.clean();
const $=id=>document.getElementById(id), W=1080,H=1920;
const video=$('video'), demo=$('demo'), frame=$('frame'), preview=$('preview'), status=$('status');
let stream=null,facing='user',mirrored=false,source='demo',photoURL=null,photoFile=null,frameImage=null,busy=false;
function say(s){status.textContent=s;}
const accessDialog=$('access-guide'),accessButton=$('access-open');
let loadProblems=[],permissionIssue=null,accessOffline=navigator.onLine===false,accessSeen=false,accessReturn=null;
const embedded=EventAccess.browser(navigator.userAgent)==='embedded';
function refreshAccess(){
 const parts=[];
 if(accessOffline)parts.push('目前裝置回報離線。已載入的拍攝功能可繼續使用；如未載入完整相框或設定，請恢復網絡再重新載入。');
 if(loadProblems.length)parts.push(loadProblems.join('；')+'。目前使用後備素材或設定，請連線後重新載入以確認正式活動版本。');
 if(permissionIssue)parts.push(permissionIssue.text);
 $('access-warning').hidden=parts.length===0;
 $('access-warning-title').textContent=permissionIssue?.title||(loadProblems.length?'載入未完整':accessOffline?'網絡未連接':'');
 $('access-warning-text').textContent=parts.join(' ');
 $('access-browser').hidden=!embedded&&!permissionIssue;
 $('access-reload').hidden=!loadProblems.length&&!accessOffline;
 accessButton.classList.toggle('access-alert',parts.length>0||embedded);
 accessButton.textContent=parts.length?'! 指引':embedded?'! 瀏覽器':'? 指引';
}
function showAccess(){
 if(accessDialog.open)return;
 accessReturn=document.activeElement;
 refreshAccess();if(typeof accessDialog.showModal==='function')accessDialog.showModal();else accessDialog.setAttribute('open','');
 $('access-continue').focus();
}
function closeAccess(){
 if(!accessDialog.open)return;
 if(typeof accessDialog.close==='function')accessDialog.close();else accessDialog.removeAttribute('open');
 accessSeen=true;try{EventAccess.mark(window.localStorage);}catch(_){}
 if(accessReturn?.isConnected)accessReturn.focus();accessReturn=null;
}
accessButton.onclick=()=>{if(!busy&&preview.hidden)showAccess();};
$('access-close').onclick=$('access-continue').onclick=closeAccess;
accessDialog.addEventListener('cancel',e=>{e.preventDefault();closeAccess();});
$('access-reload').onclick=()=>{if(!busy&&preview.hidden)location.reload();};
$('access-copy').onclick=async()=>{const input=$('access-url');input.focus();input.select();try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(input.value);$('access-copy-status').textContent='已複製網址。';}catch(_){$('access-copy-status').textContent='請長按或手動複製上方網址。';}};
window.addEventListener('offline',()=>{accessOffline=true;refreshAccess();});
window.addEventListener('online',()=>{accessOffline=false;refreshAccess();});

function cover(ctx,img,w,h,mirror=false){const iw=img.videoWidth||img.naturalWidth||img.width, ih=img.videoHeight||img.naturalHeight||img.height;const k=Math.max(w/iw,h/ih);ctx.save();if(mirror){ctx.translate(w,0);ctx.scale(-1,1);}ctx.drawImage(img,(w-iw*k)/2,(h-ih*k)/2,iw*k,ih*k);ctx.restore();}
function sample(){const c=demo.getContext('2d');let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#a4c7cf');g.addColorStop(.55,'#e6d5bb');g.addColorStop(1,'#b7a58d');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#edf0df';c.fillRect(680,240,400,1000);c.strokeStyle='#a1b1ad';c.lineWidth=18;c.beginPath();c.moveTo(870,240);c.lineTo(870,1240);c.moveTo(680,680);c.lineTo(1080,680);c.stroke();c.fillStyle='#c4b69d';c.beginPath();c.moveTo(0,1450);c.quadraticCurveTo(520,1250,1080,1420);c.lineTo(1080,H);c.lineTo(0,H);c.fill();function ellipse(x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();}ellipse(540,840,198,256,'#493e3a');c.fillStyle='#829a95';c.beginPath();c.moveTo(200,1640);c.lineTo(200,1400);c.quadraticCurveTo(200,1200,440,1195);c.lineTo(640,1195);c.quadraticCurveTo(880,1200,880,1400);c.lineTo(880,1640);c.fill();c.fillStyle='#d7a88b';c.fillRect(477,1060,126,190);ellipse(540,900,160,210,'#e8b99b');c.fillStyle='#493e3a';c.beginPath();c.moveTo(380,850);c.quadraticCurveTo(355,625,585,686);c.quadraticCurveTo(725,720,710,885);c.quadraticCurveTo(630,830,610,765);c.quadraticCurveTo(470,900,380,850);c.fill();ellipse(485,909,12,14,'#51423f');ellipse(595,909,12,14,'#51423f');c.beginPath();c.moveTo(508,1000);c.quadraticCurveTo(540,1030,572,1000);c.strokeStyle='#9f655c';c.lineWidth=10;c.lineCap='round';c.stroke();}
let activeCaption='';
function normalizeCaption(s){return Array.from(String(s||'').replace(/[\r\n]+/g,' ').trim()).slice(0,40).join('');}
function randomCaption(){const other=CONFIG.captions.filter(s=>s!==activeCaption);const list=other.length?other:CONFIG.captions;activeCaption=list[Math.floor(Math.random()*list.length)]||'';}

// M05.3: keep dropdown, position indicator and live artwork in sync.
const stage=frame.parentElement;
const main=document.querySelector('main');
const viewer=PhotoReview.create({dialog:$('photo-viewer'),area:$('viewer-area'),image:$('viewer-image'),close:$('viewer-close'),minus:$('viewer-minus'),plus:$('viewer-plus'),reset:$('viewer-reset'),label:$('viewer-scale'),opener:$('open-viewer')});
let sharing=false;
function openViewer(){if(CONFIG.photoReview.zoom&&!busy&&!preview.hidden&&photoURL)viewer.show(photoURL);}
$('open-viewer').onclick=openViewer;preview.onclick=openViewer;
const saveHelp=$('save-help');
function closeSaveHelp(){
 if(saveHelp.open){if(typeof saveHelp.close==='function')saveHelp.close();else saveHelp.removeAttribute('open');}
 $('save-help-image').removeAttribute('src');$('save-help-download').removeAttribute('href');
}
function openSaveHelp(){
 if(!photoURL||saveHelp.open)return;
 $('save-help-image').src=photoURL;$('save-help-download').href=photoURL;
 $('save-help-status').textContent='若沒有儲存圖片選項，可下載 PNG，再於裝置內手動加入相簿。';
 if(typeof saveHelp.showModal==='function')saveHelp.showModal();else saveHelp.setAttribute('open','');
 $('save-help-close').focus();
}
$('save-help-close').onclick=closeSaveHelp;
saveHelp.addEventListener('cancel',e=>{e.preventDefault();closeSaveHelp();});
saveHelp.addEventListener('close',()=>{if(!saveHelp.open){$('save-help-image').removeAttribute('src');$('save-help-download').removeAttribute('href');}});
for(const id of ['download','save-help-download'])$(id).addEventListener('click',e=>{
 if(!photoURL||sharing){e.preventDefault();return;}
 say(PhotoSave.messages.download);
 if(id==='save-help-download')$('save-help-status').textContent=PhotoSave.messages.download;
});
const effects=CaptureEffects.create({flash:$('capture-flash'),shutter:$('shoot'),number:$('countdown-number'),preview,feedback:$('capture-feedback'),options:CONFIG.captureEffects,reduced:()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches});
let swipeStart=null;
function canNavigate(){return CONFIG.captionMode==='C'&&timerReady&&!busy&&!countdown.running&&preview.hidden&&!document.hidden&&CONFIG.captions.length>1;}
function syncCaptionNavigation(){
 const index=CONFIG.captions.indexOf(activeCaption);
 $('caption-select').value=activeCaption;
 $('caption-position').textContent=(index<0?0:index+1)+' / '+CONFIG.captions.length;
 const disabled=CONFIG.captionMode!=='C'||CONFIG.captions.length<2;
 $('caption-prev').disabled=$('caption-next').disabled=disabled;
 stage.classList.toggle('caption-swipe',CONFIG.captionMode==='C'&&preview.hidden);
}
function navigateCaption(delta){
 if(!canNavigate())return false;
 activeCaption=CaptionNavigation.step(CONFIG.captions,activeCaption,delta);
 syncCaptionNavigation();renderFrame();return true;
}
$('caption-prev').onclick=()=>navigateCaption(-1);
$('caption-next').onclick=()=>navigateCaption(1);
stage.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
 if(!e.isPrimary){swipeStart=null;return;}
 swipeStart=canNavigate()?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
});
stage.addEventListener('pointerup',e=>{
 if(!swipeStart||swipeStart.id!==e.pointerId)return;
 const from=swipeStart;swipeStart=null;
 if(!canNavigate())return;
 const delta=CaptionNavigation.direction(e.clientX-from.x,e.clientY-from.y);
 if(delta)navigateCaption(delta);
});
for(const event of ['pointercancel','lostpointercapture','pointerleave'])stage.addEventListener(event,e=>{if(swipeStart?.id===e.pointerId)swipeStart=null;});
document.addEventListener('visibilitychange',()=>{swipeStart=null;});
window.addEventListener('pagehide',()=>{swipeStart=null;});

function setupCaptions(){
  const mode=CONFIG.captionMode, select=$('caption-select'), input=$('caption-custom');
  select.replaceChildren();
  CONFIG.captions.forEach(s=>{const opt=document.createElement('option');opt.value=s;opt.textContent=s;select.appendChild(opt);});
  activeCaption=mode==='A'?CONFIG.defaultCaption:(CONFIG.defaultCaption||CONFIG.captions[0]||'');
  if(mode==='C'&&!CONFIG.captions.includes(activeCaption))activeCaption=CONFIG.captions[0]||'';
  if(mode==='B')randomCaption();
  select.value=activeCaption; input.value=activeCaption;
  $('caption-choice').hidden=mode!=='C';$('caption-custom-panel').hidden=mode!=='D';$('caption-random').hidden=mode!=='B';$('caption-panel').hidden=mode==='A';
  syncCaptionNavigation();
  select.onchange=()=>{if(busy||!timerReady||!preview.hidden)return;if(!CONFIG.captions.includes(select.value))return;activeCaption=select.value;syncCaptionNavigation();renderFrame();};
  input.oninput=()=>{if(busy)return;activeCaption=normalizeCaption(input.value);renderFrame();};
  $('caption-random').onclick=()=>{if(busy)return;randomCaption();renderFrame();};
}
function drawFrame(c){PhotoDesign.draw(c,frameImage,activeCaption,CONFIG);}
function renderFrame(){const c=PhotoDesign.preparePreview(frame);c.clearRect(0,0,W,H);drawFrame(c);}
const cameraLease=CameraLifecycle.create();
let cameraOpening=false,captureInProgress=false,pageGone=false;
function stopCamera(){cameraLease.invalidate();CameraLifecycle.stopTracks(stream);stream=null;video.srcObject=null;}
function cameraControls(disabled){$('start').disabled=$('flip').disabled=$('shoot').disabled=$('upload').disabled=disabled;}
function returnToDemo(message){
 video.hidden=true;demo.hidden=false;source='demo';$('mode').textContent='DEMO';$('start').hidden=false;$('flip').hidden=true;
 if(message)say(message);
}
function pauseCamera(message='相機已暫停。返回後請按「開啟相機」。'){
 if(!stream&&!cameraOpening)return;
 const wasOpening=cameraOpening;stopCamera();cameraOpening=false;
 if(wasOpening){busy=false;cameraControls(false);}
 if(preview.hidden&&!captureInProgress){returnToDemo(message);}
}
async function startCamera(next=facing){
 if(busy||document.hidden||pageGone)return;
 busy=true;cameraOpening=true;cameraControls(true);stopCamera();
 const ticket=cameraLease.begin();
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('SECURE');
  say('正在開啟相機…');
  const acquired=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:next},width:{ideal:1920},height:{ideal:1080}}});
  if(!cameraLease.accept(ticket,acquired,document.hidden||pageGone)){if(cameraLease.current(ticket)){cameraOpening=false;busy=false;cameraControls(false);returnToDemo('相機已暫停，請重新開啟。');}return;}
  stream=acquired;facing=stream.getVideoTracks()[0].getSettings().facingMode||next;mirrored=facing==='user';video.srcObject=stream;
  for(const track of stream.getVideoTracks())track.addEventListener('ended',()=>{if(stream===acquired){pauseCamera('相機已停止，請重新開啟相機。');}});
  await video.play();
  if(!cameraLease.current(ticket)||document.hidden||pageGone){if(stream===acquired)pauseCamera();return;}
  // A previously imported local image is no longer needed when live camera starts.
  sample();video.style.transform=mirrored?'scaleX(-1)':'none';video.hidden=false;demo.hidden=true;source='camera';$('mode').textContent='LIVE';$('start').hidden=true;$('flip').hidden=false;
  permissionIssue=null;refreshAccess();say('相機已就緒，按白色快門拍照。');
 }catch(e){
  if(!cameraLease.current(ticket))return;
  CameraLifecycle.stopTracks(stream);stream=null;video.srcObject=null;returnToDemo();
  permissionIssue=EventAccess.cameraError(e,window.isSecureContext!==false);say(permissionIssue.title+'，請查看指引。');if(!document.hidden&&!pageGone)showAccess();
 }finally{if(cameraLease.current(ticket)){cameraOpening=false;busy=false;cameraControls(false);}}
}

// M05.2: timer UI locks all capture-affecting controls until cancel or finish.
let timerSeconds=0,timerReady=false;
const timerButtons=Array.from(document.querySelectorAll('[data-timer]'));
const timerLocks=['start','flip','shoot','upload','file','caption-select','caption-custom','caption-random','caption-prev','caption-next'];
let timerPrevious=null;
function enableTimerOptions(){
 timerButtons.forEach(btn=>{btn.disabled=!timerReady;btn.setAttribute('aria-pressed',String(Number(btn.dataset.timer)===timerSeconds));});
}
function restoreTimerUI(){
 $('countdown').hidden=true;$('countdown-number').textContent='';effects.cancelTick();
 $('timer-cancel').hidden=true;$('timer-options').hidden=false;
 if(timerPrevious){for(const [el,disabled] of timerPrevious)el.disabled=disabled;timerPrevious=null;}
 busy=false;enableTimerOptions();
}
const countdown=PhotoCountdown.create({
 onTick:seconds=>{$('countdown-number').textContent=String(seconds);effects.tick();say('自拍倒數：'+seconds+' 秒');},
 onCancel:()=>{restoreTimerUI();say('已取消倒數，可重新拍攝。');},
 onFinish:()=>{restoreTimerUI();if(document.hidden){say('已取消倒數，請重新拍攝。');return;}void shoot();}
});
function requestShot(){
 if(!timerReady||busy||countdown.running||!preview.hidden||document.hidden||pageGone)return;
 if(source==='camera'&&(!stream||video.readyState<2||!video.videoWidth)){say('相機尚未準備好，請再試。');return;}
 effects.press();
 if(!CONFIG.timerEnabled||timerSeconds===0){void shoot();return;}
 swipeStart=null;
 timerPrevious=timerLocks.map(id=>[$(id),$(id).disabled]);
 busy=true;timerPrevious.forEach(([el])=>{el.disabled=true;});
 timerButtons.forEach(b=>{b.disabled=true;});
 $('timer-options').hidden=true;$('timer-cancel').hidden=false;$('countdown').hidden=false;
 if(!countdown.start(timerSeconds)){restoreTimerUI();}
}
timerButtons.forEach(btn=>{btn.onclick=()=>{if(!timerReady||busy||countdown.running)return;const n=Number(btn.dataset.timer);if(!PhotoCountdown.choices.includes(n))return;timerSeconds=n;enableTimerOptions();};});
$('timer-cancel').onclick=()=>countdown.cancel();
document.addEventListener('visibilitychange',()=>{if(document.hidden)countdown.cancel();});
window.addEventListener('pagehide',()=>countdown.cancel());

function reviewColumns(){main.style.setProperty('--review-columns',String(1+Number(!$('share').hidden)+Number(!$('download').hidden)));}
function applyReviewOptions(){
 const cfg=CONFIG.photoReview,canNative=PhotoReview.canShare(navigator,photoFile);
 $('save-album').hidden=!cfg.saveAlbum;$('share').hidden=!cfg.share;
 $('download').hidden=!cfg.download&&!(cfg.share&&!cfg.saveAlbum&&!canNative);
 $('open-viewer').hidden=!cfg.zoom;preview.style.cursor=cfg.zoom?'zoom-in':'default';reviewColumns();
}
function reviewPrompt(){
 const cfg=CONFIG.photoReview;
 if(cfg.saveAlbum)return PhotoReview.canShare(navigator,photoFile)?PhotoSave.messages.ready:PhotoSave.messages.readyFallback;
 if(cfg.share&&!PhotoReview.canShare(navigator,photoFile))return PhotoSave.messages.shareFallback;
 return cfg.share?'拍攝完成，可分享相片'+(cfg.download?'或下載 PNG。':'。'):'拍攝完成，可下載 PNG。';
}
function clearPhoto(){closeSaveHelp();viewer.hide();if(photoURL)URL.revokeObjectURL(photoURL);photoURL=null;photoFile=null;preview.removeAttribute('src');$('download').removeAttribute('href');}
async function shoot(){
 if(busy||!preview.hidden||document.hidden||pageGone)return;
 if(source==='camera'&&(!stream||video.readyState<2||!video.videoWidth)){say('相機尚未準備好，請再試。');return;}
 busy=true;captureInProgress=true;swipeStart=null;
 let out=null;
 const locked=[...timerLocks.map(id=>$(id)),...timerButtons].map(el=>[el,el.disabled]);
 locked.forEach(([el])=>{el.disabled=true;});
 try{
  out=document.createElement('canvas');out.width=W;out.height=H;
  const ctx=out.getContext('2d');cover(ctx,source==='camera'?video:demo,W,H,source==='camera'&&mirrored);drawFrame(ctx);
  effects.processing();say('正在處理相片…');
  const blob=await new Promise(resolve=>out.toBlob(resolve,'image/png'));
  if(pageGone)return;
  if(!blob)throw Error('No image');
  clearPhoto();photoURL=URL.createObjectURL(blob);photoFile=new File([blob],'AR-Photo.png',{type:'image/png'});
  preview.src=photoURL;preview.hidden=false;stage.classList.remove('caption-swipe');
  $('mode').hidden=true;$('live').hidden=true;$('timer-panel').hidden=true;$('caption-panel').hidden=true;
  $('review').hidden=false;applyReviewOptions();main.classList.add('is-review');$('download').href=photoURL;stopCamera();
  if(!document.hidden)effects.success();else effects.reset();say(reviewPrompt());
 }catch(e){effects.reset();if(source==='camera'&&!stream)returnToDemo('相機已暫停，請重新開啟再試。');else say('未能產生相片，請再試。');}
 finally{if(out){out.width=0;out.height=0;}captureInProgress=false;locked.forEach(([el,disabled])=>{el.disabled=disabled;});busy=false;}
}
async function retake(){if(busy||preview.hidden||sharing)return;viewer.hide();effects.reset();main.classList.remove('is-review');preview.hidden=true;syncCaptionNavigation();clearPhoto();$('mode').hidden=false;$('review').hidden=true;$('live').hidden=false;$('timer-panel').hidden=!CONFIG.timerEnabled;$('caption-panel').hidden=CONFIG.captionMode==='A';if(CONFIG.captionMode==='B'){randomCaption();renderFrame();}if(source==='camera'){await startCamera(facing);}else{say('準備好再拍一張。');}}
async function photoAction(action){
 if(!photoFile||sharing||busy||(action==='save'&&!CONFIG.photoReview.saveAlbum)||(action==='share'&&!CONFIG.photoReview.share))return;
 const file=photoFile;sharing=true;
 $('save-album').disabled=$('share').disabled=$('retake').disabled=true;
 try{
  const result=await PhotoSave.native(navigator,file,PhotoReview.canShare,action,message=>{if(photoFile===file)say(message);});
  if(result==='fallback'&&photoFile===file){if(action==='save')openSaveHelp();else if(!CONFIG.photoReview.saveAlbum){$('download').hidden=false;reviewColumns();}}
 }finally{sharing=false;$('save-album').disabled=$('share').disabled=$('retake').disabled=false;}
}
$('save-album').onclick=()=>photoAction('save');
$('start').onclick=()=>startCamera();$('flip').onclick=()=>startCamera(facing==='user'?'environment':'user');$('shoot').onclick=requestShot;$('retake').onclick=retake;$('share').onclick=()=>photoAction('share');$('upload').onclick=()=>$('file').click();$('file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f||busy)return;busy=true;$('start').disabled=$('flip').disabled=$('shoot').disabled=$('upload').disabled=true;const u=URL.createObjectURL(f);try{const img=new Image();img.src=u;await img.decode();if(pageGone)return;stopCamera();cover(demo.getContext('2d'),img,W,H);source='upload';video.hidden=true;demo.hidden=false;$('mode').textContent='PHOTO';$('start').hidden=false;$('flip').hidden=true;say('已載入本機相片，按快門預覽合成效果。');}catch(err){say('未能讀取此相片格式，請選擇 JPG 或 PNG。');}finally{URL.revokeObjectURL(u);busy=false;$('start').disabled=$('flip').disabled=$('shoot').disabled=$('upload').disabled=false;}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){countdown.cancel();pauseCamera();effects.reset();}});
window.addEventListener('pagehide',e=>{
 if(!e.persisted)pageGone=true;
 countdown.cancel();pauseCamera();closeSaveHelp();viewer.hide();effects.reset();stopCamera();
 if(!e.persisted&&!sharing){clearPhoto();demo.width=0;demo.height=0;}
});
window.addEventListener('pageshow',e=>{if(e.persisted){pageGone=false;if(source==='camera'&&!stream&&preview.hidden&&!captureInProgress)returnToDemo('請重新開啟相機。');}});
async function init(){
  sample();
  let warning='';
  try{
    const settings=await EventAccess.fetchConfig(fetch);
    const next=PhotoDesign.clean(settings), liveEffects=CONFIG.captureEffects;
    Object.assign(liveEffects,next.captureEffects);Object.assign(CONFIG,next,{captureEffects:liveEffects});
  }catch(e){warning='未能讀取活動設定，使用預設設定。';loadProblems.push('活動設定載入失敗');}
  // Only the dedicated noindex QA page requests a temporary C mode.
  if(document.body.dataset.captionQa==='C')CONFIG.captionMode='C';
 if(document.body.dataset.featureQa==='true'){try{const q=JSON.parse(decodeURIComponent(location.hash.slice(1)));const next=PhotoDesign.clean({...CONFIG,timerEnabled:q.timerEnabled,defaultTimer:q.defaultTimer,captureEffects:q.captureEffects,photoReview:q.photoReview});Object.assign(CONFIG.captureEffects,next.captureEffects);CONFIG.timerEnabled=next.timerEnabled;CONFIG.defaultTimer=next.defaultTimer;CONFIG.photoReview=next.photoReview;}catch(_){}}
 timerSeconds=CONFIG.timerEnabled?CONFIG.defaultTimer:0;
 applyReviewOptions();
  $('event-name').textContent=CONFIG.eventName; $('tagline').textContent=CONFIG.tagline;
  document.title=CONFIG.eventName; facing=CONFIG.defaultCamera==='environment'?'environment':'user';
  if(CONFIG.frameUrl){try{const img=new Image();const frameURL=new URL(CONFIG.frameUrl,location.href);if(frameURL.origin!==location.origin)throw Error('Frame must be hosted locally');img.src=frameURL.href;await EventAccess.deadline(img.decode());if(img.naturalWidth!==W||img.naturalHeight!==H)throw Error('Wrong dimensions');frameImage=img;}catch(e){warning+=' 相框載入失敗或尺寸不符，使用預設相框。';loadProblems.push('相框載入失敗或尺寸不符');}}
  CONFIG.captionMode=['A','B','C','D'].includes(CONFIG.captionMode)?CONFIG.captionMode:'C';CONFIG.defaultCaption=normalizeCaption(CONFIG.defaultCaption);setupCaptions();renderFrame();if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(()=>renderFrame());observer.observe(frame.parentElement);}window.addEventListener('resize',renderFrame); $('start').disabled=$('shoot').disabled=$('upload').disabled=false;timerReady=true;$('timer-panel').hidden=!CONFIG.timerEnabled;enableTimerOptions();
  say(warning+' 示範模式：可直接按白色快門試拍，或開啟相機。');
  try{accessSeen=EventAccess.seen(window.localStorage);}catch(_){}
  refreshAccess();if(!accessSeen||loadProblems.length||accessOffline)showAccess();
}
init();
