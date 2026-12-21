/*:
 * @plugindesc 人物與道具互動／特殊事件系統 V1.0
 * @author Developer
 *
 * @help
 * 1. 定義 11 項道具資料（ART-080 ~ ART-090）與拾取／贈送禮物系統
 * 2. 實作 9 個僅觸發一次之特殊事件 CG 條件判定（evt_A_01 ~ evt_C_03）
 * 3. 實作場所專屬可重複互動 move_* 群組（最多支援 3 個位置切換）
 * 4. 全部文案與對白佔位採中性、非限制級之開發灰模標註格式
 *
 * 必須在 01~06 插件之後載入
 */

(function () {
    "use strict";

    var GameInteraction = {};
    window.GameInteraction = GameInteraction;

    // 11 項道具資料庫（對應 ART-080 ~ ART-090）
    GameInteraction.items = {
        item_daily: {
            id: "item_daily",
            name: "生活用品",
            category: "日用品",
            icon: "item_daily.png",
            desc: "古堡中常見的日常器具與備品。"
        },
        item_book: {
            id: "item_book",
            name: "書本",
            category: "書籍",
            icon: "item_book.png",
            desc: "裝幀典雅的古籍文獻，男主 2 的偏好禮物。"
        },
        item_potion: {
            id: "item_potion",
            name: "普通藥水",
            category: "藥水",
            icon: "item_potion.png",
            desc: "調藥室產出的基礎藥劑，男主 2 的偏好禮物。"
        },
        item_dark_potion: {
            id: "item_dark_potion",
            name: "黑暗藥水",
            category: "藥水",
            icon: "item_dark_potion.png",
            desc: "密室中保存的高階藥水，男主 2 的偏好禮物。"
        },
        item_forbidden_book: {
            id: "item_forbidden_book",
            name: "禁書",
            category: "書籍",
            icon: "item_forbidden_book.png",
            desc: "密室書架上的機密典籍，男主 2 的偏好禮物。"
        },
        item_food: {
            id: "item_food",
            name: "食物",
            category: "食物",
            icon: "item_food.png",
            desc: "古堡廚房保存的精緻點心，男主 3 的偏好禮物。"
        },
        item_toy: {
            id: "item_toy",
            name: "玩具",
            category: "玩具",
            icon: "item_toy.png",
            desc: "精巧的手工玩偶與小玩意，男主 3 的偏好禮物。"
        },
        item_rose: {
            id: "item_rose",
            name: "玫瑰花",
            category: "花藝",
            icon: "item_rose.png",
            desc: "庭院盛開的深紅玫瑰，男主 1 的偏好禮物（花園翻牌高分獎勵）。"
        },
        item_cake: {
            id: "item_cake",
            name: "蛋糕",
            category: "食物",
            icon: "item_cake.png",
            desc: "親手烘焙完成的草莓蛋糕，男主 3 的偏好禮物（烤蛋糕高分獎勵）。"
        },
        item_floral_tool: {
            id: "item_floral_tool",
            name: "花藝用品",
            category: "花藝",
            icon: "item_floral_tool.png",
            desc: "修剪玫瑰用的銅製花剪與花器，男主 1 的偏好禮物。"
        },
        item_headphones: {
            id: "item_headphones",
            name: "耳機",
            category: "日用品",
            icon: "item_headphones.png",
            emoji: "🎧",
            consumable: false,
            desc: "男主 1 泡澡與聽音樂時常用的耳罩式耳機，男主 1 的偏好禮物。"
        },
        item_candy: {
            id: "item_candy",
            name: "糖果",
            category: "消耗品／補血",
            icon: "item_candy.png",
            emoji: "🍬",
            consumable: true,
            bloodRestore: 15,
            desc: "微甜的紅莓糖果。在背包點選「使用」立即回復 15 點血量（0 AP、不推進時段、每日無次數上限）。"
        }
    };

    // 告解室商店商品清單（教堂 → 告解室）
    GameInteraction.shopCatalog = [
        { itemId: "item_candy", price: 30, tag: "補血必備" },
        { itemId: "item_rose", price: 50, tag: "男主 1 偏好" },
        { itemId: "item_floral_tool", price: 60, tag: "男主 1 偏好" },
        { itemId: "item_headphones", price: 70, tag: "男主 1 偏好" },
        { itemId: "item_book", price: 50, tag: "男主 2 偏好" },
        { itemId: "item_potion", price: 60, tag: "男主 2 偏好" },
        { itemId: "item_toy", price: 45, tag: "男主 3 偏好" },
        { itemId: "item_cake", price: 50, tag: "男主 3 偏好" }
    ];

    // 9 個優先且僅觸發一次的特殊事件與 CG（ART-091 ~ ART-099）
    GameInteraction.specialEvents = [
        {
            id: "evt_A_01",
            title: "陽台澆玫瑰花",
            charId: "char_A",
            roomId: "balcony",
            requiredAffection: 20,
            cgId: "cg_evt_A_01",
            cgFile: "cg_evt_A_01.png",
            conditionText: "男主 1 好感度 ≥ 20，於陽台遇見男主 1",
            scriptNote: "【事件演出佔位｜evt_A_01】在夜色陽台的玫瑰花架旁與男主 1 展開對話。（正式劇本台詞待填入）"
        },
        {
            id: "evt_A_02",
            title: "花園偶遇",
            charId: "char_A",
            roomId: "garden",
            requiredAffection: 40,
            cgId: "cg_evt_A_02",
            cgFile: "cg_evt_A_02.png",
            conditionText: "男主 1 好感度 ≥ 40，於花園遇見男主 1",
            scriptNote: "【事件演出佔位｜evt_A_02】於月光下的玫瑰花園與男主 1 偶遇，了解他對玫瑰花的執念。（正式劇本台詞待填入）"
        },
        {
            id: "evt_A_03",
            title: "地下堡壘的秘密",
            charId: "char_A",
            roomId: "basement",
            requiredAffection: 60,
            cgId: "cg_evt_A_03",
            cgFile: "cg_evt_A_03.png",
            conditionText: "男主 1 好感度 ≥ 60，進入地下堡壘遇見男主 1",
            scriptNote: "【事件演出佔位｜evt_A_03】解鎖並踏入地下堡壘，發現保存槽與古堡過去的研究真相。（正式劇本台詞待填入）"
        },
        {
            id: "evt_B_01",
            title: "吸血鬼也喝咖啡",
            charId: "char_B",
            roomId: "kitchen",
            requiredAffection: 30,
            cgId: "cg_evt_B_01",
            cgFile: "cg_evt_B_01.png",
            conditionText: "男主 2 好感度 ≥ 30，於廚房遇見男主 2",
            scriptNote: "【事件演出佔位｜evt_B_01】看見男主 2 在廚房專注沖煮黑咖啡的日常反差一面。（正式劇本台詞待填入）"
        },
        {
            id: "evt_B_02",
            title: "科學家的潔癖",
            charId: "char_B",
            roomId: "bathroom",
            requiredAffection: 50,
            cgId: "cg_evt_B_02",
            cgFile: "cg_evt_B_02.png",
            requiredActivity: "瘋狂洗手",
            conditionText: "男主 2 好感度 ≥ 50，於週三／週六下午在浴室遇見正在洗手的男主 2",
            scriptNote: "【事件演出佔位｜evt_B_02】在浴室遇見反覆清潔雙手的男主 2，揭示其研究背後的潔癖傾向。（正式劇本台詞待填入）"
        },
        {
            id: "evt_B_03",
            title: "調藥室密室",
            charId: "char_B",
            roomId: "lab_secret",
            requiredAffection: 70,
            cgId: "cg_evt_B_03",
            cgFile: "cg_evt_B_03.png",
            conditionText: "男主 2 好感度 ≥ 70，進入調藥室密室遇見男主 2",
            scriptNote: "【事件演出佔位｜evt_B_03】受邀進入調藥室密室，見識禁書收藏與秘密研究筆記。（正式劇本台詞待填入）"
        },
        {
            id: "evt_C_01",
            title: "孤單弟弟",
            charId: "char_C",
            roomId: "room_charC",
            requiredAffection: 10,
            cgId: "cg_evt_C_01",
            cgFile: "cg_evt_C_01.png",
            conditionText: "男主 3 好感度 ≥ 10，於男主 3 房間遇見男主 3",
            scriptNote: "【事件演出佔位｜evt_C_01】在充滿玩偶的房間裡與男主 3 深談，察覺他依賴他人的原因。（正式劇本台詞待填入）"
        },
        {
            id: "evt_C_02",
            title: "兔娃娃的忌妒",
            charId: "char_C",
            roomId: "room_charC",
            requiredAffection: 30,
            requiredPeriod: 3,
            cgId: "cg_evt_C_02",
            cgFile: "cg_evt_C_02.png",
            conditionText: "男主 3 好感度 ≥ 30，於深夜在男主 3 房間遇見男主 3",
            scriptNote: "【事件演出佔位｜evt_C_02】深夜於男主 3 房間觸發對話，展現其強烈的獨占欲與醋意。（正式劇本台詞待填入）"
        },
        {
            id: "evt_C_03",
            title: "家裡的秘密",
            charId: "char_C",
            roomId: "bathroom",
            requiredAffection: 50,
            cgId: "cg_evt_C_03",
            cgFile: "cg_evt_C_03.png",
            conditionText: "男主 3 好感度 ≥ 50，於週六上午在浴室遇見男主 3",
            scriptNote: "【事件演出佔位｜evt_C_03】男主 3 鬆口說出古堡中兔娃娃內藏監視器的真相。（正式劇本台詞待填入）"
        }
    ];

    // 可重複觸發的專屬場所互動鍵（每個場景支援最多 3 個位置切換）
    GameInteraction.sceneMoveGroups = [
        {
            groupId: "move_grp_A_01",
            charId: "char_A",
            roomId: "balcony",
            required: 20,
            title: "陽台專屬互動",
            positions: [
                { id: "move_A_01", label: "位置 1｜陽台欄杆側", asset: "move_a_01_base.png", desc: "演出位置佔位（move_A_01）— 陽台夜間／深夜限定場景互動。" }
            ]
        },
        {
            groupId: "move_grp_A_02",
            charId: "char_A",
            roomId: "garden",
            required: 40,
            title: "花園專屬互動",
            positions: [
                { id: "move_A_02_1", label: "位置 1｜玫瑰花圃側", asset: "move_a_02_1_base.png", desc: "演出位置佔位（move_A_02_1）— 花園位置 1 互動槽。" },
                { id: "move_A_02_2", label: "位置 2｜石階花架側", asset: "move_a_02_2_base.png", desc: "演出位置佔位（move_A_02_2）— 花園位置 2 互動槽。" }
            ]
        },
        {
            groupId: "move_grp_A_03",
            charId: "char_A",
            roomId: "basement",
            required: 60,
            title: "地下堡壘專屬互動",
            positions: [
                { id: "move_A_03_1", label: "位置 1｜研究保存槽區", asset: "move_a_03_1_base.png", desc: "演出位置佔位（move_A_03_1）— 地下堡壘位置 1 互動槽。" },
                { id: "move_A_03_2", label: "位置 2｜石質長桌區", asset: "move_a_03_2_base.png", desc: "演出位置佔位（move_A_03_2）— 地下堡壘位置 2 互動槽。" }
            ]
        },
        {
            groupId: "move_grp_B_01",
            charId: "char_B",
            roomId: "kitchen",
            required: 30,
            title: "廚房專屬互動",
            positions: [
                { id: "move_B_01", label: "位置 1｜中島檯面區", asset: "move_b_01_base.png", desc: "演出位置佔位（move_B_01）— 廚房咖啡檯面互動槽。" }
            ]
        },
        {
            groupId: "move_grp_B_02",
            charId: "char_B",
            roomId: "bathroom",
            required: 50,
            title: "浴室專屬互動",
            positions: [
                { id: "move_B_02_1", label: "位置 1｜盥洗鏡台側", asset: "move_b_02_1_base.png", desc: "演出位置佔位（move_B_02_1）— 浴室位置 1 互動槽。" },
                { id: "move_B_02_2", label: "位置 2｜大理石浴缸側", asset: "move_b_02_2_base.png", desc: "演出位置佔位（move_B_02_2）— 浴室位置 2 互動槽。" }
            ]
        },
        {
            groupId: "move_grp_B_03",
            charId: "char_B",
            roomId: "lab_secret",
            required: 70,
            title: "密室專屬互動",
            positions: [
                { id: "move_B_03_1", label: "位置 1｜研究實驗桌側", asset: "move_b_03_1_base.png", desc: "演出位置佔位（move_B_03_1）— 調藥室密室位置 1 互動槽。" },
                { id: "move_B_03_2", label: "位置 2｜機密標本櫃側", asset: "move_b_03_2_base.png", desc: "演出位置佔位（move_B_03_2）— 調藥室密室位置 2 互動槽。" }
            ]
        },
        {
            groupId: "move_grp_C_01",
            charId: "char_C",
            roomId: "room_charC",
            required: 10,
            title: "臥室日常互動",
            positions: [
                { id: "move_C_01", label: "位置 1｜玩偶床邊區", asset: "move_c_01_base.png", desc: "演出位置佔位（move_C_01）— 男主 3 房間玩偶互動槽。" }
            ]
        },
        {
            groupId: "move_grp_C_02",
            charId: "char_C",
            roomId: "room_charC",
            required: 30,
            requiredPeriod: 3,
            title: "深夜兔娃娃互動",
            positions: [
                { id: "move_C_02_1", label: "位置 1｜展示櫃一側", asset: "move_c_02_1_base.png", desc: "演出位置佔位（move_C_02_1）— 深夜臥室位置 1 互動槽。" },
                { id: "move_C_02_2", label: "位置 2｜地毯軟墊區", asset: "move_c_02_2_base.png", desc: "演出位置佔位（move_C_02_2）— 深夜臥室位置 2 互動槽。" }
            ]
        },
        {
            groupId: "move_grp_C_03",
            charId: "char_C",
            roomId: "bathroom",
            required: 50,
            requiredWeekdayCode: "Sat",
            requiredPeriod: 0,
            title: "家裡的秘密互動",
            positions: [
                { id: "move_C_03", label: "位置 1｜浴室門邊區", asset: "move_c_03_base.png", desc: "演出位置佔位（move_C_03）— 週六上午浴室秘密對話互動槽。" }
            ]
        }
    ];

    // 中性灰模對話對白佔位庫
    GameInteraction.dialogueBank = {
        char_A: {
            talk: [
                "「夜晚的玫瑰需要細心照料……別站太遠，靠近一點。」（日常對話佔位）",
                "「古堡二樓很安靜，偶爾聽點音樂也不錯。妳今天做了什麼？」（日常對話佔位）",
                "「只要待在我的視線範圍內，這座城堡對妳就是安全的。」（日常對話佔位）"
            ],
            giftFav: "「這正是我慣用的款式……妳很細心，謝謝。」（偏好禮物反應佔位）",
            giftNormal: "「給我的？那就先收下了。」（普通禮物反應佔位）",
            blood: "「……味道很穩定。合作關係今天也順利維持了。」（獻血互動佔位｜move_A_04）",
            intimate: "「既然主動留下了，就陪我待到下個時段吧。」（親密互動佔位｜move_A_05）",
            intimateAdv: "「已經到這個程度了，妳應該也明白城堡的規則。」（進階親密互動佔位｜move_A_06）"
        },
        char_B: {
            talk: [
                "「藥水的比例不容許一毫誤差。找我有什麼事嗎？」（日常對話佔位）",
                "「剛煮好的無糖黑咖啡……雖然對我們而言只是提神習慣。」（日常對話佔位）",
                "「如果對研究內容感興趣，先將基礎門檻的筆記看完再說。」（日常對話佔位）"
            ],
            giftFav: "「罕見的參考資料與素材……對我的研究非常有幫助。」（偏好禮物反應佔位）",
            giftNormal: "「日用品嗎？我會放置到適當的分類架上。」（普通禮物反應佔位）",
            blood: "「採樣完成，數值紀錄已更新至實驗日誌。」（獻血互動佔位｜move_B_04）",
            intimate: "「這個反應率超出原本的推算……看來需要更多近距離觀察。」（親密互動佔位｜move_B_05）",
            intimateAdv: "「從實驗轉為專屬契約——現在已經沒有退出的選項了。」（進階親密互動佔位｜move_B_06）"
        },
        char_C: {
            talk: [
                "「妳終於來找我了！兔娃娃剛剛還在問妳去哪裡呢。」（日常對話佔位）",
                "「今天也有乖乖待在城堡裡對吧？不要太常去其他房間喔。」（日常對話佔位）",
                "「下次如果有烤好的蛋糕，第一個要分給我吃！」（日常對話佔位）"
            ],
            giftFav: "「哇、這是我最喜歡的東西！妳果然對我最好了！」（偏好禮物反應佔位）",
            giftNormal: "「謝謝姊姊的禮物！只要是妳送的我都會收好。」（普通禮物反應佔位）",
            blood: "「只有我才能每天分到這份特別照顧，對不對？」（獻血互動佔位｜move_C_04）",
            intimate: "「不准再去看別人，這個時段只能屬於我喔。」（親密互動佔位｜move_C_05）",
            intimateAdv: "「城堡裡的每隻娃娃都在看著呢……現在我們更密不可分了。」（進階親密互動佔位｜move_C_06）"
        }
    };

    GameInteraction.getItem = function (itemId) {
        return GameInteraction.items[itemId] || null;
    };

    GameInteraction.getAllItems = function () {
        return Object.keys(GameInteraction.items).map(function (id) {
            return GameInteraction.items[id];
        });
    };

    // 撿取當前房間內道具（0 AP）
    GameInteraction.pickupItem = function (roomId, slotKey, itemId) {
        if (GameTime.isFinished()) {
            return { ok: false, message: "遊戲期限已結束。" };
        }
        var rid = GameCore.normalizeRoomId(roomId || GameRoom.getCurrentId());
        var item = GameInteraction.getItem(itemId);
        if (!item) {
            return { ok: false, message: "找不到該道具資料。" };
        }

        var day = GameCore.state.day;
        if (!GameCore.state.dailyRoomPickups || GameCore.state.dailyRoomPickups.day !== day) {
            GameCore.state.dailyRoomPickups = { day: day, picked: {} };
        }
        if (GameCore.state.dailyRoomPickups.picked[slotKey]) {
            return { ok: false, message: "此道具今天已經撿取過了。" };
        }

        GameCore.state.dailyRoomPickups.picked[slotKey] = true;
        GameCore.addItem(itemId, 1);

        var msg = "獲得「" + item.name + "」× 1（已放入背包）。";
        GameCore.addLog(msg);
        return { ok: true, item: item, message: msg };
    };

    // 使用背包消耗品（例如糖果補血：0 AP、不推進時段、每日無上限）
    GameInteraction.useItem = function (itemId) {
        if (GameTime.isFinished()) {
            return { ok: false, message: "遊戲期限已結束。" };
        }
        var item = GameInteraction.getItem(itemId);
        if (!item) {
            return { ok: false, message: "找不到此道具。" };
        }
        if (!item.consumable) {
            return { ok: false, message: "「" + item.name + "」不是消耗品，僅可檢視說明或作為禮物贈送。" };
        }
        if (GameCore.getItemCount(itemId) <= 0) {
            return { ok: false, message: "背包中沒有「" + item.name + "」。" };
        }
        if (item.bloodRestore && GameAP.getBlood() >= GameAP.getMaxBlood()) {
            return { ok: false, message: "目前血量已滿（" + GameAP.getBloodDisplayText() + "），暫不需食用。" };
        }

        GameCore.removeItem(itemId, 1);
        var restored = item.bloodRestore ? GameAP.recoverBlood(item.bloodRestore) : 0;
        if (itemId === "item_candy") {
            GameCore.state.stats.candiesEaten = (GameCore.state.stats.candiesEaten || 0) + 1;
        }

        var msg = "食用「" + item.name + "」，血量回復 +" + restored + "（目前 " + GameAP.getBloodDisplayText() + "）。";
        GameCore.addLog(msg);
        return { ok: true, item: item, restored: restored, bloodNow: GameAP.getBlood(), message: msg };
    };

    // 於教堂告解室購買道具
    GameInteraction.buyItem = function (itemId) {
        if (GameTime.isFinished()) {
            return { ok: false, message: "遊戲期限已結束。" };
        }
        var entry = null;
        for (var i = 0; i < GameInteraction.shopCatalog.length; i++) {
            if (GameInteraction.shopCatalog[i].itemId === itemId) {
                entry = GameInteraction.shopCatalog[i];
                break;
            }
        }
        if (!entry) {
            return { ok: false, message: "商店未販售此商品。" };
        }
        var item = GameInteraction.getItem(itemId);
        if (!GameCore.spendGold(entry.price)) {
            return { ok: false, message: "金幣不足！（需要 " + entry.price + " G，目前 " + GameCore.getGold() + " G）" };
        }
        GameCore.addItem(itemId, 1);
        var msg = "於告解室購買「" + item.name + "」× 1（花費 " + entry.price + " G，餘額 " + GameCore.getGold() + " G）。";
        GameCore.addLog(msg);
        return { ok: true, item: item, price: entry.price, goldLeft: GameCore.getGold(), message: msg };
    };

    // 贈送禮物（會先檢查條件與每日總送禮上限再扣除道具）
    GameInteraction.giveGift = function (charId, itemId) {
        var cid = GameCore.normalizeCharId(charId);
        var item = GameInteraction.getItem(itemId);
        if (!item) {
            return { ok: false, message: "找不到指定道具。" };
        }
        if (GameCore.getItemCount(itemId) <= 0) {
            return { ok: false, message: "背包中沒有「" + item.name + "」。" };
        }

        var isFav = GameAffection.isFavoriteItem(cid, itemId);
        var actionId = isFav ? "favoriteGift" : "gift";
        var preCheck = GameAffection.checkAction(cid, actionId);
        if (preCheck !== "") {
            return { ok: false, message: preCheck };
        }

        GameCore.removeItem(itemId, 1);
        var res = GameAffection.interactDetailed(cid, actionId);
        var bank = GameInteraction.dialogueBank[cid];
        var dialogue = isFav ? bank.giftFav : bank.giftNormal;
        var expression = isFav ? "smile" : "base";
        var triggeredEvent = GameInteraction.checkAutoEvents(GameRoom.getCurrentId());

        return {
            ok: res.ok,
            isFavorite: isFav,
            item: item,
            reward: res.reward,
            expression: expression,
            dialogue: dialogue,
            message: "贈送「" + item.name + "」" + (isFav ? "（偏好禮物！）" : "") + "：" + res.message,
            triggeredEvent: triggeredEvent
        };
    };

    // 執行一般人物互動（聊天／獻血／親密／進階親密）
    GameInteraction.performCharacterAction = function (charId, actionId) {
        var cid = GameCore.normalizeCharId(charId);
        var res = GameAffection.interactDetailed(cid, actionId);
        if (!res.ok) {
            return {
                ok: false,
                fainted: false,
                expression: "upset",
                dialogue: "（條件尚未滿足或體力不足：" + res.message + "）",
                message: res.message,
                triggeredEvent: null
            };
        }

        var bank = GameInteraction.dialogueBank[cid] || {};
        var dialogue = "";
        if (actionId === "talk") {
            var list = bank.talk || ["（日常對話佔位）"];
            dialogue = list[Math.floor(Math.random() * list.length)];
        } else {
            dialogue = bank[actionId] || "（互動演出佔位）";
        }

        var expression = actionId === "talk" ? "base" : "smile";
        var triggeredEvent = res.fainted ? null : GameInteraction.checkAutoEvents(GameRoom.getCurrentId());

        return {
            ok: true,
            charId: cid,
            actionId: actionId,
            reward: res.reward,
            loyaltyGain: res.loyaltyGain || 0,
            bloodCost: res.bloodCost || 0,
            fainted: Boolean(res.fainted),
            moveId: res.moveId,
            expression: expression,
            dialogue: dialogue,
            message: res.message,
            triggeredEvent: triggeredEvent
        };
    };

    // 檢查並觸發符合條件的特殊一次性事件（evt_*）
    GameInteraction.checkAutoEvents = function (roomId) {
        if (GameTime.isFinished()) {
            return null;
        }
        var rid = GameCore.normalizeRoomId(roomId || GameRoom.getCurrentId());
        var charsHere = GameSchedule.getCharactersInRoom(rid);
        var unlocked = GameCore.state.unlockedEvents || [];

        for (var i = 0; i < GameInteraction.specialEvents.length; i++) {
            var evt = GameInteraction.specialEvents[i];
            if (unlocked.indexOf(evt.id) !== -1) {
                continue;
            }
            if (evt.roomId !== rid) {
                continue;
            }
            if (GameAffection.get(evt.charId) < evt.requiredAffection) {
                continue;
            }
            if (evt.requiredPeriod !== undefined && GameTime.getPeriodIndex() !== evt.requiredPeriod) {
                continue;
            }

            var present = null;
            for (var j = 0; j < charsHere.length; j++) {
                if (charsHere[j].charId === evt.charId) {
                    present = charsHere[j];
                    break;
                }
            }
            if (!present) {
                continue;
            }
            if (evt.requiredActivity && present.activity !== evt.requiredActivity) {
                continue;
            }

            // 觸發並標記為已解鎖
            GameCore.state.unlockedEvents.push(evt.id);
            if (window.GameGallery && typeof GameGallery.unlock === "function") {
                GameGallery.unlock(evt.cgId);
            }
            GameCore.addLog("觸發特殊事件【" + evt.title + "】（" + evt.id + "）。");
            GameCore.emit("eventTriggered", evt);
            return evt;
        }

        return null;
    };

    // 取得指定角色與房間目前已解鎖的可重複場景互動鍵（move_*）
    GameInteraction.getAvailableSceneMoves = function (charId, roomId) {
        var cid = GameCore.normalizeCharId(charId);
        var rid = GameCore.normalizeRoomId(roomId || GameRoom.getCurrentId());
        var aff = GameAffection.get(cid);
        var period = GameTime.getPeriodIndex();
        var wCode = GameTime.getWeekdayCode();

        return GameInteraction.sceneMoveGroups.filter(function (grp) {
            if (grp.charId !== cid || grp.roomId !== rid) {
                return false;
            }
            if (aff < grp.required) {
                return false;
            }
            if (grp.requiredPeriod !== undefined && period !== grp.requiredPeriod) {
                return false;
            }
            if (grp.requiredWeekdayCode && wCode !== grp.requiredWeekdayCode) {
                return false;
            }
            return true;
        });
    };

    // 執行專屬場所位置互動（消耗 30 AP、推進時段、+10~15 好感度、解鎖該位置 move_* 圖鑑）
    GameInteraction.performSceneMove = function (groupId, positionIndex) {
        if (GameTime.isFinished()) {
            return { ok: false, message: "遊戲期限已結束。" };
        }
        var grp = null;
        for (var i = 0; i < GameInteraction.sceneMoveGroups.length; i++) {
            if (GameInteraction.sceneMoveGroups[i].groupId === groupId) {
                grp = GameInteraction.sceneMoveGroups[i];
                break;
            }
        }
        if (!grp) {
            return { ok: false, message: "找不到指定的場景互動。" };
        }
        if (GameAffection.get(grp.charId) < grp.required) {
            return { ok: false, message: "好感度不足（需要 " + grp.required + "）。" };
        }
        if (!GameAP.canSpend(GameAP.actions.sceneMove.cost)) {
            return { ok: false, message: "體力不足！（需要 30 AP）" };
        }

        var posIdx = Math.max(0, Math.min(grp.positions.length - 1, positionIndex || 0));
        var pos = grp.positions[posIdx];

        var reward = GameAffection.randomReward(10, 15);
        var addRes = GameAffection.addDetailed(grp.charId, reward);
        if (window.GameGallery && typeof GameGallery.unlock === "function") {
            GameGallery.unlock(pos.id);
        }

        var apMsg = GameAP.performAction("sceneMove");
        var charData = GameAffection.getCharData(grp.charId);
        var lockNotice = (addRes.wasCapped || GameAffection.isStageLocked(grp.charId))
            ? "（已達階段上限 " + addRes.cap + "，請完成【" + charData.breakthroughName + "】突破上限）"
            : "";

        return {
            ok: true,
            group: grp,
            position: pos,
            reward: addRes.delta,
            message: grp.title + "【" + pos.label + "】完成，" + charData.name + " 好感度 +" + addRes.delta + "。" + apMsg + lockNotice
        };
    };

    console.log("Game Interaction V1.0 載入成功！");
})();
