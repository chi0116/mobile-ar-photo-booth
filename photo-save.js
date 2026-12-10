'use strict';
const PhotoSave=(()=>{
 const messages={
 ready:'儲存至相簿：在系統選單選擇「儲存影像」或類似選項。',
 readyFallback:'儲存至相簿：按下按鈕，再長按原圖選擇儲存圖片。',
 saveOpen:'請在系統選單選擇「儲存影像」或「儲存圖片」，不用傳送給其他人。',
 saveDone:'系統選單已關閉。若已選擇儲存圖片，請到相簿確認。',
 saveCancel:'已取消儲存操作。相片仍然保留，可再試。',
 saveFallback:'此裝置未能開啟相片儲存選單。請長按原圖儲存，或下載 PNG。',
 shareOpen:'請在系統選單選擇要分享的 App 或聯絡人。',
 shareDone:'系統分享操作已結束。',
 shareCancel:'已取消分享。相片仍然保留。',
 shareFallback:'此瀏覽器未能直接分享相片。可先下載 PNG，再從裝置分享。',
 download:'已向瀏覽器要求下載 PNG。請查看下載項目；這不等於已儲存至相簿。'
 };
 async function native(nav,file,canShare,action,notify){
 const prefix=action==='save'?'save':'share';
 if(!canShare(nav,file)){notify(messages[prefix+'Fallback']);return 'fallback';}
 notify(messages[prefix+'Open']);
 try{await nav.share({files:[file]});notify(messages[prefix+'Done']);return 'done';}
 catch(e){if(e?.name==='AbortError'){notify(messages[prefix+'Cancel']);return 'cancel';}notify(messages[prefix+'Fallback']);return 'fallback';}
 }
 return {messages,native};
})();
