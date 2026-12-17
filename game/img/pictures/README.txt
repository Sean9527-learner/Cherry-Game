# img/pictures/ 美術資源插槽說明

本資料夾預留給《遊戲企劃表.xlsx》「美術清單」定義的 148 個圖檔插槽（建議輸出尺寸依規格表，遊戲畫布基準為 1280×720）。
在灰模可玩版預設設定下（`GameCore.config.useExternalImages = false`），遊戲會直接使用程式內建的 1280×720 向量灰模圖層渲染，不會產生大量 404 載入錯誤。
當美術圖檔繪製完成並匯入本資料夾後，可在遊戲右上角「設定 (ESC)」中開啟「嘗試載入 img/pictures/ 圖檔」，系統即會依檔名自動替換對應圖層，缺漏之圖檔仍會自動退回灰模顯示。

## 命名規則總覽
- 背景圖 (BG)：`bg_1f_living_bath.png`, `bg_1f_kitchen.png`, `bg_1f_char_c.png`, `bg_2f_mc.png`, `bg_2f_char_a_balcony.png`, `bg_2f_char_b.png`, `bg_2f_lab.png`, `bg_2f_lab_secret.png`, `bg_garden.png`, `bg_basement.png`
- 光影圖 (LIGHT)：`light_<room_key>_afternoon.png` / `_evening.png` / `_midnight.png`（上午使用基礎背景）
- 前景圖 (FG)：`fg_bath_tub.png`, `fg_living_sofa.png`, `fg_char_a_bed.png`, `fg_char_c_bed.png`, `fg_kitchen_counter.png`, `fg_lab_table.png`, `fg_secret_table.png`, `fg_balcony_rail.png`
- 日常人物 (SPRITE)：`spr_char_a_*.png`, `spr_char_b_*.png`, `spr_char_c_*.png`, `spr_char_mc_idle.png`
- 對話立繪 (PORTRAIT)：`portrait_char_{a,b,c}_{base,smile,upset}.png`
- 道具圖示 (ITEM 128×128)：`item_daily.png`, `item_book.png`, `item_potion.png`, `item_dark_potion.png`, `item_forbidden_book.png`, `item_food.png`, `item_toy.png`, `item_rose.png`, `item_cake.png`, `item_floral_tool.png`, `item_headphones.png`
- 事件 CG (2560×1440 / 1280×720)：`cg_evt_A_01.png` ~ `cg_evt_C_03.png`
- 演出預留 (MOVE)：`move_a_01_base.png` ~ `move_c_06_base.png`
- 小遊戲 (MINI)：`mini_laundry_01~03.png`, `mini_cards_01~03.png`, `mini_baking_01~03.png`
- 介面與系統 (UI / SYS)：`ui_*.png`, `sys_title.png`, `sys_cover.png`, `sys_ending.png`
