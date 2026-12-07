# V5.62 跨層次深化（候選）
P0：保留V5.60/V5.61接地修正，增加接觸頂點最大間隙，避免最小間隙=0被誤讀為每個腳底都貼合。P1：四個來源景點原位建模以實際繪製的道路鐵路寬度加保守緩衝進行幾何檢查；保留原有官方道路來源、河道、保留區，仍不得移動地物或冒稱未放置模型完成；不調整線位、交通導航或施工高程。P2：鵬灣跨海大橋官方單塔非對稱單面複合斜張橋外型；橋腳由既有OSM平面輪廓截面推導，雙支腳單塔、9索及橋面側緣；官方公布579m/30m/71m/17m/20m供核對，3D高度、塔位及索為縮景示意，無工程圖不得當成實測。本版不新增橋墩阻塞潟湖唯一出口，不改源線、橋面或運輸；開啟橋段運動待實測建模。P3：農田行紋抗鋸齒及建成區分類暖色層次，非實測田區/房屋。P4：綠蠵龜、臺灣梅花鹿、灰面鵟鷹，區域教育示意、來源見模組ECOLOGY_SOURCES；海龜完整示意活動圈避陸與渡輪，鹿依土地覆蓋分類及地面腳位，鷹為秋季過境展示非當前觀測。缺安全示意面時保留未配置收據。P5：分離開放海域與內陸水域音效權重（不在魚塭播放外海浪聲）；生態近景LOD、全覽/背景隱藏、減少動態偏好；記錄draw calls/triangles而非宣稱實測FPS。保留既有V5.61所有驗收規格，新增8項提交前合成檢查及完整CI。
來源：https://media.taiwan.net.tw/zh-tw/portal/travel/details/attraction_a15010400h_000441
https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=198
https://www.oca.gov.tw/ch/home.jsp?dataserno=202401260015&id=220&mcustomize=research_view.jsp&parentpath=0%2C2%2C219
https://www.ktnp.gov.tw/News_Content4.aspx?n=5FFD3F069D988527&s=95AA9DEED59AFE8F&sms=5DFE1CEE0F8B6FFD
https://www.ktnp.gov.tw/cp.aspx?n=878A02401BC1B95E
仍未完成：縣鄉道及省道未接合來源、全部車站/建物/橋梁實際位置及高度、完整河道海灘港區比例、更多保育類/海洋物種查證、全圖美術及實機效能。不得將本候選自動測試視為全域驗收；未批准發布。