# V5.96 靜態預烘焙實驗（預設關閉）

基準為 `9a64af3`，另存於獨立 experiment 分支，未合併公開版本、未啟用於播放器。本實驗不屬於 `9a64af3` 已完成的 WebGL／配對驗證；不能沿用該版本證據宣稱本實驗可上線或更快。

## 啟用範圍

`createStaticRenderPlan(scene, { enabled: true, prebake: true })` 才會嘗試預烘焙。`prebake` 預設為 `false`，地圖入口未變更，也沒有新增 URL 開關。

只處理同批沒有重用原始 geometry、實際 packed attribute／index buffer 位元組不增加的批次。位置、法線及線性色彩直接寫入既有 packed buffers，instance matrix 改為 identity，主材質及 directional depth 材質串接 identity batching hook。保留 multi-draw、原始 source bounds、逐物件剔除、排序中心、父層、raycast 及原生 renderer 計數。

有 geometry 重用、既存 PointLight，或逐頂點／法線／色彩誤差超過既有 `2e-6` 上限時，保留原有 textured batching。烘焙精度失敗會恢復原始 packed geometry 及矩陣。未提供 point-shadow distance hook；`finish()` 後動態新增 PointLight 不在本實驗支援範圍，需重建場景並走原有批次路徑。

## 已驗證

- 原有 11 項 static render 測試與新增 6 項預烘焙測試，共 17 項通過：逐頂點位置、法線、線性色彩、UV、來源資料未變、相同 buffer bytes、父層 picking、原始 culling masks、排序中心、main／shadow draw ranges、失敗回復及 PointLight fallback。
- 使用實際 coastal shader patch 檢查主材質與 custom depth hook 串接；這是 shader 原始碼檢查，並非 GPU 編譯結果。
- 完整既有回歸加新增測試：Node `v24.24.0`，**433／433 通過，0 失敗、0 跳過**。
- `git diff --check` 通過。

完整回歸指令（本地 Node 24）：

```sh
node --test tests/*.test.mjs test-southwest-shore-pilot.cjs
```

既有 CI 使用 Node 22，其對應指令另含 `--experimental-default-type=module`；本次沒有執行遠端 CI。

## 收據與尚待驗證

`receipt.prebake` 記錄 requested、evaluated／baked batches、baked parts、batch histogram、packed buffer bytes 前後值、fallback 原因及拒收誤差。`geometryBufferBytes` 僅統計批次 attribute／index typed arrays，**不等於完整 CPU 記憶體或 VRAM**；不含保留的來源 mesh／geometry、normalized geometry、矩陣與 indirect data textures、物件 metadata 或驅動配置。

下一輪需在真正 WebGL renderer 上確認主／深度 shader 編譯、active uniforms 與實際 texture 綁定，再以相同 runner、固定品質、相同視角做關閉／開啟配對。需同時檢查平均／P95 frame time、主畫面與陰影 draw calls、triangles、逐像素畫面、互動與 no-multi-draw fallback。矩陣與 indirect 的 CPU 陣列仍保留；目前沒有證據顯示 GPU 已消除 texture fetch，也沒有速度提升結論。

本實驗的後續採用需要新 SHA 的完整驗證，不能將 draw calls 減少或 texture 數量變化直接稱為整體流暢度改善。
