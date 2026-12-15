# V5.96 配對效能驗證：固定動畫相位

## 實際失敗與定位

候選 `bb25587312b1c481f2e68bc9a9ac5d7620fdfb07` 的 466 項回歸及桌面／手機完整 189 張 browser 驗證通過，但 [CI 49419589181](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/49419589181) 的手機配對效能 job `152116175839` 未通過。保留的 [artifact 16825610077](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/49419589181/artifacts/16825610077) 含 21 個正式測量、19 個診斷與 10 個比較，屬於不完整結果，不能作為發布驗收。

Artifact ZIP SHA-256：`7dcb00402644e8daef0c4aa048e5f0ed69fee84c4c312bd8f94837849bd33882`。

根因是正式與診斷 context 執行了不同數量的動畫影格。`reducedMotion` 沒有暫停列車，列車在稍後的屏東車站診斷中進入鏡頭。精確 count alignment 閘門因此正確拒絕這組資料。

| 屏東車站 optimized 樣本 | 主畫面 calls | 主畫面 triangles | 其中列車增量 |
| --- | ---: | ---: | --- |
| 正式測量三張 | 113 | 574,699 | 此時列車未進入視野 |
| 診斷第 1 張 | 135 | 575,851 | 22 calls、1,152 triangles |
| 診斷第 2 張 | 146 | 576,379 | 33 calls、1,680 triangles |
| 診斷第 3 張 | 155 | 576,763 | 42 calls、2,064 triangles |

逐層差分確認，新增部分完全由「縣圖五節列車」及 `train-body-static-box-batch` 構成。其餘圖層在預期 WorldCover 實例減量之外保持一致；非主畫面通道仍為 239 calls、82,596 triangles。來源實例的矩陣、色彩、頂點及前綴驗證通過，不足以取代這項失敗的場景一致性檢查。

稍後完成的桌面 job `152116176337` 也在屏東車站發現相同情況：三種版本的診斷都比正式樣本多出 56 calls、2,748 triangles，全部屬於同兩個列車圖層。基準／control 為 `252 / 1,096,349 → 308 / 1,099,097`，optimized 為 `252 / 610,821 → 308 / 613,569`。舊 run 完整失敗附件為 [artifact 16826346130](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/49419589181/artifacts/16826346130)，ZIP SHA-256 `cbb698b9ed63900bfa81448e9bb346c058e1f3f4c061333c0f190491536874a2`。兩裝置的失敗原始證據皆保留，沒有把其中部分結果當成全矩陣驗收。

## 修正範圍

只在配對效能測試建立的新 context 中，於載入頁面之前把 JavaScript `requestAnimationFrame` callback 收到的模擬時間固定為 `0`。三種版本及正式／診斷兩階段使用同一設定。

原生 RAF 仍正常排程、回傳 handle 並支援取消。`performance.now()`、`Date.now()` 及 timers 保持原樣；FrameGovernor 在 render 完成後讀取的仍是真實 wall-clock 間隔，CPU／GPU 診斷也保持真時計量。

9a 基準與本候選的縣圖皆從 `last=0`、`clock=0` 開始，以非負 `dt` 累積模擬時間。固定 callback timestamp 使列車與其他依該模擬時間運行的地物保持同一狀態；鏡頭仍可依每幀插值及真實時間完成移動。

每份測量記錄保存原生 RAF 進度、真實計時進度、固定的模擬相位，以及實際列車站點／下一站／輪軌資料與雜湊。單一視角的相鄰樣本、正式與診斷 context、三種版本都須通過相位比對。原生 calls／triangles 及主畫面、陰影的精確比對門檻保留。

## 驗證及解讀界線

- 完整互動 browser suite 不安裝此測試 shim，繼續驗證玩家操作與會運動的列車、人物等功能。
- 玩家頁的 runtime 與動畫程式沒有為本修正而改動；基準 checkout 也保持原 SHA 及 tracked-clean。
- 新測量屬於**固定動畫相位的場景渲染比較**，不能直接稱為完整動態遊玩的效能或實體手機 FPS。
- 先暖機 30 幀，再取新的 60 幀滾動視窗；三份相鄰 receipt 仍彼此重疊，不是三次獨立試驗。
- 舊失敗資料會保留。新候選必須重新完成同 SHA 的完整 CI、42 個正式測量、42 個診斷及 28 組比較，並經畫面與時間資料複核後才可發布預覽。

本文件記錄修正理由與驗證方式；是否已完成新候選驗證，應查閱該候選的實際 CI 與公開 `release-info.json`。
