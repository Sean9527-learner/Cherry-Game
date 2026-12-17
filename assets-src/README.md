# 美術高解析原稿存放區（`assets-src/`）

依據 [`docs/05_art_pipeline_and_assets.md`](../docs/05_art_pipeline_and_assets.md) 與企劃表《輸出規格》，**高解析原稿（如 `2560×1440`、`2048px+`、PSD / CLIP 檔）保留於遊戲執行專案 `game/` 之外**，輸出為遊戲測試／正式用 PNG（如 `1280×720`）後再放入 `game/img/pictures/`。

## 子資料夾對應規範

| 資料夾 | 對應類別 | 建議原稿規格 | 檔名前綴範例 |
| :--- | :--- | :--- | :--- |
| `bg/` | BG 背景 | `2560×1440`（固定背景，不含人物與可拾取物） | `bg_1f_living_bath.png` |
| `light/` | LIGHT 光影 | `2560×1440` 透明 PNG（下午／夜晚／深夜） | `light_1f_living_bath_evening.png` |
| `fg/` | FG 前景 | 依背景裁切透明 PNG（需記錄座標） | `fg_bath_tub.png` |
| `sprites/` | SPRITE 日常人物 | 固定姿勢透明 PNG（不需行走圖集） | `spr_char_a_sleep.png` |
| `portraits/` | PORTRAIT 對話立繪 | 原稿高度 `2048px` 起，同角色統一畫布與定位 | `portrait_char_a_base.png` |
| `items/` | ITEM 道具 | `128×128` 透明 PNG | `item_rose.png` |
| `cg/` | CG 事件 | `2560×1440`（保留事件 ID 大小寫） | `cg_evt_A_01.png` |
| `minigames/` | MINI 小遊戲 | 依操作區大小透明 PNG | `mini_laundry_01.png` |
| `ui/` | UI 介面 | 依 `1280×720` 版面透明 PNG（文字由程式繪製） | `ui_ap_bar.png` |
| `system/` | SYSTEM 系統 | 標題／結局 `2560×1440`；封面 `3840×2160` | `sys_title.png`, `sys_cover.png` |
