# 協作開發紀錄｜2026-12-17 專案架構初始化與企劃整理

> 本文件整理 2026-12-17 專案建置對話之完整脈絡、決策依據與交付成果，供後續加入之企劃、程式與美術協作者快速同步現況。

---

## 1. 背景與本次目標

專案發起人提供了以下兩組既有成果，希望整理成結構清晰、便於團隊與 AI 助手閱讀與管理的開發架構：
1. **遊戲企劃總表**：`遊戲企劃表.xlsx`（v1.0，共 10 個分頁與 2 張內嵌參考圖）。
2. **現有程式原型**：`Game-20261217T120919Z-1-001.zip`，內含 RPG Maker MV 專案骨架（`Game.rpgproject`、`index.html`、`test.html` 與 `01_Game_Core.js` ～ `11_Game_Save.js`）。

---

## 2. 討論與架構決策

為兼顧 **RPG Maker MV 執行期相容性**、**美術高解析原稿管理** 與 **模組化文件維護效率**，雙方確認以下 4 項核心決策：

| 決策項目 | 拍板方案 | 理由說明 |
| :--- | :--- | :--- |
| **目錄分層** | 採 `docs/`、`design/`、`game/`、`assets-src/`、`tools/` 五大頂層分區 | 維持 `game/` 內 RPG Maker MV 原生路徑不變，同時將文件、結構化資料與高解析原稿分離管理 |
| **文件拆解方式** | 將 Excel 10 個分頁拆為 `docs/00`～`07` 共 8 份主題 MD + `AGENTS.md` 索引 | 讓企劃文件與 `01`～`11` JS 插件 1 對 1 映射，方便快速檢索與增量更新 |
| **資料單一真相來源** | 保留原 Excel 於 `design/source/`，並建立 `tools/export_design_docs.py` 產出 `design/data/*.json` | 企劃更新 Excel 後只需執行單一指令，即可重新同步結構化 JSON 供程式驗證 |
| **檔名正規化** | 將 `07_Game_Interaction..js`（雙點拼字）正規化為 `07_Game_Interaction.js` | 避免後續於 RPG Maker MV Plugin Manager 或 HTML `<script>` 載入時發生路徑錯誤 |

---

## 3. 現況盤點重點（給協作者的快速摘要）

### 3.1 程式端現況
- **已完成可執行原型**：`game/test.html` 已串接 `01_Game_Core.js` (V0.1)、`02_Game_Time.js` (V0.2)、`03_Game_AP.js` (V0.2)、`04_Game_Affection.js` (V0.1)，可實際測試 30 天倒數、4 時段推進、三段睡眠 AP（100/70/50）與基礎好感度互動。
- **尚未實作模組**：`05_Game_Room.js` ～ `11_Game_Save.js` 目前為僅含註解標頭的框架檔。
- **引擎基底待補齊**：`game/Game.rpgproject` 與 `game/index.html` 目前為 0 bytes 佔位檔，`game/data/`、`game/js/libs/`、`game/img/` 等尚未匯入 RPG Maker MV 預設核心檔案。

### 3.2 企劃 vs 程式碼差異（待下階段優先對齊）
盤點過程完整保留了既有的 `01`～`04` 可執行程式碼未做破壞性修改，並於 [`docs/06_code_architecture.md`](../06_code_architecture.md) 記錄了 8 項待對齊項目，最關鍵包含：
1. **角色 ID**：企劃為 `char_A` / `char_B` / `char_C`，程式暫用 `male01` / `male02` / `male03`。
2. **女主房間 ID**：企劃為 `room_mc`，程式暫用 `bedroom`。
3. **互動數值與限制**：`04_Game_Affection.js` 中聊天／送禮的每日限制、送禮好感增幅、獻血門檻（20 vs 5）、親密互動門檻（統一 50 vs 依角色分級）與階段好感鎖上限尚待與企劃表同步。

### 3.3 美術端現況
- 共規劃 **`148`** 項美術插槽（`ART-001` ～ `ART-148`），目前已完成 `0 / 148`，已依製作優先序分為 **P1 基礎（28 項）**、**P2 玩法（55 項）**、**P3 完整（42 項）**、**P4 待確認（23 項）**，詳見 [`docs/05_art_pipeline_and_assets.md`](../05_art_pipeline_and_assets.md)。

---

## 4. 本次產出清單

- 專案入口與規範：[`README.md`](../../README.md)、[`AGENTS.md`](../../AGENTS.md)、[`.gitignore`](../../.gitignore)、[`assets-src/README.md`](../../assets-src/README.md)
- 企劃與技術文件：[`docs/00_overview.md`](../00_overview.md) ～ [`docs/07_roadmap_and_open_questions.md`](../07_roadmap_and_open_questions.md)
- 參考圖檔提取：`docs/assets/plan_sheet1_reference.png`、`docs/assets/plan_sheet10_layer_order.png`
- 結構化資料與轉換腳本：`design/source/遊戲企劃表.xlsx`、`design/data/*.json`（5 份）、[`tools/export_design_docs.py`](../../tools/export_design_docs.py)
- 遊戲專案檔案：`game/`（完整匯入 `test.html`、佔位檔與 `01`～`11` 插件，並修正 `07_Game_Interaction.js` 檔名）

---

## 5. 建議下一步行動

1. **團隊確認代號與數值**：審閱 [`docs/06_code_architecture.md`](../06_code_architecture.md) 第 3 節差異表與 [`docs/07_roadmap_and_open_questions.md`](../07_roadmap_and_open_questions.md) 待補事項。
2. **展開 P1 程式開發**：統一 `01`～`04` 代號與數值、補上階段好感鎖，並實作 `05_Game_Room.js` 與 `06_Game_Schedule.js`。
3. **建立 RPG Maker MV 基底**：將 RPG Maker MV 新建專案核心檔放入 `game/` 並設定 `1280×720` 解析度。
