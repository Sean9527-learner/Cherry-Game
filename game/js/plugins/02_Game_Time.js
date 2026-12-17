
/*:
 * @plugindesc 日期與時間系統 V0.2
 * @author Developer
 *
 * @help
 * 1. 管理日期、星期及四個時段
 * 2. 控制時間推進
 * 3. 深夜結束時強制睡眠
 * 4. 判斷30天遊戲期限
 *
 * 必須在01_Game_Core.js之後載入
 */

(function () {

    "use strict";

    window.GameTime = {};

    // 星期名稱
    GameTime.weekdays = [
        "星期一",
        "星期二",
        "星期三",
        "星期四",
        "星期五",
        "星期六",
        "星期日"
    ];

    // 取得目前日期
    GameTime.getDay = function () {
        return GameCore.state.day;
    };

    // 取得目前星期
    GameTime.getWeekday = function () {

        let index = (GameCore.state.day - 1) % 7;

        return GameTime.weekdays[index];

    };

    // 取得目前時段
    GameTime.getPeriod = function () {

        return GameCore.config.periods[
            GameCore.state.period
        ];

    };

    // 判斷遊戲期限
    GameTime.isFinished = function () {

        return GameCore.state.day >
            GameCore.config.maxDays;

    };

    // 直接進入隔天上午
    GameTime.nextDay = function () {

        if (GameTime.isFinished()) {
            return false;
        }

        GameCore.state.day += 1;
        GameCore.state.period = 0;

        return true;

    };

    // 推進至下一個時段
    GameTime.nextPeriod = function () {

        if (GameTime.isFinished()) {
            return "finished";
        }

        // 如果目前是深夜
        if (GameCore.state.period === 3) {

            // 強制睡眠
            GameAP.sleep("forced");

            if (GameTime.isFinished()) {
                return "finished";
            }

            return "forcedSleep";

        }

        // 正常推進時段
        GameCore.state.period += 1;

        return "advanced";

    };

    // 取得完整時間文字
    GameTime.getDisplayText = function () {

        if (GameTime.isFinished()) {
            return "遊戲期限結束";
        }

        return "DAY " +
            String(GameTime.getDay()).padStart(2, "0") +
            " | " +
            GameTime.getWeekday() +
            " | " +
            GameTime.getPeriod();

    };

    console.log("Game Time V0.2 載入成功！");

})();
