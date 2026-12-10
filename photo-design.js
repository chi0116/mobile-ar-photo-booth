'use strict';
// Shared artwork renderer and configuration contract (camera + admin).
const PhotoDesign=(()=>{
const W=1080,H=1920;
const defaults={"eventName":"AR PHOTO BOOTH","tagline":"為此刻留下一張回憶","frameUrl":"assets/frame.png","defaultCamera":"user","captionMode":"C","captions":["留住此刻的美好","讓今天成為珍貴的回憶","綻放屬於自己的光芒"],"defaultCaption":"留住此刻的美好","captionColor":"#ffffff","captionFontSize":64,"captionY":1830,"captionX":540,"captionFontFamily":"system","captionOutlineWidth":3,timerEnabled:true,defaultTimer:0,captureEffects:{flash:true,shutter:true,countdown:true,transition:true},photoReview:{saveAlbum:true,share:true,download:true,zoom:true}};
const tc='"PingFang HK", "PingFang TC", "Noto Sans CJK HK", "Noto Sans HK", "Noto Sans CJK TC", "Noto Sans TC", "Microsoft JhengHei", "Heiti TC"';
const fonts={system:tc+', system-ui, sans-serif',sans:tc+', Arial, sans-serif',serif:'"Songti TC", "Noto Serif CJK HK", "Noto Serif HK", "Noto Serif CJK TC", "PMingLiU", Georgia, serif',mono:'monospace, '+tc+', sans-serif'};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const normalize=s=>Array.from(String(s??'').replace(/[\r\n]+/g,' ').trim()).slice(0,40).join('');
function clean(input={}){
 const out={...defaults,captions:[...defaults.captions],captureEffects:{...defaults.captureEffects},photoReview:{...defaults.photoReview}};
 if(!input||typeof input!=='object'||Array.isArray(input))return out;
 for(const k of ['eventName','tagline'])if(typeof input[k]==='string')out[k]=input[k].slice(0,100);
 if(typeof input.frameUrl==='string'&&input.frameUrl.trim())out.frameUrl=input.frameUrl;
 if(['user','environment'].includes(input.defaultCamera))out.defaultCamera=input.defaultCamera;
 if(['A','B','C','D'].includes(input.captionMode))out.captionMode=input.captionMode;
 if(Array.isArray(input.captions)){const arr=[...new Set(input.captions.filter(s=>typeof s==='string').map(normalize).filter(Boolean))];if(arr.length)out.captions=arr;}
 if(typeof input.defaultCaption==='string')out.defaultCaption=normalize(input.defaultCaption);
 if(out.captionMode==='C'&&!out.captions.includes(out.defaultCaption))out.defaultCaption=out.captions[0];
 if(/^#[0-9a-f]{6}$/i.test(input.captionColor||''))out.captionColor=input.captionColor;
 if(Object.hasOwn(fonts,input.captionFontFamily))out.captionFontFamily=input.captionFontFamily;
 for(const [k,min,max] of [['captionFontSize',24,80],['captionOutlineWidth',0,6],['captionX',56,1024],['captionY',60,1870]])if(Number.isFinite(input[k]))out[k]=clamp(input[k],min,max);
 if(typeof input.timerEnabled==='boolean')out.timerEnabled=input.timerEnabled;
 if([0,3,5,10].includes(input.defaultTimer))out.defaultTimer=input.defaultTimer;
 if(!out.timerEnabled)out.defaultTimer=0;
 for(const group of ['captureEffects','photoReview'])for(const key of Object.keys(out[group]))if(typeof input[group]?.[key]==='boolean')out[group][key]=input[group][key];
 if(!out.photoReview.saveAlbum&&!out.photoReview.share&&!out.photoReview.download)out.photoReview.download=true;
 return out;
}
function textMetrics(c,s,cfg){
 const family=fonts[cfg.captionFontFamily]||fonts.system;
 const max=Math.min(W-112,2*Math.min(cfg.captionX-24,W-cfg.captionX-24));
 let size=cfg.captionFontSize;c.font='500 '+size+'px '+family;
 let width=c.measureText(s).width;
 if(width>max){size=Math.max(1,Math.floor(size*max/width));c.font='500 '+size+'px '+family;width=c.measureText(s).width;}
 return {width:Math.min(width,max),max,size};
}
// Live canvas matches actual display pixels; coordinates remain 1080 x 1920.
// Export canvases never use this helper and retain their original dimensions.
function preparePreview(canvas){
 const r=canvas.getBoundingClientRect();
 const dpr=Math.max(1,Math.min(4,window.devicePixelRatio||1));
 const w=r.width>0?Math.max(1,Math.round(r.width*dpr)):W;
 const h=r.height>0?Math.max(1,Math.round(r.height*dpr)):H;
 if(canvas.width!==w)canvas.width=w;
 if(canvas.height!==h)canvas.height=h;
 const c=canvas.getContext('2d');
 c.setTransform(w/W,0,0,h/H,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 return c;
}
// Choose a contrasting opaque outline using relative sRGB luminance.
function outlineColor(hex){
 const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4));
 const L=0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2];
 return L>0.179?'#111111':'#ffffff';
}
function draw(c,img,s,cfg){
 c.save();
 if(img)c.drawImage(img,0,0,W,H);
 else{c.fillStyle='#f1d9d1';c.fillRect(0,0,W,14);c.fillRect(0,H-14,W,14);c.fillRect(0,0,14,H);c.fillRect(W-14,0,14,H);}
 if(s){const m=textMetrics(c,s,cfg);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=outlineColor(cfg.captionColor);c.fillStyle=cfg.captionColor;if(cfg.captionOutlineWidth>0){c.lineWidth=cfg.captionOutlineWidth;c.strokeText(s,cfg.captionX,cfg.captionY,m.max);}c.fillText(s,cfg.captionX,cfg.captionY,m.max);}
 c.restore();
}
return {W,H,defaults,fonts,clamp,normalize,clean,textMetrics,outlineColor,preparePreview,draw};
})();
