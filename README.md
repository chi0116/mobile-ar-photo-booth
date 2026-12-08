# Mobile AR Photo Booth — M03.1.1 / v0.2.1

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
M02 已由使用者完成 13/13 真機測試（2026-12-08，基準 commit 278d998）。M03.1 已由使用者完成 12/12 真機測試（2026-12-08，commit 6a7ff3a）。M03.1.1 僅更新 HTML/CSS 排版，保留 camera.js、config.json 與 frame.png；Chromium 排版測試 7 種視窗尺寸 × 3 個介面狀態通過。新版真機驗收尚待完成。
正式活動使用前須確認 GitHub Pages 服務條款與用途相符。管理介面尚未開發。
