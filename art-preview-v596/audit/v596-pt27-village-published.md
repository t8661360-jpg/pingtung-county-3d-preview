# 台27線勝利星村東側

[前後畫面](./v596-pt27-village-review.html) · [來源及重算方法](./v596-pt27-village.md) · [逐景數據](./v596-pt27-village-evidence.json)

c584861c269ce69d8331fe1c91f021799c4e8686 → d1a3390b4ac7659c7e0d4bbb355e21f73c439524。依園區縮景的實際模型範圍校正台27線避讓距離，恢復顯示約 1.53 公里來源簡化線。其餘八處缺口未變。初次本機檢查發現座標作用域錯誤，已修復並重跑。

[候選](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/49632481987) 及 [合併後](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/49641260953) 各通過 496 項回歸、桌面 89 張及手機視窗 122 張畫面檢查。人工檢視本機四張前後畫面。未另解碼整批 CI PNG。official-inputs 跳過。單模型審查。

CI Chromium 141.0.7390.37 SwiftShader。固定動畫相位、原生 RAF，暖機 30 幀後取 60 幀，三份紀錄重疊。兩輪各 42 筆正式與 42 筆診斷、28 組比較，基準為 9a64af3，另有同版開關。依 CI 彙整，未獨立重算原始檔。同版開關七景，候選桌面三景 P95 變慢，手機視窗平均與 P95 各一景變慢。合併後桌面兩景 P95 變慢，兩視窗均無平均變慢。鳥瞰主畫面仍為 1578 次繪製，不含陰影等其他通道，未達 45 次目標。實體手機與動態遊玩速度未驗。
