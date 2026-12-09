# V6.00 第二輪：啟動修復、全縣高程與全覽取景（候選）
- 基準 0ba367acfa66d92de02ec8f70933267cc504eca6；既有 CI 48241561699 仍在執行瀏覽器，regression、terrain-source-assets、qa-perf-smoke 已通過；這些舊檢查未進入 /v600/。
- 修正 v600/index.html 入口 scene.js 不存在，改 main.js。新增獨立 V6 原生測試及附加至既有 QA 工作的 WebGL 兩視窗驗收，保留既有 V5 測試與存檔。
- 實際讀取同 SHA artifact 16252994917 的 manifest、二進位高程：Copernicus GLO-30 Public DSM EGM2008 m，WGS84；0.003° 220×400 176000 bytes、88000有效、-1~2955m、SHA256 d42b3651c02e7ad812085b73ebb5cbf9807316cc17cda36a80bd92dd6dc4068f；0.001° 660×1200 1584000 bytes、791340有效、660無效、-1~3051m、SHA256 78516052b47f6074c5c58f40b2791535403392a62d882cfa3fdf8ce728b59536；均與manifest一致。https://registry.opendata.aws/copernicus-dem/；原GLO-30授權及署名沿用 county-map-sources.md。
- V6 改用0.001°來源格網，維持原WGS84投影/分段美術高程，不補NoData。以33鄉鎮既有概化 M/L/Z行政路徑的向量掃描線取代100m級canvas取樣，奇偶環、跨鄉鎮聯集；並不是獨立實測岸線或水域。只保留實際引用頂點以節省GPU記憶體，不改三角面形狀。
- 讀取同SHA model.json artifact 16254840834，以 Shapely 2.1.2 對既有模型33多邊形聯集做獨立三角形重心取樣：粗格54697面、細格492384面；枋寮至獅子近區(120.58–120.72E,22.23–22.40N) 3635→32568面。這是模型多邊形代理計算，不是新版瀏覽器實際三角數、海岸精度或全縣GIS驗收。
- 依實際使用頂點包圍盒與相機水平/垂直視角計算全覽，避免手機裁切；距離漸調霧密度，非實測天氣。新增實際相機投影收據、枋寮/枋山/獅子雙視窗截圖。尚待同SHA WebGL、裝置效能、真實水域和橋隧高程、角色/碰撞/社福功能整合。任何 CI 綠燈不代表正式批准；main、既有正式入口和存檔不得改。
