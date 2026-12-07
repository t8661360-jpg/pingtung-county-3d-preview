# 十分鐘維護與發布管制
使用者已授權合格後直接發布，不需逐次詢問。預設分支 main 每小時03、13、23、33、43、53分執行候選提交檢查及回歸。art-remaster 的 push 保留完整桌面與手機渲染。使用同一個專案檢查排程，不新增平行排程。
本機制不等於十分鐘 AI 修改：自動工作僅測試、比對收據、符合條件發布。持續地景深化及人工/AI逐圖視覺驗收仍須由有權限的工作會話完成。不得用 CI 綠燈冒充地理美術驗收。
驗收合格後由審查者直接將 approved.json 更新為 decision=pass，填寫最新 art-remaster candidate_sha、同SHA push run_id、browser_artifact_id、reviewed_at ISO時間、review_notes及全部五個checks=true。不需使用者另行核准，但缺少或過時收據必須阻擋。具體核對33鄉鎮、道路鐵路、橋隧、水域、港口、大鵬灣、植被聚落及操作。
發布僅替換 art-preview 靜態檔案；原首頁、其他專案、工作流程維持。候選程式不在有寫入權限的job執行；main及candidate變更則停止，使用正常fast-forward。因GITHUB_TOKEN push不觸發Pages，嘗試明確Pages build API，並以公開release-info.json相同SHA才算上線成功。Pages設定、權限及首個真實部署尚須驗證；若403或部署失敗，保留失敗收據，由連線的GitHub發布操作處理，不能宣稱上線。GitHub排程可能延後。未設第三方API金鑰，未修改dot或ChatGPT任務。

全域維護依 [maintenance-spec.md](maintenance-spec.md) 執行；[latest-review.json](latest-review.json) 保存最新不合格項及證據，不作為批准文件。只有 approved.json 通過發布閘門才可發布。

定位新增 `county-location-audit` 工作與報告；發布需該工作ready且 approved.json checks.location_accuracy=true，詳 maintenance-spec.md。自動檢查僅覆蓋有來源及渲染收據的項目，不代表全縣全部模型位置正確。
