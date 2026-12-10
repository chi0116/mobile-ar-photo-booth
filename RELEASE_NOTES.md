# Mobile AR Photo Booth — v1.0.0
Official Event Release candidate / 2026-12-10

**狀態：候選版本，待最終驗收及活動放行。** 功能基準 v0.3.10 (16975f60a5ef57382b1a8db132055bf422f8502c)。只統一頁面版本與快取字串，不改程式邏輯、CSS、活動設定、相框、URL、QR Code。
- 訪客：https://chi0116.github.io/mobile-ar-photo-booth/
- 管理：https://chi0116.github.io/mobile-ar-photo-booth/admin.html
- 原始碼：https://github.com/chi0116/mobile-ar-photo-booth
- 已驗證舊標籤 v0.3.8，保留 release/v0.3.8。候選備份分支 release/v1.0.0 應指向本次候選 commit；發佈前核對。
## 驗收紀錄（使用者回報）
| 階段 | 結果 | Commit |
|---|---|---|
| M00–M01 | 通過 | 278d998 |
| M02 | 13/13 | 278d998 |
| M03.1 | 12/12 | 6a7ff3a |
| M03.1.1 | 9/9 | dac3f3c |
| M04.1 | 26/26 | 1cc2beb |
| M05.1 | 初次 6/12；經 M05.1.1 修正 | f2b1a77 |
| M05.1.1 | 14/14 | 6aa24d1 |
| M05.2 | 20/20 | da93b2e |
| M05.3 | 22/22 | 166ec9e |
| M05.4 | 22/22 | 869b1e5 |
| M05.5 | 初次 27/28；經 M05.5.1 修正 | 46eb75e |
| M05.5.1 | 14/14 | bd3a130 |
| M05.6 | 30/30 | aa84ba5 |
| M06.1 | v0.3.8 Release 建立；本文件補齊先前未合併紀錄 | aa84ba5 |
| M06.2 | 5/5 | QR 原址不變 |
| M06.3 | 24/24 | 1a4cfaa |
| M06.4 | 26/26（含20次重拍） | 16975f6 |
| M06.5 | 待最終驗收 | v1.0.0 候選 |
| M07 | 待交接 | — |

## 功能與設定
- 前後鏡頭、匯入本機相片、完整 9:16 畫面、四種句子模式、自訂透明相框、倒數、動畫、相簿儲存、分享、下載、縮放、管理頁即時預覽及匯出、首次指引、私隱及錯誤處理。
- AR PHOTO BOOTH / 為此刻留下一張回憶；前置鏡頭、B 隨機模式、三句原有句子及最新相框。64px、#700000、(540,1830)、system、描邊 3px。倒數預設 Off；四種動畫及相簿、分享、下載、縮放啟用。
- 1080×1920 PNG，本機合成；系統分享及相簿由裝置處理。
- config.json blob: fbbab15dddb26616790121dd0a2e2bab3d51bf69
- assets/frame.png blob: 98fd2b55007ca1731d8fceea4ed7c5772274aceb

## 發佈及還原
1. 完成 FINAL_ACCEPTANCE.md，特別是場地網絡及預期同時使用量實測。不能以單機或程式測試代替。
2. 在 GitHub Releases 建立 v1.0.0 標籤，target 選已核對的 release/v1.0.0；標題 Mobile AR Photo Booth v1.0.0 — Official Event Release。確認 SHA，勿覆寫舊標籤。
3. 保留舊 Release、備份分支及原 QR。管理同事可在 Admin 本機修改及匯出，具 GitHub 權限者提交 config.json 與 assets/frame.png；試拍確認。
4. 修改前先匯出現行設定及相框。設定錯誤時提交有效備份；程式回歸由維護者審核差異，以新 commit 還原，不強制推送 main。緊急切換 Pages 來源須確認舊活動設定合適，修復後再切回。
5. 私隱、平台條款、應變詳見 PRIVACY_RELIABILITY.md；場地操作詳見 EVENT_ACCESS_CHECKLIST.md。
