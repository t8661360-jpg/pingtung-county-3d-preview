# V5.96 WorldCover 可見實例候選

基準程式為 `9a64af3`。這份候選處理全縣 WorldCover 的靜態 InstancedMesh；不包含先前的 shader 預烘焙實驗。實際 WebGL、畫面和幀時成效仍待同一候選 SHA 的 CI 配對驗證，尚不能宣稱速度改善。

## 修改範圍

- 只透過建立時的 WorldCover scope 明確納入樹幹、樹冠及聚落牆／屋頂；須為 `castShadow=false` 的靜態 InstancedMesh。
- 保留原 mesh、geometry、material、完整 Float32 matrix／color arrays、原 instance count 及點選 ID。沒有 LOD、簡化模型、新增 draw object 或 shader 變更。
- 每次主鏡頭繪製前，以來源幾何 AABB 的仿射 support 判斷可見實例。涵蓋非等比縮放、祖先 shear、負世界 Y 向零壓縮的顯示包絡，並加入 Float32 誤差餘量。
- 僅將選中的原始矩陣／色彩 words 複製至可重用 draw buffers，保持原先實例順序。鏡頭和來源世界矩陣未變時沿用選擇結果；可見索引未變時不重複上傳。
- 主繪製完成或例外時恢復來源 attribute references 與 count。巢狀繪製暫用原始實例，結束後恢復外層已上傳的 compact buffers。其他 detail scene 不進行實例剔除。
- VSM 接收物件也會參與陰影，因此 VSM、ArrayCamera、非 WebGL 相機座標系、來源資料更新或變成 shadow caster 時保留原路徑。
- 若 geometry 含額外 InstancedBufferAttribute 或 instanced interleaved attribute，整個 mesh 保留原路徑，避免只重排矩陣／色彩後錯配其他 instance 資料或透明度。

## Three.js r180 時序

vendored renderer 先更新 scene/camera 世界矩陣，再執行 `scene.onBeforeRender`，然後 `projectObject`／`WebGLObjects.update` 上傳 instance attributes；接著 `info.render.frame++`、陰影及主畫面。換用 draw buffers 發生在上傳之前。

巢狀主／陰影 callback 觸發的新 render 使用遞增後的 frame，會上傳原始 attributes；返回外層後，`WebGLBindingStates` 依 attribute identity 重綁外層已上傳且未改動的 compact buffers。單元測試以此時序與 per-object frame cache 建立生命週期 fixture；這不是 GPU 實測的替代品。

## 驗證和診斷

新增 12 項專項測試，涵蓋逐 word 完整性、顏色與矩陣配對、來源引用、0／全可見、鏡頭／父層變換、保守邊界、點選 ID、unsupported fallback、額外 instance alpha 屬性、例外與巢狀恢復。完整隔離回歸為 **439／439 通過**（基準 427 加新增 12），沒有遠端提交或發布。

`perfInstanceCull=0` 關閉本輪剔除；候選入口預設開啟，以便完整 browser suite 驗證將來預期的預設行為。三個測量版本均保留 `perfOptimize=1`；正式幀時使用 `perfProfile=0`，診斷另開 context。

僅在 `perfProfile=1` 暴露 `window.__countyInstanceCullAudit({vertices:true})`。診斷回傳來源 geometry／matrix／color SHA-256、原 count、恢復狀態、相機與 kept／excluded ID partition；每個排除實例另以實際來源頂點重新檢查共同分離平面，包含負 Y 到零的整段包絡。`diagnosticCpuMs.prepare/restore` 僅在診斷模式計時。

`sources[].selectedAttributeAudit` 在 audit 第一個非同步 await 前，以 Uint32 words 核對當幀 draw attribute 前綴與 kept IDs 的原始矩陣／色彩配對。測試故意破壞一個 draw word，確認來源 hash 不變仍會報錯。這是 CPU draw attributes 的核對，並非 GPU buffer 讀回，仍須實際 WebGL 畫面驗證。

收據中的 `selectedCount` 與 triangles 是 Three 整組剔除之前的計畫值，不是 GPU 實際提交數；`renderEligible` 明列圖層／父層可見性。正式成效須看 native renderer 與獨立主／陰影 profile。來源數與幾何 hash 應相同，可見外三角面提交數則允許減少，不能再以 on/off triangles 必須完全相等作為本輪判準。

CPU bounds／索引快取與 lazy draw buffers 的 byte 數另記在 receipt；沒有新增 geometry buffers 或 data textures。這些數值不是完整 CPU 或 VRAM 用量。45 次 draw-call 目標、來源地理完整性與實體手機效能仍屬各自的驗收項目。
