'use strict';
// M05.3: cyclic navigation and intentional horizontal touch gestures.
const CaptionNavigation=(()=>{
 function step(list,current,delta){
  if(!Array.isArray(list)||!list.length)return current;
  const i=list.indexOf(current),start=i<0?0:i;
  return list[(start+(delta<0?-1:1)+list.length)%list.length];
 }
 function direction(dx,dy){
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.5)return 0;
  return dx<0?1:-1;
 }
 return {step,direction};
})();
