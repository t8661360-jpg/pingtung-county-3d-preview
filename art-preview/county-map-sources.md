# 全縣地圖資料
- 鄉鎮市界：內政部國土測繪中心「鄉鎮市區界線（TWD97 經緯度）」資料，經 [Taiwan Atlas 2021.9.20](https://github.com/dkaoster/taiwan-atlas) 轉為拓樸與簡化後，本專案擷取屏東縣 33 區、轉為 SVG 平面路徑並自訂代表點。非即時測繪資料，不供定界或導航。衍生程式包授權可見 county-atlas-license.txt。
- 完整鄉鎮名單及簡介：[屏東旅遊網](https://www.i-pingtung.com/townshipintroduction)。
- 屏東鐵路站序：[台鐵車站查詢](https://www.railway.gov.tw/tra-tip-web/tip/tip001/tip126/query)；標記位置和線形為遊戲示意，不代表營運、停靠或班表。道路旅遊線：[大鵬灣風景區交通資訊](https://www.dbnsa.gov.tw/zh-TW/PlanTrip/articles?a=163)；場景不供轉向導航。
- 東港至白沙港：[大鵬灣風景區船運](https://www.dbnsa.gov.tw/zh-TW/PlanTrip/articles?a=162)；實際班次以營運者資料為準。琉球的海龜、滿州候鳥和北大武山林相各有主管機關來源，見地圖資料卡。既有遊戲縮景不是實地遊程或開放公告。
- 地圖社福設施僅作原遊戲入口，使用現有區域場館，而非推定各鄉鎮均設實體社福館。範圍及遊戲與實務有別，實際資訊請確認[屏東縣社會處](https://www.pthg.gov.tw/planjdp/)或主管機關通訊錄。

- 佳冬蕭宅：[國家文化資產網](https://nchdb.boch.gov.tw/assets/advanceSearch/monument/19851127000088)。本版增加地圖標記和資訊卡，不聲稱新增 3D 模型。

- 鵝鑾鼻步道：墾管處「鵝鑾鼻步道」，公園入口、燈塔、滄海亭為真實景點。縣圖的短步道是縮景、非真實線形或開放資料。https://www.ktnp.gov.tw/cp.aspx?n=18450FF238529BE3
- 烏頭翁：臺灣國家公園主題網，臺灣特有留鳥，恆春半島有分布。樣貌依黑冠、白頰、橙色嘴角與橄欖綠背製作；縮景不作賞鳥出現保證。https://www.taiwan.nps.gov.tw/home/zh-tw/eco-gallery/21310

### 泰武／北大武山地表縮景（開發候選）
- [Copernicus DEM Public 30 m](https://registry.opendata.aws/copernicus-dem/) is a **surface** elevation product including vegetation, not Taiwan's surveyed bare-earth model. WGS84 tile N22/E120, cropped to 120.700–120.790E / 22.585–22.661N, averaged into 51 × 45 samples, smoothed at the margins, vertically scaled and excluded from existing road/rail/ferry clearance corridors. It is not for navigation.
- produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
- 景觀參照：[林業保育署北大武山步道](https://recreation.forest.gov.tw/Trail/RT?tr_id=119&typ=0)；高度差、道路與可進入範圍屬遊戲呈現，實地請以主管機關資訊為準。
- 縣外連續地景：高雄及臺東的主要陸地輪廓來自同版 Taiwan Atlas counties-10t，顯示為只讀背景，不加入角色走訪範圍。邊界與海岸皆為簡化縮景。
- 縣境背景修訂：改用同套 Taiwan Atlas 的全臺主島單一輪廓，不以相鄰縣市各自簡化的邊界拼接。背景僅渲染，不改角色可達範圍。
- 勝利星村：位置與園區資料依交通部觀光署 https://www.tad.gov.tw/m1.aspx?id=A12-00501&sNo=0001016 （120.48449, 22.678632）。黑瓦、磚造和前後院特徵參照文化部國家文化記憶庫 https://tcmb.culture.tw/zh-tw/detail?id=683171&indexCode=Culture_Object 。模型採縮景留道路淨空，不是所示座標的逐棟重建或園區步行路線。

- 萬巒豬腳街： [國家文化記憶庫，屏東縣政府文化處建檔](https://tcmb.culture.tw/zh-tw/detail?id=558532&indexCode=Culture_Place)，確認民和路和褒忠路及客庄飲食文化；[客委會客庄小旅行](https://romantichakka.hakka.gov.tw/zh-TW/attraction/Spot?a=928&id=731)；街景入口是遊戲近似地點，沿線店屋皆創作。

負責營運 Copernicus 計畫的法定機關或受委託機構，概不對 Copernicus WorldDEM-30 的任何使用負責。原始資料授權及下游散布義務見 [Copernicus GLO-30 Public 許可](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf)。

### 勝利星村眷舍庭院
- 細節參照[國家文化資產網](https://nchdb.boch.gov.tw/assets/overview/historicalBuilding/20070508000001)的眷舍與材料紀錄，以及[交通部觀光署](https://www.tad.gov.tw/m1.aspx?id=A12-00501&sNo=0001016)的園區介紹。黑瓦、灰色基座及庭院樹蔭都是原創模型；六棟配置、解說點和步行動線是遊戲縮景，不是特定院落的重建、實際營業資訊或地圖導覽。

### 楓港交通縮景：已使用官方道路中心線的部分
- 資料提供機關：內政部國土測繪中心。[國道及省道道路中線](https://data.gov.tw/dataset/73232)，1151110 版，依 [政府資料開放授權條款第1版](https://data.gov.tw/license) 使用。
- 取枋山至楓港的台1線一段、楓港接台9線的西段、及台26線自楓港往南的一段。由 TWD97 [2020] TM2 121 轉 WGS84，將接近的平行車道合併作一條視覺中心線，簡化容許偏差約19至24公尺；保留原圖資相交點。其餘路段仍為示意，不能當導航或交通限制資訊。此次未更新鐵路走向，亦未把公路畫成鐵路。
- 屏東市入口附近的小公園與街屋是美術創作，不代表該地真實建築、產權、位置或步行動線。

### 林邊站與林邊溪橋縮景
- 中心線、站點和橋梁跨越位置：內政部國土測繪中心 [1151110 圖層，臺灣鐵路及臺鐵車站](https://whgis-nlsc.moi.gov.tw/Opendata/Files.aspx)，依[政府資料開放授權條款第1版](https://data.gov.tw/license)使用。從鎮安、林邊至佳冬採該版屏東線正式線資料，使用 TWD97 [2020] TM2 121 轉 WGS84，遊戲縮景簡化誤差約 10 公尺；其它縣內段仍採原示意。
- 高架背景與魚鱗板設計參照 [交通部鐵道工程專書](https://www.rb.gov.tw/public/files/artsinfo/1526561921-0.pdf#page=41)。高架坡度、高度、橋墩和車站立面為視覺示意，跨越點取自已核對的橋段，局部下游水面沿圖中兩鄉界線延往海口；海口與分界方向依[水利署說明](https://www.wra.gov.tw/NewsRiverNoun.aspx?PageSize=20&n=25142&page=94&sms=500)，未測繪河道寬度或整段河川。不供實地導航或工程使用。蒸汽列車保留原幸福島造型，是遊戲角色，不表示該路段實際現役車型、停靠或班次。

林邊台17線與跨溪｜台17東港、林邊、佳冬一帶採國土測繪中心「國省道（含快速公路）」1151110資料局部殘差簡化；橋面範圍取 ROADNUM 台17、BRITUNNAME 林邊大橋的公開線段。台鐵鎮安到佳冬對接同一套原始鐵路輪廓，保留林邊站與鐵路橋兩端來源錨點，用圓角插補而非另畫線。遊戲橋面高程、河道寬度和站體描摹不是工程圖。
- [國土測繪中心資料集](https://data.gov.tw/dataset/73232)
- [公路局台17路線](https://www.thb.gov.tw/News.aspx?PageSize=10&n=455&page=6&sms=13741)
- [鐵道局林邊站高架及雙島式月台](https://www.rb.gov.tw/public/files/artsinfo/1578022991-m0.pdf#page=92)

六塊厝至麟洛試作｜臺鐵現有六塊厝維持地面；屏東、歸來、麟洛表現高架。臺鐵站點與國土測繪中心線位為水平來源，月台和高程以模型比例表現。新六塊厝雙鐵站仍屬建設，不畫成已通車。
- [鐵道局：六塊厝改建工程](https://www.rb.gov.tw/zh-TW/main/main_188/news/main_347/20261110_155352/)
- [監察院：屏東站體剖面與紀錄](https://cybsbox.cy.gov.tw/CYBSBoxSSL/edoc/download/42328#page=3)

北端西側引道依相同 NLSC 線位補至六塊厝以西的既有鐵道，讓原版五節列車完整進入屏東站再繼續南行。這是遊戲路線邊界設定，不是新客運站或跨縣遊玩範圍。

潮州段試作｜橋上路線沿 NLSC 臺鐵現有屏東線，補西勢、竹田至潮州高架。潮州站參考台鐵「新潮州車站」的地面開放站廳與樓上三座島式月台，遊戲高度與縮尺非工程測量。潮州以南逐步落地是模型銜接，不作現地尺寸或工程界線解說。
- [臺鐵潮州站與設施](https://www.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5050)
- [臺鐵新潮州站圖文](https://www.railway.gov.tw/tra-tip-web/tip/file/23f7c7bd-bffb-4aa0-a8c7-3dd2895b0bff#page=13)

### 竹田與潮州間的東港溪高架河段
- [水利署東港溪水系](https://www.wra.gov.tw/cp.aspx?n=3303) 與[第七河川分署計畫緣起](https://www.wra.gov.tw/wra07/cl.aspx?n=34139) 核對河道經竹田、潮州並由東港鎮北側入海，不作為大鵬灣潟湖一部分。
- 現役鐵路與河道交點，以國土測繪中心[通用電子地圖 WMS](https://maps.nlsc.gov.tw/S09SOA/pro/Wms_ajax_main.jsp)單一 2026 年 12 月 4 日圖窗，比對已校對的鐵路中心線。遊戲在約 120.53756 E、22.56416 N 呈現此交點，水深、岸寬、淺灘與末端是縮尺藝術表達，非測量或施工圖。未把背景地圖影像當遊戲素材，也不畫成舊紅磚橋或未驗證的公路橋。

- 將主河段沿兩側延伸，依同一國土測繪圖窗的地理事實製作連續河道；貼合台鐵及台 1 線的交會。台 1 線地方透過 [國土測繪中心開放下載](https://whgis-nlsc.moi.gov.tw/Opendata/Files.aspx) 1151110「國省道（含快速公路）」開放道路圖資，依橋名欄「新潮洲大橋」兩端取同一主線的位置，並保留這兩個遊戲車道錨點。另已觀察國道 3 號的現實跨越，但不在本次候選加設國道或交流道，不把台 88 線誤作跨越主河道。

### 枋寮以南鐵路與台 26 線
- 內政部國土測繪中心[臺灣鐵路、臺鐵車站與國省道路中線](https://whgis-nlsc.moi.gov.tw/Opendata/Files.aspx) 1151110 版，依[政府資料開放授權條款第 1 版](https://data.gov.tw/license)。從 TWD97 / TM2 121 轉 WGS84，取佳冬至枋山的屏東線與南迴線現役線形（含橋隧），以及楓港與台 1 交接後到鵝鑾鼻入口附近的台 26。僅取遊戲顯示路段，不代表全台 26、營運停靠或施工狀態；繪製用的軌道／隧道寬高、線位簡化、接海岸均為遊戲縮尺。
- 台 26 線遊戲尾端不直拉至燈塔；保留原有遊戲步道作為燈塔入口。閾值以路線是否長段出現在簡化陸面外檢查；極短出界須再分辨海岸簡化、道路或橋涵，不能直接漂在海面或以假填海掩蓋。

### 加祿、內獅一帶山坡（候選）
- 使用與北大武山相同的 [Copernicus GLO-30 公開高程圖幅](https://registry.opendata.aws/copernicus-dem/) N22/E120 小窗 120.622–120.776 E / 22.243–22.362 N，以區塊平均轉為 57 × 48 網格。原始資料是表面高程，非臺灣測量裸地高程。依現役交通中心線清出坡腳，山形、坡度與起伏幅度屬遊戲縮尺，不供導航或工程。著作權與免責聲明見上面同一 GLO-30 圖幅。
- 現行高架等特殊結構保留，普通車站用已核站點旁的側式月台縮景，為原創遊戲比例與色彩，並非逐站照片重建或站內乘車資訊。

### 青洲灣主地圖岸線
- [大鵬灣國家風景區｜青洲灣](https://www.dbnsa.gov.tw/attraction/AttractionPage?a=260) 是地點與海灘參考。以景點座標附近、潟湖口外海側的遊戲岸線為基礎做乾沙、濕沙與浪花；為原創遊戲縮景，不是岸線測量、可下水資訊或實地導覽，不使用官方照片。新網格只改美術，不改陸地遮罩、道路或渡輪。

### 枋寮車站站房
- [臺鐵枋寮站與站圖](https://tip.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5120)、[臺鐵《靚道》第38期](https://tip.railway.gov.tw/tra-tip-web/tip/file/f8afa555-1824-4fde-acc5-d381ffef36b6#page=6)。站房使用原創縮尺藍白直格柵、木色入口、棕櫚及站前廣場裝飾；不重製照片、標誌或精確站內平面。站側仍按國土測繪中心鐵道座標落位，不移動軌道、道路與月臺。

### 台1線枋寮段與枋寮陸橋
- [國土測繪中心國省道（含快速公路）路線中心線](https://data.gov.tw/dataset/73232)，1151110 版。台1線沿圖資線網，重接東港段末端至既有南段起點，保留原資料標為「枋寮陸橋」的橋段。EPSG:4326，以 9 公尺容許差簡化。
- 該區舊示意線與南迴鐵路有三次不符圖資的交會；校正後只保留官方道路中心線對應的陸橋，鐵道走原路線。橋體高度及坡道為遊戲視覺比例示意，不是實測標高、道路寬度或工程圖。

### 南灣 3D 近景

- [內政部國土測繪中心公開 WMS](https://maps.nlsc.gov.tw/S09SOA/pro/Wms_ajax_main.jsp)：同一 WGS84 範圍（120.746、21.950 至 120.782、21.968），以 EMAP 基圖核對岸線與台26，以 PHOTO2 正射影像辨認沙灘及相鄰礁岸地表。只以坐標參考重建原創幾何，並未把圖資影像包入遊戲。
- [國土管理署一級海岸保護計畫圖說](https://www.nlma.gov.tw/uploads/files/f5ec8ba010a18da2b7ab99e0bd49c524.pdf#page=20)與[墾丁國家公園南灣地區](https://www.ktnp.gov.tw/News_Content4.aspx?n=3D7C9BFC4F86BF4A&s=10F02242371D1431&sms=CBE2AF4E776CBCD5)作南灣位置、海灣與沙灘屬性的交叉參考。
- 獨立鏡頭近景，不是水域開放、道路導引、地籍或精密高程圖。這個近景不更改主地圖的道路、人物動線或存檔；拖曳是旋轉鏡頭。

### 屏東本島連續山區地表縮景
- [Copernicus GLO-30 公開資料](https://registry.opendata.aws/copernicus-dem/) E120/N21 與 E120/N22 兩瓦片，重取樣為 131 × 256 的屏東本島風格化地表。不使用裸地地形，不供定界、路線、海拔量測或登山。坡面在遊戲交通和河谷淨空區收低，保持原道路、鐵路、航線和水系。
- 霧臺林緣樹木是沿坡與動線自製的美術配置，沿用幸福島樹形比例，不表示特定物種、樹位或可通行的實際區域。
- produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. 使用須遵守上方 Copernicus 連結的條款。


## 屏南西岸砂礫坡（預覽）
- [國土管理署沿岸自然資源盤點](https://www.nlma.gov.tw/uploads/files/a390222a0b62d20b69188afe04a261fb.pdf#page=45) 將枋寮漁港至楓港描述為砂礫或卵石海岸。此段沿既有縣圖的枋寮以南岸線製作，並非把沿海一律改成沙灘。
- [海岸防護計畫的防護設施圖](https://www.nlma.gov.tw/uploads/files/baf91f491431e7732c1cd5152ddf33eb.pdf#page=99) 與[水利署流域說明](https://www.wra.gov.tw/cp.aspx?n=3337)用於辨認沿岸河口區。河口及港區保守留白，坡度、礫灘色彩、淺水與浪花為遊戲縮景，沒有添加可行走地面、不提供實測陸地或水深資訊，不代表可實際下水。

### 佳樂水砂岩海岸先導段
- [墾丁國家公園管理處：自然與人文](https://www.ktnp.gov.tw/cp.aspx?n=C60222ACEB170E83) 區分佳樂水砂岩岸與港口溪口地貌。
- [墾丁國家公園公開資料（岸釣點表）](https://www.ktnp.gov.tw/OpenDataForm.aspx?s=7DEC7150E6BAD606) 用港口溪口及兩筆佳樂水經緯度核對相對方位，並非航道或可下水範圍。保留港口溪口空間；本段不重畫河道或改變陸地、道路、鐵路及碰撞。
- 沿既有國測縣界的同一小段，以自行繪製的低矮階狀砂岩和碎浪呈現；層厚、海深與浪相為遊戲美術，不是實際地質斷面、潮汐、安全警告或開放資訊。

### 港口溪河口與滿州河灣
- [國土測繪中心「臺灣通用電子地圖」WMS 介接](https://maps.nlsc.gov.tw/S09SOA/pro/Wms_ajax_main.jsp)：核對兩張 2026 年電子地圖，分別為 WGS84 120.796–120.858 E、21.978–22.079 N，及 120.805–120.858 E、22.074–22.142 N；以交疊區接合原創簡化遊戲線形。不附底圖檔或線上圖台請求。
- [水利署保力溪、港口溪水系](https://www.wra.gov.tw/cp.aspx?n=3338)、[墾管處自然與人文](https://www.ktnp.gov.tw/cp.aspx?n=C60222ACEB170E83) 與 [大鵬灣管理處港口吊橋](https://www.dbnsa.gov.tw/attraction/AttractionPage?a=213) 校核水系、出海口及地點。
- 從出海口經滿州往上游可識別水道連續呈現；山區微地形、斷面、支流與橋梁仍未完整。線寬、坡降與配色為遊戲清晰度，不是防洪、航行、渡涉、安全或開放公告。此項只改顯示，不挪道路、船線或碰撞。
- 崁頂—南州—鎮安鐵路：以前用兩段站點直線，改按國測 EMAP 2026-11（120.489–120.527 E、22.422–22.519 N）獨立描繪實際彎道與接點；站名順序、南州站所在地另對照 [臺鐵南州](https://www.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5070)、[臺鐵鎮安](https://www.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5080) 及 [臺鐵崁頂](https://www.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5060)。地圖遊戲縮尺，不作導航或工程。

### 枋山站以東南迴線銜接
- [國土測繪中心臺灣通用電子地圖 WMS](https://maps.nlsc.gov.tw/S09SOA/pro/Wms_ajax_main.jsp) 2026-11，WGS84 120.648–120.747 E、22.234–22.295 N：核對枋山站原有錨點及往東側山區的軌跡，入口的造型為遊戲縮景。
- [臺鐵枋山至枋野的路段公告](https://www.railway.gov.tw/tra-tip-web/tip/tip009/tip911/newsDtl?newsNo=8ae4cac3a0300f3201a036db6cb73a24) 和 [臺鐵風險清冊](https://www.railway.gov.tw/tra-tip-web/tip/file/3275aba9-0239-495b-a90a-b23c623eb67d#page=15) 用於確認枋山站以東仍有路線；舊公告並非現況服務通知。遊戲把往東續駛及縮尺折返放在看不見的入山段，不代表列車在現實中的折返站或公開搭乘資訊。

## 大鵬灣主地圖
- [交通部觀光署大鵬灣國家風景區：單口潟湖](https://www.dbnsa.gov.tw/attraction/AttractionPage?a=215) 與 [鵬灣跨海大橋](https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=198)：唯一出口在橋下。主地圖的橋做成可辨識的彎曲隆起縮景；開合和走逛仍屬原橋區分場景。
- [內政部國土測繪中心公開通用電子地圖 WMS](https://maps.nlsc.gov.tw/S09SOA/pro/Wms_ajax_main.jsp)，EPSG:4326 120.433–120.517 E／22.414–22.474 N。只依岸線位置概化潟湖本體、出入口和橋；底圖、官方照片與原始影像不散布。沒有將外圍魚塭標成潟湖，也不將此交通縮景當正式導航、現場開放或橋面尺度資訊。

## 高屏溪雙橋候選
- [國土測繪中心通用電子地圖與正射影像](https://maps.nlsc.gov.tw/S09SOA/pro/Wms_ajax_main.jsp)：EMAP 120.418–120.476E／22.639–22.678N，PHOTO2 120.423–120.453E／22.657–22.670N，概化現役橋與兩岸位置；另用 120.366–120.506E、22.572–22.748N 的 EMAP 延續主河道。未散布底圖。
- [國定古蹟下淡水溪鐵橋](https://tcmb.culture.tw/zh-tw/detail?id=19970402000003&indexCode=BOCH_CountryCulture_11)：保存鋼桁架 K1–7、K14–24；模型保留沖毀的缺口，不將古蹟接上營運軌道。現役橋位於上游側，見[高雄市政府報導](https://takao.kcg.gov.tw/article/1876)。
- 真實平面位置保留在資料，文物模型與現役橋最小可視間距為遊戲縮尺向南稍作放大，非導航距離、施工尺寸或開放資訊。河景另經主流校對，不以縣界截斷。

## 屏南台 1 線與南迴鐵道的視覺淨空
- 沿用同文件所載國土測繪中心國省道路、鐵路中心線及 EMAP。此輪不挪動軌道、道路、車站或可信的高架；只把加祿至內獅等相鄰路段的遊戲表現按中心距縮減，並保持最靠近處可分辨。路寬、車身縮尺非規格圖。
- 枋寮陸橋仍為實際跨軌立交，不把所有地圖交會誤判成重疊。在非本次核驗的真實交叉口未增加高架。

### 枋寮漁港近岸地標
以國土測繪中心 EMAP 近區海岸及 [農業部漁業署原枋寮漁港配置](https://www.fa.gov.tw/upload/fa/files/web_structure/2188/%E6%9E%8B%E5%AF%AE%E6%BC%81%E6%B8%AF%28%E5%9C%96%29.pdf) 手描簡化。地標為漁港，非渡輪靠泊點；船隻為遊戲示意；不把擴建計畫畫成已完工。重畫港區周邊的局部海岸描線，使場景與碰撞範圍一致。港池與外海連續，水面高度與港岸剖面使用遊戲縮景，不是官方港圖的海深、潮高或停泊資訊。

### 屏南加祿—內獅：山邊軌道（遊戲示意）
依使用者指定，在貼近的遊戲走廊把南迴線幾段朝山側略作空間誇飾，維持正常鋼軌美術寬度，並依公開 GLO-30 局部表面高程塑出連續坡腳與路基。保留原始國測圖資、台 1 線、枋寮陸橋、車站的地理標示與隧道錨點；內獅月台跟著遊戲軌道對齊。主圖此處的軌間距及高程差不是實地測量；南勢湖溪詳景仍採相同地理座標變換。省道路面用原幸福島的灰色調，和砂礫岸與軌道分色。

### 枋山以東入山口與山坡
沿用國測核對之軌道與枋山站，枋山以東以 [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/) N22/E120 局部表面高程採樣，原授權同上。遊戲中的洞門、貼坡擋土和涵洞縮尺不宣稱是現場建築測量，沒有以封閉時段或歷史公告推論現行鐵路運行。
- 洞口正面保留原南迴線固定點、軌距與可見折返路線；移除山背上額外外凸的擋土外罩。近端用較密格網承接同一 GLO-30 地表，保留實際地貌資料的高低差但處理為遊戲縮景；入口空間不遮住鐵軌，既有步行不開放進入這段列車通道。完成手機正面和旋轉側後視角核對，非施工剖面圖。


## 高屏溪主流｜旗山嶺口匯流至新園／林園出海口
- 主流範圍依經濟部水利署[第七河川分署高屏溪介紹](https://www.wra.gov.tw/wra07/cp.aspx?n=12494)及[高屏溪主流航拍與圖資建置計畫](https://web.wra.gov.tw/WraLib/wSite/books_64932)：旗山溪與荖濃溪相接後，由新園與林園之間入海。
- 河岸折線以內政部國土測繪中心[臺灣通用電子地圖服務](https://wms.nlsc.gov.tw/wms) EMAP 分區判讀，河口另對 PHOTO2 正射影像；西岸和東岸分開描繪，沒有以縣界當成河岸。使用 WMS 圖面作為人工判讀參照，不附圖磚、不在遊戲中即時呼叫底圖。河道為縮景，不用於防洪、導航、土地界線或當日水位判定。
- 大比例判讀區（WGS84 經緯度）：主流 120.36–120.56°E、22.55–22.815°N；匯流口 120.442–120.486°E、22.767–22.810°N；潮間河口 120.41–120.48°E、22.455–22.565°N。只補旗山溪、荖濃溪接入主流的短段，未把兩溪山區或武洛溪等支流標成已完成。
- 新舊鐵橋位置、歷史保存跨及列車爬升保持不變，不新增可從河面穿越的步道。潮間收進既有海面，保留東港與新園鹽埔兩條渡輪既有動線。

### 本島連續山勢與全縣視野
- 地形由 [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/) N21/E120、N22/E120 兩張已核對的公開表面高程，同一方式平均成 178 × 306 格，涵蓋 120.350–120.997 E、21.870–22.997 N。不是內政部裸地模型或逐峰測量。北大武山、南大武山的高低和山勢可對照[林業保育署地圖](https://recreation.forest.gov.tw/Trail/RT?tr_id=119&typ=0)。沿用既載的 Copernicus 署名與免責說明。
- 遊戲大尺度長寬與高程使用約 0.00331 遊戲單位／公尺，保留低山到平原的過渡；仍以道路、鐵路和水道位置調整局部坡腳，不是實地坡度、工程或登山圖。
- 以臺灣主島地形延伸部分縣界外背景，避免在行政界線把同一山脊截成平面；界外背景仍不能作為道路或走訪範圍。縣內測試、存檔及跨港路線仍適用原有規則。
- 「屏東縣全覽」自動依手機比例與角度框住縣域和小琉球。縮放、拖曳和旋轉仍可在開啟全覽後調整。
- 本次只處理本島山形和全覽。未宣稱所有沙灘、漁港、道路、河川、支流都繪製完成。

### 2026-12-05 枋山至獅子鄉山坡接續
- 在全縣地形內換成較密的局部網格，以既有具來源的 Copernicus N22/E120 60 公尺地表樣本插值，概略區間 120.650–120.719 E、22.247–22.306 N。與全縣使用同一遊戲高度比例；不是新的臺灣裸地高程資料、測量剖面或導航。
- 枋山隧道兩側地形保留車行淨空；短洞口再作遊戲比例的護坡。沒有移動現役車站、軌道、公路或用這個改動補充全縣其他山區。

### 林邊溪河口、瓦魯斯溪上游與來社溪
- 已標示河段與匯合相對位置參照[水利署林邊溪水系資料](https://web.wra.gov.tw/wralib/WraLib/wSite/books_7237)與[國土測繪圖資服務雲](https://maps.nlsc.gov.tw/) 2026-12-05 的通用電子地圖（EMAP）與正射影像（PHOTO2），以人工判讀點畫出遊戲河道，不嵌入原始影像。
- 上游礫石床與細水帶取材於正射影像所見，按遊戲比例呈現。水面採自然地表，不採用台17線等橋面的可行走高度；道路、鐵路與橋位沿用既經核對的交通圖層。這是部分水系的視覺縮景，不是實測水位、通航資訊或完整河川調查。
- 瓦魯斯溪及來社溪河谷山形：使用同一 [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/) N22/E120，約 65 公尺抽樣（120.630–120.750E、22.499–22.623N），共用既有全縣高度比例；粗細網格在接縫用同一高度與光照方向。這是帶植被的地表資料，並非官方裸地地形或實地高程；輔以國土測繪中心圖面檢查河谷相對位置。

### 北大武山西側山稜至霧臺南緣：局部細化
- 來源：Copernicus DEM GLO-30 官方開放表面高程 N22/E120；以 WGS84 0.0006 度取樣，保留既有 .00331 遊戲單位／公尺基準，細網補山稜分支和谷地，不畫新步道、也不是裸地測量或通行指引。
- 北大武山實地高度與步道資料：[林業及自然保育署](https://www.forest.gov.tw/0000333)。不同資料來源及取樣尺度的數值不應視為地面測量。遊戲畫面只做可辨山形，不顯示可走到背景稜線；可玩區、場館、存檔、道路及兩條航線維持原樣。


### V5 屏南岸坡拓撲（2026-12-05）
- 依[水利署第七河川分署屏東海岸](https://www.wra.gov.tw/wra07/cp.aspx?n=12496)保留枋寮至楓港砂礫／卵石地貌分類。只修正既有岸坡網格局部反向面，不更動岸線座標或聲稱完成現行官方岸線套疊。數值驗收及限制見 [V5 地理校對紀錄](county-v5-audit.md)。

### V5.1 來源與示意線位區分
- 臺鐵加祿、內獅、枋山官方站址見 [5130](https://www.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5130)、[5140](https://www.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5140)、[5160](https://www.railway.gov.tw/tra-tip-web/tip/tip00H/tipH41/viewStaInfo/5160)。站址行政區分別為枋山鄉、枋山鄉、獅子鄉。
- V5 可比較原有來源衍生鐵道與誇飾遊戲線，近線距非實測。預設地理檢視關閉 V4 推測田區；[2026年版20m DTM](https://data.gov.tw/dataset/178729) 和現行 [鄉鎮市界線](https://data.gov.tw/dataset/7441) 已確認資料集，尚未取得原始檔或替換原 DSM/Atlas。參閱 county-v5-audit.md。

### V5.2 屏南鐵路來源線位候選
- [內政部115年11月交通路網更新公告](https://www.moi.gov.tw/News_Content.aspx?n=2&s=343550)。預設地理檢視直接使用既有國測來源衍生軌跡，關閉原加祿—內獅人工東向位移與附加遊戲山坡；art=1保留舊示意。道路、鐵道與列車的遊戲比例不是實際寬高，尚未完成新圖資套疊、精密高程或實機驗收。參閱 county-v5-audit.md。

### V5.3 全縣官方資料取得與校對
- [鄉鎮市界線](https://data.gov.tw/dataset/7441)、[縣市界線](https://data.gov.tw/dataset/7442)、[國省道](https://data.gov.tw/dataset/73232)、[臺灣鐵路](https://data.gov.tw/dataset/73220)、[河川河道](https://data.gov.tw/dataset/25781)、[2026 DTM](https://data.gov.tw/dataset/178729)、[國土利用查詢](https://data.gov.tw/dataset/168062)。均採公開資料來源，不使用受限制的1公尺DTM。取得腳本僅記錄下載及校驗資訊，未將官方檔案自動替換進遊戲。現有地理線形仍屬舊圖資衍生或人工描繪，水系修正為遊戲網格拓撲，非測量河道。

### V5.16 枋寮漁港行政界線比對
- [國土測繪中心鄉鎮市區界線](https://data.gov.tw/dataset/7441)，1120317版，[政府資料開放授權條款第1版](https://data.gov.tw/license)。比較用資料從 [V5.13官方圖資產出](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/47576793762/artifacts/15956655994) 局部裁切，WGS84、EPSG:3826公尺距離，顯示座標七位小數。綠線為官方行政界線，紫線為當時模型輪廓，淺線為取樣最近點；此為診斷參照，非潮間帶或現況測量岸線。詳細範圍、版本及限制見 county-v5-audit.md。


### V5.21 地形接縫與交通來源候選（2026-12-06）
- 保留既有 Copernicus DSM 衍生網格及來源線位。粗細網格共邊改取實際保留粗網三角形的高度及透明度；道路/鐵道比例按原連續線段計算，不移動線位、不增加地形高度或假道路。此為模型拓撲修正，非官方裸地DTM或實測寬高。
- [國測中心道路資料集73232](https://data.gov.tw/dataset/73232)，本次基準CI 47579929852 實際下載檔為1150409版，不與資料集詮釋日期混同；[政府資料開放授權條款第1版](https://data.gov.tw/license)。追加台1/9/17/22/24/26/27/88來源線段候選（行政界線外擴200m），以EPSG:3826分析、EPSG:4326輸出，保留來源分段，不自動入圖。[公路局省道公路路線](https://www.thb.gov.tw/News.aspx?PageSize=10&n=455&page=6&sms=13741)確認台17終點水底寮；候選接點必須另核對實際與台1交會及高程，未驗收不連線。


### V5.22 截圖缺陷修補
- 水底寮：NLSC 1150409 道路中心線，CI 47582126992 的官方來源連續路段4335.1m，終點120.594121,22.3872808與台1距0.0m；[公路局省道說明](https://www.thb.gov.tw/News.aspx?PageSize=100&n=455&page=1&sms=13741)及[臺灣公路工程111年4月](https://ws.thb.gov.tw/001/Upload/436/relfile/14675/215207/00de8932-17c9-4d2d-863d-4b7c0e256e71.pdf#page=16)。連接共同座標，不新增捷徑。
- [大鵬灣風景區華僑市場](https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=256) 官方座標120.44256,22.467916；只標記位置。港區需另以[漁業署漁港區域電子圖資174140](https://data.gov.tw/en/datasets/174140)（V114.06，TWD97(2020)，政府資料開放授權第1版）與111年港區平面圖及水陸岸線核對，港區行政範圍不能當成水域。
- 地形簡化岸線的沙灘網格替代舊矩形，位置沿用原景點錨點，不能作實測岸線；道路及列車縮尺屬美術調整，無線位位移。

### V5.23 北端交通缺口
- [V5.21 官方圖資產出15958881995](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/47582126992/artifacts/15958881995) 的 county-road-source-candidates.geojson（NLSC ROAD 1150409，政府資料開放授權第1版），EPSG:3826連續線段圖，6m簡化。台17北端1207.94m、台1北端3346.36m；最大來源距離2.35/4.06m（101點），共同錨點0.0051/0.0029m，無人工跨缺口連線。台1舊折返兩頂點刪除。兩端只到官方行政界線，不表示完整高屏大橋或雙園大橋；[公路局橋梁確認](https://www.thb.gov.tw/News_Content_table.aspx?n=12181&s=287594)。橋面高度及橋墩是沿既有河道描繪的美術縮景，不供工程或跨縣導航。
- 東港港區圖資來源[農業部J50](https://data.gov.tw/dataset/174140)與公開OpenStreetMap（ODbL，[著作權與授權](https://www.openstreetmap.org/copyright)）獨立取得與記錄，區分港區範圍及水岸，未驗證不寫入遊戲模型。

### V5.24 東港水岸來源（2026-12-06）
- [CI 原始產出](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/47583169729/artifacts/15959815872)：農業部J50 V114.06（政府資料開放授權第1版）兩泊區公告範圍，39.0741ha、38.9342ha，不當作水域。OpenStreetMap API [原始範圍](https://api.openstreetmap.org/api/0.6/map?bbox=120.425,22.451,120.471,22.492) © OpenStreetMap contributors，[ODbL 1.0](https://www.openstreetmap.org/copyright)，原始XML sha256 e93e829822f42fe827ec68ce1224f9bc34e5dcf5f45018c1a93fdd4f4e45fc3d；652 ways及7 relations。來源sea由173469219、308298993、585473970、585473979於120.425,22.450,120.474,22.483局部polygonize；EPSG:3826簡化8m、河9408430簡化12m、潟湖9406829簡化10m後轉WGS84 6位小數。建物497889374、橋222746703/39762299/59843737/407747742/81161989、突堤738057272/1378001910及防波堤996801945/996802146/1443571550保留來源輪廓或線段。衍生水岸資料模組依ODbL公開，非潮汐或工程測量。大鵬灣OSM面積約444ha不同於官方約532ha統計範圍，來源不含完整出海水道，原遊戲橋保留，真實跨海橋線位及潮汐水道待完整比對。
- 中澳、蛤板灣、白砂灣參考點距現有模型岸線6.21/4.38/50.36m；以既有岸線沿線300/100/260m的縮景段取樣，非實測沙灘長寬；南灣錨點仍須校正。

### V5.25 水陸聯集外緣（2026-12-06）
- 同 V5.24 OSM 來源資料及授權，無新原始資料；以投影後的遊戲平面座標作線段交點分割及水域內外分類，不以矩形資料裁切邊畫實際海岸、不移動來源經緯度。牆高屬縮景，非水深與工程資料。[大鵬灣管理處潟湖說明](https://www.dbnsa.gov.tw/attraction/AttractionPage?a=215)（2026-12-06 查閱）證實單一出海口，未取得該完整水道前不新增推測連線。


### V5.26 枋寮陸橋與南勢湖溪（2026-12-06）
- 延續 [國測中心道路中線](https://data.gov.tw/dataset/73232)、[鐵路](https://data.gov.tw/dataset/73220) 1151110 衍生線位及[國測 EMAP/PHOTO2](https://maps.nlsc.gov.tw/S09SOA/pro/Wms_ajax_main.jsp) 2026-11 已記錄的南勢湖溪交會點 120.6410801E,22.3097217N。依政府資料開放授權第1版使用已取得線位；不散布底圖影像。鐵道橋面、跨度、坡度、橋殼及護欄均為遊戲近似，不是現場測量或工程圖；沿用既有線位及站點。


### V5.27 全縣共用網格與淨空（2026-12-06）
- 沿用 V5.21–26 已記錄的國測中心 [道路](https://data.gov.tw/dataset/73232)、[鐵路](https://data.gov.tw/dataset/73220)、EMAP/PHOTO2 及 V5.24 ODbL 水岸資料，沒有新增外部測量成果。修正遊戲網格三角面接合、道路路口標線、裝飾建物與砂帶淨空；不移動原道路鐵道線位，不改玩家碰撞。水系避讓使用現有來源衍生河道及示意寬度，並非洪水淹水範圍或實測岸線。

### V5.28 台24線官方來源與土地覆蓋候選（2026-12-06）
- 使用 [國測中心國省道](https://data.gov.tw/dataset/73232) 1150409、[CI原始產出](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/47582126992/artifacts/15958881995) 的 county-road-source-candidates.geojson，SHA-256 e47adf783033f5a09122594d1df7652a5d359fb56b8e34821d60efb5e9546e5b。EPSG:3826 路網節點0.01m精度、連續來源圖最遠端最短路徑47,271.52m，18m簡化後262點、沿簡化路徑約10m取樣最大最近原始來源距17.86m，轉WGS84六位小數。無補造線段；[公路局](https://www.thb.gov.tw/News.aspx?PageSize=200&n=455&page=1&sms=13741) 公告台24線屏東至阿禮47.473km。新增明確標示的平面來源參照，不冒稱橋梁、隧道、高程或實際通車路面。

### V5.29 離岸行政界線與剩餘來源（2026-12-06）
- 實讀 [國測中心行政界線](https://data.gov.tw/dataset/7441) TOWN_MOI_1120317，[原始產出15958881995](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/47582126992/artifacts/15958881995) town-reference.geojson SHA-256 458cd92007309e21ba0d5f7ca89badd97bb3d0a3fc1e2139d2605a8d5d380484，T04八個小型次級多邊形位於120.826°E、21.758°N附近，原面積11286.65m²。EPSG:3826以3m簡化、WGS84七位小數輸出66點，簡化對稱差1206.17m²。資料為行政界線非潮汐岸線；僅獨立可見參照，不認定八個實體礁石、地形高度或可登陸地。
- [大鵬灣國家風景區](https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=198) 跨海橋官方點120.45483,22.4492；[交通部觀光署](https://www.tad.gov.tw/m1.aspx?id=A12-00437&sNo=0001016)橋長579m、寬30m。兩官方座標並非工程端點；不據此拉長或改寫原橋。追加有界OSM水岸來源範圍120.447,22.443,120.465,22.456，ODbL，尚待取得與拓撲查核。
- [ESA WorldCover 2021 v200](https://esa-worldcover.org/en/data-access)，[DOI](https://doi.org/10.5281/zenodo.7254221)，CC BY 4.0。源COG EPSG:4326、10m；候選格約308×333m，以實際原像元眾數聚合，保留來源雜湊、原始仿射轉換及類別統計。2021土地覆蓋不等於2026地籍、果園類型或建物精確輪廓。取得並驗證前不冒稱已導入。必要署名：© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium。

### V5.30 實際土地覆蓋及出海口來源（2026-12-06）
- [CI 47588624874 artifact 15961707782](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/47588624874/artifacts/15961707782) 取得 ESA WorldCover 2021 v200，原COG SHA256 b23a186262569b69c05b7638e6fa0645a7376ebbb2644a8eac8c58fa8a767bd2，原EPSG:4326、8.333333e-5度、36000×36000；眾數聚合220×400、0.003度、左上120.33,22.93，解壓88000 bytes SHA256 3efc4256aa94a69d22157ac0023d5c3f0b30ec71afef1dd396d4526f2313e36c。官方縣界bounds 120.35314071–120.90418124E,21.75614353–22.88517552N 在範圍內。整個矩形（包含外縣與海域）分類10樹40891、40農2773、50建成2899、80水37514，實際場景只接受現有陸地且水系道路淨空之分類縮景，不以像元推斷地籍或建物輪廓。CC BY 4.0及來源署名見前節與頁面。
- 同artifact的OSM出海口XML SHA256 f1cc5e45b020f996554668950452f3738d3873a4438c0a18c34195246c7bcc9e，coastline 585473970 v6、lagoon 9406829 v36、bridge footprint 1093501726 v1、道路雙向way 1014331015/430892179/224228578/1007578186、1014331013/560222950/224228579/1007578187。EPSG:3826沿海岸投影潟湖開口端點1.898/1.875m，弧長161.41m，海與潟湖共邊，取消共邊岸壁；水面用同一遊戲基準-.73。OSM橋輪廓22703.94m²、含引道的雙向線約870/877m，和觀光署579m橋長統計範圍不同，保留30點來源輪廓，平均雙向線3m簡化，只作平面依據；橋高不等於實測。ODbL署名、原始資料及衍生模組公開。
- NLSC TOWN_MOI_1120317（原始15958881995）在EPSG:3826提取潮州/萬巒、林邊/東港共同邊界，3m簡化，既有端點保留。局部官方→模型10m取樣最大115.69→4.65m及103.51→2.92m；模型→官方21.14→4.65m及34.20→2.72m。四個多邊形Shapely有效，兩側面積變動等量相反；不是全縣精度。
- NLSC ROAD 1150409 原始來源圖，台9既有末端與來源節點差0.0277m，連續圖東段13523.31m，10m簡化75點、5m取樣最大距9.78m。來源末端位於行政界線200m擷取緩衝；不冒稱準確法定縣界。台24及台9新增地表縮景僅在乾地與現有高度變化可接受之段落繪製，不把未核橋隧強行鋪設；完整線可切換參照，原有車輛與步行路線不變。

### V5.31 南灣主地圖砂岸及地景淨空（2026-12-06）
- [墾丁國家公園管理處南灣](https://www.ktnp.gov.tw/News_Photo_Content.aspx?n=8DC97C01DCF594B0&s=83413ED8E49170C8&sms=33A85D15BF81526B)、[臺灣國家公園主題網109年無障礙旅遊攻略](https://www.taiwan.nps.gov.tw/home/zh-tw/topic/18585.html) 證實約600m沙灘與自然弧線。沿用已記錄NLSC EMAP/PHOTO2 南灣詳景來源錨點120.762515,21.958986。實際以V5.29 artifact 15961707782的model.json和town-reference.geojson投影EPSG:3826比對：錨點距遊戲可見岸線4.31m、官方行政外緣6.76m；原三點距模型岸線約668.47、258.83、776.02m。以官方600m概略長度沿現有可見模型岸線取樣，而非把行政界線當潮汐線。40m乾砂寬度、外海坡面、濕砂材質為遊戲近似；道路保護按既有實際渲染寬度，而非玩法碰撞緩衝。原獨立南灣詳景與角色動線不改。
- 沿用V5.30已核對的NLSC省道路線及ESA WorldCover分類，不新增實測位置。新增來源道路核准段的寬度採樣及共同頂點連續網格；未核水域、陡坡與橋隧仍留待確認，不能稱連續可行駛道路。森林、房屋、農田的碰撞包絡以實際縮景最大外緣設定，來源類別與地理位置不變。

### V5.32 港口溪、潟湖與地景貼合（2026-12-06）
- 沿用既有 NLSC EMAP 2026-11 港口溪人工近似中線、NLSC 行政輪廓及 OSM 大鵬灣水岸（V5.30 原始 artifact 15961707782，OSM 9406829 v36）。保留線位與水域多邊形，河口依模型實際水陸交會定位；潟湖沿外緣在來源水域內以不大於.22遊戲單位的淺坡縮景替代部分垂直牆，拒絕跨陸、橋梁、出海口的坡面。坡度、水深、砂岸寬度為視覺近似，非實測標高或潮汐。取消厚板底座向海延伸的.14 bevel，不改來源輪廓與遊戲陸域。
- 沿用 ESA WorldCover 2021 v200（V5.30 雜湊及授權見前節），農地表面依現有地形高度貼合，田區紋理只使用來源農地類別；非實際田界、作物或灌溉設施。

### V5.33 省道原始線位與安全地表（2026-12-06）
- 重新實讀 [國測中心國省道](https://data.gov.tw/dataset/73232) ROAD 1150409，[CI 47588624874 artifact 15961707782](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/47588624874/artifacts/15961707782) county-road-source-candidates.geojson SHA256 e47adf783033f5a09122594d1df7652a5d359fb56b8e34821d60efb5e9546e5b。以EPSG:3826、0.01m原節點、依原始feature順序建圖、各路線首個節點進行兩次Dijkstra最遠點搜尋，每條1連通分量。台22/27/88所得路徑17953.64/55504.48/11219.69m，12m簡化30/87/27點；5m取樣至原始線最遠10.98/11.30/10.97m。台88為本次可重現的雙次搜尋候選，先前報告的11240.50m是另一條圖路徑，皆非法定里程。原擷取縣界外擴200m，可含雙向及匝道，橋隧高程未核。台88僅定位參照，台22/27採較窄縮景地表，禁止和現有交通、場館及水域衝突；台24/9也新增完整橫斷面與坡度查核，缺段不造橋、不聲稱連續可行駛。
- [內政部20m DTM服務](https://dtm.moi.gov.tw/) 與[公開API規格](https://dtm-openapi.colife.org.tw/swagger/v1/swagger.json) 已查閱，API規格要求api_key，未取得可直接使用的認證碼；原始圖幅亦尚未取得。現有Copernicus DSM格網約178×306，南界約21.87N，無法代表全縣裸地高程。現有資料保留標籤，南端仍需有合法、可驗證的原始來源。

### V5.34 滿州東岸與全縣視覺垂直尺度（2026-12-06）
- 重新實讀[國測中心行政界線](https://data.gov.tw/dataset/7441) TOWN_MOI_1120317，artifact 15961707782 town-reference.geojson SHA256 458cd92007309e21ba0d5f7ca89badd97bb3d0a3fc1e2139d2605a8d5d380484，與V5.33 model.json artifact 15966602515套疊。T24滿州東岸既有錨點608.1,875.7及610.6,881.6間原來源1140.66m、舊直線751.95m；EPSG:3826 3m簡化36點（保留原端點），局部Hausdorff距135.41→2.87m，雙向2m取樣最大2.61/2.58m，修正後鄉界有效。同步更新TOWNS、COAST及COUNTY_SHORES，仍為行政界線衍生岸線，非實測潮線。枋寮港原港池、可見輪廓與行政差異保留，model.json另輸出未套港池行政輪廓。
- 原模型海面-.73，按.00331遊戲單位/m約220m，屬厚板式美術比例而非物理深度。戶外渲染僅壓縮負y至12%，海面視覺-.0876；x/z、非負高度、原地理來源及機制不改。使用原Three.js world/instance/batching矩陣與方向光陰影投影；海面、岸坡、河口及動態水浪統一，渡輪視覺起伏幅度縮小，不改航線。此非測量高程，尚需新版WebGL驗收。
- [Copernicus GLO-30 Public](https://registry.opendata.aws/copernicus-dem/)與[產品授權](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)，AWS 2021 COG N21/N22 E120候選、WGS84/EGM2008米，DSM非DTM；新增受限下載、CRS/原像元/NoData/範圍及雜湊驗證，輸出.003及.001度格。 [Geofabrik Taiwan](https://download.geofabrik.de/asia/taiwan.html) 2026-11-30 OSM dated archive（ODbL），候選道路/鐵路/河道/水面/土地利用/建物；保留ID、橋隧標籤、來源雜湊，EPSG:3826簡化及WGS84輸出，不自動安裝或冒稱官方。原始下載仍待CI，官方DTM與WRA仍未取得。

### V5.35 萬巒／泰武共界及車城局部輪廓（2026-12-06）
- 重新實讀 [NLSC行政界線](https://data.gov.tw/dataset/7441) TOWN_MOI_1120317，原始 artifact 15961707782 town-reference.geojson SHA256 458cd92007309e21ba0d5f7ca89badd97bb3d0a3fc1e2139d2605a8d5d380484，基準 V5.33 artifact 15966602515 model.json。EPSG:3826採2m取樣全33鄉鎮輪廓；枋寮港、滿州、萬巒／泰武、車城最大局部差異分別204.63、135.41、114.91、104.53m。滿州已於V5.34修正；枋寮港保留實際港池來源衍生可見輪廓，不把行政界當潮線。
- T12/T29共界錨點map(376.4,375.1)至(375.4,375.9)，原來源577.72m、舊折線241.70m。原來源3m簡化、端點固定、19點輸出，Hausdorff 114.91→4.60m；兩行政多邊形有效，面積差+5617.66/-5617.66m²互抵，無新增共界縫隙。兩鄉鎮整體最大距仍85.995m，非完全測繪精度。T23車城map(449.5,830.7)至(451.5,828.4)，原來源586.51m、舊線358.65m，8點，局部104.53→2.72m，鄉鎮整體最大44.87m，多邊形有效；三份輪廓同步，仍非潮汐岸線。
- 全縣來源候選流程保留原30m DSM及日期固定的2026-11-30 OSM優先來源；若日期檔不再供應，僅退至明示2026-11-01封存檔，分別記錄URL、日期、雜湊、錯誤，無來源不安裝。官方20m DTM仍未取得。官方[115年11月通用電子地圖交通路網更新公告](https://www.moi.gov.tw/News_Content.aspx?n=2&s=343550)證實有更新開放圖資，不把舊1150409來源宣稱為最新版。

### V5.36 已取得全縣DSM與恆春來源地形（2026-12-06）
- [V5.35實際來源artifact 15967612938](https://github.com/t8661360-jpg/pingtung-county-3d-preview/actions/runs/47603081664/artifacts/15967612938) 與V5.34 15967079785均取得相同 Copernicus GLO-30 N21/N22 E120兩幅，Last-Modified 2022-05-09，原圖SHA256 62d39d838fd373222a12a1be356befd5580021ceebe804a254e569c99bfa42dd / 835ae8d6084231fc5eab3a81b8153a3e40f52ddd67f894adab177794fa1adbb1。WGS84、3600×3600、原格1角秒、EGM2008米（依產品規格）、DSM非DTM。0.003度220×400解壓SHA256 9f7034aac900b6b1cc3a546e142ae5ce57a0aede8f899371d681a11451f8aa4c，全部88000有效；0.001度660×1200解壓SHA256 7476cfd874578e79a8b27651875233f07b7182c9527bc6f48f78ec035e701a55，791340有效、末列660 NoData，不以零補值。新來源證明原21.87N以南在此格網為海面或無資料，修正先前認為整個恆春半島缺高程的敘述。
- 本機實讀原始artifact、核對解壓雜湊，以原0.001度格裁切rows890:990/cols410:530（W120.74,N22.04,E120.86,S21.94），2×2有效像元平均，四捨六入五成雙取整，60×50/0.002度、3000點、2654正值、0–658m、解壓SHA256 c6e957617efc58468a924156684114c836320b0e0d6f40356ec56f36a79d745b。新資料實際嵌入恆春地形細化網格，替換原完整粗網格單元、沿共同頂點過渡，不改行政、道路鐵道、場館或河道位置；港口溪來源近似河道另保留淨空。原始全縣候選格未全數裝入場景，來源地表高度不是裸地或道路工程高程。
- 佳樂水砂岩既有來源衍生弧段以原map端點(569,926.8)與(592.2,906.4)定位，避免新增車城及滿州岸線頂點後固定陣列索引偏移；不新增地理位置。青洲灣原有自訂浪花shader使用與海面共同的負y美術投影，未知shader仍拒絕驗收。
- [Geofabrik公開臺灣索引](https://download.geofabrik.de/asia/taiwan/) 已確認日期檔2026-11-30約252MB，未超400MiB上限；V5.34/35來源CI報告redirect or size bound，尚無向量原始檔。只允許Geofabrik明示下載鏡像網域並分別記錄最終URL、轉址及長度失敗，不取消原限額；本輪未取得新的向量，不宣稱全縣次級道路、水系、建物完成。
