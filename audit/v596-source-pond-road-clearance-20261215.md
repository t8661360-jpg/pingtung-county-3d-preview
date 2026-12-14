# V5.96 來源魚塭與實際主路外緣

基準 source `9a64af3ad9102fb05a3d0e2acf5b60886dc8e4c9`。這輪恢復具來源依據、能通過原有安全餘量的兩筆魚塭，不補台27線未知缺口，也不改魚塭位置或輪廓。

## 原始資料與基準收據

- 魚塭來源：[OSM bbox 120.425,22.451–120.471,22.492](https://api.openstreetmap.org/api/0.6/map?bbox=120.425,22.451,120.471,22.492)，原始 artifact `15959815872`，SHA-256 `58213c17cc9c58b9f01e4e869e1042f889479af8a2ea5bb84830d080da2177c6`。© OpenStreetMap contributors，ODbL；完整處理方式見 `audit/v557-pond-bridge.md`、`audit/v585-pond-clearance.md`。
- 專案保留的249筆、1503點來源在 `scenic-v30/mapped-ponds-v557.js`。本輪該檔案逐位元未改，SHA-256 `6a6d849f671926c23bb66ad21b76431d06cf72ba415270b67a6826940d2368bb`。沒有重新簡化、裁切、搬移或增加來源面。
- 基準 browser run `49407574957`、artifact `16818408657`，ZIP SHA-256 `639a60b799913f95b53df8ea17d11aa3e5adea547956bf286cb6217976ac8674`。desktop/mobile 的 `mappedPonds` 收據完全一致：217顯示，31淨空拒絕與1來源微重疊；原因為22交通、4水系、5場景物件、1來源重疊。
- 台27線基準仍8處缺口、20.738048680798794模型單位未鋪。遮斷涉及水域、站區、建物及坡度；這輪未繞過這些限制，沒有新增橋高或連接未證實道路。

## 根因與變更範圍

來源魚塭原本沿用 `coverRoadClear` 的裝飾／遊戲交通保留圈。主路使用 `.69 + .55 = 1.24` 模型單位的半包絡，而道路實際鋪面與路肩遠窄於此。完整魚塭輪廓即使離實際道路很遠，仍會被當作交通衝突。

新增 `mapped-pond-road-clearance-v596.js`，讀取 `addGroundedRoadFinish` 真正產生的六層道路Mesh：鋪面、路肩、邊線、中線、橋板、護欄。使用原Float32頂點、索引與世界矩陣，將三角形投影至地面建立空間索引。轉角bevel及垂直橋體投影的線段亦保留，沒有僅憑名義中心線半寬推定外緣。

只有來源魚塭檢查會以這些實際三角形替換明確的主路遊戲保留圈。其他景物與碰撞仍使用原 `coverRoadClear`。鐵路、渡輪、步道、地方道路、國道、環灣道路、其他省道的原包絡，以及水系、場景物件、保留區的檢查與順序均保留。transport外加 `.025`、cell margin `.025`、cell step `.025`、budget 6000均未削減。找不到可使用的道路Mesh或發現不支援的幾何時回到原清除器，不放行未知幾何。

## 五筆候選，僅兩筆可恢復

以下距離均為模型單位，不是實地工程淨距。主路外緣距離由實際道路生成器的全部六層三角形計算；測試沿全線額外產生橋體層，形成保守的水平外緣集合。

| OSM ID | 原輪廓至主路中心線 | 至實際主路外緣最小距離 | 本輪處理 |
| --- | ---: | ---: | --- |
| [642360512](https://www.openstreetmap.org/way/642360512) | 0.9036266939 | 0.8166273038 | 原位恢復完整來源面 |
| [998666051](https://www.openstreetmap.org/way/998666051) | 0.9351184841 | 0.8481188353 | 原位恢復完整來源面 |
| [998666055](https://www.openstreetmap.org/way/998666055) | 1.1730355072 | 1.0860360436 | 維持交通淨空拒絕 |
| [998669210](https://www.openstreetmap.org/way/998669210) | 1.1573377631 | 1.0703381816 | 維持交通淨空拒絕 |
| [998669234](https://www.openstreetmap.org/way/998669234) | 1.1614160786 | 1.0744166938 | 維持交通淨空拒絕 |

後三筆還遇到[鵬灣大道二段 OSM 522537914](https://www.openstreetmap.org/way/522537914)的既有包絡，半寬 `.012`、buffer `.04`。完整原輪廓距該中線最小分別為 `.1016489977`、`.1022311812`、`.1016489977`；原兩層 `.025` 餘量與保守cell覆蓋仍拒絕。其中998669210雖有非常小的完整多邊形距離餘量，這輪沒有另造多邊形繞過程序，亦沒有縮小餘量湊足五筆。這三筆仍須後續獨立驗證。

## 精確預期收據與驗收界線

`audit/v596-pond-road-geography-change.json` 保存完整249筆基準與預期新收據，另列5筆ledger差異。僅前兩筆由 `rejected` 轉為 `rendered/circle`。其餘三筆保持拒絕，因主路的過大包絡不再提早截斷檢查，各自的 `legacy.samples` 由1變4，原 `exact` 失敗點、半徑與2次取樣完全不變。

| 欄位 | 基準 | 精確預期 |
| --- | ---: | ---: |
| rendered | 217 | 219 |
| unresolved總數 | 32 | 30 |
| rejected.clearance | 31 | 29 |
| reasons.transport-envelope | 22 | 20 |
| clearanceAudit.circleAccepted | 212 | 214 |
| clearanceAudit.polygonRejected / exactRejected | 31 | 29 |
| clearanceAudit.legacyCellSamples | 115 | 122 |
| clearanceAudit.exactCellSamples | 267 | 265 |
| clearanceAudit.cellSamples | 382 | 387 |
| surfaceDetail.effectPonds | 133 | 134 |

其餘欄位、244筆未變ledger及所有249筆來源位置／頂點元資料應完全相同。既有泡沫是示意動畫；兩筆恢復中只有642360512的確定性泡沫開關啟用。

本機13項相關測試通過，包含實際道路外緣、世界座標轉換、缺失幾何回退、原buffer、水系／場景／保留區／渡輪仍拒絕、全249筆原輪廓與資料hash、完整入口語法。道路外緣測試檢查83,800個三角形，這是測試用保守道路集合，不冒稱實際整個場景的三角形數。

這個執行環境的 `/usr/bin/chromium` 僅剩包裝器，`/usr/lib/chromium/chromium` 不存在，未能本機執行完整WebGL。因此219／30與完整after收據仍為嚴格預期，必須由整合同SHA的CI browser與成對地理驗證確認；若不完全相符，應阻擋發布並查明差異，不能修改數字假裝通過。
