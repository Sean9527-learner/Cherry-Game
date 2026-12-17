/*:
 * @plugindesc AP 體力系統 V1.0
 * @author Developer
 *
 * @help
 * 1. 管理 AP 體力（上限 100）
 * 2. 定義全部互動與小遊戲的 AP 消耗與時間推進設定
 * 3. 處理正常／晚睡／深夜強制睡眠並於 room_mc 醒來
 *
 * 必須在 01_Game_Core.js 及 02_Game_Time.js 之後載入
 */

(function () {
    "use strict";

    var GameAP = {};
    window.GameAP = GameAP;

    // 玩家行為設定
    // cost：消耗 AP；advance：是否推進時段
    GameAP.actions = {
        talk: {
            name: "聊天",
            cost: 15,
            advance: false
        },
        gift: {
            name: "贈送禮物",
            cost: 10,
            advance: false
        },
        blood: {
            name: "獻血",
            cost: 20,
            advance: true
        },
        intimate: {
            name: "親密互動",
            cost: 30,
            advance: true
        },
        intimateAdv: {
            name: "進階親密互動",
            cost: 30,
            advance: true
        },
        sceneMove: {
            name: "專屬場景互動",
            cost: 30,
            advance: true
        },
        laundry: {
            name: "衣物分類",
            cost: 10,
            advance: true
        },
        cards: {
            name: "花園翻牌",
            cost: 10,
            advance: true
        },
        baking: {
            name: "烤蛋糕",
            cost: 10,
            advance: true
        }
    };

    // 睡眠恢復數值
    GameAP.sleepValues = {
        normal: 100,
        late: 70,
        forced: 50
    };

    GameAP.getAP = function () {
        return GameCore.state.ap;
    };

    GameAP.getMaxAP = function () {
        return GameCore.config.maxAP;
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
        if (
            GameTime.isFinished() ||
            !Number.isFinite(amount) ||
            amount < 0
        ) {
            return false;
        }
        GameCore.state.ap = Math.min(
            GameAP.getMaxAP(),
            GameCore.state.ap + amount
        );
        GameCore.emit("stateChanged", { reason: "recoverAP", amount: amount });
        return true;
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

    // 睡眠系統（需在 room_mc 才能主動睡覺；強制睡眠可直接結算）
    GameAP.sleep = function (type) {
        if (GameTime.isFinished()) {
            return false;
        }
        if (!Object.prototype.hasOwnProperty.call(GameAP.sleepValues, type)) {
            return false;
        }

        var currentRoom = GameCore.normalizeRoomId(GameCore.state.room);
        if (type !== "forced" && currentRoom !== "room_mc") {
            return false;
        }

        // 睡眠後回到女主房間
        GameCore.state.room = "room_mc";

        // 進入隔天上午
        GameTime.nextDay();

        // 第 30 天結束後不再恢復 AP
        if (GameTime.isFinished()) {
            GameCore.addLog("第 30 天結束，進入結局結算。");
            return true;
        }

        GameCore.state.ap = Math.min(
            GameAP.getMaxAP(),
            GameAP.sleepValues[type]
        );

        var label = type === "forced" ? "深夜強制睡眠" : (type === "late" ? "深夜就寢" : "正常就寢");
        GameCore.addLog(label + "，迎來第 " + GameTime.getDay() + " 天（AP " + GameCore.state.ap + "）。");
        GameCore.emit("stateChanged", { reason: "sleep", type: type });

        return true;
    };

    GameAP.sleepNow = function () {
        var type = GameCore.state.period === 3 ? "late" : "normal";
        return GameAP.sleep(type);
    };

    GameAP.getDisplayText = function () {
        return GameAP.getAP() + " / " + GameAP.getMaxAP();
    };

    console.log("Game AP V1.0 載入成功！");
})();
