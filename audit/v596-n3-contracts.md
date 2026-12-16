# 國3九如段工程里程與道路交集

2026-12-16，基準 89e6365b0d71206df06521278a9f0d17b737088b。新增可載入 QGIS 的 [GeoJSON](v596-n3-contracts.geojson)，不改公開場景或通行。93 筆均保留 unknown。移除本次三個 audit 檔即可回退。

## 來源和判讀

- [高公局 95554](https://data.gov.tw/dataset/95554) 耐震補強工程 V3 CSV。M38FZ 的國3 386K+000 至 391K+477 是多個範圍之一，106 座合計含其他國3區段和國10。M38F3 的國3 387K+553 至 388K+660 欄列 0 座，無法據以認定有橋或無橋。
- [95016](https://data.gov.tw/dataset/95016) 國3中線樁、[NLSC ROAD 1150409](https://data.gov.tw/dataset/73232)，政府資料開放授權條款第 1 版。2026-12-11 Geofabrik Taiwan [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，衍生圖資採 ODbL 1.0。各檔版本或雜湊見程式與 [來源紀錄](v596-n3-posts.md)。
- [30616](https://data.gov.tw/dataset/30616) 的國三資料為西湖溪橋，[18396](https://data.gov.tw/dataset/18396) 為泰山、林口跨越橋。[16195](https://data.gov.tw/dataset/16195) 代理 CONNECT 403。仍缺高公局逐橋名稱、方向與起訖資料。

## 從端點比對到線段切分

重跑 af2dd3d5195e0b44bd092343f53f632f8b72eb92 的 node audit/v596-n3-screen-20261215.mjs，6112 個樣本，四筆優先線索。新增 GDAL/OGR EPSG:3826 整線包含判斷。69 條 OSM 國3主線各建立 6 m 緩衝區，18 筆整線被單一區域涵蓋，75 筆未符合，可能跨 way 或位於匝道。此篩選不檢查方向與競爭道路，不能取代原先的角度和衝突檢查。

僅對前述四筆估算標案重疊，其餘 contract 留空代表未判讀。於相鄰百公尺樁間內插工程界，以中線法向兩側各 20 m 與線位求交，依 387K+553 切分兩向，輸出 95 個 WGS84 線段。lo_m、hi_m 為端點投影估算里程，length_m 為投影折線長度。米數取整或小數位僅供重算，沒有測量精度保證。

|NLSC|OSM 與版本|M38FZ 內長度 m（含重疊）|其中 M38F3 m|
|---|---|---:|---:|
|52365|294847804 v11|1770.90|1099.14|
|52366|294847806 v9|1769.48|1103.37|
|52371|309150427 v12|25.38|0|
|52372|294847805 v13|25.29|0|

前兩筆終點里程距 388K+660 僅約 5 至 6 m，簡化線與內插誤差可能影響判讀。後兩筆保留路堤線索。下輪優先查 M38F3 工程圖或竣工清冊的橋端樁號，不直接套用分標界。

## 重跑

在根目錄用原始 95016 ZIP、95554 CSV 執行。內建雜湊、93 筆原端點一致性、反向切分、長度守恆與筆數斷言。兩次重建位元組一致，ogrinfo 讀回 95 筆。單模型審查。未執行場景 CI、WebGL 或計時。

```sh
/usr/bin/python3 audit/v596-n3-contracts.py 95016.zip 95554.csv | cmp audit/v596-n3-contracts.geojson -
ogrinfo -so -al audit/v596-n3-contracts.geojson
```
