'use strict';
// M05.5: display-only zoom, never modifies a captured file.
const PhotoReview=(()=>{
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function fit(w,h){const k=Math.max(0,Math.min(w/1080,h/1920));return {width:1080*k,height:1920*k};}
 function constrain(v,base,area){
  const scale=clamp(v.scale,1,4),x=Math.max(0,(base.width*scale-area.width)/2),y=Math.max(0,(base.height*scale-area.height)/2);
  return {scale,x:clamp(v.x,-x,x),y:clamp(v.y,-y,y)};
 }
 function zoom(v,scale,from,to,base,area){
  scale=clamp(scale,1,4);const ratio=scale/v.scale;
  return constrain({scale,x:to.x-(from.x-v.x)*ratio,y:to.y-(from.y-v.y)*ratio},base,area);
 }
 function create({dialog,area,image,close,minus,plus,reset,label,opener}){
  let view={scale:1,x:0,y:0},base={width:0,height:0},size={width:0,height:0},points=new Map(),gesture=null,returnFocus=null;
  const open=()=>dialog.open;
  function paint(){
   image.style.width=base.width+'px';image.style.height=base.height+'px';
   image.style.transform='translate('+view.x+'px,'+view.y+'px) scale('+view.scale+')';
   label.textContent=Math.round(view.scale*100)+'%';minus.disabled=view.scale<=1;plus.disabled=view.scale>=4;reset.disabled=view.scale===1;
  }
  function resize(){if(!open())return;size={width:area.clientWidth,height:area.clientHeight};base=fit(size.width,size.height);view=constrain(view,base,size);paint();}
  function clearGesture(){points.clear();gesture=null;}
  function resetView(){clearGesture();view={scale:1,x:0,y:0};resize();}
  function show(url){if(!url||open())return false;returnFocus=document.activeElement;image.src=url;view={scale:1,x:0,y:0};clearGesture();if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');resize();close.focus();return true;}
  function cleanup(){clearGesture();image.removeAttribute('src');view={scale:1,x:0,y:0};if(returnFocus){const el=returnFocus;returnFocus=null;(el.isConnected&&el!==document.body?el:opener).focus();}}
  function hide(){if(!open())return;if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');cleanup();}
  function center(p){const r=area.getBoundingClientRect();return {x:p.x-r.left-r.width/2,y:p.y-r.top-r.height/2};}
  function mid(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
  function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
  function begin(){const p=[...points.values()];gesture=p.length===2?{view:{...view},mid:center(mid(...p)),distance:Math.max(1,dist(...p))}:p.length===1?{view:{...view},point:p[0]}:null;}
  area.addEventListener('pointerdown',e=>{if(!open()||(e.pointerType==='mouse'&&e.button!==0)||points.size>=2)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});try{area.setPointerCapture(e.pointerId);}catch(_){}begin();});
  area.addEventListener('pointermove',e=>{if(!points.has(e.pointerId)||!gesture)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...points.values()];if(p.length===2&&gesture.distance){view=zoom(gesture.view,gesture.view.scale*dist(...p)/gesture.distance,gesture.mid,center(mid(...p)),base,size);}else if(p.length===1&&gesture.point){view=constrain({...gesture.view,x:gesture.view.x+p[0].x-gesture.point.x,y:gesture.view.y+p[0].y-gesture.point.y},base,size);}paint();});
  function end(e){if(points.delete(e.pointerId))begin();}
  for(const name of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(name,end);
  function step(n){clearGesture();view=zoom(view,view.scale+n,{x:0,y:0},{x:0,y:0},base,size);paint();}
  minus.onclick=()=>step(-.5);plus.onclick=()=>step(.5);reset.onclick=resetView;close.onclick=hide;
  dialog.addEventListener('cancel',e=>{e.preventDefault();hide();});
  dialog.addEventListener('close',()=>{if(!open())cleanup();});
  window.addEventListener('resize',()=>{clearGesture();resize();});
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>{clearGesture();resize();}).observe(area);
  return {show,hide,get open(){return open();}};
 }
 function canShare(nav,file){try{return !!(file&&typeof nav.share==='function'&&typeof nav.canShare==='function'&&nav.canShare({files:[file]}));}catch(_){return false;}}
 return {fit,constrain,zoom,create,canShare};
})();
