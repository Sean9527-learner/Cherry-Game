/*:
 * @plugindesc 人物好感度與階段鎖系統 V1.0
 * @author Developer
 *
 * @help
 * 1. 管理三位男主（char_A / char_B / char_C）獨立好感度與階段上限鎖
 * 2. 嚴格對齊《遊戲企劃表.xlsx》數值與每日互動限制
 * 3. 整合小遊戲階段突破、AP 消耗、時間推進與圖鑑解鎖
 *
 * 必須在 01、02、03 插件之後載入
 */

(function () {
    "use strict";

    var GameAffection = {};
    window.GameAffection = GameAffection;

    // 三位男主企劃設定
    GameAffection.characterData = {
        char_A: {
            id: "char_A",
            codeLetter: "A",
            name: "男主 1",
            title: "慵懶貴族",
            traits: "慵懶、強大、喜歡玫瑰花",
            favorites: ["item_floral_tool", "item_headphones", "item_rose"],
            favoriteLabel: "花藝用品、耳機、玫瑰花",
            stageCaps: [20, 40, 60, 100],
            breakthroughGame: "laundry",
            breakthroughName: "衣物分類",
            secretRoom: "basement",
            secretThreshold: 60,
            accentColor: "#b84b56",
            portraitPrefix: "portrait_char_a"
        },
        char_B: {
            id: "char_B",
            codeLetter: "B",
            name: "男主 2",
            title: "冷酷學者",
            traits: "知識型冷酷、熱情時瘋狂執著",
            favorites: ["item_book", "item_potion", "item_dark_potion", "item_forbidden_book"],
            favoriteLabel: "書本、藥水、禁書",
            stageCaps: [30, 50, 70, 100],
            breakthroughGame: "cards",
            breakthroughName: "花園翻牌",
            secretRoom: "lab_secret",
            secretThreshold: 70,
            accentColor: "#53869c",
            portraitPrefix: "portrait_char_b"
        },
        char_C: {
            id: "char_C",
            codeLetter: "C",
            name: "男主 3",
            title: "撒嬌少年",
            traits: "弟弟型嘴甜愛撒嬌、忌妒心強",
            favorites: ["item_food", "item_toy", "item_cake"],
            favoriteLabel: "食物、玩具、蛋糕",
            stageCaps: [10, 30, 50, 100],
            breakthroughGame: "baking",
            breakthroughName: "烤蛋糕",
            secretRoom: null,
            secretThreshold: 50,
            accentColor: "#c8964e",
            portraitPrefix: "portrait_char_c"
        }
    };

    GameAffection.characters = {
        char_A: "男主 1",
        char_B: "男主 2",
        char_C: "男主 3"
    };

    // 依《遊戲企劃表.xlsx》對齊的互動數值與限制
    GameAffection.rules = {
        talk: {
            label: "日常聊天",
            required: 0,
            min: 3,
            max: 5,
            dailyLimit: 1,
            apAction: "talk",
            countKey: "talk"
        },
        gift: {
            label: "贈送禮物（普通）",
            required: 0,
            min: 1,
            max: 2,
            dailyLimit: 1,
            apAction: "gift",
            countKey: "gift"
        },
        favoriteGift: {
            label: "贈送禮物（偏好）",
            required: 0,
            min: 5,
            max: 10,
            dailyLimit: 1,
            apAction: "gift",
            countKey: "gift"
        },
        blood: {
            label: "獻血",
            required: 5,
            min: 6,
            max: 8,
            dailyLimit: 1,
            apAction: "blood",
            countKey: "blood",
            moveSlotSuffix: "04"
        },
        intimate: {
            label: "親密互動",
            requiredByChar: { char_A: 20, char_B: 30, char_C: 10 },
            min: 10,
            max: 15,
            dailyLimit: 0,
            apAction: "intimate",
            countKey: "intimate",
            moveSlotSuffix: "05"
        },
        intimateAdv: {
            label: "進階親密互動",
            requiredByChar: { char_A: 40, char_B: 50, char_C: 30 },
            min: 10,
            max: 15,
            dailyLimit: 0,
            apAction: "intimateAdv",
            countKey: "intimateAdv",
            moveSlotSuffix: "06"
        }
    };

    GameAffection.getAllIds = function () {
        return ["char_A", "char_B", "char_C"];
    };

    GameAffection.isValidCharacter = function (id) {
        var cid = GameCore.normalizeCharId(id);
        return Object.prototype.hasOwnProperty.call(GameAffection.characterData, cid);
    };

    GameAffection.getCharData = function (id) {
        var cid = GameCore.normalizeCharId(id);
        return GameAffection.characterData[cid] || null;
    };

    GameAffection.getName = function (id) {
        var data = GameAffection.getCharData(id);
        return data ? data.name : String(id);
    };

    GameAffection.get = function (id) {
        var cid = GameCore.normalizeCharId(id);
        if (!GameAffection.isValidCharacter(cid)) {
            return 0;
        }
        return GameCore.state.affection[cid] || 0;
    };

    GameAffection.getStage = function (id) {
        var cid = GameCore.normalizeCharId(id);
        if (!GameAffection.isValidCharacter(cid)) {
            return 0;
        }
        var data = GameAffection.characterData[cid];
        var stage = (GameCore.state.affectionStage && GameCore.state.affectionStage[cid]) || 0;
        return Math.max(0, Math.min(data.stageCaps.length - 1, stage));
    };

    GameAffection.getCap = function (id) {
        var cid = GameCore.normalizeCharId(id);
        var data = GameAffection.characterData[cid];
        if (!data) {
            return GameCore.config.maxAffection;
        }
        return data.stageCaps[GameAffection.getStage(cid)];
    };

    GameAffection.getNextCap = function (id) {
        var cid = GameCore.normalizeCharId(id);
        var data = GameAffection.characterData[cid];
        if (!data) {
            return null;
        }
        var stage = GameAffection.getStage(cid);
        if (stage + 1 < data.stageCaps.length) {
            return data.stageCaps[stage + 1];
        }
        return null;
    };

    GameAffection.isStageLocked = function (id) {
        var cid = GameCore.normalizeCharId(id);
        if (!GameAffection.isValidCharacter(cid)) {
            return false;
        }
        var cap = GameAffection.getCap(cid);
        return GameAffection.get(cid) >= cap && cap < GameCore.config.maxAffection;
    };

    // 由小遊戲通過後嘗試解鎖對應角色之階段上限鎖
    GameAffection.tryBreakthrough = function (minigameId) {
        var ids = GameAffection.getAllIds();
        for (var i = 0; i < ids.length; i++) {
            var cid = ids[i];
            var data = GameAffection.characterData[cid];
            if (data.breakthroughGame === minigameId) {
                if (GameAffection.isStageLocked(cid)) {
                    var oldCap = GameAffection.getCap(cid);
                    GameCore.state.affectionStage[cid] = GameAffection.getStage(cid) + 1;
                    var newCap = GameAffection.getCap(cid);
                    GameCore.addLog(data.name + " 好感度階段鎖解除（" + oldCap + " → " + newCap + "）。");
                    GameCore.emit("stateChanged", {
                        reason: "breakthrough",
                        charId: cid,
                        oldCap: oldCap,
                        newCap: newCap
                    });
                    return {
                        unlocked: true,
                        charId: cid,
                        name: data.name,
                        oldCap: oldCap,
                        newCap: newCap
                    };
                }
                return { unlocked: false, charId: cid, reason: "尚未卡在階段上限" };
            }
        }
        return { unlocked: false, reason: "無對應角色" };
    };

    // 增加或減少好感度（受目前階段上限限制），回傳實際變動數值
    GameAffection.addDetailed = function (id, amount) {
        var cid = GameCore.normalizeCharId(id);
        if (
            !GameAffection.isValidCharacter(cid) ||
            !Number.isFinite(amount) ||
            GameTime.isFinished()
        ) {
            return { ok: false, delta: 0, wasCapped: false, cap: 0 };
        }

        var before = GameAffection.get(cid);
        var cap = GameAffection.getCap(cid);
        var rawTarget = before + amount;
        var after = Math.max(0, Math.min(cap, rawTarget));
        var wasCapped = amount > 0 && rawTarget > cap && cap < GameCore.config.maxAffection;

        GameCore.state.affection[cid] = after;
        GameCore.emit("stateChanged", { reason: "affection", charId: cid, value: after });

        return {
            ok: true,
            delta: after - before,
            before: before,
            after: after,
            wasCapped: wasCapped,
            cap: cap
        };
    };

    GameAffection.add = function (id, amount) {
        var res = GameAffection.addDetailed(id, amount);
        if (!res.ok) {
            return false;
        }
        return res.delta;
    };

    GameAffection.randomReward = function (min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    GameAffection.getDailyRecord = function () {
        var state = GameCore.state;
        if (!state.dailyInteractions || state.dailyInteractions.day !== state.day) {
            state.dailyInteractions = {
                day: state.day,
                counts: {}
            };
        }
        return state.dailyInteractions.counts;
    };

    GameAffection.resolveCountKey = function (actionId) {
        var rule = GameAffection.rules[actionId];
        return rule && rule.countKey ? rule.countKey : actionId;
    };

    GameAffection.getDailyCount = function (characterId, actionId) {
        var cid = GameCore.normalizeCharId(characterId);
        var record = GameAffection.getDailyRecord();
        var countKey = GameAffection.resolveCountKey(actionId);
        var key = cid + "_" + countKey;
        return record[key] || 0;
    };

    GameAffection.recordAction = function (characterId, actionId) {
        var cid = GameCore.normalizeCharId(characterId);
        var record = GameAffection.getDailyRecord();
        var countKey = GameAffection.resolveCountKey(actionId);
        var key = cid + "_" + countKey;
        record[key] = (record[key] || 0) + 1;
    };

    GameAffection.getRequired = function (characterId, actionId) {
        var cid = GameCore.normalizeCharId(characterId);
        var rule = GameAffection.rules[actionId];
        if (!rule) {
            return 0;
        }
        if (rule.requiredByChar && Object.prototype.hasOwnProperty.call(rule.requiredByChar, cid)) {
            return rule.requiredByChar[cid];
        }
        return rule.required || 0;
    };

    GameAffection.isFavoriteItem = function (characterId, itemId) {
        var data = GameAffection.getCharData(characterId);
        return Boolean(data && data.favorites.indexOf(itemId) !== -1);
    };

    // 檢查互動條件（空字串表示可執行）
    GameAffection.checkAction = function (characterId, actionId) {
        if (GameTime.isFinished()) {
            return "遊戲期限已結束。";
        }

        var cid = GameCore.normalizeCharId(characterId);
        if (!GameAffection.isValidCharacter(cid)) {
            return "找不到此角色。";
        }

        if (!Object.prototype.hasOwnProperty.call(GameAffection.rules, actionId)) {
            return "找不到此互動。";
        }

        var rule = GameAffection.rules[actionId];
        var required = GameAffection.getRequired(cid, actionId);

        if (GameAffection.get(cid) < required) {
            return "好感度不足，需要達到 " + required + " 點。";
        }

        if (rule.dailyLimit > 0 && GameAffection.getDailyCount(cid, actionId) >= rule.dailyLimit) {
            return "今天已經完成過此互動。";
        }

        var action = GameAP.actions[rule.apAction];
        if (!action || !GameAP.canSpend(action.cost)) {
            return "體力不足！";
        }

        return "";
    };

    // 執行人物互動並回傳詳細結果物件
    GameAffection.interactDetailed = function (characterId, actionId) {
        var cid = GameCore.normalizeCharId(characterId);
        var error = GameAffection.checkAction(cid, actionId);
        if (error !== "") {
            return { ok: false, message: error, reward: 0, wasCapped: false, moveId: null };
        }

        var rule = GameAffection.rules[actionId];
        var data = GameAffection.characterData[cid];
        var reward = GameAffection.randomReward(rule.min, rule.max);
        var addRes = GameAffection.addDetailed(cid, reward);

        // 必須在時間推進之前記錄當日互動次數
        GameAffection.recordAction(cid, actionId);

        // 更新統計數據
        if (actionId === "talk") {
            GameCore.state.stats.talksCount = (GameCore.state.stats.talksCount || 0) + 1;
        } else if (actionId === "gift" || actionId === "favoriteGift") {
            GameCore.state.stats.giftsGiven = (GameCore.state.stats.giftsGiven || 0) + 1;
        } else if (actionId === "blood") {
            GameCore.state.stats.bloodGiven = (GameCore.state.stats.bloodGiven || 0) + 1;
        }

        // 若對應 move_X_04/05/06 演出插槽，記錄解鎖至圖鑑
        var moveId = null;
        if (rule.moveSlotSuffix) {
            moveId = "move_" + data.codeLetter + "_" + rule.moveSlotSuffix;
            if (window.GameGallery && typeof GameGallery.unlock === "function") {
                GameGallery.unlock(moveId);
            }
        }

        var apResult = GameAP.performAction(rule.apAction);
        var lockNotice = "";
        if (addRes.wasCapped || GameAffection.isStageLocked(cid)) {
            lockNotice = "（已達階段上限 " + addRes.cap + "，請完成【" + data.breakthroughName + "】突破上限）";
        }

        var msg = data.name + " 好感度 +" + addRes.delta + "。" + apResult + lockNotice;
        return {
            ok: true,
            charId: cid,
            actionId: actionId,
            reward: addRes.delta,
            wasCapped: addRes.wasCapped,
            isLocked: GameAffection.isStageLocked(cid),
            moveId: moveId,
            message: msg
        };
    };

    // 相容舊版回傳純文字介面
    GameAffection.interact = function (characterId, actionId) {
        return GameAffection.interactDetailed(characterId, actionId).message;
    };

    console.log("Game Affection V1.0 載入成功！");
})();
