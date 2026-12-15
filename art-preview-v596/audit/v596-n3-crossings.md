# 國 3 平面交會比對 · 2026-12-15

基準 f1217c58fa8e904329ca5dcd48350c12750b1bdd。從工具的圖資比對選單開啟五組國 3 局部比對，關閉即清除。顯示十六條 OSM 道路、鐵路或水系線與十五個平面交點的選配圖層。藍色為國土測繪中心國 3 分段，紅色為地方道路，紫色依圖例為鐵路或屏 75，綠色為排水或河川。為看清交會關係，同組線條畫在共同示意平面。無新增通行或碰撞，不推定實測高程。93 筆 unknown 維持原值。

資料沿用[內政部國土測繪中心 ROAD 1150409](https://data.gov.tw/dataset/73232) 之 national3-source-v552.js，經緯度取至小數六位。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[Geofabrik Taiwan 2026-12-11](https://download.geofabrik.de/asia/taiwan/taiwan-261211.osm.pbf)，SHA-256 由擷取程式核對。衍生資料 n3-crossings-v596.js 依 ODbL 1.0 提供，保留版本、交點、角度、端點距離及主線比對。官方清冊 16195、設施養護里程 175946、百公尺樁 95016 本輪代理連線 502，未用於判定。

以 GDAL/OGR 將 WGS84 經緯度按傳統 GIS 軸序轉至 TWD97 TM2 121（EPSG:3826）。在區域擷取的 22,293 條 OSM way 內，排除高速主線及匝道作為橫交線，僅取交角至少 30 度、距兩條線各端皆至少 1 m 的穿越點。首節點範圍限制可能漏長線，未納入同向、相切與端點連接，不可推論其他地方沒有道路。93 條中 71 條有 137 個交點。再用同一條橫交線與 OSM 國 3 主線交點比對，54 個在 6 m 內有單一對應。這是圖資間平面差，不是實地測量誤差。

| 選取區域 | NLSC | 橫交 OSM way 及版本 | 交點數 | 平面差 m |
|---|---|---|---:|---:|
| 斜張橋東側 | 52365、52366 | 591765670 v3、591765676 v2、591765677 v3 | 6 | 1.71–4.14 |
| 九如 | 52371、52372 | 350914280 v2 排水涵管 | 2 | 2.20–2.29 |
| 林邊 | 49247 | 797846692 v6、923365077 v8 屏東線及 1014349573 v1 地方道路 | 3 | 2.01–3.06 |
| 屏 19 德新路 | 49087、49364 | 403166899 v4 | 2 | 0.43–5.02 |
| 五魁橋、東港溪 | 49084 | 520362147 v4、367412928 v26 | 2 | 0.43–4.23 |

## 534c8f4 後續校正

新增兩組局部比對及六段連接道路。OSM 共用節點和版本見 v596-n3-junctions.json。屏 19 兩側分別接 157740161 v20、403166900 v7。五魁橋兩端連接縣 189 太平路、連成路，東南端在節點 2833580647 接兩段屏 75。東港溪只取原始 way 的 132 至 142 號頂點（從 0 起算），保留原座標，不外推河道。

NLSC 49084 與五魁橋及東港溪兩個平面交點的投影直線距離為 86.49 m。五魁橋標 layer=1，該點對應國 3 為 1318024772 v2（layer=2）。東港溪交點對應國 3 為 520362146 v7（layer=1）。僅按來源標記顯示相對層次。屏 19 的交點分別對應 227649808 v39、227649807 v40，不把 5.02 m 偏差當成實地偏移去移動道路。

全縣鐵路與林邊交會原本共用 rail，改用 n3- 前綴區分五個局部選項。新增兩組桌面及手機截圖檢查，全套預計 199 張，實際數量以 CI 為準。

九如兩段交角 88.7 與 89.0 度，涵管 layer=-1。OSM 主線有 embankment 標記，仍無橋梁清冊或斷面。斜張橋東側六點僅對應橫交地方道路，不能延長到高屏溪中心。林邊 viaduct 標記不代表已量得鐵路淨空。下一步比對其餘 39 個候選，優先核對其他省鄉道及國 3 路段。

## 重現

Node 22 以上、Python 3.11 以上、pyosmium、GDAL Python bindings。PBF 用上述固定日期版本。可在不同環境執行擷取與投影。

```sh
node --input-type=module -e "import {NATIONAL3_EDGES as e} from './scenic-v30/national3-source-v552.js';console.log(JSON.stringify(e))" > edges.json
python3 audit/v596-n3-extract.py taiwan-261211.osm.pbf > ways.jsonl
python3 audit/v596-n3-crossings.py edges.json ways.jsonl > crossings.json
python3 audit/v596-n3-junctions.py taiwan-261211.osm.pbf | cmp - audit/v596-n3-junctions.json
python3 audit/v596-n3-views.py crossings.json ways.jsonl
node --test tests/v596-n3-crossings.test.mjs
```

最後一支 Python 程式預設比對提交內容，另加 --write 才會重建。原始點位量化與版本差異須另查。
