# 06｜程式碼架構盤點與企劃對齊體檢報告

> 更新日期：2026-12-21（V1.1 19 區＋獻血忠誠度＋線框構圖版）｜盤點對象：`game/index.html`、`game/web_play.html`、`game/test.html`、`game/js/data/design_data.js` 與 `game/js/plugins/01`～`11`

---

## 1. 現有檔案與開發進度總覽

| 檔案路徑 | 目前版本／狀態 | 核心職責與現況說明 |
| :--- | :---: | :--- |
| `game/Game.rpgproject` | **MV 標頭已建置** | `RPGMV 1.6.2` 專案識別檔（MV 引擎核心檔可依需要另行匯入 `data/` 與 `js/libs/`） |
| `game/index.html` | **完整可玩版 V1.1** | `1280×720` 七大線框構圖（`00_start`～`05_saving`）主入口頁（標題、2:1 菱形探索、對話、背包選取使用、男主雙條、告解室商店與雙軌結局） |
| `game/web_play.html` | **獨立網頁備用入口** | 與 `game/index.html` 同步之獨立瀏覽器入口，避免日後 RPG Maker MV 初始化專案時覆寫 `index.html` |
| `game/css/game.css` | **已實作 V1.1** | 16:9 響應式舞台縮放與 `00_start`～`05_saving` 線框佈局樣式 |
| `game/test.html` | **已升級 V1.1** | 全系統開發除錯面板（支援 19 區移動、血條／貧血、忠誠度、糖果補血與告解室商店測試） |
| `game/js/data/design_data.js` | **自動產出** | 由 `tools/export_design_docs.py` 自 Excel 同步輸出之 `window.GameDesignData` |
| `game/js/plugins/01_Game_Core.js` | **已實作 V1.1** | 全域 `window.GameCore`：設定、state（新增 `blood`、`loyalty`、`gold`、`lastSleepSummary`）、ID 正規化、V1.0 存檔向下相容與事件匯流排 |
| `game/js/plugins/02_Game_Time.js` | **已實作 V1.0** | 全域 `window.GameTime`：30 天期限、Mon-Sun 循環、4 時段推進、跨日重置與深夜強制睡眠 |
| `game/js/plugins/03_Game_AP.js` | **已實作 V1.1** | 全域 `window.GameAP`：AP 消耗、女主血條（低血量 `< 20` 警戒、歸零貧血昏倒強制跳日 `40 AP`／重置血量 `30`）與睡眠雙重恢復 |
| `game/js/plugins/04_Game_Affection.js` | **已實作 V1.1** | 全域 `window.GameAffection`：三位男主好感度、忠誠度（捐血值，獻血 `-20 血` 換 `+10~15 忠誠`）、三階段上限鎖與小遊戲突破 |
| `game/js/plugins/05_Game_Room.js` | **已實作 V1.1** | 全域 `window.GameRoom`：城堡 19 大區域（2:1 等角 `nw/ne/sw/se` 四向移動）、秘密據點門禁（60/70）、告解室商店與每日道具刷新 |
| `game/js/plugins/06_Game_Schedule.js` | **已實作 V1.0** | 全域 `window.GameSchedule`：7 天 × 4 時段 × 3 男主完整行程與同室多角色支援 |
| `game/js/plugins/07_Game_Interaction.js` | **已實作 V1.1** | 全域 `window.GameInteraction`：12 項道具（含 `item_candy`）、背包補血、告解室商店、4 階語氣對話／情境招呼／3 選 1 聊天話題與 9 大事件 CG |
| `game/js/plugins/08_Game_UI.js` | **已實作 V1.1** | 全域 `window.GameUI`：完整對齊 `00_start`～`05_saving` 構圖、2:1 菱形等角舞台、關係階段徽章／3 選 1 聊天面板、入睡過場與雙軌結局 |
| `game/js/plugins/09_Game_Minigame.js` | **已實作 V1.1** | 全域 `window.GameMinigame`：衣物分類、花園翻牌、廚房烤蛋糕突破小遊戲，通關額外發放 `1 × item_candy` 與 `35/60 G` |
| `game/js/plugins/10_Game_Gallery.js` | **已實作 V1.0** | 全域 `window.GameGallery`：32 個 CG／演出插槽解鎖與跨存檔 `localStorage` 持久化 |
| `game/js/plugins/11_Game_Save.js` | **已實作 V1.0** | 全域 `window.GameSave`：自動＋6 手動存檔槽、JSON 匯出／匯入與 RPG Maker MV `DataManager` 橋接 |

---

## 2. 已實作模組 API 與資料流（`01`～`11`）

```mermaid
flowchart LR
    Data["design_data.js\n(GameDesignData)"] --> Core["01_Game_Core.js\n(GameCore)"]
    Core --> Time["02_Game_Time.js\n(GameTime)"]
    Core --> AP["03_Game_AP.js\n(GameAP)"]
    Time <--> AP
    AP --> Aff["04_Game_Affection.js\n(GameAffection)"]
    Aff --> Room["05_Game_Room.js\n(GameRoom)"]
    Room --> Sched["06_Game_Schedule.js\n(GameSchedule)"]
    Sched --> Inter["07_Game_Interaction.js\n(GameInteraction)"]
    Inter --> Mini["09_Game_Minigame.js\n(GameMinigame)"]
    Inter --> Gal["10_Game_Gallery.js\n(GameGallery)"]
    Core --> Save["11_Game_Save.js\n(GameSave)"]
    Inter --> UI["08_Game_UI.js\n(index.html / web_play.html)"]
    Mini --> UI
    Gal --> UI
    Save --> UI
```

### 核心 State 結構（`GameCore.state` V1.1）
```js
{
  day: 1,                  // 1 ~ 30（超過 30 視為遊戲結束）
  period: 0,               // 0: 上午, 1: 下午, 2: 夜晚, 3: 深夜
  ap: 100,                 // 0 ~ 100
  blood: 100,              // 0 ~ 100（< 20 低血量警戒，<= 0 貧血昏倒）
  gold: 100,               // 告解室商店貨幣（初始 100 G，小遊戲通關 +35/60 G）
  room: "living_room",     // 開局 1F 客廳；19 區代號（相容舊值 "bedroom" -> "room_mc"）
  affection: {
    char_A: 0,             // 相容別名 male01
    char_B: 0,             // 相容別名 male02
    char_C: 0              // 相容別名 male03
  },
  loyalty: {
    char_A: 0,             // 0 ~ 100（男主忠誠度／捐血值，決定結局走向）
    char_B: 0,
    char_C: 0
  },
  affectionStage: { char_A: 0, char_B: 0, char_C: 0 },
  dailyInteractions: { day: 1, counts: {} },
  dailyRoomPickups: { day: 1, picked: {} },
  inventory: { item_candy: 1 }, // 初始附贈 1 顆補血糖果
  unlockedEvents: [],      // 已觸發之一次性 evt_* 清單
  unlockedCG: [],          // 已解鎖之 cg_evt_* / move_* 清單
  lastSleepSummary: null,  // 供 05_saving 入睡過場顯示之結算文案與回復量
  stats: { giftsGiven: 0, minigamesCleared: 0, bloodGiven: 0, talksCount: 0, candiesEaten: 0, faintCount: 0 },
  logs: []
}
```

---

## 3. 企劃表 vs 程式碼差異體檢表（V1.0 對齊進度）

| # | 項目 | 企劃表規格（`遊戲企劃表.xlsx`） | V1.0 實作狀態 |
| :-: | :--- | :--- | :--- |
| 1 | **角色代號** | `char_A`, `char_B`, `char_C` | ✅ 已統一為 `char_A` / `char_B` / `char_C`，並於 `01_Game_Core.js` 保留 `male01~03` 別名相容 |
| 2 | **女主房間代號** | `room_mc` | ✅ 已統一為 `room_mc`，並保留 `bedroom` 自動轉換 |
| 3 | **聊天每日限制** | 每位男主每日一次好感度獎勵 | ✅ 已調整為 `dailyLimit: 1` |
| 4 | **送禮數值與限制** | 普通 `+1~2`、偏好 `+5~10`；每位男主每日合計限 1 次 | ✅ 已對齊數值，並讓 `gift` 與 `favoriteGift` 共用 `countKey: "gift"` |
| 5 | **獻血解鎖門檻** | 好感 `≥ 5`（`move_*_04`） | ✅ 已調整為 `required: 5`（每日限 1 次） |
| 6 | **親密互動分級** | 分「親密 (`move_*_05`)」與「進階 (`move_*_06`)」，各角色門檻不同（A: 20/40、B: 30/50、C: 10/30） | ✅ 已拆分為 `intimate` 與 `intimateAdv` 並依角色查詢門檻 |
| 7 | **階段好感鎖上限** | A: 20/40/60、B: 30/50/70、C: 10/30/50；卡鎖須通關小遊戲解鎖 | ✅ 已實作 `affectionStage` 上限控制，由 `09_Game_Minigame.js` 呼叫 `GameAffection.tryBreakthrough()` 突破 |
| 8 | **循環依賴防呆** | `02_Game_Time.nextPeriod()` 呼叫 `GameAP.sleep("forced")` | ✅ 已於 `02_Game_Time.js` 加入 `window.GameAP` 存在性檢查 |
