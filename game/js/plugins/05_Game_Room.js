/*:
 * @plugindesc 城堡 19 區域與四向等角房間切換系統 V1.1
 * @author Developer
 *
 * @help
 * 1. 完整對齊最新版 map.png 19 大區域（含 2F 長廊、3F 閣樓、城堡門外、地下堡壘入口、教堂與告解室商店）
 * 2. 採用 2:1 等角菱形四方向移動（nw ↖ / ne ↗ / sw ↙ / se ↘），移動消耗 0 AP
 * 3. 檢查秘密房間好感度門禁（堡壘 >= 男主1 60；密室 >= 男主2 70）與每日道具刷新
 *
 * 必須在 01~04 插件之後載入
 */

(function () {
    "use strict";

    var GameRoom = {};
    window.GameRoom = GameRoom;

    GameRoom.rooms = {
        living_room: {
            id: "living_room",
            name: "1F 客廳",
            floor: "一樓",
            floorKey: "1F",
            moveCost: 0,
            bg: "bg_1f_living_bath.png",
            fg: "fg_living_sofa.png",
            lightPrefix: "light_1f_living_bath",
            items: ["item_daily", "item_headphones"],
            pickupCoords: [
                { x: 34, y: 63 },
                { x: 66, y: 60 }
            ],
            dirLabels: {
                nw: "2F 樓梯口（上樓）",
                se: "城堡門外（出門）"
            },
            note: "挑高的古堡大廳，四向分別連接 2F 樓梯口、廚房、男主 3 房與城堡門外。",
            neighbors: { nw: "stairs_2f", ne: "kitchen", sw: "room_charC", se: "castle_gate" }
        },
        room_charC: {
            id: "room_charC",
            name: "男主 3 房",
            floor: "一樓",
            floorKey: "1F",
            moveCost: 0,
            bg: "bg_1f_char_c.png",
            fg: "fg_char_c_bed.png",
            lightPrefix: "light_1f_char_c",
            items: ["item_toy", "item_food"],
            pickupCoords: [
                { x: 34, y: 64 },
                { x: 66, y: 60 }
            ],
            note: "擺滿兔娃娃與點心的溫暖臥室。",
            neighbors: { ne: "living_room" }
        },
        kitchen: {
            id: "kitchen",
            name: "廚房",
            floor: "一樓",
            floorKey: "1F",
            moveCost: 0,
            bg: "bg_1f_kitchen.png",
            fg: "fg_kitchen_counter.png",
            lightPrefix: "light_1f_kitchen",
            items: ["item_food"],
            pickupCoords: [
                { x: 65, y: 58 }
            ],
            minigame: "baking",
            facilityLabel: "磚造烤箱（烤蛋糕 -10 AP）",
            note: "充滿咖啡香與烘焙器具的古堡廚房，內側通往廁所／浴室。",
            neighbors: { sw: "living_room", nw: "bathroom" }
        },
        bathroom: {
            id: "bathroom",
            name: "廁所／浴室",
            floor: "一樓",
            floorKey: "1F",
            moveCost: 0,
            bg: "bg_1f_living_bath.png",
            fg: "fg_bath_tub.png",
            lightPrefix: "light_1f_living_bath",
            items: ["item_daily"],
            pickupCoords: [
                { x: 36, y: 62 }
            ],
            minigame: "laundry",
            facilityLabel: "待洗衣物籃（衣物分類 -10 AP）",
            note: "大理石浴缸與雕花鏡台，角落放著待整理的衣物籃。",
            neighbors: { se: "kitchen" }
        },
        stairs_2f: {
            id: "stairs_2f",
            name: "2F 樓梯口",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_stairs.png",
            fg: null,
            lightPrefix: "light_2f_stairs",
            items: [],
            pickupCoords: [],
            dirLabels: {
                se: "1F 客廳（下樓）"
            },
            note: "二樓中央樓梯口，四向通往 2F 長廊、男主 2 房、調藥室與 1F 客廳。",
            neighbors: { se: "living_room", nw: "hallway_2f", ne: "room_charB", sw: "lab" }
        },
        room_charB: {
            id: "room_charB",
            name: "男主 2 房",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_char_b.png",
            fg: null,
            lightPrefix: "light_2f_char_b",
            items: ["item_book"],
            pickupCoords: [
                { x: 65, y: 59 }
            ],
            note: "整齊排滿古籍與學術筆記的書房兼寢室。",
            neighbors: { sw: "stairs_2f" }
        },
        lab: {
            id: "lab",
            name: "調藥室",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_lab.png",
            fg: "fg_lab_table.png",
            lightPrefix: "light_2f_lab",
            items: ["item_potion", "item_book"],
            pickupCoords: [
                { x: 36, y: 60 },
                { x: 66, y: 58 }
            ],
            note: "排滿蒸餾瓶與草藥架的實驗室，內側設有密室門扉。",
            neighbors: { ne: "stairs_2f", nw: "lab_secret" }
        },
        lab_secret: {
            id: "lab_secret",
            name: "密室",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_lab_secret.png",
            fg: "fg_secret_table.png",
            lightPrefix: "light_2f_lab_secret",
            items: ["item_dark_potion", "item_forbidden_book"],
            pickupCoords: [
                { x: 35, y: 61 },
                { x: 65, y: 60 }
            ],
            lock: {
                charId: "char_B",
                required: 70,
                reason: "好感度未達 70（男主 2），調藥室密室門扉緊鎖。"
            },
            note: "男主 2 秘密據點，存放著禁書與研究用深色藥水。",
            neighbors: { se: "lab" }
        },
        hallway_2f: {
            id: "hallway_2f",
            name: "2F 長廊",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_hallway.png",
            fg: null,
            lightPrefix: "light_2f_hallway",
            items: [],
            pickupCoords: [],
            note: "二樓西側長廊，四向連接男主 1 房、女主房、3F 閣樓與 2F 樓梯口。",
            neighbors: { se: "stairs_2f", nw: "room_charA", sw: "room_mc", ne: "attic_3f" }
        },
        room_mc: {
            id: "room_mc",
            name: "女主房",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_mc.png",
            fg: null,
            lightPrefix: "light_2f_mc",
            items: [],
            pickupCoords: [],
            canSleep: true,
            facilityLabel: "四柱睡床（就寢結算隔天 AP 與血量）",
            note: "女主於古堡二樓的私人臥室，可在此就寢結束今日行程並自動存檔。",
            neighbors: { ne: "hallway_2f" }
        },
        room_charA: {
            id: "room_charA",
            name: "男主 1 房",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_char_a_balcony.png",
            fg: "fg_char_a_bed.png",
            lightPrefix: "light_2f_char_a_balcony",
            items: ["item_daily", "item_headphones"],
            pickupCoords: [
                { x: 35, y: 64 },
                { x: 64, y: 60 }
            ],
            minigame: "laundry",
            facilityLabel: "衣物整理箱（衣物分類 -10 AP）",
            note: "深色絲絨簾幕環繞的寢室，外側相連著專屬陽台。",
            neighbors: { se: "hallway_2f", nw: "balcony" }
        },
        balcony: {
            id: "balcony",
            name: "陽台",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_char_a_balcony.png",
            fg: "fg_balcony_rail.png",
            lightPrefix: "light_2f_char_a_balcony",
            items: [],
            pickupCoords: [],
            note: "能俯瞰庭院與夜色的二樓露台，欄杆旁栽種著玫瑰。",
            neighbors: { se: "room_charA" }
        },
        attic_3f: {
            id: "attic_3f",
            name: "3F 閣樓",
            floor: "三樓",
            floorKey: "3F",
            moveCost: 0,
            bg: "bg_3f_attic.png",
            fg: null,
            lightPrefix: "light_3f_attic",
            items: ["item_daily", "item_toy"],
            pickupCoords: [
                { x: 36, y: 62 },
                { x: 64, y: 60 }
            ],
            note: "古堡頂層的靜謐閣樓，堆放著舊箱籠、古董擺設與被遺忘的紀念品。",
            neighbors: { sw: "hallway_2f" }
        },
        castle_gate: {
            id: "castle_gate",
            name: "城堡門外",
            floor: "戶外",
            floorKey: "OUT",
            moveCost: 0,
            bg: "bg_castle_gate.png",
            fg: null,
            lightPrefix: "light_castle_gate",
            items: [],
            pickupCoords: [],
            dirLabels: {
                nw: "1F 客廳（進門）"
            },
            note: "古堡正門外的石階廣場，可分叉前往花園或堡壘入口。",
            neighbors: { nw: "living_room", ne: "basement_entrance", sw: "garden" }
        },
        garden: {
            id: "garden",
            name: "花園",
            floor: "戶外",
            floorKey: "OUT",
            moveCost: 0,
            bg: "bg_garden.png",
            fg: null,
            lightPrefix: "light_garden",
            items: ["item_rose", "item_floral_tool"],
            pickupCoords: [
                { x: 35, y: 65 },
                { x: 66, y: 63 }
            ],
            minigame: "cards",
            facilityLabel: "藥草花圃（花園翻牌 -10 AP）",
            note: "種植大量紅玫瑰與調藥素材的月下庭園，小徑深處通往教堂。",
            neighbors: { ne: "castle_gate", nw: "church" }
        },
        church: {
            id: "church",
            name: "教堂",
            floor: "外出",
            floorKey: "EXT",
            moveCost: 0,
            bg: "bg_church.png",
            fg: null,
            lightPrefix: "light_church",
            items: ["item_book"],
            pickupCoords: [
                { x: 65, y: 60 }
            ],
            note: "古堡花園外的靜謐禮拜堂，側邊設有可供物資交換的告解室。",
            neighbors: { se: "garden", sw: "confessional" }
        },
        confessional: {
            id: "confessional",
            name: "告解室",
            floor: "外出",
            floorKey: "EXT",
            moveCost: 0,
            bg: "bg_confessional.png",
            fg: null,
            lightPrefix: "light_confessional",
            items: [],
            pickupCoords: [],
            hasShop: true,
            facilityLabel: "告解室窗口（購買糖果與道具）",
            note: "透過雕花木格與神秘商人交易的告解室，可購買補血糖果與各類禮物。",
            neighbors: { ne: "church" }
        },
        basement_entrance: {
            id: "basement_entrance",
            name: "堡壘入口",
            floor: "地下",
            floorKey: "B1",
            moveCost: 0,
            bg: "bg_basement_entrance.png",
            fg: null,
            lightPrefix: "light_basement_entrance",
            items: [],
            pickupCoords: [],
            dirLabels: {
                ne: "進入堡壘裡面"
            },
            note: "古堡外圍通往地下的厚重石門入口，門上刻著深紅玫瑰紋章。",
            neighbors: { sw: "castle_gate", ne: "basement" }
        },
        basement: {
            id: "basement",
            name: "堡壘",
            floor: "地下",
            floorKey: "B1",
            moveCost: 0,
            bg: "bg_basement.png",
            fg: null,
            lightPrefix: "light_basement",
            items: ["item_potion", "item_book"],
            pickupCoords: [
                { x: 35, y: 63 },
                { x: 65, y: 61 }
            ],
            lock: {
                charId: "char_A",
                required: 60,
                reason: "好感度未達 60（男主 1），地下堡壘石門封鎖。"
            },
            note: "男主 1 秘密據點，位於地下堡壘內部的封閉研究保存庫。",
            neighbors: { sw: "basement_entrance" }
        }
    };

    GameRoom.order = [
        "attic_3f",
        "balcony", "room_charA", "room_mc", "hallway_2f", "stairs_2f", "room_charB", "lab", "lab_secret",
        "room_charC", "living_room", "kitchen", "bathroom",
        "castle_gate", "garden", "church", "confessional",
        "basement_entrance", "basement"
    ];

    GameRoom.getAll = function () {
        return GameRoom.order.map(function (id) {
            return GameRoom.rooms[id];
        });
    };

    GameRoom.get = function (roomId) {
        var rid = GameCore.normalizeRoomId(roomId);
        return GameRoom.rooms[rid] || null;
    };

    GameRoom.getCurrentId = function () {
        return GameCore.normalizeRoomId(GameCore.state.room || "living_room");
    };

    GameRoom.getCurrent = function () {
        return GameRoom.get(GameRoom.getCurrentId());
    };

    GameRoom.isUnlocked = function (roomId) {
        var room = GameRoom.get(roomId);
        if (!room) {
            return false;
        }
        if (!room.lock) {
            return true;
        }
        return GameAffection.get(room.lock.charId) >= room.lock.required;
    };

    GameRoom.getLockReason = function (roomId) {
        var room = GameRoom.get(roomId);
        if (!room || !room.lock || GameRoom.isUnlocked(roomId)) {
            return "";
        }
        return room.lock.reason;
    };

    GameRoom.canMoveTo = function (roomId) {
        if (GameTime.isFinished()) {
            return { ok: false, reason: "遊戲期限已結束。" };
        }
        var room = GameRoom.get(roomId);
        if (!room) {
            return { ok: false, reason: "找不到目標區域。" };
        }
        if (!GameRoom.isUnlocked(room.id)) {
            return { ok: false, reason: room.lock.reason };
        }
        return { ok: true, room: room };
    };

    GameRoom.moveTo = function (roomId) {
        var check = GameRoom.canMoveTo(roomId);
        if (!check.ok) {
            return { ok: false, message: check.reason, room: GameRoom.getCurrent(), triggeredEvent: null };
        }

        var target = check.room;
        GameCore.state.room = target.id;
        GameCore.emit("roomChanged", { roomId: target.id });
        GameCore.emit("stateChanged", { reason: "moveRoom", roomId: target.id });

        var triggeredEvent = null;
        if (window.GameInteraction && typeof GameInteraction.checkAutoEvents === "function") {
            triggeredEvent = GameInteraction.checkAutoEvents(target.id);
        }

        return {
            ok: true,
            room: target,
            message: "已移動至「" + target.name + "（" + target.floor + "）」。",
            triggeredEvent: triggeredEvent
        };
    };

    GameRoom.moveByDirection = function (dir) {
        var current = GameRoom.getCurrent();
        if (!current || !current.neighbors || !current.neighbors[dir]) {
            return { ok: false, message: "這個方向沒有相連區域。" };
        }
        return GameRoom.moveTo(current.neighbors[dir]);
    };

    GameRoom.getLightFilename = function (roomId) {
        var room = GameRoom.get(roomId || GameRoom.getCurrentId());
        if (!room || !room.lightPrefix) {
            return null;
        }
        if (GameCore.state.period === 0) {
            return null;
        }
        return room.lightPrefix + "_" + GameTime.getPeriodKey() + ".png";
    };

    function hashString(str) {
        var h = 0;
        for (var i = 0; i < str.length; i++) {
            h = (h * 31 + str.charCodeAt(i)) % 997;
        }
        return h;
    }

    // 一次性解謎／關鍵道具配置（對齊《區域&道具》，附天數／時段／好感門檻避免首日全掃）
    GameRoom.puzzlePickups = {
        bathroom: {
            slotKey: "puzzle_bathroom_sponge",
            itemId: "item_sponge",
            x: 36,
            y: 62,
            minDay: 1,
            label: "菜瓜布（洗手台櫃子）"
        },
        kitchen: {
            slotKey: "puzzle_kitchen_herb",
            itemId: "item_herb",
            x: 66,
            y: 58,
            minDay: 2,
            label: "驅鬼藥草（牆上乾燥架）"
        },
        room_charB: {
            slotKey: "puzzle_charB_recipe",
            itemId: "item_recipe",
            x: 64,
            y: 59,
            minDay: 3,
            altAffection: { charId: "char_B", min: 10 },
            label: "古舊食譜（書堆夾層）"
        },
        balcony: {
            slotKey: "puzzle_balcony_butterfly",
            itemId: "item_butterfly",
            x: 62,
            y: 61,
            minDay: 2,
            minPeriod: 2, // 夜晚／深夜限定
            label: "死掉的蝴蝶（夜開玫瑰叢）"
        },
        attic_3f: {
            slotKey: "puzzle_attic_key",
            itemId: "item_key",
            x: 36,
            y: 62,
            minDay: 3,
            label: "古堡鑰匙（閣樓舊箱）"
        },
        church: {
            slotKey: "puzzle_church_cross",
            itemId: "item_cross",
            x: 65,
            y: 60,
            minDay: 4,
            altMinPeriod: 2, // 第 4 天起，或夜晚／深夜提前發現
            label: "十字架項鍊（禮拜堂講台）"
        },
        basement: {
            slotKey: "puzzle_basement_slime",
            itemId: "item_slime_liquid",
            x: 36,
            y: 63,
            minDay: 1, // 地下堡壘本身已有男主 1 好感 >= 60 門禁
            label: "黏呼呼的液體（木箱旁）"
        }
    };

    var DAILY_SURPRISE_ROOMS = [
        "living_room", "kitchen", "bathroom", "garden",
        "hallway_2f", "attic_3f", "church", "room_charC"
    ];
    var DAILY_SURPRISE_POOL = ["item_coin_pouch", "item_daily", "item_coin_pouch", "item_food"];

    // 每日全古堡僅隨機挑選 2 間房刷新 1 個小驚喜（遺落金幣袋或普通小物，絕不刷偏好禮物）
    GameRoom.getDailySurpriseRooms = function (day) {
        var d = Number(day || (GameCore.state && GameCore.state.day) || 1);
        var len = DAILY_SURPRISE_ROOMS.length;
        var idx1 = (d * 5 + 1) % len;
        var idx2 = (idx1 + 2 + (d % 3)) % len;
        if (idx2 === idx1) {
            idx2 = (idx1 + 1) % len;
        }
        return [DAILY_SURPRISE_ROOMS[idx1], DAILY_SURPRISE_ROOMS[idx2]];
    };

    function isPuzzlePickupUnlocked(cfg, day, period) {
        if (!cfg) return false;
        if (cfg.altAffection && window.GameAffection) {
            if (GameAffection.get(cfg.altAffection.charId) >= cfg.altAffection.min) {
                return true;
            }
        }
        if (cfg.altMinPeriod !== undefined && period >= cfg.altMinPeriod) {
            return true;
        }
        if (cfg.minDay && day < cfg.minDay) {
            return false;
        }
        if (cfg.minPeriod !== undefined && period < cfg.minPeriod) {
            return false;
        }
        return true;
    }

    GameRoom.getAvailablePickups = function (roomId) {
        var room = GameRoom.get(roomId || GameRoom.getCurrentId());
        if (!room || GameTime.isFinished()) {
            return [];
        }

        var day = GameCore.state.day;
        var period = GameCore.state.period || 0;
        if (!GameCore.state.dailyRoomPickups || GameCore.state.dailyRoomPickups.day !== day) {
            GameCore.state.dailyRoomPickups = { day: day, picked: {} };
        }
        if (!GameCore.state.pickedPuzzleItems) {
            GameCore.state.pickedPuzzleItems = {};
        }

        var pickedDaily = GameCore.state.dailyRoomPickups.picked;
        var pickedPuzzle = GameCore.state.pickedPuzzleItems;
        var result = [];

        // 1. 檢查一次性解謎關鍵道具
        var pCfg = GameRoom.puzzlePickups[room.id];
        if (pCfg && !pickedPuzzle[pCfg.slotKey] && isPuzzlePickupUnlocked(pCfg, day, period)) {
            result.push({
                slotKey: pCfg.slotKey,
                itemId: pCfg.itemId,
                x: pCfg.x,
                y: pCfg.y,
                isPuzzle: true,
                label: pCfg.label
            });
        }

        // 2. 檢查是否為今日全堡 2 處小驚喜房間之一
        var surpriseRooms = GameRoom.getDailySurpriseRooms(day);
        var sIdx = surpriseRooms.indexOf(room.id);
        if (sIdx !== -1) {
            var bonusSlotKey = "bonus_" + room.id + "_" + day;
            if (!pickedDaily[bonusSlotKey]) {
                var itemIdx = (day * 3 + hashString(room.id) + sIdx) % DAILY_SURPRISE_POOL.length;
                var bonusItemId = DAILY_SURPRISE_POOL[itemIdx];
                var coord = (room.pickupCoords && room.pickupCoords[0]) || { x: 35, y: 63 };
                if (result.length > 0 && Math.abs(coord.x - result[0].x) < 12) {
                    coord = { x: coord.x > 50 ? 35 : 66, y: 61 };
                }
                result.push({
                    slotKey: bonusSlotKey,
                    itemId: bonusItemId,
                    x: coord.x,
                    y: coord.y,
                    isSurprise: true
                });
            }
        }

        return result;
    };

    GameRoom.getFloorLayout = function () {
        return [
            {
                floorName: "三樓（3F）",
                rooms: ["attic_3f"]
            },
            {
                floorName: "二樓（2F）",
                rooms: ["balcony", "room_charA", "room_mc", "hallway_2f", "stairs_2f", "room_charB", "lab", "lab_secret"]
            },
            {
                floorName: "一樓（1F）",
                rooms: ["room_charC", "living_room", "kitchen", "bathroom"]
            },
            {
                floorName: "戶外與外出（教堂／商店）",
                rooms: ["castle_gate", "garden", "church", "confessional"]
            },
            {
                floorName: "地下堡壘（B1）",
                rooms: ["basement_entrance", "basement"]
            }
        ];
    };

    console.log("Game Room V1.1 載入成功！共 19 區域。");
})();