# V5.79 鵝鑾鼻燈塔來源定位候選（2026-12-08）
基準 4523b3246b2fd1869765de25e06d21fb04a55efe V5.78，CI 47950808867 的 regression 255/255、terrain-source-assets、QA/perf成功，browser-smoke尚未完成（本輪查核時）。維持main發布未核准，暫存分支不觸發原共同CI。

P1/P0：舊main位置巡檢run 47861788039於V5.68曾發現燈塔模型690.94m（桌面、手機同值）偏離當時凍結參考。重新交叉比對 [航港局](https://www.motcmpb.gov.tw/)、[文化部](https://tcmb.culture.tw/zh-tw/detail?id=20240318000001&indexCode=BOCH_CountryCulture_11)、[觀光署](https://www.tad.gov.tw/m1.aspx?id=A12-00181&sNo=0001016)。現行來源位置120.8526666667,21.90225，文化/觀光點相距1.89/4.86m；舊地標點120.85383,21.9015相距約146.15m。以現行主管機關航港局點作WGS84相容參考（未取得工程測量），取消舊向外掃描平移。縮小既有示意白塔，不假造實測輪廓，乾地、原地基座、交通來源線位、安全不通過則不放置；步道仍為遊戲示意，按自然支撐面重建條帶；加入原位碰撞外緣。未使用原始受限圖像或工程資料。
本輪6項純函數模擬測試通過；另新增2個Node真實依賴回歸及瀏覽器定位/底座收據，均待執行。不得以暫存提交宣稱實際恢復。V5.78驗收完成後再確認基準相容、讀取同SHA圖像、測試V5.79；若燈塔未放置，繼續處理真實圖資及模型。main location-control/references.json仍保留凍結舊參考，需於獨立來源複核後同步新版參考及證據，不能只改測試閾值或冒稱已通過。其他P0-P5未驗收項不變。

## 同提交專項實際測試補記
在獨立Node環境重建提交24d8cdcba3dedbc4499d7e5ad0f749b76a8f553f的四個檔案，逐一用git hash-object確認與GitHub blob完全相同：eluanbi-source-v579.js a1cd8f352653f8f19cb297317c1d6430136e86b1；v579-lighthouse-source.test.mjs 4c6f13fc19873341ff260775d0f64a9a74f4532f；footprint-support-v566.js 7eb5f3293bafabc655671e202af52cbbe234d598；ground-contact-v560.js 85e502dfd52dab2e10a64b1833e3e55aad1b94f4。實跑 `node --experimental-default-type=module --test tests/v579-lighthouse-source.test.mjs`：2/2通過，0失敗、0略過。驗證原位、尺度縮減、交通衝突、濕地及非有限高程拒絕；測試地面為合成案例，未證明實際燈塔放置或步道及場景整合。全庫回歸、WebGL、來源地形與位置巡檢仍待同SHA完成。不調整發布核准。

## 2026-12-08 實際世界座標驗收強化
不再只驗證計畫點。由實際白塔底座BoxGeometry取得上下各四角並使用mesh.localToWorld轉換，獨立驗證位置、尺寸、乾地及交通包絡、接地採樣與已安裝地基頂點/三角數；任一失敗移除模型、留下來源參考及失敗原因。新增測試應拒絕實際平移、穿地、非乾地、缺模型和交通衝突。三組純函數快速檢查已通過；完整實際Node測試及同SHA瀏覽器待驗證。仍是遊戲模型尺度而非工程測量。現行V5.78 CI未完成，不推送art-remaster，不動正式發布。
