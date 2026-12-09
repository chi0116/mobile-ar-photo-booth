# Mobile AR Photo Booth — M05.2 / v0.3.3

## 網站及管理
- 網站：https://chi0116.github.io/mobile-ar-photo-booth/
- 不需要 ChatGPT、Codex、Canva、API 或後端。客人相片於手機瀏覽器處理，不會上傳。
- 管理員在 GitHub Repository > Settings > Collaborators > Add people 邀請同事。接受邀請後，同事可編輯檔案或上傳素材；建議先開分支及 Pull Request 檢查。

## 同事如何修改句子（不需要編寫程式）
1. 開啟 Repository 的 config.json，按鉛筆 Edit。
2. 修改 captions 清單內雙引號中的文字（每句最多 40 字），保留 JSON 的逗號、括號及雙引號。
3. defaultCaption 是預設句子；C 模式應與清單其中一句完全一致。
4. captionMode 可改為 A、B、C、D：
   - A：固定顯示 defaultCaption，客人不能更改。
   - B：隨機選句，客人可以重新抽選；重新拍攝時會再抽選。
   - C：客人拍攝前從 captions 選一句，立即預覽（目前預設）。
   - D：客人自行輸入句子，最多 40 字，文字不會上傳。
5. captionColor 是文字顏色（例如 #ffffff），captionFontSize 是字體大小，captionY 是文字垂直中心位置（目前 1830）。
6. 按 Commit changes，待 GitHub Pages 部署成功後重新整理網站。

## 更換相框
- assets/frame.png：1080 × 1920 透明 PNG，RGB/sRGB，保留中央透明；裝飾盡量放四周。保持同一檔名及路徑。
- 進入 assets 資料夾，Add file > Upload files，選擇同名 frame.png，確認取代檔案及 commit。
- 不必修改 camera.js 或 style.css。若文字已嵌入相框，可設定 captionMode 為 A 並將 defaultCaption 設為空字串、captions 設為 [""]（程式固定模式會使用 defaultCaption，空白則不顯示）。
- 取景區固定 9:16，按瀏覽器可見高度與控制區實際高度自動等比例縮放。相框完整顯示，不裁切、不拉伸；必要時兩側留空。直向時控制放在下方，較矮的橫向螢幕控制放在旁邊。正常使用毋須捲動；極端小視窗、放大文字或開啟鍵盤時保留捲動後備，避免無法操作。
- 輸出維持 1080 × 1920 PNG。相框與文字使用同一套 Canvas 繪圖流程。

## 部署與測試
Settings > Pages > Deploy from a branch > main > / (root)。保留 HTTPS。
本機可使用 python3 -m http.server 8000，瀏覽 http://localhost:8000/；不要直接雙擊 HTML 作完整測試。
M02 已由使用者完成 13/13 真機測試（2026-12-08，基準 commit 278d998）。M03.1 已由使用者完成 12/12 真機測試（2026-12-08，commit 6a7ff3a）。M03.1.1 僅更新 HTML/CSS 排版，保留 camera.js、config.json 與 frame.png；Chromium 排版測試 7 種視窗尺寸 × 3 個介面狀態通過。M03.1.1 已由使用者完成 9/9 真機驗收（commit dac3f3c）。
正式活動使用前須確認 GitHub Pages 服務條款與用途相符。M04.1 管理介面已於 2026-12-09 完成 26/26 使用者驗收（commit 1cc2beb）。

## M04.1 管理介面（不需要 AI）
開啟 https://chi0116.github.io/mobile-ar-photo-booth/admin.html
此為公開靜態編輯工具，不是登入後台。任何人可在自己的瀏覽器試改，但不會直接改動網站；只有 GitHub 有寫入權限的同事可發佈。請勿輸入密碼、Token 或未公開敏感資訊。
1. 載入現有相框及設定，選擇新 PNG 或預覽相片；預覽相片只作本機測試。
2. 修改活動名稱、副標題、相機預設、四種句子模式、句子清單及預設句子。支援排序、新增及刪除。空白或重複句子不可匯出。
3. 可即時調整字體、顏色、大小、X/Y 位置，或直接拖曳預覽文字。字體使用裝置內建字體，跨裝置可能不同。
4. 匯出測試相片（1080 × 1920，無編輯選取框），或匯出 config.json 和 frame.png；亦可匯出包含兩者正確路徑的 ZIP。
5. 解壓 ZIP：在 GitHub 根目錄上傳 config.json，於 assets 資料夾上傳 frame.png；或使用分支一次提交兩個檔案，經 Pull Request 發佈。不要將 ZIP 本身上傳代替設定檔。
6. 重新整理客人網站確認效果。管理介面不含帳戶認證、Token、直接發佈功能或雲端儲存。重新整理管理頁會失去尚未匯出的修改；可用匯入 config.json 恢復設定，另載入相框。
新設定 captionX（預設 540）及 captionFontFamily（system/sans/serif/mono）同時由客人網站及管理介面共用 photo-design.js 渲染，舊設定不需修改。保留原有 fit-to-screen CSS 和相機、拍攝、儲存流程。

## M05.1 文字可讀性及相機介面
- 保留使用者最新上傳的相框及句子模式、文字色彩、字體與位置；本次僅將目前句子大小由 48px 增至 64px（若既有設定更大則保留）。
- 客人及管理介面共用粗體文字及自動高反差描邊：深色文字使用白色描邊，淺色文字使用深色描邊；長句仍在畫面內等比例縮合。管理者可繼續自行調整大小與顏色。
- 客人控制按鈕加入圖示並保留繁體中文標籤，增加文字對比，保留 Fit to Screen 排版。管理介面標籤及提示同步提升字級與對比。
- M05.2 至 M05.6 尚未開始。M05.1 待新版真機驗收；不更改相機與拍攝程式。

## M05.1.1 繁體中文字體及預覽修正
- M05.1 使用者測試 6/12 PASS；其他六項尚未通過或未測試。回饋：文字模糊、描邊太粗、字體不適合。M05.1.1 已完成 14/14 使用者驗收（commit 6aa24d1）。
- 現有文字 64px、顏色、位置、B 模式及相框素材保持不變；字體由等寬改為繁體中文黑體優先（PingFang HK/TC 等本機字體），字重 500。不同裝置實際字體可能不同，無外部字體下載。
- captionOutlineWidth 預設 3px（之前 64px 文字約 8px 描邊），可在 Admin Typography 調整 0–6px；0 關閉描邊。描邊顏色仍自動高反差。長句以等比例減小字級避免橫向壓扁。
- 客人即時相框畫布及管理預覽依顯示尺寸與 devicePixelRatio（上限 4）重繪；輸出仍使用獨立 1080 × 1920 畫布。拍攝後預覽為實際 PNG 的縮圖，顯示效果仍受螢幕大小影響。
- 保留原有 Fit to Screen 排版、所有相機功能及管理匯出方式。M05.2 已加入，待使用者驗收。

## M05.2 自拍倒數
- 客人可選 Off（預設）、3s、5s、10s；按快門開始倒數，到期自動拍攝。重新拍攝保留本次選擇；重新整理網頁回復 Off。
- 倒數期間鎖定快門、鏡頭切換、匯入相片、句子及倒數選擇。可按「取消倒數」，離開頁面或切到背景時亦取消。倒數使用單調時鐘計算剩餘時間，不因逐秒延遲累積誤差。
- 大型數字只在取景區的 HTML 介面顯示，不參與 Canvas 合成，不會出現在儲存相片。輸出仍為 1080 × 1920 PNG。
- 倒數列放在取景區外，保留原有自適應排版；小螢幕相框會等比例縮小。管理介面、相框素材、config.json 及共用文字渲染未修改。
- M05.2 尚待新版真機驗收；M05.3 尚未開始。
