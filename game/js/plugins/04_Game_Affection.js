
/*:
 * @plugindesc 人物好感度系統 V0.1
 * @author Developer
 *
 * @help
 * 1. 管理三位男主角的獨立好感度
 * 2. 增加與減少好感度
 * 3. 判斷互動解鎖門檻
 * 4. 管理每日互動次數
 * 5. 整合AP與時間系統
 *
 * 必須在01、02、03插件之後載入
 */

(function () {

    "use strict";

    window.GameAffection = {};

    // 三位男主角的代號
    GameAffection.characters = {
        male01: "男主角 1",
        male02: "男主角 2",
        male03: "男主角 3"
    };

    // 互動好感度設定
    // required：解鎖門檻
    // min：最低好感度獎勵
    // max：最高好感度獎勵
    // dailyLimit：每日次數限制
    // 0 代表暫不限制次數

    GameAffection.rules = {

        talk: {
            required: 0,
            min: 3,
            max: 5,
            dailyLimit: 0
        },

        gift: {
            required: 0,
            min: 3,
            max: 3,
            dailyLimit: 0
        },

        favoriteGift: {
            required: 0,
            min: 10,
            max: 15,
            dailyLimit: 0
        },

        blood: {
            required: 20,
            min: 6,
            max: 8,
            dailyLimit: 1
        },

        intimate: {
            required: 50,
            min: 10,
            max: 15,
            dailyLimit: 0
        }

    };

    // 判斷角色是否存在
    GameAffection.isValidCharacter = function (id) {

        return Object.prototype.hasOwnProperty.call(
            GameAffection.characters, id
        );

    };

    // 取得指定角色好感度
    GameAffection.get = function (id) {

        if (!GameAffection.isValidCharacter(id)) {
            return 0;
        }

        return GameCore.state.affection[id];

    };

    // 增加或減少好感度
    GameAffection.add = function (id, amount) {

        if (!GameAffection.isValidCharacter(id) ||
            !Number.isFinite(amount) ||
            GameTime.isFinished()) {
            return false;
        }

        let before = GameAffection.get(id);

        let after = Math.max(
            0,
            Math.min(
                GameCore.config.maxAffection,
                before + amount
            )
        );

        GameCore.state.affection[id] = after;

        // 回傳實際增加的數值
        return after - before;

    };

    // 隨機取得好感度獎勵
    GameAffection.randomReward = function (min, max) {

        return Math.floor(
            Math.random() * (max - min + 1)
        ) + min;

    };

    // 取得當日互動紀錄
    GameAffection.getDailyRecord = function () {

        let state = GameCore.state;

        // 日期改變時，重新建立當日紀錄
        if (!state.dailyInteractions ||
            state.dailyInteractions.day !== state.day) {

            state.dailyInteractions = {
                day: state.day,
                counts: {}
            };

        }

        return state.dailyInteractions.counts;

    };

    // 取得今日互動次數
    GameAffection.getDailyCount = function (
        characterId, actionId
    ) {

        let record = GameAffection.getDailyRecord();

        let key = characterId + "_" + actionId;

        return record[key] || 0;

    };

    // 增加今日互動次數
    GameAffection.recordAction = function (
        characterId, actionId
    ) {

        let record = GameAffection.getDailyRecord();

        let key = characterId + "_" + actionId;

        record[key] = (record[key] || 0) + 1;

    };

    // 檢查互動條件
    GameAffection.checkAction = function (
        characterId, actionId
    ) {

        if (GameTime.isFinished()) {
            return "遊戲期限已結束。";
        }

        if (!GameAffection.isValidCharacter(
            characterId
        )) {
            return "找不到此角色。";
        }

        if (!Object.prototype.hasOwnProperty.call(
            GameAffection.rules, actionId
        )) {
            return "找不到此互動。";
        }

        let rule = GameAffection.rules[actionId];

        // 檢查好感度門檻
        if (GameAffection.get(characterId) <
            rule.required) {

            return "好感度不足，需要達到 " +
                rule.required + " 點。";

        }

        // 檢查每日互動次數
        if (rule.dailyLimit > 0 &&
            GameAffection.getDailyCount(
                characterId, actionId
            ) >= rule.dailyLimit) {

            return "今天已經完成過此互動。";

        }

        // 偏好禮物與普通禮物使用相同AP設定
        let apActionId =
            actionId === "favoriteGift"
                ? "gift"
                : actionId;

        let action = GameAP.actions[apActionId];

        // 檢查AP是否足夠
        if (!GameAP.canSpend(action.cost)) {
            return "體力不足！";
        }

        // 空字串代表通過全部條件
        return "";

    };

    // 執行人物互動
    GameAffection.interact = function (
        characterId, actionId
    ) {

        // 先確認所有互動條件
        let error = GameAffection.checkAction(
            characterId, actionId
        );

        if (error !== "") {
            return error;
        }

        let rule = GameAffection.rules[actionId];

        let apActionId =
            actionId === "favoriteGift"
                ? "gift"
                : actionId;

        // 計算好感度獎勵
        let reward = GameAffection.randomReward(
            rule.min,
            rule.max
        );

        // 增加好感度
        let actualReward = GameAffection.add(
            characterId,
            reward
        );

        // 記錄互動次數
        // 必須在時間推進之前記錄
        GameAffection.recordAction(
            characterId,
            actionId
        );

        // 執行AP消耗與時間推進
        let result = GameAP.performAction(
            apActionId
        );

        let name =
            GameAffection.characters[characterId];

        return name + " 好感度 +" +
            actualReward + "。" + result;

    };

    console.log("Game Affection V0.1 載入成功！");

})();
