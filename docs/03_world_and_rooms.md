# 03｜城堡 19 大區域動線與探索道具配置

> 來源：`design/source/遊戲企劃表.xlsx`（分頁《城堡區域》）＋ 最新版 [`design/reference/ui_wireframes/map.png`](../design/reference/ui_wireframes/map.png) 動線擴充（V1.1 企劃定案）  
> 結構化資料：[`design/data/rooms.json`](../design/data/rooms.json)（V1.0 基礎 12 區）｜UI 與尺寸總表：[`docs/08_ui_layout_and_blood_system_spec.md`](08_ui_layout_and_blood_system_spec.md)  
> 對應插件：[`05_Game_Room.js`](../game/js/plugins/05_Game_Room.js)（目前實作 V1.0 為 15 區，待同步擴充至 19 區）

---

## 1. 區域總表（共 19 個區域：原企劃 12 區 ＋ 7 動線與外出擴充區）

所有區域與樓層之間移動均消耗 **`0 AP`**、**不推進時段**。  
場景採 **2:1 等角菱形房間**，對應 4 個斜向出入口（`↖ 左上`、`↗ 右上`、`↙ 左下`、`↘ 右下`）。  
**初始位置**：第 1 天開局位於一樓 **`1F 客廳 (living_room)`**；第 2 天起於 **`女主房 (room_mc)`** 睡醒。

| 樓層／分區 | 區域代號（程式用） | 區域名稱 | 方向連線（`↖` / `↗` / `↙` / `↘`） | 可撿取道具／功能／門禁 |
| :---: | :--- | :--- | :--- | :--- |
| **1F** | `living_room` | 1F 客廳 | `↖` 2F 樓梯口、`↗` 廚房、`↙` 男主 3 房、`↘` 城堡門外 | **第 1 天初始位置**；生活用品、耳機 |
| **1F** | `room_charC` | 男主 3 房 | `↗` 1F 客廳 | 玩具、食物 |
| **1F** | `kitchen` | 廚房 | `↙` 1F 客廳、`↖` 廁所／浴室 | 食物；烤蛋糕小遊戲據點（高分獎勵蛋糕／糖果） |
| **1F** | `bathroom` | 廁所／浴室 | `↘` 廚房 | 生活用品；泡澡／洗手事件、衣物分類點 |
| **2F** | `stairs_2f` | 2F 樓梯口 | `↘` 1F 客廳、`↖` 2F 長廊、`↗` 男主 2 房、`↙` 調藥室 | 二樓中央樞紐（預留 `bg_2f_stairs.png`） |
| **2F** | `room_charB` | 男主 2 房 | `↙` 2F 樓梯口 | 書 |
| **2F** | `lab` | 調藥室 | `↗` 2F 樓梯口、`↖` 密室 | 藥水、書 |
| **2F** | `lab_secret` | 密室 | `↘` 調藥室 | 黑暗藥水、禁書；🔒 **男主 2 好感 ≥ 70** |
| **2F** | `hallway_2f` | 2F 長廊 | `↘` 2F 樓梯口、`↖` 男主 1 房、`↙` 女主房、`↗` 3F 閣樓 | 新增二樓樞紐（預留 `bg_2f_hallway.png`） |
| **2F** | `room_mc` | 女主房 | `↗` 2F 長廊 | **主動睡覺（結算隔天 AP 與血量）**；第 2 天起睡醒落點 |
| **2F** | `room_charA` | 男主 1 房 | `↘` 2F 長廊、`↖` 陽台 | 生活用品、耳機；衣物分類小遊戲點 |
| **2F** | `balcony` | 陽台 | `↘` 男主 1 房 | 賞月／澆玫瑰事件 |
| **3F** | `attic_3f` | 3F 閣樓 | `↙` 2F 長廊 | 新增探索區域（預留 `bg_3f_attic.png`） |
| **戶外** | `castle_gate` | 城堡門外 | `↖` 1F 客廳、`↗` 堡壘入口、`↙` 花園 | 戶外動線樞紐（預留 `bg_castle_gate.png`） |
| **戶外** | `garden` | 花園 | `↗` 城堡門外、`↖` 教堂 | 玫瑰花、花藝用品；花園翻牌小遊戲點 |
| **外出** | `church` | 教堂 | `↘` 花園、`↙` 告解室 | 新增外出區域（預留 `bg_church.png`） |
| **外出** | `confessional` | 告解室 | `↗` 教堂 | **商店系統**（預留 `bg_confessional.png`）：購買糖果與各類道具 |
| **地下** | `basement_entrance` | 堡壘入口 | `↙` 城堡門外、`↗` 堡壘 | 地下入口樞紐（預留 `bg_basement_entrance.png`） |
| **地下** | `basement` | 堡壘 | `↙` 堡壘入口 | 藥水、書；🔒 **男主 1 好感 ≥ 60** |

---

## 2. 城堡動線拓撲圖（19 區域）

```mermaid
flowchart TB
    %% 3F
    attic_3f["3F 閣樓 (attic_3f)"]

    %% 2F
    balcony["陽台 (balcony)"]
    room_charA["男主 1 房 (room_charA)"]
    room_mc["女主房 (room_mc) — 睡覺點"]
    hallway_2f["2F 長廊 (hallway_2f)"]
    room_charB["男主 2 房 (room_charB)"]
    stairs_2f["2F 樓梯口 (stairs_2f)"]
    lab["調藥室 (lab)"]
    lab_secret["密室 (lab_secret) 🔒男主2好感≥70"]

    %% 1F
    bathroom["廁所／浴室 (bathroom)"]
    kitchen["廚房 (kitchen)"]
    living_room["1F 客廳 (living_room) ★初始位置"]
    room_charC["男主 3 房 (room_charC)"]

    %% 戶外與地下
    castle_gate["城堡門外 (castle_gate)"]
    basement_entrance["堡壘入口 (basement_entrance)"]
    basement["堡壘 (basement) 🔒男主1好感≥60"]
    garden["花園 (garden)"]
    church["教堂 (church)"]
    confessional["告解室／商店 (confessional)"]

    %% 1F 連線
    living_room <-- "↙ / ↗" --> room_charC
    living_room <-- "↗ / ↙" --> kitchen
    kitchen <-- "↖ / ↘" --> bathroom

    %% 1F <-> 2F <-> 3F
    living_room <-- "↖上樓 / ↘下樓" --> stairs_2f
    stairs_2f <-- "↙ / ↗" --> lab
    lab -. "↖好感≥70" .-> lab_secret
    stairs_2f <-- "↗ / ↙" --> room_charB
    stairs_2f <-- "↖ / ↘" --> hallway_2f
    hallway_2f <-- "↖ / ↘" --> room_charA
    hallway_2f <-- "↙ / ↗" --> room_mc
    room_charA <-- "↖ / ↘" --> balcony
    hallway_2f <-- "↗ / ↙" --> attic_3f

    %% 1F <-> 戶外與地下
    living_room <-- "↘出門 / ↖進門" --> castle_gate
    castle_gate <-- "↗ / ↙" --> basement_entrance
    basement_entrance -. "↗好感≥60" .-> basement
    castle_gate <-- "↙ / ↗" --> garden
    garden <-- "↖ / ↘" --> church
    church <-- "↙ / ↗" --> confessional
```
