# 枋山二號隧道西口縮景修正

沿用 Geofabrik Taiwan 2026-12-11，© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) ODbL，way 107157284 v9 的西口 120.6720477 E、22.2658473 N 與原有洞軸。參照一號隧道 107157358 v10 的模型比例。來源只用於平面位置，無現地斷面、高程或工程安全認證。下列數值皆為模型單位。

原版 ab9e0dc 的二號洞內寬 0.232、拱頂 0.289、外寬 0.284，內襯橫向縮至 98%、垂直縮至 99%，且取點數與拱圈不同。新版沿用一號洞依軌距 0.038、列車比例 0.1 與車廂包絡推算的斷面。內寬 0.204、拱頂 0.275、外寬 0.24808。拱圈和內襯使用同組頂點，底板鋪至內壁。保留原列車遮蔽、支撐軌與地形裁切方式。

## 重跑

~~~sh
node tests/v596-tunnel-sweep.test.mjs
node audit/v596-portal-profile.mjs > /tmp/portal.json
blender -b --factory-startup --python-exit-code 1 -P audit/v596-portal-profile.py -- /tmp/portal.json
~~~

本機使用 Blender 4.3.2 從 Three.js 內表面三角形向上檢查拱圈與內襯各三處。接縫最大差 0，保守車體包絡邊角距頂約 0.012456。另以原模型平坡、兩款五節車各 340 步掃描二號洞，最小頂距蒸汽車 0.049789 → 0.038481，現代車 0.107271 → 0.091971。最小水平側距 0.027349，最小底距 0.02335。縮小後餘裕減少，仍通過既有門檻。只涵蓋當前模型與取樣位置。下輪查橋隧銜接或台 27 缺口。
