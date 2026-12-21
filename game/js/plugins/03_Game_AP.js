/*:
 * @plugindesc AP 體力、女主血條與睡眠結算系統 V1.1
 * @author Developer
 *
 * @help
 * 1. 管理 AP 體力（上限 100）與女主角血量（blood，上限 100）
 * 2. 支援低血量警戒（< 20 允許硬撐）與貧血昏倒（<= 0 強制回房跳日並套用 AP 懲罰）
 * 3. 睡眠結算同步回復 AP 與血量，並產出每日入睡結算文案供 05_saving 過場顯示
 *
 * 必須在 01_Game_Core.js 及 02_Game_Time.js 之後載入
 */

(function () {
    "use strict";

    var GameAP = {};
    window.GameAP = GameAP;

    GameAP.actions = {
        talk: { name: "聊天", cost: 15, advance: false },
        gift: { name: "贈送禮物", cost: 10, advance: false },
        blood: { name: "獻血", cost: 20, advance: true },
        intimate: { name: "親密互動", cost: 30, advance: true },
        intimateAdv: { name: "進階親密互動", cost: 30, advance: true },
        sceneMove: { name: "專屬場景互動", cost: 30, advance: true },
        laundry: { name: "衣物分類", cost: 10, advance: true },
        cards: { name: "花園翻牌", cost: 10, advance: true },
        baking: { name: "烤蛋糕", cost: 10, advance: true }
    };

    // 睡眠隔天 AP 設定（faint 為貧血昏倒懲罰）
    GameAP.sleepValues = {
        normal: 100,
        late: 70,
        forced: 50,
        faint: 40
    };

    // 睡眠血量回復設定（faint 會將血量重置至安全底線 30）
    GameAP.sleepBloodRecovery = {
        normal: 30,
        late: 15,
        forced: 5,
        faintReset: 30
    };

    GameAP.getAP = function () {
        return GameCore.state.ap;
    };

    GameAP.getMaxAP = function () {
        return GameCore.config.maxAP;
    };

    GameAP.getBlood = function () {
        return GameCore.state.blood;
    };

    GameAP.getMaxBlood = function () {
        return GameCore.config.maxBlood;
    };

    GameAP.isLowBlood = function () {
        return GameAP.getBlood() > 0 && GameAP.getBlood() < GameCore.config.lowBloodThreshold;
    };

    GameAP.canSpend = function (amount) {
        return (
            Number.isFinite(amount) &&
            amount >= 0 &&
            GameAP.getAP() >= amount
        );
    };

    GameAP.spend = function (amount) {
        if (GameTime.isFinished()) {
            return false;
        }
        if (!GameAP.canSpend(amount)) {
            return false;
        }
        GameCore.state.ap -= amount;
        GameCore.emit("stateChanged", { reason: "spendAP", amount: amount });
        return true;
    };

    GameAP.recover = function (amount) {
        if (GameTime.isFinished() || !Number.isFinite(amount) || amount < 0) {
            return false;
        }
        GameCore.state.ap = Math.min(GameAP.getMaxAP(), GameCore.state.ap + amount);
        GameCore.emit("stateChanged", { reason: "recoverAP", amount: amount });
        return true;
    };

    // 回復女主血量（糖果／睡眠）
    GameAP.recoverBlood = function (amount) {
        if (GameTime.isFinished() || !Number.isFinite(amount) || amount < 0) {
            return 0;
        }
        var before = GameAP.getBlood();
        var after = Math.min(GameAP.getMaxBlood(), before + amount);
        GameCore.state.blood = after;
        GameCore.emit("stateChanged", { reason: "recoverBlood", delta: after - before, blood: after });
        return after - before;
    };

    // 扣除女主血量（低於 20 仍允許硬撐；歸零 <= 0 立即觸發貧血昏倒）
    GameAP.spendBlood = function (amount) {
        if (GameTime.isFinished() || !Number.isFinite(amount) || amount < 0) {
            return { ok: false, fainted: false, bloodNow: GameAP.getBlood(), sleepSummary: null };
        }
        var before = GameAP.getBlood();
        var after = Math.max(0, before - amount);
        GameCore.state.blood = after;
        GameCore.emit("stateChanged", { reason: "spendBlood", amount: amount, blood: after });

        if (after <= 0) {
            GameCore.state.stats.faintCount = (GameCore.state.stats.faintCount || 0) + 1;
            GameAP.sleep("faint");
            return {
                ok: true,
                fainted: true,
                bloodNow: GameAP.getBlood(),
                sleepSummary: GameCore.state.lastSleepSummary
            };
        }

        return {
            ok: true,
            fainted: false,
            lowBlood: GameAP.isLowBlood(),
            bloodNow: after,
            sleepSummary: null
        };
    };

    GameAP.performAction = function (actionId) {
        if (GameTime.isFinished()) {
            return "遊戲期限已結束。";
        }
        if (!Object.prototype.hasOwnProperty.call(GameAP.actions, actionId)) {
            return "找不到此活動。";
        }

        var action = GameAP.actions[actionId];
        if (!GameAP.spend(action.cost)) {
            return "體力不足！";
        }

        var message = action.name + "完成，消耗 " + action.cost + " AP。";

        if (action.advance) {
            var result = GameTime.nextPeriod();
            if (result === "forcedSleep") {
                message += " 深夜體力耗盡進入強制睡眠，隔天體力恢復為 50 AP。";
            } else if (result === "finished") {
                message += " 遊戲期限已結束。";
            } else {
                message += " 時間推進至「" + GameTime.getPeriod() + "」。";
            }
        }

        GameCore.addLog(message);
        GameCore.emit("stateChanged", { reason: "performAction", actionId: actionId });
        return message;
    };

    function buildSleepNarrative(type, bloodBefore) {
        if (type === "faint") {
            return "視線一黑，因嚴重貧血在古堡中昏倒了……醒來時已被送回女主房，身體仍有些虛弱。";
        }
        if (type === "forced") {
            if (bloodBefore < GameCore.config.lowBloodThreshold) {
                return "熬到深夜極限又加上失血疲憊，不支倒下沉沉睡去。隔天精神與血氣都十分有限。";
            }
            return "熬夜超過深夜時段，不知不覺間強制入睡。隔天醒來仍有明顯疲勞感。";
        }
        if (type === "late") {
            if (bloodBefore < GameCore.config.lowBloodThreshold) {
                return "深夜才回到房間休息，加上體內血量偏低，只恢復了部分體力與些許血氣。";
            }
            return "深夜主動回房就寢，睡眠略顯不足，但隔天仍能順利展開行程。";
        }
        // normal
        if (bloodBefore < GameCore.config.lowBloodThreshold) {
            return "提早回房充分休養，蒼白的臉色稍微恢復了血色，體力也完全補滿了。";
        }
        if (bloodBefore >= 80) {
            return "在安靜的古堡夜晚獲得了充足睡眠，醒來時體力充沛、狀態絕佳。";
        }
        return "度過了平穩的一夜，充足睡眠讓體力完全恢復，血氣也回升了不少。";
    }

    // 睡眠系統（normal / late 須在 room_mc；forced / faint 會強制送回 room_mc）
    GameAP.sleep = function (type) {
        if (GameTime.isFinished()) {
            return false;
        }
        if (!Object.prototype.hasOwnProperty.call(GameAP.sleepValues, type)) {
            return false;
        }

        var currentRoom = GameCore.normalizeRoomId(GameCore.state.room);
        if (type !== "forced" && type !== "faint" && currentRoom !== "room_mc") {
            return false;
        }

        var dayEnded = GameTime.getDay();
        var bloodBefore = GameAP.getBlood();

        // 睡眠後回到女主房
        GameCore.state.room = "room_mc";

        // 進入隔天上午（會觸發 dayChanged -> 自動存檔）
        GameTime.nextDay();

        var narrative = buildSleepNarrative(type, bloodBefore);

        if (GameTime.isFinished()) {
            GameCore.state.lastSleepSummary = {
                type: type,
                dayEnded: dayEnded,
                newDay: GameTime.getDay(),
                finished: true,
                apRestored: GameAP.getAP(),
                bloodBefore: bloodBefore,
                bloodAfter: bloodBefore,
                bloodDelta: 0,
                narrative: "第 30 天落幕，月影古堡的三十日契約迎來最終結算。"
            };
            GameCore.addLog("第 30 天結束，進入結局結算。");
            GameCore.emit("sleepCompleted", GameCore.state.lastSleepSummary);
            return true;
        }

        // 計算隔天 AP 與血量
        var newAP = Math.min(GameAP.getMaxAP(), GameAP.sleepValues[type]);
        GameCore.state.ap = newAP;

        var newBlood = bloodBefore;
        if (type === "faint") {
            newBlood = GameAP.sleepBloodRecovery.faintReset;
        } else {
            var gain = GameAP.sleepBloodRecovery[type] || 0;
            newBlood = Math.min(GameAP.getMaxBlood(), bloodBefore + gain);
        }
        GameCore.state.blood = newBlood;

        var summary = {
            type: type,
            dayEnded: dayEnded,
            newDay: GameTime.getDay(),
            finished: false,
            apRestored: newAP,
            bloodBefore: bloodBefore,
            bloodAfter: newBlood,
            bloodDelta: newBlood - bloodBefore,
            narrative: narrative
        };
        GameCore.state.lastSleepSummary = summary;

        var label =
            type === "faint" ? "貧血昏倒強制休息" :
            type === "forced" ? "深夜強制睡眠" :
            type === "late" ? "深夜就寢" : "充足睡眠";

        GameCore.addLog(
            label + "，迎來第 " + GameTime.getDay() + " 天（AP " + newAP + "｜血量 " + newBlood + "）。"
        );
        // 同步更新自動存檔，確保隔天 AP/血量寫入 auto slot
        if (window.GameSave && typeof GameSave.save === "function") {
            GameSave.save("auto");
        }
        GameCore.emit("sleepCompleted", summary);
        GameCore.emit("stateChanged", { reason: "sleep", type: type, summary: summary });

        return true;
    };

    GameAP.sleepNow = function () {
        var type = GameCore.state.period === 3 ? "late" : "normal";
        return GameAP.sleep(type);
    };

    GameAP.getDisplayText = function () {
        return GameAP.getAP() + " / " + GameAP.getMaxAP();
    };

    GameAP.getBloodDisplayText = function () {
        return GameAP.getBlood() + " / " + GameAP.getMaxBlood();
    };

    console.log("Game AP V1.1 載入成功！");
})();
