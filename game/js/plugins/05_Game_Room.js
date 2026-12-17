/*:
 * @plugindesc 城堡 12 區域與房間切換系統 V1.0
 * @author Developer
 *
 * @help
 * 1. 管理城堡 12 大區域、樓層分布、移動方向與 0 AP 移動規則
 * 2. 檢查秘密房間好感度門禁（地下堡壘 >= 男主1 60；調藥室密室 >= 男主2 70）
 * 3. 管理每日確定性刷新之房間可撿取道具與房間設施功能
 *
 * 必須在 01~04 插件之後載入
 */

(function () {
    "use strict";

    var GameRoom = {};
    window.GameRoom = GameRoom;

    GameRoom.rooms = {
        room_charC: {
            id: "room_charC",
            name: "男主 3 房間",
            floor: "一樓",
            floorKey: "1F",
            moveCost: 0,
            bg: "bg_1f_char_c.png",
            fg: "fg_char_c_bed.png",
            lightPrefix: "light_1f_char_c",
            items: ["item_toy", "item_food"],
            pickupCoords: [
                { x: 24, y: 69 },
                { x: 74, y: 63 }
            ],
            note: "擺滿兔娃娃與點心的溫暖臥室。",
            neighbors: { right: "living_room" }
        },
        living_room: {
            id: "living_room",
            name: "客廳",
            floor: "一樓",
            floorKey: "1F",
            moveCost: 0,
            bg: "bg_1f_living_bath.png",
            fg: "fg_living_sofa.png",
            lightPrefix: "light_1f_living_bath",
            items: ["item_daily", "item_headphones"],
            pickupCoords: [
                { x: 28, y: 66 },
                { x: 72, y: 64 }
            ],
            upLabel: "🪜 樓梯（二樓樓梯口）",
            downLabel: "🚪 出門（城堡門口）",
            note: "挑高的古堡大廳，中央設有通往二樓樓梯口的樓梯，大門外即為城堡門口。",
            neighbors: { left: "room_charC", right: "bathroom", up: "stairs_2f", down: "castle_gate" }
        },
        bathroom: {
            id: "bathroom",
            name: "浴室",
            floor: "一樓",
            floorKey: "1F",
            moveCost: 0,
            bg: "bg_1f_living_bath.png",
            fg: "fg_bath_tub.png",
            lightPrefix: "light_1f_living_bath",
            items: ["item_daily"],
            pickupCoords: [
                { x: 25, y: 65 }
            ],
            minigame: "laundry",
            facilityLabel: "待洗衣物籃（衣物分類 -10 AP）",
            note: "大理石浴缸與大型雕花鏡台，角落放著待整理的衣物籃。",
            neighbors: { left: "living_room", right: "kitchen" }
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
                { x: 73, y: 58 }
            ],
            minigame: "baking",
            facilityLabel: "磚造烤箱（烤蛋糕 -10 AP）",
            note: "充滿咖啡香與烘焙器具的寬敞古堡廚房。",
            neighbors: { left: "bathroom" }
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
            neighbors: { right: "room_charA" }
        },
        room_charA: {
            id: "room_charA",
            name: "男主 1 房間",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_char_a_balcony.png",
            fg: "fg_char_a_bed.png",
            lightPrefix: "light_2f_char_a_balcony",
            items: ["item_daily", "item_headphones"],
            pickupCoords: [
                { x: 26, y: 67 },
                { x: 71, y: 61 }
            ],
            minigame: "laundry",
            facilityLabel: "衣物整理箱（衣物分類 -10 AP）",
            note: "深色絲絨簾幕環繞的寢室，外側相連著專屬陽台。",
            neighbors: { left: "balcony", right: "room_mc" }
        },
        room_mc: {
            id: "room_mc",
            name: "女主房間",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_mc.png",
            fg: null,
            lightPrefix: "light_2f_mc",
            items: [],
            pickupCoords: [],
            canSleep: true,
            facilityLabel: "四柱睡床（就寢結算隔天 AP）",
            note: "女主於古堡二樓的私人起居室，可在此就寢結束今日行程。",
            neighbors: { left: "room_charA", right: "stairs_2f" }
        },
        stairs_2f: {
            id: "stairs_2f",
            name: "二樓樓梯口",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_stairs.png",
            fg: null,
            lightPrefix: "light_2f_stairs",
            items: [],
            pickupCoords: [],
            downLabel: "🪜 下樓（客廳）",
            note: "二樓長廊中央的樓梯口，向左通往女主房間與男主 1 房間（陽台），向右通往男主 2 房間與調藥室。",
            neighbors: { left: "room_mc", right: "room_charB", down: "living_room" }
        },
        room_charB: {
            id: "room_charB",
            name: "男主 2 房間",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_char_b.png",
            fg: null,
            lightPrefix: "light_2f_char_b",
            items: ["item_book"],
            pickupCoords: [
                { x: 74, y: 60 }
            ],
            note: "整齊排滿古籍與學術筆記的簡潔書房兼寢室。",
            neighbors: { left: "stairs_2f", right: "lab" }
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
                { x: 25, y: 60 },
                { x: 75, y: 58 }
            ],
            note: "排滿蒸餾瓶與草藥架的實驗室，內側似乎還有隱藏密室門扉。",
            neighbors: { left: "room_charB", right: "lab_secret" }
        },
        lab_secret: {
            id: "lab_secret",
            name: "調藥室密室",
            floor: "二樓",
            floorKey: "2F",
            moveCost: 0,
            bg: "bg_2f_lab_secret.png",
            fg: "fg_secret_table.png",
            lightPrefix: "light_2f_lab_secret",
            items: ["item_dark_potion", "item_forbidden_book"],
            pickupCoords: [
                { x: 26, y: 61 },
                { x: 72, y: 60 }
            ],
            lock: {
                charId: "char_B",
                required: 70,
                reason: "好感度未達 70（男主 2），調藥室密室門扉緊鎖。"
            },
            note: "男主 2 秘密據點，存放著禁書與研究用深色藥水。",
            neighbors: { left: "lab" }
        },
        castle_gate: {
            id: "castle_gate",
            name: "城堡門口",
            floor: "戶外",
            floorKey: "OUT",
            moveCost: 0,
            bg: "bg_castle_gate.png",
            fg: null,
            lightPrefix: "light_castle_gate",
            items: [],
            pickupCoords: [],
            upLabel: "🚪 進門（客廳）",
            note: "古堡大門外的石階廣場，左側通往玫瑰花園，右側通往地下堡壘門口。",
            neighbors: { up: "living_room", left: "garden", right: "basement_entrance" }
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
                { x: 24, y: 68 },
                { x: 74, y: 69 }
            ],
            minigame: "cards",
            facilityLabel: "藥草花圃（花園翻牌 -10 AP）",
            note: "種植大量紅玫瑰與調藥素材的月下庭園。",
            neighbors: { right: "castle_gate" }
        },
        basement_entrance: {
            id: "basement_entrance",
            name: "地下堡壘門口",
            floor: "戶外地下",
            floorKey: "B1",
            moveCost: 0,
            bg: "bg_basement_entrance.png",
            fg: null,
            lightPrefix: "light_basement_entrance",
            items: [],
            pickupCoords: [],
            downLabel: "進入地下堡壘裡面",
            note: "古堡外圍通往地下的厚重石門入口，門上刻著深紅玫瑰紋章。",
            neighbors: { left: "castle_gate", down: "basement" }
        },
        basement: {
            id: "basement",
            name: "地下堡壘裡面",
            floor: "戶外地下",
            floorKey: "B1",
            moveCost: 0,
            bg: "bg_basement.png",
            fg: null,
            lightPrefix: "light_basement",
            items: ["item_potion", "item_book"],
            pickupCoords: [
                { x: 26, y: 66 },
                { x: 74, y: 64 }
            ],
            lock: {
                charId: "char_A",
                required: 60,
                reason: "好感度未達 60（男主 1），地下堡壘石門封鎖。"
            },
            note: "男主 1 秘密據點，位於地下堡壘內部的封閉研究保存庫。",
            neighbors: { up: "basement_entrance" }
        }
    };

    GameRoom.order = [
        "balcony", "room_charA", "room_mc", "stairs_2f", "room_charB", "lab", "lab_secret",
        "room_charC", "living_room", "bathroom", "kitchen",
        "castle_gate", "garden", "basement_entrance", "basement"
    ];

    GameRoom.getSecondFloorStairsTargets = function () {
        return ["room_charA", "room_mc", "room_charB", "lab"];
    };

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

    // 取得光影覆蓋層檔名（上午為 null，直接使用基礎背景）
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

    // 取得今日尚未撿取之房間道具清單（依日期與房號確定性刷新）
    GameRoom.getAvailablePickups = function (roomId) {
        var room = GameRoom.get(roomId || GameRoom.getCurrentId());
        if (!room || !room.items || room.items.length === 0 || GameTime.isFinished()) {
            return [];
        }

        var day = GameCore.state.day;
        if (!GameCore.state.dailyRoomPickups || GameCore.state.dailyRoomPickups.day !== day) {
            GameCore.state.dailyRoomPickups = { day: day, picked: {} };
        }

        var pickedMap = GameCore.state.dailyRoomPickups.picked;
        var roomHash = hashString(room.id);
        var result = [];

        if (room.items.length === 1) {
            var slotKeySingle = room.id + "_0";
            if (!pickedMap[slotKeySingle]) {
                var coord0 = (room.pickupCoords && room.pickupCoords[0]) || { x: 28, y: 65 };
                result.push({
                    slotKey: slotKeySingle,
                    itemId: room.items[0],
                    x: coord0.x,
                    y: coord0.y
                });
            }
            return result;
        }

        // 多品項房間每天至少刷新 1 個道具，約 2/3 機率刷新第 2 個道具
        var primaryIdx = (day + roomHash) % room.items.length;
        var secondaryIdx = (primaryIdx + 1) % room.items.length;
        var slotsToSpawn = [primaryIdx];
        if ((day * 3 + roomHash) % 3 !== 0) {
            slotsToSpawn.push(secondaryIdx);
        }

        slotsToSpawn.forEach(function (itemIdx, posIdx) {
            var slotKey = room.id + "_" + posIdx;
            if (!pickedMap[slotKey]) {
                var coord = (room.pickupCoords && room.pickupCoords[posIdx]) || { x: 26 + posIdx * 45, y: 66 };
                result.push({
                    slotKey: slotKey,
                    itemId: room.items[itemIdx],
                    x: coord.x,
                    y: coord.y
                });
            }
        });

        return result;
    };

    GameRoom.getFloorLayout = function () {
        return [
            {
                floorName: "二樓（2F）",
                rooms: ["balcony", "room_charA", "room_mc", "stairs_2f", "room_charB", "lab", "lab_secret"]
            },
            {
                floorName: "一樓（1F）",
                rooms: ["room_charC", "living_room", "bathroom", "kitchen"]
            },
            {
                floorName: "戶外與地下",
                rooms: ["castle_gate", "garden", "basement_entrance", "basement"]
            }
        ];
    };

    console.log("Game Room V1.0 載入成功！");
})();