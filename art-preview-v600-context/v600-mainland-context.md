# V6 縣外地形與手機全覽修復候選
- 2026-12-10 使用者手機截圖確認 V6.00 公開頁可載入，縣界外錯誤呈現海面；Pages 48427300155 成功，公開 SHA dec0a65e5af6181f5540ab56cd2fa0022e5d2559。
- 基準 7469ba3d6f976aab75bb7c35e4f3f3338b57bfbe。來源：county-context-land.js blob ce0647554c9153b82da9dd2e5e4997dc1b4bd2cc；國測中心輪廓經 Taiwan Atlas 2021.9.20 https://github.com/dkaoster/taiwan-atlas，2299點本島單環，MIT衍生程式包。沿用同SHA 0.001度 Copernicus GLO-30 DSM artifact 16309640325，非DTM。
- 以本島環分類既有DSM格網縣外三角面；縣內遮罩、三角面、ground與全覽 bounds 保留，共用頂點與獨立背景材質；海面限制於資料圖窗，圖窗外中性背景，裁切非真實海岸。
- CI48353367801，QA artifact 16310465448 手機返回全縣視角斷言失敗；當時無失敗相機收據，不確定根因。切換清除控制器慣性與 revision 收據、保留原門檻，記錄失敗證據。
- 純函式前置結果 {"contextPoints":[true,true,true,true,false,false],"countyFaces":[2,2],"contextFaces":2,"boundsUnchanged":true,"contextGroundUnresolved":true,"nodataContext":0,"countyIndicesUnchanged":true,"countyPositionsUnchanged":true}。新增原生測試；完整Node、WebGL、手機畫面、效能與地理精度仍待同SHA CI。原公開頁不覆蓋，不調整核准、排程或dot。
