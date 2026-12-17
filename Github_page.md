## 1. 遊戲測試

如果code檔案都在主機，可以透過indel.html右鍵Open with Live Server測試遊戲
如果code檔案都在雲端，透過以下連結測試：

請由儲存庫擁有者手動開啟（只需約 10 秒）
請儲存庫擁有者 **`Sean9527-learner`** 直接前往以下設定頁面：
https://github.com/Sean9527-learner/Cherry-Game/settings/pages
1. 在 **Build and deployment → Source** 維持 **`Deploy from a branch`**。
2. 在 **Branch** 下拉選單選擇 **`main`**，右側資料夾選擇 **`/ (root)`**。
3. 點擊 **`Save`**。

儲存後等待約 **1～2 分鐘**，就可以直接開啟以下網址遊玩（電腦與手機皆可直接玩，日後每次更新 `main` 都會自動同步發布）：
- **遊戲主畫面**：https://sean9527-learner.github.io/Cherry-Game/game/index.html
- **系統測試頁**：https://sean9527-learner.github.io/Cherry-Game/game/test.html




## 2-1.HTML
是的，目前這兩份檔案的內容**完全相同**，是為了「預防日後被 RPG Maker MV 覆蓋」所做的備份與分流：

- **[`game/index.html`](file:///home/antigravity/Sean9527-learner/Cherry-Game/game/index.html)**：網頁伺服器（如 Live Server）預設會開啟的主入口。
- **[`game/web_play.html`](file:///home/antigravity/Sean9527-learner/Cherry-Game/game/web_play.html)**：獨立網頁版的備用入口。未來如果您用 RPG Maker MV 編輯器初始化專案到 `game/`，MV 會覆蓋掉 `game/index.html`；屆時 `game/index.html` 會成為 MV 引擎入口，而 `game/web_play.html` 仍會保留原本的純網頁灰模版不被蓋掉。

### 平常開發時需要改兩次嗎？
- **大部分情況不用**：遊戲邏輯、畫面生成與樣式都集中在 [`game/js/plugins/01~11`](file:///home/antigravity/Sean9527-learner/Cherry-Game/game/js/plugins/08_Game_UI.js) 與 [`game/css/game.css`](file:///home/antigravity/Sean9527-learner/Cherry-Game/game/css/game.css)，修改那些檔案時兩個 HTML 會自動同時生效。
- **只有改 HTML 結構時才需同步**：例如新增新的 `<script>` 插件標籤或調整外框 DOM 時，才需要同步更新兩邊；若您之後確定完全採純 HTML5 開發、不再匯入 RPG Maker MV 核心檔，也可以直接刪除 `game/web_play.html` 只留 `game/index.html`。




## 2-2.為什麼要區分不同的html入口

**底層邏輯完全是同一套**——兩者都載入一模一樣的 `01_Game_Core.js` ～ `11_Game_Save.js` 插件（只差在 `test.html` 不載入負責畫面的 `08_Game_UI.js`）。

分開成兩個頁面主要是為了**把「玩家遊玩畫面」跟「開發者作弊／除錯工具」隔離**，原因有四個：

1. **快速測試後期內容（免重頭農）**：
   - 在 `index.html` 要照正常遊戲規則玩（例如想測男主 2 好感 70 的密室，得正常互動並打過兩次翻牌小遊戲）。
   - 在 `test.html` 可以直接狂按「**好感度 +10**」、「**恢復 +20 AP**」、「**測試通過小遊戲**」，3 秒就能測完第 30 天結局或秘密房間門禁。
2. **即時透視原始資料**：
   - `test.html` 下方會即時印出完整的 `GameCore.state` JSON，用來檢查每日次數、背包道具、階段上限有沒有正確寫入，比從遊戲畫面猜快得多。
3. **快速抓蟲（區分「畫面壞」還是「邏輯壞」）**：
   - 如果之後改介面或換美術圖導致 `index.html` 報錯，只要打開 `test.html` 測一下，就能立刻確認是 `08_Game_UI.js` 畫面問題，還是 `01`～`07` 核心規則問題。
4. **發布前好清理**：
   - 等遊戲正式完成要給玩家玩時，只要把 `test.html` 刪掉（或不公開），玩家就看不到測試／作弊按鈕，主程式完全不用改。