# Mobile AR Photo Booth — M00 / v0.1.0

## 目的
手機瀏覽器即時相機 + 相框 + 文字，合成 1080 × 1920 PNG，客人自行儲存。無需 Codex、ChatGPT、Canva、API、後端或客人登入。相片不會上傳。

## GitHub Pages 部署（測試）
1. 建立 Public Repository `mobile-ar-photo-booth`（GitHub Free）。
2. 解壓 ZIP，將所有檔案及 assets 資料夾上傳至 Repository 根目錄（不要額外套一層資料夾）。如 `.nojekyll` 沒有顯示，可在 GitHub 建立此空白檔案。
3. Commit 至 main。Settings > Pages > Deploy from a branch > main > / (root) > Save。
4. 開啟 Pages 顯示的 HTTPS 網址。完成真機測試後才製作正式 QR Code。
5. Settings > Collaborators 邀請同事的 GitHub 帳戶，接受邀請後可修改。建議共同使用分支及 Pull Request 作版本管理。

## 本機測試
在此資料夾開啟 Terminal，執行 `python3 -m http.server 8000`，瀏覽 http://localhost:8000/ 。直接打開 index.html 可能無法讀取 config.json，並非正式測試方式。相機需要 HTTPS 或 localhost，以及相機授權。

## 更新設計（不需要 AI）
- `assets/frame.png`：透明 PNG，1080 × 1920，保留檔名；中央透明。相框上可直接包含 logo、文字。現有相框為臨時示範。
- `config.json`：修改 eventName、tagline（網頁標題及副標題）、headline、subtitle、footer、credit（合成至圖片的文字）。若文字已包含在 PNG 內，將相應文字設定為空字串 `""`。defaultCamera 可為 `user`（前置）或 `environment`（後置）。保留 JSON 格式及雙引號。
- `style.css`：網頁介面。
- `camera.js`：相機、裁切、合成、預覽、分享及下載功能。
- 更改後 commit；待 Pages 部署完成，再重新整理手機網頁。

## M00 驗收
- 示範快門、預覽、重新拍攝、下載 PNG，核對 1080 × 1920。
- 選擇本機圖片，確認相框及文字合成。
- iPhone Safari / Android Chrome：允許及拒絕相機權限、前後鏡頭、畫面裁切、拍攝、重新拍攝、分享/下載、手動儲存至相簿。
- 確認不會上傳相片；確認手機尺寸及實際相簿儲存流程。
- 測試環境限制網頁導航，單檔嵌入預覽已通過示範、下載尺寸、重拍、匯入與合成測試；GitHub Pages 部署及真機功能尚待驗證。

GitHub Pages 正式活動使用前請確認服務條款與用途相符。此版本未包含管理工具、正式素材或正式 QR Code。
