# 06｜程式碼架構盤點與企劃對齊體檢報告

> 盤點日期：2026-12-17｜盤點對象：`game/test.html` 與 `game/js/plugins/01`～`11`

---

## 1. 現有檔案與開發進度總覽

| 檔案路徑 | 目前版本／狀態 | 檔案大小 | 核心職責與現況說明 |
| :--- | :---: | :---: | :--- |
| `game/Game.rpgproject` | 空白佔位 | `0 B` | 尚未由 RPG Maker MV 初始化基底專案檔 |
| `game/index.html` | 空白佔位 | `0 B` | 尚未由 RPG Maker MV 初始化入口頁 |
| `game/test.html` | **可執行原型** | `12.3 KB` | 完整前端測試面板，串接 `01`～`04` 插件驗證時間、AP、睡眠與好感度 |
| `game/js/plugins/01_Game_Core.js` | **已實作 V0.1** | `2.0 KB` | 全域 `window.GameCore`：基礎 config、state 初始化與 `reset()` |
| `game/js/plugins/02_Game_Time.js` | **已實作 V0.2** | `2.4 KB` | 全域 `window.GameTime`：30 天期限、星期循環、4 時段推進與深夜強制睡眠 |
| `game/js/plugins/03_Game_AP.js` | **已實作 V0.2** | `5.0 KB` | 全域 `window.GameAP`：行為 AP 表、扣體力、推進時段、三段睡眠恢復 |
| `game/js/plugins/04_Game_Affection.js` | **已實作 V0.1** | `6.5 KB` | 全域 `window.GameAffection`：角色好感增減、互動條件檢查、每日次數紀錄 |
| `game/js/plugins/05_Game_Room.js` | 框架佔位 | `33 B` | 僅含註解標頭（房間切換系統） |
| `game/js/plugins/06_Game_Schedule.js` | 框架佔位 | `31 B` | 僅含註解標頭（NPC 行程系統） |
| `game/js/plugins/07_Game_Interaction.js` | 框架佔位 | `36 B` | 原檔名為 `07_Game_Interaction..js`（雙點），整理時已正規化為單點 |
| `game/js/plugins/08_Game_UI.js` | 框架佔位 | `33 B` | 僅含註解標頭（自訂遊戲介面） |
| `game/js/plugins/09_Game_Minigame.js` | 框架佔位 | `30 B` | 僅含註解標頭（小遊戲系統） |
| `game/js/plugins/10_Game_Gallery.js` | 框架佔位 | `30 B` | 僅含註解標頭（CG 圖鑑系統） |
| `game/js/plugins/11_Game_Save.js` | 框架佔位 | `33 B` | 僅含註解標頭（自訂存檔功能） |

---

## 2. 已實作模組 API 與資料流（`01`～`04`）

```mermaid
flowchart LR
    Core["01_Game_Core.js\n(GameCore.config / state)"]
    Time["02_Game_Time.js\n(GameTime)"]
    AP["03_Game_AP.js\n(GameAP)"]
    Aff["04_Game_Affection.js\n(GameAffection)"]
    UI["test.html\n(原型測試介面)"]

    Core --> Time
    Core --> AP
    Time <--> AP
    AP --> Aff
    Time --> Aff
    Core --> Aff
    Aff --> UI
    AP --> UI
    Time --> UI
```

### 核心 State 結構（`GameCore.state`）
```js
{
  day: 1,                  // 1 ~ 30（超過 30 視為遊戲結束）
  period: 0,               // 0: 上午, 1: 下午, 2: 夜晚, 3: 深夜
  ap: 100,                 // 0 ~ 100
  room: "bedroom",         // 目前暫定值（企劃表為 "room_mc"）
  affection: {
    male01: 0,             // 目前暫定值（企劃表為 "char_A"）
    male02: 0,             // 目前暫定值（企劃表為 "char_B"）
    male03: 0              // 目前暫定值（企劃表為 "char_C"）
  },
  inventory: [],
  unlockedEvents: [],
  unlockedCG: []
  // 執行期動態附加：dailyInteractions: { day, counts }
}
```

### 主要公開方法一覽
- **`GameCore`**：`createState()`, `reset()`, `getPeriodName()`
- **`GameTime`**：`getDay()`, `getWeekday()`, `getPeriod()`, `isFinished()`, `nextDay()`, `nextPeriod()`, `getDisplayText()`
- **`GameAP`**：`getAP()`, `getMaxAP()`, `canSpend(amount)`, `spend(amount)`, `recover(amount)`, `performAction(actionId)`, `sleep(type)`, `sleepNow()`, `getDisplayText()`
- **`GameAffection`**：`isValidCharacter(id)`, `get(id)`, `add(id, amount)`, `randomReward(min, max)`, `getDailyRecord()`, `getDailyCount(charId, actionId)`, `recordAction(charId, actionId)`, `checkAction(charId, actionId)`, `interact(charId, actionId)`

---

## 3. 企劃表 vs 程式碼差異體檢表（建議優先對齊）

整理過程**未擅自改動 `01`～`04` 與 `test.html` 的既有可執行邏輯**，以下列出目前程式碼與 `遊戲企劃表.xlsx` 不一致的項目，供下一步開發前統一決策：

| # | 項目 | 企劃表規格（`遊戲企劃表.xlsx`） | 現有程式碼（`01`～`04`） | 建議處理方式 |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **角色代號** | `char_A`, `char_B`, `char_C` | `male01`, `male02`, `male03` | 建議統一改為 `char_A` / `char_B` / `char_C`，與事件/美術檔名一致 |
| 2 | **女主房間代號** | `room_mc` | `"bedroom"`（標註暫定） | 開發 `05_Game_Room.js` 時一併改為 `room_mc` |
| 3 | **聊天每日限制** | 每位男主每日一次好感度獎勵 | `talk.dailyLimit = 0`（不限） | 依企劃調整為每日首次給好感（或 `dailyLimit: 1`） |
| 4 | **送禮數值與限制** | 普通 `+1~2`、偏好 `+5~10`；每位男主每日合計限 1 次 | 普通 `+3~3`、偏好 `+10~15`；`dailyLimit = 0`（不限） | 確認採哪一版數值，並讓 `gift` 與 `favoriteGift` 共用每日送禮次數 |
| 5 | **獻血解鎖門檻** | 好感 `≥ 5`（`move_*_04`） | `blood.required = 20` | 確認門檻為 `5` 或 `20` |
| 6 | **親密互動分級** | 分「愛愛 (`move_*_05`)」與「進階 (`move_*_06`)」，各角色門檻不同（A: 20/40、B: 30/50、C: 10/30） | 單一 `intimate`，統一 `required = 50` | 改為依角色查詢門檻，並拆出 `intimateAdvanced` |
| 7 | **階段好感鎖上限** | A: 20/40/60、B: 30/50/70、C: 10/30/50；卡鎖須通關小遊戲解鎖 | 尚未實作（直接上限 100） | 於 `GameCore.state` 新增 `affectionCaps` / `unlockedStages` 並由 `04` + `09` 聯動 |
| 8 | **循環依賴注意** | — | `02_Game_Time.nextPeriod()` 呼叫 `GameAP.sleep("forced")`，而 `03_Game_AP.js` 依賴 `GameTime` | 目前因在函式內延遲呼叫故可運行，未來建議補上存在性防呆檢查 |
