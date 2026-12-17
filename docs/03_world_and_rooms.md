# 03｜城堡 12 大區域與探索道具配置

> 來源：`design/source/遊戲企劃表.xlsx`（分頁《城堡區域》）  
> 結構化資料：[`design/data/rooms.json`](../design/data/rooms.json)  
> 對應插件：[`05_Game_Room.js`](../game/js/plugins/05_Game_Room.js)

---

## 1. 區域總表（共 12 個區域）

所有區域與樓層之間移動均消耗 **`0 AP`**、**不推進時段**。

| 區域代號（程式用） | 區域名稱 | 樓層／分類 | 移動消耗 AP | 可撿取道具／禮物類別 | 備註（功能／門禁） |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `living_room` | 客廳 | 一樓 | `0` | 生活用品 | 與浴室共用背景 `bg_1f_living_bath.png` |
| `bathroom` | 浴室 | 一樓 | `0` | 生活用品 | 與客廳共用背景 `bg_1f_living_bath.png` |
| `kitchen` | 廚房 | 一樓 | `0` | 食物 | 烤蛋糕小遊戲據點 |
| `room_charC` | 男主 3 房間 | 一樓 | `0` | 玩具、食物 | — |
| `room_mc` | 女主房間 | 二樓 | `0` | 無 | **主動睡覺（結算隔天 AP）**；程式目前暫用 `bedroom` |
| `room_charA` | 男主 1 房間 | 二樓 | `0` | 生活用品 | 與陽台共用背景 `bg_2f_char_a_balcony.png` |
| `balcony` | 陽台 | 二樓 | `0` | 無 | 與男主 1 房間共用背景 `bg_2f_char_a_balcony.png` |
| `room_charB` | 男主 2 房間 | 二樓 | `0` | 書 | — |
| `lab` | 調藥室 | 二樓 | `0` | 藥水、書 | 通往調藥室密室入口 |
| `lab_secret` | 調藥室密室 | 二樓 | `0` | 黑暗藥水、禁書 | **男主 2 秘密據點**（門禁：`char_B` 好感 ≥ `70`） |
| `garden` | 花園 | 戶外 | `0` | 花 | 翻牌小遊戲據點 |
| `basement` | 地下堡壘 | 戶外地下 | `0` | 藥水、書 | **男主 1 秘密據點**（門禁：`char_A` 好感 ≥ `60`） |

---

## 2. 樓層分組與待定項目

```mermaid
flowchart TB
    subgraph F2["二樓 (2F)"]
        room_mc["女主房間 (room_mc) — 睡覺點"]
        room_charA["男主 1 房間 (room_charA)"] --- balcony["陽台 (balcony)"]
        room_charB["男主 2 房間 (room_charB)"]
        lab["調藥室 (lab)"] -. "char_B 好感 ≥ 70" .-> lab_secret["調藥室密室 (lab_secret)"]
    end

    subgraph F1["一樓 (1F)"]
        living_room["客廳 (living_room)"] --- bathroom["浴室 (bathroom)"]
        kitchen["廚房 (kitchen)"]
        room_charC["男主 3 房間 (room_charC)"]
    end

    subgraph OUT["戶外與地下"]
        garden["花園 (garden)"] -. "char_A 好感 ≥ 60" .-> basement["地下堡壘 (basement)"]
    end

    F2 <--> F1
    F1 <--> OUT
```

> **待確認規格**（依據《輸出規格》）：各房間之間的精確「左右相鄰箭頭關係」與上下樓入口點仍待確認，開發 `05_Game_Room.js` 前需決定最終房間拓撲圖。
