/*:
 * @plugindesc CG 與演出插槽圖鑑系統 V1.0
 * @author Developer
 *
 * @help
 * 1. 註冊 9 張特殊事件 CG（ART-091 ~ ART-099）與 18 個場景演出插槽（ART-126 ~ ART-148）
 * 2. 支援跨存檔永久解鎖（同步保存於 localStorage 與 GameCore.state.unlockedCG）
 *
 * 必須在 01~07 插件之後載入
 */

(function () {
    "use strict";

    var STORAGE_KEY = "vampire_castle_gallery_v1";
    var GameGallery = {};
    window.GameGallery = GameGallery;

    GameGallery.entries = [
        // 9 張特殊事件 CG
        { id: "cg_evt_A_01", category: "event", charId: "char_A", title: "陽台澆玫瑰花", file: "cg_evt_A_01.png", hint: "男主 1 好感 ≥ 20，於陽台遇見男主 1" },
        { id: "cg_evt_A_02", category: "event", charId: "char_A", title: "花園偶遇", file: "cg_evt_A_02.png", hint: "男主 1 好感 ≥ 40，於花園遇見男主 1" },
        { id: "cg_evt_A_03", category: "event", charId: "char_A", title: "地下堡壘的秘密", file: "cg_evt_A_03.png", hint: "男主 1 好感 ≥ 60，進入地下堡壘遇見男主 1" },
        { id: "cg_evt_B_01", category: "event", charId: "char_B", title: "吸血鬼也喝咖啡", file: "cg_evt_B_01.png", hint: "男主 2 好感 ≥ 30，於廚房遇見男主 2" },
        { id: "cg_evt_B_02", category: "event", charId: "char_B", title: "科學家的潔癖", file: "cg_evt_B_02.png", hint: "男主 2 好感 ≥ 50，週三／六下午浴室遇見男主 2" },
        { id: "cg_evt_B_03", category: "event", charId: "char_B", title: "調藥室密室", file: "cg_evt_B_03.png", hint: "男主 2 好感 ≥ 70，進入調藥室密室遇見男主 2" },
        { id: "cg_evt_C_01", category: "event", charId: "char_C", title: "孤單弟弟", file: "cg_evt_C_01.png", hint: "男主 3 好感 ≥ 10，於男主 3 房間遇見男主 3" },
        { id: "cg_evt_C_02", category: "event", charId: "char_C", title: "兔娃娃的忌妒", file: "cg_evt_C_02.png", hint: "男主 3 好感 ≥ 30，深夜於男主 3 房間遇見男主 3" },
        { id: "cg_evt_C_03", category: "event", charId: "char_C", title: "家裡的秘密", file: "cg_evt_C_03.png", hint: "男主 3 好感 ≥ 50，週六上午浴室遇見男主 3" },

        // 18 個場景／互動演出預留插槽（ART-126 ~ ART-148）
        { id: "move_A_01", category: "move", charId: "char_A", title: "男主 1｜陽台演出", file: "move_a_01_base.png", hint: "解鎖陽台專屬互動（好感 ≥ 20）" },
        { id: "move_A_02_1", category: "move", charId: "char_A", title: "男主 1｜花園位置 1", file: "move_a_02_1_base.png", hint: "花園專屬互動位置 1（好感 ≥ 40）" },
        { id: "move_A_02_2", category: "move", charId: "char_A", title: "男主 1｜花園位置 2", file: "move_a_02_2_base.png", hint: "花園專屬互動位置 2（好感 ≥ 40）" },
        { id: "move_A_03_1", category: "move", charId: "char_A", title: "男主 1｜地下堡壘位置 1", file: "move_a_03_1_base.png", hint: "地下堡壘互動位置 1（好感 ≥ 60）" },
        { id: "move_A_03_2", category: "move", charId: "char_A", title: "男主 1｜地下堡壘位置 2", file: "move_a_03_2_base.png", hint: "地下堡壘互動位置 2（好感 ≥ 60）" },
        { id: "move_A_04", category: "move", charId: "char_A", title: "男主 1｜日常獻血", file: "move_a_04_base.png", hint: "對男主 1 執行獻血互動（好感 ≥ 5）" },
        { id: "move_A_05", category: "move", charId: "char_A", title: "男主 1｜親密互動", file: "move_a_05_base.png", hint: "對男主 1 執行親密互動（好感 ≥ 20）" },
        { id: "move_A_06", category: "move", charId: "char_A", title: "男主 1｜進階親密互動", file: "move_a_06_base.png", hint: "對男主 1 執行進階親密互動（好感 ≥ 40）" },

        { id: "move_B_01", category: "move", charId: "char_B", title: "男主 2｜廚房演出", file: "move_b_01_base.png", hint: "廚房專屬互動（好感 ≥ 30）" },
        { id: "move_B_02_1", category: "move", charId: "char_B", title: "男主 2｜浴室位置 1", file: "move_b_02_1_base.png", hint: "浴室專屬互動位置 1（好感 ≥ 50）" },
        { id: "move_B_02_2", category: "move", charId: "char_B", title: "男主 2｜浴室位置 2", file: "move_b_02_2_base.png", hint: "浴室專屬互動位置 2（好感 ≥ 50）" },
        { id: "move_B_03_1", category: "move", charId: "char_B", title: "男主 2｜密室位置 1", file: "move_b_03_1_base.png", hint: "調藥室密室互動位置 1（好感 ≥ 70）" },
        { id: "move_B_03_2", category: "move", charId: "char_B", title: "男主 2｜密室位置 2", file: "move_b_03_2_base.png", hint: "調藥室密室互動位置 2（好感 ≥ 70）" },
        { id: "move_B_04", category: "move", charId: "char_B", title: "男主 2｜日常獻血", file: "move_b_04_base.png", hint: "對男主 2 執行獻血互動（好感 ≥ 5）" },
        { id: "move_B_05", category: "move", charId: "char_B", title: "男主 2｜親密互動", file: "move_b_05_base.png", hint: "對男主 2 執行親密互動（好感 ≥ 30）" },
        { id: "move_B_06", category: "move", charId: "char_B", title: "男主 2｜進階親密互動", file: "move_b_06_base.png", hint: "對男主 2 執行進階親密互動（好感 ≥ 50）" },

        { id: "move_C_01", category: "move", charId: "char_C", title: "男主 3｜臥室日常互動", file: "move_c_01_base.png", hint: "男主 3 房間專屬互動（好感 ≥ 10）" },
        { id: "move_C_02_1", category: "move", charId: "char_C", title: "男主 3｜深夜房間位置 1", file: "move_c_02_1_base.png", hint: "深夜男主 3 房間互動位置 1（好感 ≥ 30）" },
        { id: "move_C_02_2", category: "move", charId: "char_C", title: "男主 3｜深夜房間位置 2", file: "move_c_02_2_base.png", hint: "深夜男主 3 房間互動位置 2（好感 ≥ 30）" },
        { id: "move_C_03", category: "move", charId: "char_C", title: "男主 3｜浴室秘密互動", file: "move_c_03_base.png", hint: "週六上午浴室專屬互動（好感 ≥ 50）" },
        { id: "move_C_04", category: "move", charId: "char_C", title: "男主 3｜日常獻血", file: "move_c_04_base.png", hint: "對男主 3 執行獻血互動（好感 ≥ 5）" },
        { id: "move_C_05", category: "move", charId: "char_C", title: "男主 3｜親密互動", file: "move_c_05_base.png", hint: "對男主 3 執行親密互動（好感 ≥ 10）" },
        { id: "move_C_06", category: "move", charId: "char_C", title: "男主 3｜進階親密互動", file: "move_c_06_base.png", hint: "對男主 3 執行進階親密互動（好感 ≥ 30）" }
    ];

    function readGlobalSet() {
        try {
            if (typeof localStorage === "undefined") {
                return [];
            }
            var raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return [];
            }
            var parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return [];
        }
    }

    function writeGlobalSet(arr) {
        try {
            if (typeof localStorage !== "undefined") {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
            }
        } catch (err) {
            // 忽略瀏覽器隱私模式配額例外
        }
    }

    GameGallery.unlock = function (cgId) {
        if (!cgId) {
            return false;
        }
        if (GameCore.state.unlockedCG.indexOf(cgId) === -1) {
            GameCore.state.unlockedCG.push(cgId);
        }
        var globalList = readGlobalSet();
        if (globalList.indexOf(cgId) === -1) {
            globalList.push(cgId);
            writeGlobalSet(globalList);
        }
        GameCore.emit("galleryUnlocked", { id: cgId });
        return true;
    };

    GameGallery.isUnlocked = function (cgId) {
        if (GameCore.state.unlockedCG.indexOf(cgId) !== -1) {
            return true;
        }
        return readGlobalSet().indexOf(cgId) !== -1;
    };

    GameGallery.getAll = function (filterCategory) {
        return GameGallery.entries
            .filter(function (entry) {
                return !filterCategory || entry.category === filterCategory;
            })
            .map(function (entry) {
                return Object.assign({}, entry, {
                    unlocked: GameGallery.isUnlocked(entry.id)
                });
            });
    };

    GameGallery.getProgress = function () {
        var all = GameGallery.getAll();
        var unlockedCount = all.filter(function (e) { return e.unlocked; }).length;
        return {
            unlocked: unlockedCount,
            total: all.length,
            percent: all.length > 0 ? Math.round((unlockedCount / all.length) * 100) : 0
        };
    };

    console.log("Game Gallery V1.0 載入成功！共註冊 " + GameGallery.entries.length + " 個圖鑑插槽。");
})();