/*:
 * @plugindesc 日期與時間系統 V1.0
 * @author Developer
 *
 * @help
 * 1. 管理日期、星期（Mon-Sun 循環）及四個時段（上午／下午／夜晚／深夜）
 * 2. 控制時間推進並觸發對應日／時段事件
 * 3. 深夜結束時執行強制睡眠
 * 4. 判斷 30 天遊戲期限
 *
 * 必須在 01_Game_Core.js 之後載入
 */

(function () {
    "use strict";

    var GameTime = {};
    window.GameTime = GameTime;

    GameTime.weekdays = [
        "星期一",
        "星期二",
        "星期三",
        "星期四",
        "星期五",
        "星期六",
        "星期日"
    ];

    GameTime.weekdayCodes = [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat",
        "Sun"
    ];

    GameTime.getDay = function () {
        return GameCore.state.day;
    };

    GameTime.getWeekdayIndex = function () {
        return (GameCore.state.day - 1) % 7;
    };

    GameTime.getWeekday = function () {
        return GameTime.weekdays[GameTime.getWeekdayIndex()];
    };

    GameTime.getWeekdayCode = function () {
        return GameTime.weekdayCodes[GameTime.getWeekdayIndex()];
    };

    GameTime.getPeriodIndex = function () {
        return GameCore.state.period;
    };

    GameTime.getPeriod = function () {
        return GameCore.config.periods[GameCore.state.period];
    };

    GameTime.getPeriodKey = function () {
        return GameCore.config.periodKeys[GameCore.state.period];
    };

    GameTime.getPeriodTimeRange = function () {
        return GameCore.config.periodTimeRanges[GameCore.state.period];
    };

    GameTime.isFinished = function () {
        return GameCore.state.day > GameCore.config.maxDays;
    };

    // 直接進入隔天上午並重置每日採集／互動計數紀錄
    GameTime.nextDay = function () {
        if (GameTime.isFinished()) {
            return false;
        }

        GameCore.state.day += 1;
        GameCore.state.period = 0;
        GameCore.state.dailyRoomPickups = {
            day: GameCore.state.day,
            picked: {}
        };
        GameCore.state.dailyInteractions = {
            day: GameCore.state.day,
            counts: {}
        };

        GameCore.emit("dayChanged", {
            day: GameCore.state.day,
            finished: GameTime.isFinished()
        });
        GameCore.emit("stateChanged", { reason: "nextDay" });

        return true;
    };

    // 推進至下一個時段
    GameTime.nextPeriod = function () {
        if (GameTime.isFinished()) {
            return "finished";
        }

        // 目前為深夜（3）時推進會觸發強制睡眠
        if (GameCore.state.period === 3) {
            if (window.GameAP && typeof GameAP.sleep === "function") {
                GameAP.sleep("forced");
            } else {
                GameTime.nextDay();
            }

            if (GameTime.isFinished()) {
                return "finished";
            }
            return "forcedSleep";
        }

        GameCore.state.period += 1;
        GameCore.emit("periodChanged", {
            day: GameCore.state.day,
            period: GameCore.state.period
        });
        GameCore.emit("stateChanged", { reason: "nextPeriod" });

        return "advanced";
    };

    // 取得完整時間顯示文字
    GameTime.getDisplayText = function () {
        if (GameTime.isFinished()) {
            return "遊戲期限結束";
        }

        return (
            "DAY " +
            String(GameTime.getDay()).padStart(2, "0") +
            " | " +
            GameTime.getWeekday() +
            " | " +
            GameTime.getPeriod()
        );
    };

    console.log("Game Time V1.0 載入成功！");
})();
