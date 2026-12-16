# 大鵬灣來源魚塭岸緣

基準與回退點 89e6365b0d71206df06521278a9f0d17b737088b。既有水面在最高地形樣點上方 .018 模型單位，原本岸線下方缺少側面。沿原有輪廓補上土色側面。示意縮景，沒有實測池深、堤高或材質。

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL 1.0。[來源、原始雜湊與篩選方法](v596-source-pond-road-clearance-20261215.md)。mapped-ponds-v557.js SHA-256 仍為 6a6d849f671926c23bb66ad21b76431d06cf72ba415270b67a6826940d2368bb。

每段以不超過 .035 的間距取樣地形，兩相鄰段共用較低的基腳標高並下埋 .003。上緣逐點沿用水面，獨立法線和乾岸色彩，不套用泡沫及反射。沿用水面網格，多 2678 個三角形。沒有新增碰撞範圍。此法驗證模型取樣，未證明取樣間所有地形三角形都貼合。

執行 node --test tests/v596-pond-bank.test.mjs，驗證凹陷、錯誤高度、全部來源輪廓的端點接合、索引和屬性。透過 mapped-ponds-detail-view 固定視角比對 1280×800 與 390×844。核對 world.dataset.pondBanks 與原始 mappedPonds。219 口、1339 面、7323 個含端點重複的取樣，原間隙均 .018。保留 30 筆拒絕，不藉縮小淨空範圍增加數量。後續再核渡輪保留範圍與環灣路網。
