# 台27線勝利星村東側

基準 c584861c269ce69d8331fe1c91f021799c4e8686。勝利星村為青島街意象縮景，縮至 30% 後，台27仍使用半徑 3.8 模型單位的舊避讓圈。現以整個模型世界座標外框四角最遠距離加 0.12 步行空間，得 1.279306。保留 0.05 鋪面間距、河川、地形、既有道路鐵路與建物檢查。其它道路及互動範圍不變。

沿用國土測繪中心 ROAD 1150409，CI 47588624874，artifact 15961707782。來源 SHA256 見 scenic-v30/extra-provincial-source.js。台27原有 87 點，12 公尺簡化，來源抽樣最大偏離 11.3 公尺。舊缺口端點為模型逆投影，保留中間的來源折點，未直線虛接。可重算簡化中線長度。

~~~sh
echo '{"type":"Feature","geometry":{"type":"LineString","coordinates":[[120.48889824196429,22.672277504910717],[120.4921807,22.6827503],[120.49434615663266,22.684835858673466]]},"properties":{"id":27}}' > /tmp/pt27.geojson
ogr2ogr -f GeoJSON -s_srs EPSG:4326 -t_srs EPSG:3826 /vsistdout/ /tmp/pt27.geojson | python3 -c 'import json,sys,math;p=json.load(sys.stdin)["features"][0]["geometry"]["coordinates"];print(sum(math.dist(a,b) for a,b in zip(p,p[1:])))'
node --test tests/v596-pt27.test.mjs tests/v596-combined-geography.test.mjs
~~~

TWD97 TM2 121 投影約 1528.42 公尺。恢復顯示 5.473370 模型單位。待查長度 16.856985 → 11.383615，未顯示細分段 842 → 565，缺口 9 → 8。本機 Chromium SwiftShader 兩種視窗核對前後完整清單，其他路線與八個剩餘缺口一致。舊版僅加同鏡頭按鈕。原 stationRoadEvidence 另存舊台27線清單及雜湊。道路寬高、建物為示意，未確認車道或通行狀態。下一輪查萬年橋周邊及國3未核實橋位。
