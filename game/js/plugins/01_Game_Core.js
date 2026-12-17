
/*:
 * @plugindesc 共用核心功能 V0.1
 * @author Developer
 *
 * @help
 * 1. 遊戲初始化
 * 2. 管理共用遊戲資料
 * 3. 提供各插件共用功能
 */

(function () {

    "use strict";

    // 建立共用遊戲物件
    window.GameCore = {};

    // 遊戲版本
    GameCore.version = "0.0.1";

    // 遊戲基本設定
    GameCore.config = {

        // 遊戲畫面解析度
        width: 1280,
        height: 720,

        // 遊戲天數上限
        maxDays: 30,

        // 體力上限
        maxAP: 100,

        // 好感度上限
        maxAffection: 100,

        // 每日四個時段
        periods: [
            "上午",
            "下午",
            "夜晚",
            "深夜"
        ]

    };

    // 建立初始遊戲資料
    GameCore.createState = function () {

        return {

            // 日期
            day: 1,

            // 時段
            period: 0,

            // 初始體力
            ap: 100,

            // 初始房間（暫定識別名稱）
            room: "bedroom",

            // 三位男主角的好感度
            affection: {
                male01: 0,
                male02: 0,
                male03: 0
            },

            // 背包
            inventory: [],

            // 已解鎖事件
            unlockedEvents: [],

            // 已解鎖CG
            unlockedCG: []

        };

    };

    // 初始化遊戲資料
    GameCore.state = GameCore.createState();

    // 重設遊戲資料
    GameCore.reset = function () {

        GameCore.state = GameCore.createState();

    };

    // 取得目前遊戲時段
    GameCore.getPeriodName = function () {

        return GameCore.config.periods[
            GameCore.state.period
        ];

    };

    // 顯示啟動訊息
    console.log("Game Core 載入成功！");
    console.log(GameCore.state);

})();
