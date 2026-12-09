'use strict';
// Shared artwork renderer and configuration contract (camera + admin).
const PhotoDesign=(()=>{
const W=1080,H=1920;
const defaults={"eventName":"AR PHOTO BOOTH","tagline":"為此刻留下一張回憶","frameUrl":"assets/frame.png","defaultCamera":"user","captionMode":"C","captions":["留住此刻的美好","讓今天成為珍貴的回憶","綻放屬於自己的光芒"],"defaultCaption":"留住此刻的美好","captionColor":"#ffffff","captionFontSize":64,"captionY":1830,"captionX":540,"captionFontFamily":"system"};
const fonts={system:'system-ui, "PingFang TC", "Microsoft JhengHei", sans-serif',sans:'Arial, "PingFang TC", "Microsoft JhengHei", sans-serif',serif:'Georgia, "Songti TC", "PMingLiU", serif',mono:'monospace, "PingFang TC", sans-serif'};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const normalize=s=>Array.from(String(s??'').replace(/[\r\n]+/g,' ').trim()).slice(0,40).join('');
function clean(input={}){
 const out={...defaults,captions:[...defaults.captions]};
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
 for(const [k,min,max] of [['captionFontSize',24,80],['captionX',56,1024],['captionY',60,1870]])if(Number.isFinite(input[k]))out[k]=clamp(input[k],min,max);
 return out;
}
function textMetrics(c,s,cfg){c.font='700 '+cfg.captionFontSize+'px '+fonts[cfg.captionFontFamily];const max=Math.min(W-112,2*Math.min(cfg.captionX-24,W-cfg.captionX-24));return {width:Math.min(c.measureText(s).width,max),max};}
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
 if(s){const m=textMetrics(c,s,cfg);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=Math.max(5,Math.round(cfg.captionFontSize*0.12));c.strokeStyle=outlineColor(cfg.captionColor);c.fillStyle=cfg.captionColor;c.strokeText(s,cfg.captionX,cfg.captionY,m.max);c.fillText(s,cfg.captionX,cfg.captionY,m.max);}
 c.restore();
}
return {W,H,defaults,fonts,clamp,normalize,clean,textMetrics,outlineColor,draw};
})();
