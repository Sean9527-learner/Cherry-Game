# AGENTS.md — 專案導讀與協作規範

本文件供 AI 助手與團隊協作者快速掌握 **Cherry-Game** 的架構、資料對應關係與命名規範。

---

## 1. 專案定位與技術棧

- **遊戲類型**：吸血鬼題材 30 天養成遊戲（參考《夏日狂想曲》核心循環）
- **目標引擎**：RPG Maker MV（HTML5 + JavaScript 插件架構）
- **顯示規格**：16:9 橫式，`1280 × 720`（執行解析度）；背景與 CG 原稿為 `2560 × 1440`
- **操作方式**：滑鼠左鍵／純觸控點擊房間箭頭與物件互動，**不使用角色自由走路**

---

## 2. 企劃文件 ↔ 程式碼模組映射表

| 插件檔案（`game/js/plugins/`） | 狀態 | 負責系統 | 對應企劃文件 | 對應結構化資料 |
| :--- | :---: | :--- | :--- | :--- |
| `01_Game_Core.js` | 已實作 V0.1 | 全域設定與狀態 (`window.GameCore`) | [`docs/00_overview.md`](docs/00_overview.md) | — |
| `02_Game_Time.js` | 已實作 V0.2 | 日期、星期、4 時段 (`window.GameTime`) | [`docs/01_time_and_ap.md`](docs/01_time_and_ap.md) | — |
| `03_Game_AP.js` | 已實作 V0.2 | AP 消耗、睡眠恢復 (`window.GameAP`) | [`docs/01_time_and_ap.md`](docs/01_time_and_ap.md) | — |
| `04_Game_Affection.js` | 已實作 V0.1 | 好感度、每日限制 (`window.GameAffection`) | [`docs/02_characters_and_events.md`](docs/02_characters_and_events.md) | [`characters_and_locks.json`](design/data/characters_and_locks.json) |
| `05_Game_Room.js` | 框架佔位 | 12 區域切換、樓層與門禁 | [`docs/03_world_and_rooms.md`](docs/03_world_and_rooms.md) | [`rooms.json`](design/data/rooms.json) |
| `06_Game_Schedule.js` | 框架佔位 | 3 位男主 7 天循環行程 | [`docs/04_weekly_schedule.md`](docs/04_weekly_schedule.md) | [`schedules.json`](design/data/schedules.json) |
| `07_Game_Interaction.js` | 框架佔位 | 角色／道具互動、特殊事件與動作 | [`docs/02_characters_and_events.md`](docs/02_characters_and_events.md) | [`events_and_moves.json`](design/data/events_and_moves.json) |
| `08_Game_UI.js` | 框架佔位 | 探索 HUD、圖層疊加與對話立繪介面 | [`docs/05_art_pipeline_and_assets.md`](docs/05_art_pipeline_and_assets.md) | [`art_manifest.json`](design/data/art_manifest.json) |
| `09_Game_Minigame.js` | 框架佔位 | 衣物分類、花園翻牌、廚房烤蛋糕 | [`docs/02_characters_and_events.md`](docs/02_characters_and_events.md) | [`characters_and_locks.json`](design/data/characters_and_locks.json) |
| `10_Game_Gallery.js` | 框架佔位 | CG 與事件回顧圖鑑 | [`docs/05_art_pipeline_and_assets.md`](docs/05_art_pipeline_and_assets.md) | [`art_manifest.json`](design/data/art_manifest.json) |
| `11_Game_Save.js` | 框架佔位 | ESC 隨時存讀檔擴充 | [`docs/00_overview.md`](docs/00_overview.md) | — |

---

## 3. 已知代號與規格對齊提醒（開發前必讀）

在編輯 `01`～`07` 插件前，請務必閱讀 [`docs/06_code_architecture.md`](docs/06_code_architecture.md) 中的差異表：
1. **角色代號**：企劃表為 `char_A` / `char_B` / `char_C`；現有程式碼 (`01`/`04`/`test.html`) 暫用 `male01` / `male02` / `male03`。
2. **女主房間代號**：企劃表為 `room_mc`；現有程式碼 (`01`/`03`) 暫用 `bedroom`。
3. **互動數值差異**：`04_Game_Affection.js` 內的送禮增幅、每日上限、獻血門檻（20 vs 5）、親密門檻（50 vs 依角色分級）與企劃表尚未完全一致，且階段好感鎖上限（20/40/60 等）尚未實作。

---

## 4. 檔案與命名守則

- **插件順序**：嚴格遵循 `01` → `11` 編號載入，不可顛倒依賴關係。
- **美術檔名**：小寫英文 + 底線（`bg_*`, `light_*`, `fg_*`, `spr_*`, `portrait_*`, `item_*`, `mini_*`, `ui_*`, `sys_*`）；事件 CG 保留事件 ID 大小寫（如 `cg_evt_A_01.png`）。
- **素材分離**：高解析原稿放 `assets-src/`，遊戲執行期測試／正式圖（1280×720 基準）放 `game/img/pictures/`。
- **單一真相來源**：修改遊戲數值或行程表時，應同步更新 `docs/*.md`、`design/data/*.json` 與對應 `game/js/plugins/*.js`。
