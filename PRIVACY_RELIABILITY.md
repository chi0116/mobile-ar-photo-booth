# M06.4 Privacy & Reliability / v0.3.10
## 私隱檢查
- 訪客頁：getUserMedia 只要求影像（audio:false），由使用者操作開啟；Canvas 合成、Blob、File、Object URL 皆在本機；下載及 Web Share 由使用者觸發。沒有相片上傳 API。
- 網絡請求：同源 config.json 及相框、靜態 HTML/CSS/JS。管理介面同源取得相框及設定；發佈由具 GitHub 權限同事手動提交。程式不包含第三方分析 SDK、不要求訪客個人資料或 GitHub Token。
- 本機 localStorage 只記錄是否已閱讀指引（photo-booth-guide-v1）。不保存相片；系統下載、相簿或分享目標可能自行保留資料。GitHub 主機可能處理連線資料，不能宣稱網站服務完全沒有 IP 記錄。
- GitHub Pages 是公開靜態網站；Admin 是本機設定編輯器，不是受認證後台。相框、句子及設定公開可讀；不可放入機密或訪客相片。正式活動須取得拍攝同意、按主辦機構的兒童及私隱安排辦理。
- 程式碼審查及模擬測試，不是獨立安全滲透、瀏覽器封包或法律合規認證。

## 相機生命週期及記憶體
- 背景／離頁：取消倒數，停止影像 tracks，清除 video.srcObject。返回不自動啟動。相機權限請求仍可能在背景完成，過期串流必須立即停止。硬件指示燈行為由 OS／瀏覽器決定。
- 系統分享／相簿選單時保留已拍攝相片；重拍清除舊 Blob URL。完成 PNG 編碼後釋放輸出 Canvas；非 bfcache 離頁清理本機資源（系統分享尚在進行時保留其檔案）。本機匯入圖片在同一頁重拍時仍保留；成功切換直播相機時用示範圖取代。
- 實測：相機啟用後切換 App、鎖屏、返回，確認相機停止及手動重開；在允許權限尚未完成時離開，確認無殘留相機；開始倒數後切背景不應拍攝；相片預覽及分享返回仍可儲存。連續拍攝／重拍至少 20 次，記錄任何卡頓、瀏覽器重載或異常記憶體增長。未做真機記憶體量測前不宣稱無洩漏。

## 網絡、多人及平台限制
- 活動網站首次載入仍需網絡；下載設定與相框各約 12 秒上限。已載入完整素材後相片合成不依賴伺服器。離線重新開啟不保證可用。
- 活動場地用實際 Wi-Fi、流動數據、預期尖峰設備數量試掃 QR，記錄成功率、載入時間、失敗情況；不要以單機或邏輯測試聲稱容量保證。
- GitHub Pages 每月 100 GB 軟頻寬限制，亦有使用及商業用途限制；活動主辦方確認用途符合平台條款。參考 https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits 和 https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features 。私隱政策 https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement 。

## 現場應變及還原
1. 先檢查網絡、HTTPS、相機權限、是否為 App 內置瀏覽器。若相框不正確，恢復網絡重新載入，不應把後備素材當正式活動相框。
2. 儲存失敗可使用長按原圖、PNG 下載；不收集訪客相片作故障處理。
3. 多部手機同時失敗時暫停派發 QR，查看 GitHub Pages 部署。先在 Admin 匯出當前 config.json 和 frame.png 作備份。
4. 若只係設定錯誤，重新提交上次有效設定及相框。若程式有回歸，維護者檢查差異並透過新 commit 還原；不要強制推送 main。
5. 已確認可讀的 v0.3.8 Tag／release/v0.3.8 備份為 aa84ba5 基準。M06.3 已驗收 commit 1a4cfaa。緊急切換 Pages 來源須有管理權限，並留意舊設定及相框可能同時恢復。修復後重新部署及試掃原 QR。
6. 參照 EVENT_ACCESS_CHECKLIST.md 及最終驗收。v0.3.10 尚待真機驗收，不代表已正式活動發佈。
