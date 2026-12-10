'use strict';
// UI feedback only. No canvas changes.
const CaptureEffects=(()=>{
 const defaults=Object.freeze({flash:true,shutter:true,countdown:true,transition:true});
 function create({flash,shutter,number,preview,feedback,options=defaults,reduced=()=>false,schedule=(fn,ms)=>setTimeout(fn,ms),unschedule=id=>clearTimeout(id)}){
  let timer=null;
  function replay(el,name,on){el.classList.remove(name);if(!on||reduced())return;void el.offsetWidth;el.classList.add(name);}
  function clear(){if(timer!==null)unschedule(timer);timer=null;feedback.hidden=true;feedback.textContent='';}
  function reset(){clear();flash.classList.remove('fx-flash');shutter.classList.remove('fx-shutter');number.classList.remove('fx-countdown');preview.classList.remove('fx-preview');}
  function press(){replay(shutter,'fx-shutter',options.shutter);}
  function processing(){clear();number.classList.remove('fx-countdown');preview.classList.remove('fx-preview');feedback.textContent='正在處理相片…';feedback.hidden=false;replay(flash,'fx-flash',options.flash);}
  function tick(){replay(number,'fx-countdown',options.countdown);}
  function cancelTick(){number.classList.remove('fx-countdown');}
  function success(){clear();replay(preview,'fx-preview',options.transition);feedback.textContent='✓ 拍攝完成';feedback.hidden=false;timer=schedule(()=>{timer=null;feedback.hidden=true;feedback.textContent='';},1000);}
  return {press,processing,tick,cancelTick,success,reset};
 }
 return {defaults,create};
})();
