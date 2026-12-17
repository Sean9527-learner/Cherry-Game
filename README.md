# Cherry-Game（吸血鬼題材養成遊戲專案）

> 參考《夏日狂想曲》節奏架構：30 天期限、每日 4 時段、AP 體力管理、3 位吸血鬼男主角攻略、12 大城堡區域探索與小遊戲突破階段鎖。

## 專案目錄導覽

| 路徑 | 用途說明 |
| :--- | :--- |
| [`AGENTS.md`](AGENTS.md) | AI 協作與開發者速查指南（命名規範、企劃↔程式對照表、協作守則） |
| [`docs/`](docs/) | 完整遊戲企劃、美術規格、程式架構盤點與開發紀錄 Markdown 文件庫 |
| [`design/source/遊戲企劃表.xlsx`](design/source/%E9%81%8A%E6%88%B2%E4%BC%81%E5%8A%83%E8%A1%A8.xlsx) | 原始 Excel 企劃總表（v1.0） |
| [`design/data/`](design/data/) | 由 Excel 自動轉換之結構化 JSON（區域、角色鎖、事件動作、週表、美術清單） |
| [`game/`](game/) | RPG Maker MV + HTML5/JS 遊戲執行專案本體 |
| [`assets-src/`](assets-src/) | 高解析美術原稿存放區（`2560×1440` / 高度 `2048px+`，與執行期圖檔分離） |
| [`tools/export_design_docs.py`](tools/export_design_docs.py) | 標準函式庫 Python 腳本：更新 Excel 後可重新產出 `design/data/*.json` |

---

## 文件索引（`docs/`）

1. [`docs/00_overview.md`](docs/00_overview.md) — 企劃總表、雙模式畫面構想、解析度與開發環境規格
2. [`docs/01_time_and_ap.md`](docs/01_time_and_ap.md) — 30 天時間循環、時段推進規則、睡眠三段 AP 與互動數值試算
3. [`docs/02_characters_and_events.md`](docs/02_characters_and_events.md) — 三位男主設定、階段好感鎖、小遊戲突破、9 大事件（`evt_*`）與 23 項互動動作（`move_*`）
4. [`docs/03_world_and_rooms.md`](docs/03_world_and_rooms.md) — 城堡 12 大區域代號、樓層分類、秘密據點門禁與探索道具類別
5. [`docs/04_weekly_schedule.md`](docs/04_weekly_schedule.md) — 週一至週日 × 4 時段 × 3 位男主常駐行程與特 CG 標記
6. [`docs/05_art_pipeline_and_assets.md`](docs/05_art_pipeline_and_assets.md) — 圖層順序、美術輸出規格與 `ART-001` ～ `ART-148` 完整插槽追蹤表
7. [`docs/06_code_architecture.md`](docs/06_code_architecture.md) — `01`～`11` 插件實作進度盤點、API 一覽與**企劃 vs 程式碼差異體檢**
8. [`docs/07_roadmap_and_open_questions.md`](docs/07_roadmap_and_open_questions.md) — P1～P4 開發里程碑與企劃待補齊清單
9. [`docs/logs/2026-12-17_project_bootstrap.md`](docs/logs/2026-12-17_project_bootstrap.md) — 專案初始化整理對話紀要與架構決策紀錄（供協作者閱讀）

---

## 快速啟動與測試

### 1. 網頁灰模可玩版（V1.0，目前可直接遊玩）
`game/` 已完整串接 `01_Game_Core.js` ～ `11_Game_Save.js` 與 `1280×720` 五層畫布介面：
- **完整可玩版**：[`game/index.html`](game/index.html)（獨立備份入口：[`game/web_play.html`](game/web_play.html)，避免日後匯入 RPG Maker MV 核心檔時覆寫）
- **開發測試面板**：[`game/test.html`](game/test.html)（純數值除錯介面）
- **VS Code**：在 `game/index.html`（或 `game/web_play.html`）按右鍵 → `Open with Live Server`
- **指令列本機預覽**：
  ```bash
  python3 -m http.server 8080 --directory game
  ```
  接著於瀏覽器開啟 `http://localhost:8080/index.html`（或 `/web_play.html`、`/test.html`）。

### 2. RPG Maker MV 專案（可選匯入引擎核心檔）
- 目前 `game/Game.rpgproject` 已設定 `RPGMV 1.6.2` 標頭，但 `game/data/`、`game/js/libs/` 尚未匯入 RPG Maker MV 預設核心檔案。
- 日後若需於 RPG Maker MV 編輯器開啟，建議僅將 MV 產生的 `data/`、`js/libs/` 與 `js/rpg_*.js` 補入 `game/`（或保留 `game/web_play.html` 作為獨立網頁入口），於 **Tools → Plugin Manager** 設定 `screenWidth = 1280`、`screenHeight = 720`，並依序掛載 `01`～`11` 插件。

### 3. 更新 Excel 企劃表後同步 JSON 與遊戲 JS 資料檔
修改 `design/source/遊戲企劃表.xlsx` 後，執行：
```bash
python3 tools/export_design_docs.py
```
即可同步重新產生 `design/data/*.json`、`game/js/data/design_data.js`（掛載為 `window.GameDesignData`）與 `docs/assets/` 內嵌圖。
