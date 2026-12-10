'use strict';
// A cancelled camera request may still resolve after a permission prompt.
const CameraLifecycle=(()=>{
 function stopTracks(stream){if(!stream)return;for(const track of stream.getTracks()){try{track.stop();}catch(_){}}}
 function create(){let generation=0;return {
  begin(){return ++generation;},
  invalidate(){generation++;},
  current(ticket){return ticket===generation;},
  accept(ticket,stream,hidden=false){if(ticket!==generation||hidden){stopTracks(stream);return false;}return true;}
 };}
 return {create,stopTracks};
})();
