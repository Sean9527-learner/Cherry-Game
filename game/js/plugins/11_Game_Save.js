/*:
 * @plugindesc 多槽存讀檔與 RPG Maker MV 橋接系統 V1.0
 * @author Developer
 *
 * @help
 * 1. 提供 1 個自動存檔槽（auto）與 6 個手動存檔槽（1~6），支援隨時 ESC 存取
 * 2. 支援匯出／匯入 JSON 存檔備份
 * 3. 若運行於 RPG Maker MV 環境，自動橋接 DataManager 存讀檔鉤子
 *
 * 必須在 01~10 插件之後載入
 */

(function () {
    "use strict";

    var STORAGE_KEY = "vampire_castle_saves_v1";
    var GameSave = {};
    window.GameSave = GameSave;

    GameSave.manualSlots = ["1", "2", "3", "4", "5", "6"];

    function readAllSaves() {
        try {
            if (typeof localStorage === "undefined") {
                return {};
            }
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return {};
            }
            var parsed = JSON.parse(raw);
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (err) {
            return {};
        }
    }

    function writeAllSaves(map) {
        try {
            if (typeof localStorage !== "undefined") {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
                return true;
            }
        } catch (err) {
            return false;
        }
        return false;
    }

    function buildSummary() {
        var room = window.GameRoom ? GameRoom.getCurrent() : null;
        return {
            day: GameTime.getDay(),
            weekday: GameTime.isFinished() ? "完結" : GameTime.getWeekday(),
            period: GameTime.isFinished() ? "結束" : GameTime.getPeriod(),
            ap: GameAP.getAP(),
            roomId: GameRoom ? GameRoom.getCurrentId() : GameCore.state.room,
            roomName: room ? room.name : GameCore.state.room,
            affection: {
                char_A: GameAffection.get("char_A"),
                char_B: GameAffection.get("char_B"),
                char_C: GameAffection.get("char_C")
            },
            eventsCount: (GameCore.state.unlockedEvents || []).length
        };
    }

    GameSave.save = function (slotKey) {
        var key = String(slotKey || "1");
        var all = readAllSaves();
        var cleanState = JSON.parse(JSON.stringify(GameCore.state));
        var entry = {
            slotKey: key,
            version: GameCore.version,
            savedAt: new Date().toISOString(),
            summary: buildSummary(),
            state: cleanState
        };
        all[key] = entry;
        var ok = writeAllSaves(all);
        if (ok) {
            GameCore.emit("gameSaved", { slotKey: key, entry: entry });
        }
        return {
            ok: ok,
            entry: entry,
            message: ok ? "已存檔至「" + (key === "auto" ? "自動存檔" : "欄位 " + key) + "」。" : "存檔失敗（儲存空間受限）。"
        };
    };

    GameSave.load = function (slotKey) {
        var key = String(slotKey || "1");
        var all = readAllSaves();
        var entry = all[key];
        if (!entry || !entry.state) {
            return { ok: false, message: "該存檔欄位目前為空。" };
        }
        GameCore.loadState(entry.state);
        return {
            ok: true,
            entry: entry,
            message: "已讀取「" + (key === "auto" ? "自動存檔" : "欄位 " + key) + "」（DAY " + String(GameTime.getDay()).padStart(2, "0") + "）。"
        };
    };

    GameSave.deleteSlot = function (slotKey) {
        var key = String(slotKey || "1");
        var all = readAllSaves();
        if (all[key]) {
            delete all[key];
            writeAllSaves(all);
            return true;
        }
        return false;
    };

    GameSave.hasAnySave = function () {
        var all = readAllSaves();
        return Object.keys(all).length > 0;
    };

    GameSave.getLatestSlotKey = function () {
        var all = readAllSaves();
        var bestKey = null;
        var bestTime = "";
        Object.keys(all).forEach(function (k) {
            var item = all[k];
            if (item && item.savedAt && item.savedAt > bestTime) {
                bestTime = item.savedAt;
                bestKey = k;
            }
        });
        return bestKey;
    };

    GameSave.listSlots = function () {
        var all = readAllSaves();
        var keys = ["auto"].concat(GameSave.manualSlots);
        return keys.map(function (k) {
            var item = all[k] || null;
            return {
                slotKey: k,
                label: k === "auto" ? "自動存檔 (Auto)" : "存檔欄位 " + k,
                empty: !item,
                entry: item
            };
        });
    };

    GameSave.exportJSON = function () {
        return JSON.stringify({
            version: GameCore.version,
            exportedAt: new Date().toISOString(),
            state: GameCore.state
        }, null, 2);
    };

    GameSave.importJSON = function (jsonText) {
        try {
            var parsed = JSON.parse(jsonText);
            var rawState = parsed && parsed.state ? parsed.state : parsed;
            if (!rawState || typeof rawState !== "object" || !Number.isFinite(rawState.day)) {
                return { ok: false, message: "JSON 格式不符遊戲存檔結構。" };
            }
            GameCore.loadState(rawState);
            return { ok: true, message: "存檔匯入成功！目前進度：DAY " + String(GameTime.getDay()).padStart(2, "0") + "。" };
        } catch (err) {
            return { ok: false, message: "無法解析 JSON 內容：" + err.message };
        }
    };

    // 每日換日自動存檔
    GameCore.on("dayChanged", function (payload) {
        if (!payload || !payload.finished) {
            GameSave.save("auto");
        }
    });

    // 若載入於 RPG Maker MV 環境，掛載 DataManager 存讀檔橋接
    if (typeof window.DataManager !== "undefined") {
        var _makeSaveContents = DataManager.makeSaveContents;
        DataManager.makeSaveContents = function () {
            var contents = _makeSaveContents.call(this);
            contents.vampireCastleState = JSON.parse(JSON.stringify(GameCore.state));
            return contents;
        };

        var _extractSaveContents = DataManager.extractSaveContents;
        DataManager.extractSaveContents = function (contents) {
            _extractSaveContents.call(this, contents);
            if (contents && contents.vampireCastleState) {
                GameCore.loadState(contents.vampireCastleState);
            }
        };
    }

    console.log("Game Save V1.0 載入成功！");
})();