# 枋山二號隧道西口

[前後比較](./v596-portal-fit-review.html) · [模型尺寸與淨空](./v596-portal-fit.md) · [逐景數據](./v596-portal-fit-evidence.json)

ab9e0dc305c1a4ff80ca66d1ee7773b20ba686b7 → c584861c269ce69d8331fe1c91f021799c4e8686。西口縮小並接齊拱圈與內襯。採用模型軌距與車體包絡，未取得實測尺寸。

[候選](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/49606472838) 與 [合併後](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/49613135288) 各通過 495 項回歸與 209 張畫面檢查。人工比較本機前後四張站東入口畫面，未另解碼整批 CI PNG。official-inputs 跳過。單模型審查。

CI Chromium 141.0.7390.37 SwiftShader，固定動畫相位、原生 RAF，暖機 30 幀後取 60 幀，三份紀錄重疊。每輪 42 筆正式、42 筆診斷、28 組比較，基準為 9a64af3，另有同版優化開關。依 CI 彙整，未獨立重算原始檔。七景同版開關下，兩輪桌面與手機視窗各有一景平均影格時間變長。P95 退步景數在候選為桌面一景、手機視窗三景，合併後各兩景。鳥瞰主畫面仍 1578 次繪製，未計入陰影等其他通道，未達 45 次目標。未驗實體手機及動態遊玩速度。
