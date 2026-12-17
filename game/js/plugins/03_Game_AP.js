
/*:
 * @plugindesc AP體力系統 V0.2
 * @author Developer
 *
 * @help
 * 1. 管理AP體力
 * 2. 判斷活動所需體力
 * 3. 活動結束後推進時間
 * 4. 睡眠與強制睡眠
 *
 * 必須在01_Game_Core.js
 * 及02_Game_Time.js之後載入
 */

(function () {

    "use strict";

    window.GameAP = {};

    // 玩家行為設定
    // cost：消耗AP
    // advance：是否推進時段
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

        laundry: {
            name: "衣物分類",
            cost: 10,
            advance: true
        },

        cards: {
            name: "翻牌小遊戲",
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

    // 取得目前AP
    GameAP.getAP = function () {
        return GameCore.state.ap;
    };

    // 取得最大AP
    GameAP.getMaxAP = function () {
        return GameCore.config.maxAP;
    };

    // 判斷AP是否足夠
    GameAP.canSpend = function (amount) {

        return Number.isFinite(amount) &&
            amount >= 0 &&
            GameAP.getAP() >= amount;

    };

    // 消耗AP
    GameAP.spend = function (amount) {

        if (GameTime.isFinished()) {
            return false;
        }

        if (!GameAP.canSpend(amount)) {
            return false;
        }

        GameCore.state.ap -= amount;

        return true;

    };

    // 恢復AP
    GameAP.recover = function (amount) {

        if (GameTime.isFinished() ||
            !Number.isFinite(amount) ||
            amount < 0) {
            return false;
        }

        GameCore.state.ap = Math.min(
            GameAP.getMaxAP(),
            GameCore.state.ap + amount
        );

        return true;

    };

    // 執行活動
    GameAP.performAction = function (actionId) {

        if (GameTime.isFinished()) {
            return "遊戲期限已結束。";
        }

        if (!Object.prototype.hasOwnProperty.call(
            GameAP.actions, actionId
        )) {
            return "找不到此活動。";
        }

        let action = GameAP.actions[actionId];

        // 體力不足，不執行活動
        if (!GameAP.spend(action.cost)) {
            return "體力不足！";
        }

        let message =
            action.name + "完成，消耗 " +
            action.cost + " AP。";

        // 判斷是否推進時間
        if (action.advance) {

            let result = GameTime.nextPeriod();

            if (result === "forcedSleep") {

                message +=
                    " 妳因熬夜而睡著了，隔天體力為50 AP。";

            } else if (result === "finished") {

                message += " 遊戲期限已結束。";

            } else {

                message += " 時間流逝了。";

            }

        }

        return message;

    };

    // 睡眠系統
    GameAP.sleep = function (type) {

        if (GameTime.isFinished()) {
            return false;
        }

        if (!Object.prototype.hasOwnProperty.call(
            GameAP.sleepValues, type
        )) {
            return false;
        }

        // 主動睡眠必須在自己的房間
        if (type !== "forced" &&
            GameCore.state.room !== "bedroom") {
            return false;
        }

        // 睡眠後回到自己的房間
        GameCore.state.room = "bedroom";

        // 進入隔天上午
        GameTime.nextDay();

        // 第30天結束，不再恢復AP
        if (GameTime.isFinished()) {
            return true;
        }

        // 設定隔天AP
        GameCore.state.ap = Math.min(
            GameAP.getMaxAP(),
            GameAP.sleepValues[type]
        );

        return true;

    };

    // 依照目前時段決定睡眠類型
    GameAP.sleepNow = function () {

        let type =
            GameCore.state.period === 3
                ? "late"
                : "normal";

        return GameAP.sleep(type);

    };

    // 取得AP顯示文字
    GameAP.getDisplayText = function () {

        return GameAP.getAP() +
            " / " +
            GameAP.getMaxAP();

    };

    console.log("Game AP V0.2 載入成功！");

})();
