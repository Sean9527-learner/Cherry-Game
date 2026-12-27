/*:
 * @plugindesc 共用核心功能 V1.1
 * @author Developer
 *
 * @help
 * 1. 遊戲初始化與版本管理（V1.1：納入 19 區地圖、女主血條、男主忠誠度與商店金幣）
 * 2. 管理共用遊戲資料（相容獨立網頁版與 RPG Maker MV，向下相容 V1.0 存檔）
 * 3. 提供 ID 正規化、背包操作、事件監聽與記錄功能
 */

(function () {
    "use strict";

    var GameCore = {};
    window.GameCore = GameCore;

    GameCore.version = "1.1.0";
    // 若已載入 tools/export_design_docs.py 產出之 js/data/design_data.js，掛載供各插件查閱
    GameCore.designData = window.GameDesignData || null;

    // 遊戲基本設定
    GameCore.config = {
        width: 1280,
        height: 720,
        maxDays: 30,
        maxAP: 100,
        maxBlood: 100,
        lowBloodThreshold: 20,
        maxAffection: 100,
        maxLoyalty: 100,
        startingGold: 100,
        periods: ["上午", "下午", "夜晚", "深夜"],
        periodKeys: ["morning", "afternoon", "evening", "midnight"],
        periodTimeRanges: [
            "08:00-12:00",
            "13:00-18:00",
            "19:00-22:59",
            "23:00-01:00"
        ],
        // 灰模階段預設關閉外部圖片讀取以避免大量 404；匯入 PNG 後可在設定中開啟
        useExternalImages: false,
        // 顯示預留美術檔名標籤（灰模除錯／美術對接用）
        showAssetLabels: true
    };

    var CHAR_ID_MAP = {
        male01: "char_A",
        male02: "char_B",
        male03: "char_C",
        char_A: "char_A",
        char_B: "char_B",
        char_C: "char_C"
    };

    var ROOM_ID_MAP = {
        bedroom: "room_mc",
        living_room: "living_room",
        room_charC: "room_charC",
        kitchen: "kitchen",
        bathroom: "bathroom",
        stairs_2f: "stairs_2f",
        room_charB: "room_charB",
        lab: "lab",
        lab_secret: "lab_secret",
        hallway_2f: "hallway_2f",
        room_mc: "room_mc",
        room_charA: "room_charA",
        balcony: "balcony",
        attic_3f: "attic_3f",
        castle_gate: "castle_gate",
        garden: "garden",
        church: "church",
        confessional: "confessional",
        basement_entrance: "basement_entrance",
        basement: "basement"
    };

    GameCore.normalizeCharId = function (id) {
        return CHAR_ID_MAP[id] || id;
    };

    GameCore.normalizeRoomId = function (id) {
        return ROOM_ID_MAP[id] || id;
    };

    function attachCharAliases(obj) {
        var pairs = [
            ["male01", "char_A"],
            ["male02", "char_B"],
            ["male03", "char_C"]
        ];
        pairs.forEach(function (pair) {
            var alias = pair[0];
            var target = pair[1];
            if (!Object.prototype.hasOwnProperty.call(obj, alias)) {
                Object.defineProperty(obj, alias, {
                    enumerable: false,
                    configurable: true,
                    get: function () {
                        return this[target];
                    },
                    set: function (val) {
                        this[target] = val;
                    }
                });
            }
        });
        return obj;
    }

    // 建立初始遊戲資料（第 1 天開局位於 1F 客廳；第 2 天起睡醒於女主房 room_mc）
    GameCore.createState = function () {
        var affection = attachCharAliases({
            char_A: 0,
            char_B: 0,
            char_C: 0
        });
        var loyalty = attachCharAliases({
            char_A: 0,
            char_B: 0,
            char_C: 0
        });

        return {
            day: 1,
            period: 0,
            ap: 100,
            blood: 100,
            gold: GameCore.config.startingGold,
            room: "living_room",
            affection: affection,
            loyalty: loyalty,
            affectionStage: {
                char_A: 0,
                char_B: 0,
                char_C: 0
            },
            dailyInteractions: {
                day: 1,
                counts: {}
            },
            dailyRoomPickups: {
                day: 1,
                picked: {}
            },
            pickedPuzzleItems: {},
            puzzleFlags: {},
            inventory: {
                item_candy: 1
            },
            unlockedEvents: [],
            unlockedCG: [],
            lastSleepSummary: null,
            stats: {
                giftsGiven: 0,
                minigamesCleared: 0,
                bloodGiven: 0,
                talksCount: 0,
                candiesEaten: 0,
                faintCount: 0
            },
            logs: []
        };
    };

    // 補全存檔反序列化後可能缺少的欄位與別名（向下相容 V1.0 存檔）
    GameCore.normalizeState = function (raw) {
        var base = GameCore.createState();
        if (!raw || typeof raw !== "object") {
            return base;
        }

        base.day = Number.isFinite(raw.day) ? raw.day : 1;
        base.period = Number.isFinite(raw.period) ? raw.period : 0;
        base.ap = Number.isFinite(raw.ap) ? raw.ap : 100;
        base.blood = Number.isFinite(raw.blood)
            ? Math.max(0, Math.min(GameCore.config.maxBlood, raw.blood))
            : 100;
        base.gold = Number.isFinite(raw.gold) ? Math.max(0, raw.gold) : GameCore.config.startingGold;
        base.room = GameCore.normalizeRoomId(raw.room || "living_room");

        if (raw.affection && typeof raw.affection === "object") {
            base.affection.char_A = Number(raw.affection.char_A ?? raw.affection.male01 ?? 0) || 0;
            base.affection.char_B = Number(raw.affection.char_B ?? raw.affection.male02 ?? 0) || 0;
            base.affection.char_C = Number(raw.affection.char_C ?? raw.affection.male03 ?? 0) || 0;
        }

        if (raw.loyalty && typeof raw.loyalty === "object") {
            base.loyalty.char_A = Number(raw.loyalty.char_A ?? raw.loyalty.male01 ?? 0) || 0;
            base.loyalty.char_B = Number(raw.loyalty.char_B ?? raw.loyalty.male02 ?? 0) || 0;
            base.loyalty.char_C = Number(raw.loyalty.char_C ?? raw.loyalty.male03 ?? 0) || 0;
        }

        if (raw.affectionStage && typeof raw.affectionStage === "object") {
            base.affectionStage.char_A = Number(raw.affectionStage.char_A || 0) || 0;
            base.affectionStage.char_B = Number(raw.affectionStage.char_B || 0) || 0;
            base.affectionStage.char_C = Number(raw.affectionStage.char_C || 0) || 0;
        }

        if (raw.dailyInteractions && typeof raw.dailyInteractions === "object") {
            base.dailyInteractions = {
                day: Number(raw.dailyInteractions.day || base.day),
                counts: Object.assign({}, raw.dailyInteractions.counts || {})
            };
        }

        if (raw.dailyRoomPickups && typeof raw.dailyRoomPickups === "object") {
            base.dailyRoomPickups = {
                day: Number(raw.dailyRoomPickups.day || base.day),
                picked: Object.assign({}, raw.dailyRoomPickups.picked || {})
            };
        }

        if (raw.pickedPuzzleItems && typeof raw.pickedPuzzleItems === "object") {
            base.pickedPuzzleItems = Object.assign({}, raw.pickedPuzzleItems);
        }

        if (raw.puzzleFlags && typeof raw.puzzleFlags === "object") {
            base.puzzleFlags = Object.assign({}, raw.puzzleFlags);
        }

        base.inventory = {};
        if (Array.isArray(raw.inventory)) {
            raw.inventory.forEach(function (entry) {
                if (typeof entry === "string") {
                    base.inventory[entry] = (base.inventory[entry] || 0) + 1;
                } else if (entry && entry.id) {
                    base.inventory[entry.id] = (base.inventory[entry.id] || 0) + (entry.qty || 1);
                }
            });
        } else if (raw.inventory && typeof raw.inventory === "object") {
            Object.keys(raw.inventory).forEach(function (k) {
                var qty = Number(raw.inventory[k] || 0);
                if (qty > 0) {
                    base.inventory[k] = qty;
                }
            });
        }

        if (Array.isArray(raw.unlockedEvents)) {
            base.unlockedEvents = raw.unlockedEvents.slice();
        }
        if (Array.isArray(raw.unlockedCG)) {
            base.unlockedCG = raw.unlockedCG.slice();
        }
        if (raw.lastSleepSummary && typeof raw.lastSleepSummary === "object") {
            base.lastSleepSummary = Object.assign({}, raw.lastSleepSummary);
        }
        if (raw.stats && typeof raw.stats === "object") {
            base.stats = Object.assign(base.stats, raw.stats);
        }
        if (Array.isArray(raw.logs)) {
            base.logs = raw.logs.slice(-30);
        }

        return base;
    };

    // 簡易事件匯流排
    var listeners = {};

    GameCore.on = function (eventName, fn) {
        if (typeof fn !== "function") {
            return;
        }
        if (!listeners[eventName]) {
            listeners[eventName] = [];
        }
        if (listeners[eventName].indexOf(fn) === -1) {
            listeners[eventName].push(fn);
        }
    };

    GameCore.off = function (eventName, fn) {
        if (!listeners[eventName]) {
            return;
        }
        listeners[eventName] = listeners[eventName].filter(function (item) {
            return item !== fn;
        });
    };

    GameCore.emit = function (eventName, payload) {
        var list = listeners[eventName];
        if (!list || list.length === 0) {
            return;
        }
        list.slice().forEach(function (fn) {
            try {
                fn(payload);
            } catch (err) {
                console.error("GameCore listener error [" + eventName + "]:", err);
            }
        });
    };

    // 金幣操作工具（供告解室商店與小遊戲獎勵使用）
    GameCore.getGold = function () {
        return GameCore.state.gold || 0;
    };

    GameCore.addGold = function (amount) {
        var val = Number(amount);
        if (!Number.isFinite(val) || val <= 0) {
            return false;
        }
        GameCore.state.gold = (GameCore.state.gold || 0) + Math.floor(val);
        GameCore.emit("stateChanged", { reason: "addGold", amount: val });
        return true;
    };

    GameCore.spendGold = function (amount) {
        var val = Number(amount);
        if (!Number.isFinite(val) || val < 0 || GameCore.getGold() < val) {
            return false;
        }
        GameCore.state.gold -= Math.floor(val);
        GameCore.emit("stateChanged", { reason: "spendGold", amount: val });
        return true;
    };

    // 背包操作工具
    GameCore.addItem = function (itemId, qty) {
        var amount = qty === undefined ? 1 : Number(qty);
        if (!itemId || !Number.isFinite(amount) || amount <= 0) {
            return false;
        }
        GameCore.state.inventory[itemId] = (GameCore.state.inventory[itemId] || 0) + amount;
        GameCore.emit("stateChanged", { reason: "addItem", itemId: itemId, qty: amount });
        return true;
    };

    GameCore.removeItem = function (itemId, qty) {
        var amount = qty === undefined ? 1 : Number(qty);
        if (!itemId || !Number.isFinite(amount) || amount <= 0) {
            return false;
        }
        var current = GameCore.state.inventory[itemId] || 0;
        if (current < amount) {
            return false;
        }
        if (current === amount) {
            delete GameCore.state.inventory[itemId];
        } else {
            GameCore.state.inventory[itemId] = current - amount;
        }
        GameCore.emit("stateChanged", { reason: "removeItem", itemId: itemId, qty: amount });
        return true;
    };

    GameCore.getItemCount = function (itemId) {
        return GameCore.state.inventory[itemId] || 0;
    };

    GameCore.getInventoryList = function () {
        var inv = GameCore.state.inventory || {};
        return Object.keys(inv)
            .filter(function (k) {
                return inv[k] > 0;
            })
            .map(function (k) {
                return { id: k, qty: inv[k] };
            });
    };

    // 紀錄遊戲歷程
    GameCore.addLog = function (message) {
        if (!message) {
            return;
        }
        var periodName = GameCore.getPeriodName() || "結束";
        var prefix = "[D" + String(GameCore.state.day).padStart(2, "0") + " " + periodName + "] ";
        GameCore.state.logs.push(prefix + message);
        if (GameCore.state.logs.length > 30) {
            GameCore.state.logs = GameCore.state.logs.slice(-30);
        }
    };

    GameCore.getPeriodName = function () {
        return GameCore.config.periods[GameCore.state.period];
    };

    GameCore.state = GameCore.createState();

    GameCore.reset = function () {
        GameCore.state = GameCore.createState();
        GameCore.emit("stateReset", GameCore.state);
        GameCore.emit("stateChanged", { reason: "reset" });
    };

    GameCore.loadState = function (rawState) {
        GameCore.state = GameCore.normalizeState(rawState);
        GameCore.emit("stateLoaded", GameCore.state);
        GameCore.emit("stateChanged", { reason: "load" });
    };

    console.log("Game Core V1.1.0 載入成功！");
})();
