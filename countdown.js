'use strict';
// Monotonic, cancellable timer. No dependency on camera or artwork rendering.
const PhotoCountdown=(()=>{
 const choices=[0,3,5,10];
 function create({now=()=>performance.now(),schedule=(fn,ms)=>setTimeout(fn,ms),unschedule=id=>clearTimeout(id),onTick=()=>{},onFinish=()=>{},onCancel=()=>{}}={}){
  let running=false,deadline=0,handle=null,generation=0,last=null;
  function clear(){if(handle!==null)unschedule(handle);handle=null;}
  function tick(token){
   if(!running||token!==generation)return;
   const remaining=deadline-now();
   if(remaining<=0){running=false;clear();onFinish();return;}
   const seconds=Math.ceil(remaining/1000);
   if(seconds!==last){last=seconds;onTick(seconds);}
   if(!running||token!==generation)return;
   handle=schedule(()=>tick(token),Math.max(1,Math.ceil(remaining-(seconds-1)*1000)));
  }
  function start(seconds){
   if(running||!choices.includes(seconds)||seconds===0)return false;
   running=true;last=null;deadline=now()+seconds*1000;tick(++generation);return true;
  }
  function cancel(){
   if(!running)return false;
   running=false;generation++;clear();onCancel();return true;
  }
  return {start,cancel,get running(){return running;}};
 }
 return {choices,create};
})();
