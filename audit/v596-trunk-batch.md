# 全縣鳥瞰綠帶樹幹

基準與回退點 61e574dc244a7540066807d95d38dca362e97b5a。依獨立查核 8f380550fd07c34e844a27a4c46fa14396e72d1b 的 desktop、mobile-viewport 主畫面各 87 次樹幹繪製，僅處理 greenbelt-instances-v589.js 建立的原創靜態圓柱。樹木仍為示意，沒有新增地理來源或改動地面、道路、樹冠、站房、互動。

在既有 16 與 32 單位分區之上，按 48 單位網格、相同幾何與材質實例、受影、圖層及繪製順序分組。保留每個原始 Float32 矩陣的線性部分，平移改以組中心為原點。因原分區只有平移，重算平移的歐氏誤差即任一頂點的模型座標誤差。超過 0.000002 模型單位的整組不用。這是 CPU 幾何檢查，沒有量測 GPU 捨入。

只在全縣視角且該組每一分區都通過原相機視錐時啟用。替代網格不投影。原分區一直留在陰影通道，僅在該幀主相機提交時略過已替代物件。離開全縣或分區只部分可見時退回原始分區。perfTrunkBatch=0 可關閉，不連動 perfOptimize 或 perfInstanceCull。既有 CI 同版優化開關兩側皆使用本功能，不能用該開關的時間差估計此項效益。

node --test tests/v596-trunk-batch.test.mjs 驗證矩陣、視錐邊緣、隱藏分區、陰影相機、近景、材質分離及停用。scripts/browser-smoke.mjs 核對鳥瞰有替代且五站近景無替代。另以固定動畫相位 0、LOW_MOBILE、DPR 1、perfOptimize=1、perfProfile=1 核對 overview → station-530977645-view → overview 的主畫面與其他通道。診斷數字只用來比對繪製負載，不代表動態遊玩或實機 FPS。
