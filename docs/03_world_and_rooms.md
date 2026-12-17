# 03｜城堡 15 大區域動線與探索道具配置

> 來源：`design/source/遊戲企劃表.xlsx`（分頁《城堡區域》）＋ 動線擴充決議（新增 `stairs_2f`、`castle_gate`、`basement_entrance`）  
> 結構化資料：[`design/data/rooms.json`](../design/data/rooms.json)  
> 對應插件：[`05_Game_Room.js`](../game/js/plugins/05_Game_Room.js)

---

## 1. 區域總表（共 15 個區域：原企劃 12 區 ＋ 3 動線樞紐）

所有區域與樓層之間移動均消耗 **`0 AP`**、**不推進時段**。  
**初始位置**：第 1 天開局位於一樓 **`客廳 (living_room)`**；第 2 天起於 **`女主房間 (room_mc)`** 睡醒。

| 區域代號（程式用） | 區域名稱 | 樓層／分類 | 移動消耗 AP | 可撿取道具／禮物類別 | 備註（功能／門禁） |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `living_room` | 客廳 | 一樓 | `0` | 生活用品、耳機 | **第 1 天初始位置**；上接「🪜 二樓樓梯口」、下接「🚪 出門（城堡門口）」 |
| `bathroom` | 浴室 | 一樓 | `0` | 生活用品 | 與客廳共用背景 `bg_1f_living_bath.png`；衣物分類小遊戲點 |
| `kitchen` | 廚房 | 一樓 | `0` | 食物 | 烤蛋糕小遊戲據點 |
| `room_charC` | 男主 3 房間 | 一樓 | `0` | 玩具、食物 | — |
| `stairs_2f` | 二樓樓梯口 | 二樓 | `0` | 無 | 二樓樞紐（預留 `bg_2f_stairs.png`）：下回「客廳」，左右連接二樓各房間 |
| `room_mc` | 女主房間 | 二樓 | `0` | 無 | **主動睡覺（結算隔天 AP）**；第 2 天起睡醒落點 |
| `room_charA` | 男主 1 房間 | 二樓 | `0` | 生活用品、耳機 | 與陽台共用背景 `bg_2f_char_a_balcony.png`；衣物分類小遊戲點 |
| `balcony` | 陽台 | 二樓 | `0` | 無 | 由男主 1 房間延伸；與男主 1 房間共用背景 |
| `room_charB` | 男主 2 房間 | 二樓 | `0` | 書 | — |
| `lab` | 調藥室 | 二樓 | `0` | 藥水、書 | 通往調藥室密室入口 |
| `lab_secret` | 調藥室密室 | 二樓 | `0` | 黑暗藥水、禁書 | **男主 2 秘密據點**（門禁：`char_B` 好感 ≥ `70`） |
| `castle_gate` | 城堡門口 | 戶外 | `0` | 無 | 戶外樞紐（預留 `bg_castle_gate.png`）：客廳出門處，左右分叉前往花園／地下堡壘門口 |
| `garden` | 花園 | 戶外 | `0` | 玫瑰花、花藝用品 | 花園翻牌小遊戲據點 |
| `basement_entrance` | 地下堡壘門口 | 戶外地下 | `0` | 無 | 地下入口樞紐（預留 `bg_basement_entrance.png`）：地下堡壘石門入口 |
| `basement` | 地下堡壘裡面 | 戶外地下 | `0` | 藥水、書 | **男主 1 秘密據點**（門禁：`char_A` 好感 ≥ `60`） |

---

## 2. 城堡動線拓撲圖（15 區域）

```mermaid
flowchart TB
    subgraph F1["一樓 (1F)"]
        room_charC["男主 3 房間 (room_charC)"] <--> living_room["客廳 (living_room) ★初始位置"]
        living_room <--> bathroom["浴室 (bathroom)"]
        bathroom <--> kitchen["廚房 (kitchen)"]
    end

    subgraph F2["二樓 (2F)"]
        balcony["陽台 (balcony)"] <--> room_charA["男主 1 房間 (room_charA)"]
        room_charA <--> room_mc["女主房間 (room_mc) — 睡覺點"]
        room_mc <--> stairs_2f["二樓樓梯口 (stairs_2f)"]
        stairs_2f <--> room_charB["男主 2 房間 (room_charB)"]
        room_charB <--> lab["調藥室 (lab)"]
        lab -. "char_B 好感 ≥ 70" .-> lab_secret["調藥室密室 (lab_secret)"]
    end

    subgraph OUT["戶外與地下"]
        garden["花園 (garden)"] <--> castle_gate["城堡門口 (castle_gate)"]
        castle_gate <--> basement_entrance["地下堡壘門口 (basement_entrance)"]
        basement_entrance -. "char_A 好感 ≥ 60" .-> basement["地下堡壘裡面 (basement)"]
    end

    living_room <-- "🪜 上／下樓梯" --> stairs_2f
    living_room <-- "🚪 出門／進門" --> castle_gate
```
