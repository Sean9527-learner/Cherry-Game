# AGENTS.md — 專案導讀與協作規範

本文件供 AI 助手與團隊協作者快速掌握 **Cherry-Game** 的架構、資料對應關係與命名規範。

---

## 1. 專案定位與技術棧

- **遊戲類型**：吸血鬼題材 30 天養成遊戲（參考《夏日狂想曲》核心循環）
- **目標引擎**：RPG Maker MV（HTML5 + JavaScript 插件架構）
- **顯示規格**：16:9 橫式，`1280 × 720`（執行解析度）；背景與 CG 原稿為 `2560 × 1440`
- **美術文件**：按任務查閱[共通製作流程](docs/art/01_遊戲美術製作規格書.md)、[小型人物立繪](docs/art/02a_小型人物立繪規格.md)、[大型人物立繪](docs/art/02b_大型人物立繪規格.md)、[房間上色指南](docs/art/04_房間上色指南.md)。素材清單與程式對接見 [05](docs/05_art_pipeline_and_assets.md)。
- **場景小型人物與家具** 每次製作、修改或審查前必讀[小型人物與家具視角強制驗收](docs/art/01_遊戲美術製作規格書.md#小型人物與家具視角強制驗收)。固定水平 45°、俯視 30°、2:1 格線。逐件附 1× 量測紀錄及 2× 實景證據。缺測標待驗，未通過須修正重驗，禁止當作合格成品交付。
- **[全角色小型立繪母版與相對線寬](docs/art/02a_小型人物立繪規格.md#全角色小型立繪母版與相對線寬)**：對照[耳機站姿比例基準](art/character_a/母版風格%28我喜歡的畫風%29/master_stand_headphones_v2_1797819315606.jpg)及[坐姿](art/character_a/母版動作重繪/sit_front_l_master.png)、[沙發躺姿](art/character_a/母版動作重繪/sofa_front_l_master.png)、[側睡](art/character_a/母版動作重繪/sleep_front_l_master.png)、[澆玫瑰](art/character_a/母版動作重繪/water_roses_front_l_master.png)。高解析外框建議為同倍率站立可見高度 ÷ 108（約 0.93%），站高 540 px 對應 5 px。排除留白與道具，坐躺、泡澡等沿用站姿倍率，維持頭身與四肢比例。深暖外框、分色內線、簡化髮束與衣褶，每材質 2～3 階大色塊。每姿獨立保存高解析透明 PNG，另製遊戲圖，1× 手修 1 px 外框，最近鄰 2× 配家具驗收。角色造型依各自設定。
- **場景小型人物立繪專用**：繪製、重繪或切分前先讀 [小型人物立繪 V2.0](docs/art/02a_小型人物立繪規格.md)。**全體小人物畫風與比例**統一對照 [`art/character_a/母版風格(我喜歡的畫風)/`](art/character_a/母版風格%28我喜歡的畫風%29/)（`A1.png`～`A4.png`）：約 3.7～4.0 頭身、1 px 完整深暖暗色外輪廓（禁用純黑 `#000000`）、分色柔和內線、無鼻極簡五官、成束翹尾髮塊、每材質 2～3 階硬邊色塊、不設固定色數上限，禁用漸層／抖色／抗鋸齒與半透明邊。[`art/character_a/母版動作(畫風不是我要的)/`](art/character_a/母版動作%28畫風不是我要的%29/) 僅供姿勢與道具參考，嚴禁沿用其畫風。**各角色服裝、配件與瞳色**仍依 [大型人物立繪](docs/art/02b_大型人物立繪規格.md)（例：男主 A 穿藍牛仔褲、無皮帶、淺底灰布鞋、配戴黑耳機與黑十字架項鍊；男主 B 僅右手戴黑手套、不戴項鍊或耳機）。高解析母版須降採樣回 1× 原生像素並手工精修後，依姿勢切入標準透明 PNG 畫布（站 `64×128` 人物高 ~108 px、坐／泡澡／大道具站姿 `128×128`、沙發／側睡 `160×96`），遊戲內以最近鄰 2 倍顯示驗收。大型立繪另依 Portrait 規格。
- **操作方式**：滑鼠左鍵／純觸控點擊房間箭頭與物件互動，**不使用角色自由走路**

---

## 2. 企劃文件 ↔ 程式碼模組映射表

| 插件檔案（`game/js/plugins/`） | 狀態 | 負責系統 | 對應企劃文件 | 對應結構化資料 |
| :--- | :---: | :--- | :--- | :--- |
| `01_Game_Core.js` | 已實作 V1.1 | 全域設定、狀態（含 `blood`/`loyalty`/`gold`）、ID 正規化、背包與事件匯流排 (`window.GameCore`) | [`docs/00_overview.md`](docs/00_overview.md) | `game/js/data/design_data.js` |
| `02_Game_Time.js` | 已實作 V1.0 | 日期、星期、4 時段與跨日重置 (`window.GameTime`) | [`docs/01_time_and_ap.md`](docs/01_time_and_ap.md) | — |
| `03_Game_AP.js` | 已實作 V1.1 | AP 消耗、女主血條（低血量警戒／貧血昏倒）與睡眠雙重恢復 (`window.GameAP`) | [`docs/01_time_and_ap.md`](docs/01_time_and_ap.md) | — |
| `04_Game_Affection.js` | 已實作 V1.1 | 好感度、忠誠度（捐血值）、階段鎖、每日限制與小遊戲突破 (`window.GameAffection`) | [`docs/02_characters_and_events.md`](docs/02_characters_and_events.md) | [`characters_and_locks.json`](design/data/characters_and_locks.json) |
| `05_Game_Room.js` | 已實作 V1.1 | 2:1 等角四向切換、樓層門禁、告解室商店與每日道具刷新 (`window.GameRoom`)；企劃已改為 18 區（待同步移除 `basement_entrance`） | [`docs/03_world_and_rooms.md`](docs/03_world_and_rooms.md) | [`rooms.json`](design/data/rooms.json) |
| `06_Game_Schedule.js` | 已實作 V1.0 | 3 位男主 7 天循環行程與同室多角色 (`window.GameSchedule`) | [`docs/04_weekly_schedule.md`](docs/04_weekly_schedule.md) | [`schedules.json`](design/data/schedules.json) |
| `07_Game_Interaction.js` | 已實作 V1.1 | 12 道具（含 `item_candy`）、背包食用、告解室商店、送禮、9 大事件 CG 與獻血／多位置動作 (`window.GameInteraction`) | [`docs/02_characters_and_events.md`](docs/02_characters_and_events.md) | [`events_and_moves.json`](design/data/events_and_moves.json) |
| `08_Game_UI.js` | 已實作 V1.1 | 1280×720 七大構圖（`00_start`～`05_saving`）、2:1 菱形等角舞台、雙軌結局 (`window.GameUI`) | [`docs/08_ui_layout_and_blood_system_spec.md`](docs/08_ui_layout_and_blood_system_spec.md) | [`art_manifest.json`](design/data/art_manifest.json) |
| `09_Game_Minigame.js` | 已實作 V1.1 | 衣物分類、花園翻牌、廚房烤蛋糕突破小遊戲與糖果／金幣獎勵 (`window.GameMinigame`) | [`docs/02_characters_and_events.md`](docs/02_characters_and_events.md) | [`characters_and_locks.json`](design/data/characters_and_locks.json) |
| `10_Game_Gallery.js` | 已實作 V1.0 | 32 插槽 CG 與場景演出回顧圖鑑 (`window.GameGallery`) | [`docs/05_art_pipeline_and_assets.md`](docs/05_art_pipeline_and_assets.md) | [`art_manifest.json`](design/data/art_manifest.json) |
| `11_Game_Save.js` | 已實作 V1.0 | ESC 自動＋6 槽存讀檔、JSON 匯出與 MV DataManager 橋接（向下相容 V1.0 存檔） (`window.GameSave`) | [`docs/00_overview.md`](docs/00_overview.md) | — |

> **企劃與實作對齊**：最新版地圖已調整為 18 區（移除堡壘入口、地下堡壘改接教堂 `↖`，見 [`docs/03_world_and_rooms.md`](docs/03_world_and_rooms.md)）；`00_start`～`05_saving` 構圖、女主血條／貧血昏倒、男主忠誠度（捐血值）、糖果補血與告解室商店規格見 [`docs/08_ui_layout_and_blood_system_spec.md`](docs/08_ui_layout_and_blood_system_spec.md)（原始手繪圖位於 `design/ui_wireframes&map/`）。

---

## 3. 代號與規格對齊狀態（V1.0 已統一）

原 [`docs/06_code_architecture.md`](docs/06_code_architecture.md) 所列差異已於 **V1.0** 全數對齊企劃表：
1. **角色代號**：已統一使用 `char_A` / `char_B` / `char_C`（`01_Game_Core.js` 仍保留 `male01`～`male03` 向下相容轉換）。
2. **女主房間代號**：已統一使用 `room_mc`（保留 `bedroom` 自動轉換）。
3. **互動數值與階段鎖**：已全面對齊企劃表（聊天／共用送禮／獻血每日限 1 次、獻血門檻 `5`、普通禮物 `+1~2`／偏好 `+5~10`、親密互動依角色分級、三階段好感鎖與小遊戲突破）。

---

## 4. 檔案與命名守則

- **插件順序**：嚴格遵循 `js/data/design_data.js` → `01` → `11` 編號載入，不可顛倒依賴關係。
- **獨立網頁入口備份**：`game/index.html` 與 `game/web_play.html` 皆為獨立瀏覽器灰模入口；日後若以 RPG Maker MV 初始化覆寫 `game/index.html`，仍可由 `game/web_play.html` 直接遊玩獨立網頁版。
- **美術檔名**：小寫英文 + 底線（`bg_*`, `light_*`, `fg_*`, `spr_*`, `portrait_*`, `item_*`, `mini_*`, `ui_*`, `sys_*`）；事件 CG 保留事件 ID 大小寫（如 `cg_evt_A_01.png`）。
- **素材分離**：高解析原稿放 `assets-src/`，遊戲執行期測試／正式圖（1280×720 基準）放 `game/img/pictures/`。
- **單一真相來源**：修改 `design/source/遊戲企劃表.xlsx` 後，執行 `python3 tools/export_design_docs.py` 即可同步產生 `design/data/*.json` 與 `game/js/data/design_data.js`；同時應視需要同步更新 `docs/*.md` 與對應 `game/js/plugins/*.js`。
