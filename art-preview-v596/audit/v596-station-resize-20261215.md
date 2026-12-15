# 屏東站首幀與勝利星村（2026-12-15）

基準 staging/v596-catchup-combined-20261215 的 a44be26c7ebe4728577ff69064ff2e6e87706072。原公開來源 1e25f3d，這個候選不代表已發布。

## 變更

- 原本 ResizeObserver 另排一個動畫回呼，可能在地圖繪製後才重設 WebGL 緩衝區。改由觀察器標示待更新，與畫質變更合併，在下一個實際繪圖幀開始時套用最新尺寸。隱藏頁面、開啟室內場景或 context lost 期間不單獨重設畫布。
- 屏東站後方的黑瓦屋為勝利星村縮景。沿用 county-content.js 的 [景點來源](https://www.tad.gov.tw/m1.aspx?id=A12-00501&sNo=0001016) 及 120.48449,22.678632 參考點，保留原選址、景點入口與其他路網預留區。兩座屋脊朝上，屋面最低點 1.065 與牆頂 1.07 接合，屋脊條中心由 1.83 調到 1.51，再將院落整組縮至 30%。單棟屋頂長 2.68 → 0.804，兩屋中心間距 3.20 → 1.104 模型單位。行走邊界同步縮放，角色淨距維持每側 0.12，中間通道可通行。純美術示意，未實測園區屋舍。

## 證據

本機 Chromium 156、ANGLE SwiftShader，屏東站鏡頭先縮至 75% 容器高度再還原。用後註冊的 ResizeObserver 在新尺寸首幀讀取 WebGL 正中央一列 RGBA。舊版 390×844 及 1280×800 兩輪皆為單色。只改回呼時序後手機視窗分別 83、79 色，桌面 358、229 色。此探針檢查縮放清屏，不保證所有轉場皆無空白，不是效能量測。完整候選在 browser-smoke 的 resize-mobile.json、resize-desktop.json 各留兩筆，另保留 pingtung-station-ground 畫面。

Node 本機 483 項、county-model-audit 通過。執行 `blender -b --factory-startup --python-exit-code 1 -P audit/v596-village-blender.py` 以 Blender 4.3.2 對實際生成的 24 個網格做 BVH 接觸測試，8 組接合成立。仍須同 SHA 完整瀏覽器、地理與配對效能驗證。下次核對院落實際建物輪廓與高程、可見性和地理驗收狀態，以及國 3 未分類四筆線索（獨立稽核 f023128）。
