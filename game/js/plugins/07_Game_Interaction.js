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
        },
        item_steak: {
            id: "item_steak",
            name: "補血牛排",
            category: "消耗品／補血",
            icon: "item_steak.png",
            emoji: "🥩",
            consumable: true,
            bloodRestore: 35,
            desc: "依古堡食譜於廚房烹調的紅酒牛排。食用可立即回復 35 點血量（0 AP、不推進時段）。"
        },
        item_sponge: {
            id: "item_sponge",
            name: "菜瓜布",
            category: "解謎道具",
            icon: "item_sponge.png",
            emoji: "🧽",
            puzzleItem: true,
            desc: "在浴室洗手台櫃子找到的粗布菜瓜布，似乎可用來擦拭 2F 長廊沾滿灰塵的陳年盔甲。"
        },
        item_herb: {
            id: "item_herb",
            name: "驅鬼藥草",
            category: "解謎道具",
            icon: "item_herb.png",
            emoji: "🌿",
            puzzleItem: true,
            desc: "懸掛在廚房牆上的乾燥藥草，散發微苦清香，是調藥室秘方缺少的素材之一。"
        },
        item_recipe: {
            id: "item_recipe",
            name: "古舊食譜",
            category: "解謎道具",
            icon: "item_recipe.png",
            emoji: "📜",
            puzzleItem: true,
            desc: "夾在男主 2 房書堆中的料理手稿，記錄著補血牛排的做法，可於廚房料理鍋使用。"
        },
        item_butterfly: {
            id: "item_butterfly",
            name: "死掉的蝴蝶",
            category: "解謎道具",
            icon: "item_butterfly.png",
            emoji: "🦋",
            puzzleItem: true,
            desc: "夜晚於陽台花叢間發現的黑色乾燥蝴蝶標本，是調藥室秘方缺少的素材之一。"
        },
        item_key: {
            id: "item_key",
            name: "古堡鑰匙",
            category: "解謎道具",
            icon: "item_key.png",
            emoji: "🗝️",
            puzzleItem: true,
            desc: "3F 閣樓寶箱中取得的銅製鑰匙，似乎能打開地下堡壘裡上鎖的木箱。"
        },
        item_cross: {
            id: "item_cross",
            name: "十字架項鍊",
            category: "解謎道具",
            icon: "item_cross.png",
            emoji: "✝️",
            puzzleItem: true,
            desc: "在教堂講台拾獲的銀製十字架，可於 2F 樓梯口水晶球前驗證身分。"
        },
        item_slime_liquid: {
            id: "item_slime_liquid",
            name: "黏呼呼的液體",
            category: "解謎道具",
            icon: "item_slime_liquid.png",
            emoji: "🧪",
            puzzleItem: true,
            desc: "從地下堡壘木箱旁收集到的綠色黏稠液體，是調藥室秘方缺少的最後一項素材。"
        },
        item_sword: {
            id: "item_sword",
            name: "長劍",
            category: "解謎道具",
            icon: "item_sword.png",
            emoji: "⚔️",
            puzzleItem: true,
            desc: "擦拭 2F 長廊陳年盔甲後獲得的沉重古劍，似乎能在調藥室密室派上用場。"
        },
        item_holy_water: {
            id: "item_holy_water",
            name: "聖水",
            category: "解謎道具",
            icon: "item_holy_water.png",
            emoji: "💧",
            puzzleItem: true,
            desc: "用古堡鑰匙打開地下堡壘木箱獲得的澄澈液體，教堂講台似乎正需要這份神聖飲品。"
        },
        item_coin_pouch: {
            id: "item_coin_pouch",
            name: "遺落金幣袋",
            category: "每日驚喜",
            icon: "ui_coin.png",
            emoji: "💰",
            goldReward: 15,
            desc: "在古堡角落拾獲的小錢袋，拾取後直接獲得 15 G，可於教堂告解室商店消費。"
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

    // 感情階段語氣定義（冷淡戒備 -> 破冰熟悉 -> 親近信任 -> 深度依戀）
    GameInteraction.toneTiers = {
        cold: { id: "cold", label: "冷淡戒備", min: 0, max: 19 },
        warming: { id: "warming", label: "初步破冰", min: 20, max: 44 },
        close: { id: "close", label: "親近信任", min: 45, max: 69 },
        devoted: { id: "devoted", label: "深度依戀", min: 70, max: 100 }
    };

    GameInteraction.getToneTier = function (charId) {
        var cid = GameCore.normalizeCharId(charId);
        var aff = GameAffection.get(cid);
        if (aff < 20) return GameInteraction.toneTiers.cold;
        if (aff < 45) return GameInteraction.toneTiers.warming;
        if (aff < 70) return GameInteraction.toneTiers.close;
        return GameInteraction.toneTiers.devoted;
    };

    function pickRandom(list, fallback) {
        if (!list || list.length === 0) return fallback || "";
        return list[Math.floor(Math.random() * list.length)];
    }

    // 4 階語氣對話庫（依好感度、忠誠度、血量、房間與時段動態挑選）
    GameInteraction.dialogueBank = {
        char_A: {
            greetings: {
                cold: [
                    "「……妳站著擋到光了。沒事的話，別打擾我休息。」",
                    "「（耳機並未摘下）……有事快說，我對閒聊沒有興趣。」",
                    "「別靠那麼近。我們目前只是共住一個屋簷下的陌生人。」"
                ],
                warming: [
                    "「……又是妳。算了，今天耳機沒開太大聲，想說什麼？」",
                    "「看來妳漸漸熟悉古堡的動線了。至少不會再迷路。」",
                    "「稍微坐一會兒也無妨，只要別太吵就好。」"
                ],
                close: [
                    "「剛才還在想妳什麼時候會過來……站那裡做什麼，坐近一點。」",
                    "「（順手摘下耳機）今天過得還算安穩嗎？有什麼煩心事可以直接說。」",
                    "「這座城堡很冷清，但妳在的時候，安靜的感覺倒不壞。」"
                ],
                devotedHighLoyalty: [
                    "「妳來了。只要待在我的視線裡，這座古堡沒有任何東西能傷到妳。」",
                    "「……妳為我付出這麼多，往後換我守在妳身側，別再一個人硬撐了。」"
                ],
                devotedLowLoyalty: [
                    "「妳總是願意來陪我說話……可為什麼總覺得妳隨時會離開？再靠近我一點。」",
                    "「明明已經這麼熟悉了，妳卻還是有所保留呢……別讓我等太久。」"
                ]
            },
            lowBlood: {
                cold: "「……妳臉色難看成這樣，倒在這裡只會給我添麻煩。自己去吃點甜的或回房躺著。」",
                warm: "「妳的臉色太白了……別再硬撐。把背包裡的糖果吃了，或者現在就回房休息。」"
            },
            roomContext: {
                garden: {
                    cold: "「玫瑰的刺很鋒利，別隨便亂碰。我可沒空替妳包紮。」",
                    warm: "「月光下的玫瑰最漂亮。……下次想看花，可以直接叫我陪妳來。」"
                },
                balcony: {
                    cold: "「陽台風大，沒事別站在欄杆邊發呆。」",
                    warm: "「今晚的風很涼，站到我旁邊來吧，這裡比較擋風。」"
                },
                basement: {
                    cold: "「這裡不是妳該隨意打聽的地方。」",
                    warm: "「能踏進這裡的人只有妳……古堡過去的事，我會慢慢告訴妳。」"
                },
                lateNight: {
                    cold: "「都深夜了還到處亂晃？別明天起不來又怪城堡太冷。」",
                    warm: "「這麼晚還沒睡……是不是睡不著？陪我聽完這首歌再回去吧。」"
                }
            },
            talk: {
                cold: [
                    "「……沒必要刻意找話題。安靜待著比硬聊舒服多了。」",
                    "「我對人類的瑣事沒什麼興趣，妳照顧好自己就行。」"
                ],
                warming: [
                    "「古堡二樓很安靜，偶爾聽點音樂確實不錯。妳今天做了什麼？」",
                    "「……妳泡的茶意外地還算入口。下次可以多留一杯。」"
                ],
                close: [
                    "「夜晚的玫瑰需要細心照料……別站太遠，靠近一點。」",
                    "「最近只要聽不到妳的腳步聲，反倒覺得走廊安靜得過頭了。」"
                ],
                devoted: [
                    "「只要待在我的視線範圍內，這座城堡對妳就是絕對安全的。」",
                    "「耳機裡放什麼已經不重要了，現在我只想聽妳說話。」"
                ]
            },
            giftFavCold: "「……妳怎麼知道我慣用這個？算了，既然拿來了就收下吧。」",
            giftFav: "「這正是我慣用的款式……妳很細心，謝謝。」",
            giftNormalCold: "「放著吧。……下次不用刻意討好我。」",
            giftNormal: "「給我的？那就先收下了。」",
            bloodCold: "「……血味還算安分。別誤會，這只是契約裡的義務。」",
            blood: "「……味道很穩定。妳沒有勉強自己吧？辛苦了。」",
            intimate: "「既然主動留下了，就陪我待到下個時段吧。」（親密互動｜move_A_05）",
            intimateAdv: "「已經到這個程度了，妳應該也明白城堡的規則。」（進階親密互動｜move_A_06）"
        },
        char_B: {
            greetings: {
                cold: [
                    "「非實驗相關人員請勿靠近器皿。妳佔用了我三分鐘的記錄時間。」",
                    "「……有什麼事？如果只是無意義的寒暄，請直接離開。」",
                    "「保持兩步距離。我不習慣有人在背後盯著筆記看。」"
                ],
                warming: [
                    "「是妳。至少妳現在懂得進門前先停下腳步，這點值得肯定。」",
                    "「剛剛好整理完這一批樣本，給妳五分鐘時間說話。」",
                    "「如果對這座古堡的規則有疑問，我可以簡短解答。」"
                ],
                close: [
                    "「比預期早了十分鐘過來。……不，我只是剛好注意到時間而已。」",
                    "「剛煮好的無糖黑咖啡，雖然妳大概會覺得太苦，但坐下聊聊吧。」",
                    "「妳的觀察力比我最初評估的更敏銳，偶爾聽妳的看法也不算浪費時間。」"
                ],
                devotedHighLoyalty: [
                    "「實驗記錄可以延後，但妳的狀態不行。今天有沒有好好休息？」",
                    "「妳一次次把血液託付給我……這份信任，我不會用冷冰冰的數據辜負。」"
                ],
                devotedLowLoyalty: [
                    "「妳的反應始終在我的推算之外……告訴我，妳對這份契約到底有幾分真心？」",
                    "「明明靠得這麼近，卻還不願完全交付信任嗎？看來觀察期還不能結束。」"
                ]
            },
            lowBlood: {
                cold: "「血壓與氣色明顯低於安全值。如果昏倒在這裡，善後會非常麻煩，立刻去補充糖分。」",
                warm: "「妳的唇色幾乎沒有血色了……停下手邊一切行動，先吃糖果或立刻回房休息，這是醫囑。」"
            },
            roomContext: {
                kitchen: {
                    cold: "「這壺黑咖啡沒有加糖，也不是為妳準備的。」",
                    warm: "「水溫剛好 92 度。……如果妳不習慣苦味，櫃子裡有方糖可以自己加。」"
                },
                lab: {
                    cold: "「瓶罐上的標籤都有毒性分級，別亂碰任何一瓶。」",
                    warm: "「我正在調配舒緩貧血的草藥水，等比例穩定後第一個拿給妳試。」"
                },
                lab_secret: {
                    cold: "「妳不該看到這些未公開的資料。」",
                    warm: "「這裡的禁書與研究筆記，妳可以隨時翻閱——我對妳沒有保留了。」"
                },
                lateNight: {
                    cold: "「深夜巡視不在妳的職責範圍內，請回房就寢。」",
                    warm: "「已經過了建議就寢時間。……別管我的實驗了，我先送妳回走廊。」"
                }
            },
            talk: {
                cold: [
                    "「藥水的比例不容許一毫誤差。沒有要緊事的話請別出聲。」",
                    "「我對妳的私事不感興趣，只要不干擾實驗進度即可。」"
                ],
                warming: [
                    "「剛煮好的無糖黑咖啡……雖然對我們而言只是提神習慣。」",
                    "「如果對研究內容感興趣，先將基礎門檻的筆記看完再說。」"
                ],
                close: [
                    "「跟妳對話時，偶爾會忘記記錄時間……這在過去極少發生。」",
                    "「下次如果要去教堂或花園，記得先告訴我一聲。」"
                ],
                devoted: [
                    "「所有的數據都比不上妳安穩待在我身邊的實感。」",
                    "「這座古堡充滿謎題，但妳是我唯一不想放手的變因。」"
                ]
            },
            giftFavCold: "「……罕見的資料與素材。算妳有眼光，我就收下了。」",
            giftFav: "「罕見的參考資料與素材……對我的研究非常有幫助，謝謝妳。」",
            giftNormalCold: "「沒有必要的贈禮。我會先擱置在分類架上。」",
            giftNormal: "「日用品嗎？我會放置到適當的分類架上。」",
            bloodCold: "「採樣完成。請保持安靜，這只是例行記錄。」",
            blood: "「採樣完成，數值非常穩定……如果頭暈，請先在這裡坐幾分鐘再走。」",
            intimate: "「這個反應率超出原本的推算……看來需要更多近距離觀察。」（親密互動｜move_B_05）",
            intimateAdv: "「從實驗轉為專屬契約——現在已經沒有退出的選項了。」（進階親密互動｜move_B_06）"
        },
        char_C: {
            greetings: {
                cold: [
                    "「……妳就是新來的？離我的兔娃娃遠一點，我還沒決定喜不喜歡妳。」",
                    "「盯著我看幹嘛？別以為露出笑臉我就會對妳放下戒心喔。」",
                    "「哼，大人們總愛裝親切……妳大概也只是待幾天就想逃跑吧？」"
                ],
                warming: [
                    "「喔，是妳呀。……兔娃娃說妳今天看起來沒那麼討厭了。」",
                    "「妳剛才去哪裡了？沒、沒什麼，我只是隨口問問而已！」",
                    "「如果沒事做的話，借妳坐旁邊五分鐘……不准搶我的點心喔。」"
                ],
                close: [
                    "「妳終於來找我了！兔娃娃剛剛還在問妳去哪裡呢。」",
                    "「今天也有乖乖待在城堡裡對吧？不要太常去其他人的房間喔。」",
                    "「姊姊，我留了一塊最甜的點心給妳，快坐下陪我聊天！」"
                ],
                devotedHighLoyalty: [
                    "「姊姊！只要妳在這裡，我就什麼都不怕了……我也會保護妳的，真的！」",
                    "「妳一直這麼溫柔地照顧我，我絕對不會讓任何人把妳從我身邊搶走。」"
                ],
                devotedLowLoyalty: [
                    "「姊姊明明常常找我玩，為什麼心裡好像還在想著別人？……只看著我不好嗎？」",
                    "「兔娃娃都告訴我了喔，妳今天先去了誰的房間……別對我說謊嘛。」"
                ]
            },
            lowBlood: {
                cold: "「喂、妳臉色白得像鬼一樣耶……別突然昏倒在我房間裡喔，快去吃糖果啦！」",
                warm: "「姊姊妳怎麼臉色這麼差？！快點吃糖果、不准再亂跑了，我扶妳回去休息好不好？」"
            },
            roomContext: {
                room_charC: {
                    cold: "「未經允許不要亂摸架上的娃娃，每一隻都有固定的位置。」",
                    warm: "「歡迎來到我的秘密基地！這隻兔娃娃我特地留了位置在妳旁邊喔。」"
                },
                kitchen: {
                    cold: "「烤蛋糕？……如果烤焦了我可不會吃。」",
                    warm: "「下次如果有烤好的蛋糕，第一個要分給我吃喔，說好了！」"
                },
                living_room: {
                    cold: "「客廳這麼大又這麼冷，妳站在這裡發什麼呆？」",
                    warm: "「在客廳遇到妳太好了！要不要順便一起回我房間玩？」"
                },
                lateNight: {
                    cold: "「這麼晚還不睡，妳不怕走廊上有奇怪的聲音嗎？」",
                    warm: "「深夜一個人很無聊吧……姊姊，今天可以多陪我說一會兒話嗎？」"
                }
            },
            talk: {
                cold: [
                    "「……問這麼多幹嘛？我又沒義務把城堡的事全告訴妳。」",
                    "「別把我當小孩子哄，那套對我沒用喔。」"
                ],
                warming: [
                    "「其實妳比我想像中好相處一點點……只有一點點喔！」",
                    "「這座城堡很無聊的，妳要是願意常來找我，我就不捉弄妳了。」"
                ],
                close: [
                    "「今天也有乖乖待在城堡裡對吧？不要太常去其他房間喔。」",
                    "「下次如果有烤好的蛋糕，第一個要分給我吃！」"
                ],
                devoted: [
                    "「只要姊姊在我身邊，連陰沉的古堡都變得暖呼呼的呢。」",
                    "「我們約好了，這三十天結束以後也不要分開喔。」"
                ]
            },
            giftFavCold: "「咦……妳怎麼知道我喜歡這個？才、才沒有特別開心呢，謝謝啦。」",
            giftFav: "「哇、這是我最喜歡的東西！妳果然對我最好了！」",
            giftNormalCold: "「……這是在討好我嗎？我才不會這麼容易就被收買，先收著就是了。」",
            giftNormal: "「謝謝姊姊的禮物！只要是妳送的我都會收好。」",
            bloodCold: "「哼，還算乖……但別以為這樣我就會馬上信任妳喔。」",
            blood: "「只有我才能每天分到這份特別照顧，對不對？妳要記得吃糖果喔！」",
            intimate: "「不准再去看別人，這個時段只能屬於我喔。」（親密互動｜move_C_05）",
            intimateAdv: "「城堡裡的每隻娃娃都在看著呢……現在我們更密不可分了。」（進階親密互動｜move_C_06）"
        }
    };

    // 互動話題選項庫（依角色 × 好感階段 × 低血量情境）
    GameInteraction.talkTopics = {
        char_A: {
            cold: [
                {
                    id: "topic_A_cold_1",
                    tag: "冷淡距離",
                    prompt: "「……妳站在那裡很久了。如果只是想打聽我的事，大可省省力氣。」",
                    promptExpression: "upset",
                    choices: [
                        {
                            text: "「抱歉打擾了，我只是想確認有沒有什麼規矩需要注意。」",
                            reply: "「……算妳識相。別亂進地下室，晚上也別太吵，做到這些就夠了。」",
                            expression: "base",
                            reward: 5,
                            moodTag: "分寸得宜（好感 +5）"
                        },
                        {
                            text: "「我看你一直在聽音樂，好奇你都聽什麼曲風。」",
                            reply: "「古典弦樂。……妳大概會覺得無聊吧，沒事的話我要繼續聽了。」",
                            expression: "base",
                            reward: 3,
                            moodTag: "簡短回應（好感 +3）"
                        },
                        {
                            text: "「別這麼冷淡嘛，我們之後要相處三十天呢！」",
                            reply: "「（皺眉戴回耳機）……太自來熟只會讓人反感。請保持距離。」",
                            expression: "upset",
                            reward: 2,
                            moodTag: "過於冒進（好感 +2）"
                        }
                    ]
                },
                {
                    id: "topic_A_cold_2",
                    tag: "耳機與沉默",
                    prompt: "「（只偏過半張臉）……城堡裡還有別的地方可以逛，為什麼偏偏來找我？」",
                    promptExpression: "base",
                    choices: [
                        {
                            text: "「只是路過打聲招呼，不會佔用你太久。」",
                            reply: "「……嗯。那招呼打完了，妳可以自便。」",
                            expression: "base",
                            reward: 5,
                            moodTag: "態度從容（好感 +5）"
                        },
                        {
                            text: "「覺得你一個人待著好像有點孤單。」",
                            reply: "「孤單？……別用人類那套多餘的同情心揣測我。」",
                            expression: "upset",
                            reward: 2,
                            moodTag: "觸及防線（好感 +2）"
                        },
                        {
                            text: "「想問問花園的玫瑰是不是你照料的？」",
                            reply: "「……算是吧。至少玫瑰比人安靜得多。」",
                            expression: "base",
                            reward: 4,
                            moodTag: "略有鬆動（好感 +4）"
                        }
                    ]
                }
            ],
            warming: [
                {
                    id: "topic_A_warm_1",
                    tag: "音樂與玫瑰",
                    prompt: "「（摘下一邊耳機）今天怎麼有空過來？走廊上沒遇到什麼麻煩吧？」",
                    promptExpression: "base",
                    choices: [
                        {
                            text: "「一切順利，剛剛在花園看到玫瑰開得很好。」",
                            reply: "「哦？……難得有人注意到花期。下次修剪時，妳想看的話可以站旁邊。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "心情不錯（好感 +5）"
                        },
                        {
                            text: "「有點累，想找個安靜的地方喘口氣。」",
                            reply: "「這裡確實夠安靜。要坐就坐吧，別客氣。」",
                            expression: "base",
                            reward: 4,
                            moodTag: "自然相處（好感 +4）"
                        },
                        {
                            text: "「你比剛見面的時候好相處多了呢。」",
                            reply: "「……別得寸進尺，我只是懶得一直警戒而已。」",
                            expression: "base",
                            reward: 3,
                            moodTag: "嘴硬回應（好感 +3）"
                        }
                    ]
                }
            ],
            close: [
                {
                    id: "topic_A_close_1",
                    tag: "月下私語",
                    prompt: "「妳的腳步聲我現在隔著走廊就聽得出來了。……今天想聊些什麼？」",
                    promptExpression: "smile",
                    choices: [
                        {
                            text: "「想聽聽你以前在古堡裡的生活。」",
                            reply: "「過去的日子大多漫長又乏味……直到這陣子，才覺得夜晚稍微有了點顏色。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "敞開心扉（好感 +5）"
                        },
                        {
                            text: "「只要能待在你身邊安靜坐著就很好了。」",
                            reply: "「……妳總是說出讓人拿妳沒辦法的話。靠過來一點吧。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "默契升溫（好感 +5）"
                        },
                        {
                            text: "「你在忙的話我晚點再來也行。」",
                            reply: "「人都來了還想走？……坐下，我現在一點也不忙。」",
                            expression: "base",
                            reward: 3,
                            moodTag: "略顯不捨（好感 +3）"
                        }
                    ]
                }
            ],
            devoted: [
                {
                    id: "topic_A_devoted_1",
                    tag: "專屬守護",
                    prompt: "「（將耳機輕掛在頸間）古堡的夜晚很長，但只要妳在，我就不覺得冷清。」",
                    promptExpression: "smile",
                    choices: [
                        {
                            text: "「我也覺得待在你身邊最安心。」",
                            reply: "「……記住妳現在說的話。無論三十天後發生什麼，我都會守在妳前面。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "深情回應（好感 +5）"
                        },
                        {
                            text: "「今天有沒有好好休息？別總是熬夜看玫瑰。」",
                            reply: "「呵呵，被妳反過來叮嚀了呢……好，今晚我早點回房。」",
                            expression: "smile",
                            reward: 4,
                            moodTag: "溫柔失笑（好感 +4）"
                        },
                        {
                            text: "「有時候還是會好奇你在想什麼。」",
                            reply: "「在想怎麼讓妳永遠不用露出不安的表情——這樣回答滿意嗎？」",
                            expression: "smile",
                            reward: 4,
                            moodTag: "坦率告白（好感 +4）"
                        }
                    ]
                }
            ],
            lowBlood: {
                id: "topic_A_lowblood",
                tag: "貧血狀態",
                prompt: "「……停下。妳連站著都在微微發晃，血量見底了還四處跑？」",
                promptExpression: "upset",
                choices: [
                    {
                        text: "「對不起，我等等就吃糖果回房休息。」",
                        reply: "「不是等等，是現在。……別讓我看到妳倒在走廊上。」",
                        expression: "base",
                        reward: 5,
                        moodTag: "勉強放心（好感 +5）"
                    },
                    {
                        text: "「沒事的，我還能再硬撐一下！」",
                        reply: "「（眉頭深鎖）逞強沒有任何意義。妳要是昏倒，明天什麼事都做不了。」",
                        expression: "upset",
                        reward: 2,
                        moodTag: "語氣嚴厲（好感 +2）"
                    },
                    {
                        text: "「謝謝你注意到我的臉色。」",
                        reply: "「……這種程度誰都看得出來。快去吃點甜的吧。」",
                        expression: "base",
                        reward: 4,
                        moodTag: "嘴硬關心（好感 +4）"
                    }
                ]
            }
        },
        char_B: {
            cold: [
                {
                    id: "topic_B_cold_1",
                    tag: "研究與界線",
                    prompt: "「（頭也不抬地記錄）……妳還有兩分鐘。說清楚來意，別浪費彼此時間。」",
                    promptExpression: "upset",
                    choices: [
                        {
                            text: "「不打擾你記錄，我只是想了解你的作息，免得之後撞期。」",
                            reply: "「（停筆瞥了一眼）……很有條理。週一上午我通常在廚房，其餘時間多半在調藥室。」",
                            expression: "base",
                            reward: 5,
                            moodTag: "理性獲肯定（好感 +5）"
                        },
                        {
                            text: "「你正在研究什麼藥水？可以告訴我嗎？」",
                            reply: "「這涉及進階藥理，以妳目前的了解程度說明起來太耗時。」",
                            expression: "base",
                            reward: 3,
                            moodTag: "冷淡敷衍（好感 +3）"
                        },
                        {
                            text: "「工作太緊繃不好啦，偶爾也要放鬆聊天嘛！」",
                            reply: "「（合上筆記本）請不要用妳的標準干預我的研究節奏。談話到此結束。」",
                            expression: "upset",
                            reward: 2,
                            moodTag: "反感干預（好感 +2）"
                        }
                    ]
                },
                {
                    id: "topic_B_cold_2",
                    tag: "咖啡與規矩",
                    prompt: "「我習慣保持環境整潔且安靜。妳在古堡裡活動時，希望也能遵守這點。」",
                    promptExpression: "base",
                    choices: [
                        {
                            text: "「沒問題，我會注意不亂動你的研究器具和筆記。」",
                            reply: "「很好。至少比我原本預期的外來者省心不少。」",
                            expression: "base",
                            reward: 5,
                            moodTag: "印象好轉（好感 +5）"
                        },
                        {
                            text: "「你對潔癖的要求好像特別高呢？」",
                            reply: "「那叫實驗室標準，不是妳口中隨便貼上的標籤。」",
                            expression: "upset",
                            reward: 2,
                            moodTag: "語氣銳利（好感 +2）"
                        },
                        {
                            text: "「你手上的黑咖啡很香，是自己手沖的嗎？」",
                            reply: "「嗯。固定水溫與比例能讓思路保持清醒。」",
                            expression: "base",
                            reward: 4,
                            moodTag: "短暫交流（好感 +4）"
                        }
                    ]
                }
            ],
            warming: [
                {
                    id: "topic_B_warm_1",
                    tag: "咖啡與筆記",
                    prompt: "「剛好進入實驗間歇。妳今天看起來氣色還算穩定，有什麼想問的？」",
                    promptExpression: "base",
                    choices: [
                        {
                            text: "「想請教你古堡裡有哪些草藥或書籍值得留意。」",
                            reply: "「……妳終於問到有價值的問題了。花園的玫瑰與調藥室的基礎典籍都可以看看。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "樂於指導（好感 +5）"
                        },
                        {
                            text: "「你每次泡咖啡都這麼精準，偶爾不會想喝點甜的嗎？」",
                            reply: "「甜食會干擾味覺判斷。……不過，偶爾配一小塊點心倒不至於影響數據。」",
                            expression: "base",
                            reward: 4,
                            moodTag: "微露反差（好感 +4）"
                        },
                        {
                            text: "「沒什麼大事，就是想來看看你在做什麼。」",
                            reply: "「無目的的觀察嗎？……算了，只要保持安靜，妳可以待在旁邊。」",
                            expression: "base",
                            reward: 3,
                            moodTag: "勉強容許（好感 +3）"
                        }
                    ]
                }
            ],
            close: [
                {
                    id: "topic_B_close_1",
                    tag: "例外變因",
                    prompt: "「我把這個時段的實驗往後排了十五分鐘。……坐吧，順便喝點溫水。」",
                    promptExpression: "smile",
                    choices: [
                        {
                            text: "「你竟然會為了我調整行程，我很開心。」",
                            reply: "「（輕咳一聲移開視線）……只是合理的時間分配。不過，妳開心就好。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "難得溫柔（好感 +5）"
                        },
                        {
                            text: "「你的研究最近有新進展嗎？我很想聽你分享。」",
                            reply: "「確實有突破。等整理完圖表，我想第一個拿給妳過目。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "高度信任（好感 +5）"
                        },
                        {
                            text: "「別太勉強自己，記得也要按時休息喔。」",
                            reply: "「這句話應該由我對妳說才對。……嗯，我會記住的。」",
                            expression: "base",
                            reward: 4,
                            moodTag: "互相叮嚀（好感 +4）"
                        }
                    ]
                }
            ],
            devoted: [
                {
                    id: "topic_B_devoted_1",
                    tag: "唯一結論",
                    prompt: "「翻了這麼多禁書與記錄，我卻發現最無法量化分析的，是看著妳時的心跳。」",
                    promptExpression: "smile",
                    choices: [
                        {
                            text: "「那就不必用數據分析，直接感受就好。」",
                            reply: "「……妳說得對。在妳面前，我願意放棄所有理性假設。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "深層共鳴（好感 +5）"
                        },
                        {
                            text: "「無論未來研究結果如何，我都會站在你這邊。」",
                            reply: "「有妳這句話，這座古堡裡就再也沒有能動搖我的事了。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "堅定信賴（好感 +5）"
                        },
                        {
                            text: "「你現在說話比剛認識時溫柔太多了。」",
                            reply: "「因為對象是妳。對其他人，我依然沒有多餘的耐心。」",
                            expression: "smile",
                            reward: 4,
                            moodTag: "專屬偏愛（好感 +4）"
                        }
                    ]
                }
            ],
            lowBlood: {
                id: "topic_B_lowblood",
                tag: "貧血警告",
                prompt: "「妳的臉色與脈象顯示已經進入貧血警戒區。為什麼還沒去補血？」",
                promptExpression: "upset",
                choices: [
                    {
                        text: "「我這就去吃糖果，等等也早點回房睡覺。」",
                        reply: "「這才是正確判斷。如果糖果不夠，教堂告解室也能買到。」",
                        expression: "base",
                        reward: 5,
                        moodTag: "點頭認可（好感 +5）"
                    },
                    {
                        text: "「我還想先跟你多聊一下……」",
                        reply: "「現在不是任性的時候。妳若昏倒，隔天體力會大幅受損，立刻去休養。」",
                        expression: "upset",
                        reward: 2,
                        moodTag: "嚴肅責備（好感 +2）"
                    },
                    {
                        text: "「謝謝你提醒我注意身體數值。」",
                        reply: "「……妳的狀態對我而言很重要，別把自己逼到極限。」",
                        expression: "base",
                        reward: 4,
                        moodTag: "隱晦關切（好感 +4）"
                    }
                ]
            }
        },
        char_C: {
            cold: [
                {
                    id: "topic_C_cold_1",
                    tag: "兔娃娃的戒心",
                    prompt: "「（把兔娃娃往懷裡藏了一點）……幹嘛一直看我？妳跟那些來幾天就嫌麻煩的人一樣吧？」",
                    promptExpression: "upset",
                    choices: [
                        {
                            text: "「不會喔，我不會亂碰你的娃娃，只是想慢慢認識你。」",
                            reply: "「……哼，嘴巴說得倒是好聽。那我就先觀察妳幾天好了。」",
                            expression: "base",
                            reward: 5,
                            moodTag: "戒心稍降（好感 +5）"
                        },
                        {
                            text: "「這隻兔娃娃好可愛，可以借我摸一下嗎？」",
                            reply: "「不行！都說了不准隨便碰！……妳果然完全沒在聽我說話！」",
                            expression: "upset",
                            reward: 2,
                            moodTag: "踩到地雷（好感 +2）"
                        },
                        {
                            text: "「你平常一個人在城堡裡都在玩什麼？」",
                            reply: "「反正都是妳不懂的事啦……不過下次如果烤了蛋糕，倒是可以分我吃。」",
                            expression: "base",
                            reward: 4,
                            moodTag: "小有興趣（好感 +4）"
                        }
                    ]
                },
                {
                    id: "topic_C_cold_2",
                    tag: "試探與防備",
                    prompt: "「喂，妳剛剛是不是先去過其他人的房間了？……算了，我也沒在乎。」",
                    promptExpression: "base",
                    choices: [
                        {
                            text: "「我只是剛搬來在熟悉環境，之後也會常來找你的。」",
                            reply: "「……真的嗎？那妳自己說的喔，食言的話我會生氣的。」",
                            expression: "base",
                            reward: 5,
                            moodTag: "暗自期待（好感 +5）"
                        },
                        {
                            text: "「我去哪裡是我的自由呀。」",
                            reply: "「哼，隨便妳啦！反正本來就跟妳不熟！」",
                            expression: "upset",
                            reward: 2,
                            moodTag: "賭氣冷臉（好感 +2）"
                        },
                        {
                            text: "「你好像很清楚大家都在哪裡呢？」",
                            reply: "「（眼神閃了一下）才、才沒有呢，這座城堡本來就沒多大嘛。」",
                            expression: "base",
                            reward: 3,
                            moodTag: "含糊帶過（好感 +3）"
                        }
                    ]
                }
            ],
            warming: [
                {
                    id: "topic_C_warm_1",
                    tag: "點心與分享",
                    prompt: "「（晃了晃兔娃娃的耳朵）欸，今天過得還好嗎？要不要坐下來陪我打發時間？」",
                    promptExpression: "base",
                    choices: [
                        {
                            text: "「好呀，下次我也去廚房烤蛋糕帶給你。」",
                            reply: "「真的嗎？！我要上面有很多鮮奶油的那種，約好了喔！」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "眼睛發亮（好感 +5）"
                        },
                        {
                            text: "「你今天看起來心情不錯呢。」",
                            reply: "「因為妳有記得來找我嘛……咳，才不是在等妳喔！」",
                            expression: "smile",
                            reward: 4,
                            moodTag: "害羞嘴硬（好感 +4）"
                        },
                        {
                            text: "「我只能坐一下下，等等還要去別的地方。」",
                            reply: "「喔……好吧。那妳走之前要記得跟我說一聲喔。」",
                            expression: "upset",
                            reward: 3,
                            moodTag: "有點失落（好感 +3）"
                        }
                    ]
                }
            ],
            close: [
                {
                    id: "topic_C_close_1",
                    tag: "撒嬌與獨占",
                    prompt: "「姊姊，妳今天好晚才來找我喔……害我跟兔娃娃都等得快睡著了！」",
                    promptExpression: "smile",
                    choices: [
                        {
                            text: "「抱歉讓你久等了，現在好好陪你聊聊吧。」",
                            reply: "「嘿嘿，最喜歡姊姊了！這個時段妳只能看著我一個人喔！」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "開心撒嬌（好感 +5）"
                        },
                        {
                            text: "「你這麼喜歡這隻兔娃娃，它有名字嗎？」",
                            reply: "「它叫小雪喔。……以後只有姊姊可以幫我一起照顧它。」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "分享秘密（好感 +5）"
                        },
                        {
                            text: "「別老是悶在房間裡，也可以去花園走走呀。」",
                            reply: "「如果姊姊肯牽著我一起去的話，我可以考慮喔！」",
                            expression: "base",
                            reward: 4,
                            moodTag: "順勢撒嬌（好感 +4）"
                        }
                    ]
                }
            ],
            devoted: [
                {
                    id: "topic_C_devoted_1",
                    tag: "永遠的約定",
                    prompt: "「（輕輕拉住妳的衣角）姊姊，等三十天過完以後……妳不會丟下我一個人吧？」",
                    promptExpression: "smile",
                    choices: [
                        {
                            text: "「不會的，我答應會一直留在你身邊。」",
                            reply: "「太好了……姊姊不准反悔喔，因為我已經決定要一輩子黏著妳了！」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "滿心歡喜（好感 +5）"
                        },
                        {
                            text: "「你現在已經很可靠了，不用再害怕孤單喔。」",
                            reply: "「那是因為姊姊一直陪著我呀……我也想變成能保護姊姊的人！」",
                            expression: "smile",
                            reward: 5,
                            moodTag: "真誠依賴（好感 +5）"
                        },
                        {
                            text: "「未來的事我們一起慢慢決定好嗎？」",
                            reply: "「嗯……但不管是哪個決定，裡面都一定要有我喔！」",
                            expression: "base",
                            reward: 4,
                            moodTag: "緊抓不放（好感 +4）"
                        }
                    ]
                }
            ],
            lowBlood: {
                id: "topic_C_lowblood",
                tag: "貧血擔憂",
                prompt: "「姊姊妳的手好冰！臉色也白成這樣……妳是不是太久沒吃糖果了？」",
                promptExpression: "upset",
                choices: [
                    {
                        text: "「謝謝你關心，我馬上吃顆糖果補血。」",
                        reply: "「嗯嗯！一定要快點吃喔，如果暈倒我會很害怕的……」",
                        expression: "base",
                        reward: 5,
                        moodTag: "鬆了口氣（好感 +5）"
                    },
                    {
                        text: "「沒關係啦，陪你玩一下不會怎樣的。」",
                        reply: "「不行！我不想要姊姊勉強自己！快點去休息啦！」",
                        expression: "upset",
                        reward: 2,
                        moodTag: "著急生氣（好感 +2）"
                    },
                    {
                        text: "「有你在旁邊提醒，感覺好多了。」",
                        reply: "「真的嗎？那我送妳回房間，不准再亂跑喔！」",
                        expression: "base",
                        reward: 4,
                        moodTag: "貼心照顧（好感 +4）"
                    }
                ]
            }
        }
    };

    // 取得進入 04_talk 時的情境感知進場招呼語與初始表情
    GameInteraction.getGreeting = function (charId, roomId) {
        var cid = GameCore.normalizeCharId(charId);
        var rid = GameCore.normalizeRoomId(roomId || GameRoom.getCurrentId());
        var tier = GameInteraction.getToneTier(cid);
        var bank = GameInteraction.dialogueBank[cid];
        if (!bank) {
            return {
                tier: tier.id,
                tierLabel: tier.label,
                expression: "base",
                dialogue: "「請選擇要進行的互動。」",
                contextTag: tier.label
            };
        }

        // 1. 低血量優先關心／嘴硬提醒
        if (window.GameAP && GameAP.isLowBlood() && bank.lowBlood) {
            var isCold = tier.id === "cold";
            return {
                tier: tier.id,
                tierLabel: tier.label,
                expression: "upset",
                dialogue: isCold ? bank.lowBlood.cold : bank.lowBlood.warm,
                contextTag: "低血量反應"
            };
        }

        // 2. 場景或深夜情境招呼語（55% 機率觸發，保留日常多樣性）
        var ctxMap = bank.roomContext || {};
        var isColdTier = tier.id === "cold";
        if (ctxMap[rid] && Math.random() < 0.55) {
            return {
                tier: tier.id,
                tierLabel: tier.label,
                expression: isColdTier ? "base" : (tier.id === "warming" ? "base" : "smile"),
                dialogue: isColdTier ? ctxMap[rid].cold : ctxMap[rid].warm,
                contextTag: GameRoom.get(rid).name + " · " + tier.label
            };
        }
        if (window.GameTime && GameTime.getPeriod() === 3 && ctxMap.lateNight && Math.random() < 0.6) {
            return {
                tier: tier.id,
                tierLabel: tier.label,
                expression: isColdTier ? "upset" : "base",
                dialogue: isColdTier ? ctxMap.lateNight.cold : ctxMap.lateNight.warm,
                contextTag: "深夜 · " + tier.label
            };
        }

        // 3. 依好感度階段（＋深度依戀時的忠誠度分歧）挑選招呼語
        var greetPool;
        var expr = "base";
        if (tier.id === "cold") {
            greetPool = bank.greetings.cold;
            expr = Math.random() < 0.5 ? "upset" : "base";
        } else if (tier.id === "warming") {
            greetPool = bank.greetings.warming;
            expr = "base";
        } else if (tier.id === "close") {
            greetPool = bank.greetings.close;
            expr = "smile";
        } else {
            var loy = GameAffection.getLoyalty(cid);
            greetPool = loy >= 50 ? bank.greetings.devotedHighLoyalty : bank.greetings.devotedLowLoyalty;
            expr = loy >= 50 ? "smile" : "base";
        }

        return {
            tier: tier.id,
            tierLabel: tier.label,
            expression: expr,
            dialogue: pickRandom(greetPool, "「……找我有事嗎？」"),
            contextTag: tier.label
        };
    };

    // 依角色與目前狀態抽取一組聊天話題（不先扣 AP，等玩家選出回應才結算）
    GameInteraction.startTalkTopic = function (charId, roomId) {
        var cid = GameCore.normalizeCharId(charId);
        var check = GameAffection.checkAction(cid, "talk");
        if (check !== "") {
            return { ok: false, message: check };
        }

        var tier = GameInteraction.getToneTier(cid);
        var charTopics = GameInteraction.talkTopics[cid];
        if (!charTopics) {
            return { ok: false, message: "找不到此角色的話題資料。" };
        }

        var topic = null;
        if (window.GameAP && GameAP.isLowBlood() && charTopics.lowBlood) {
            topic = charTopics.lowBlood;
        } else {
            var pool = charTopics[tier.id] || charTopics.cold;
            topic = pickRandom(pool, null);
        }

        if (!topic) {
            return { ok: false, message: "目前沒有可用話題。" };
        }

        return {
            ok: true,
            charId: cid,
            tier: tier.id,
            tierLabel: tier.label,
            topic: topic
        };
    };

    // 依 topicId 尋找話題物件
    function findTopicById(cid, topicId) {
        var charTopics = GameInteraction.talkTopics[cid];
        if (!charTopics) return null;
        if (charTopics.lowBlood && charTopics.lowBlood.id === topicId) {
            return charTopics.lowBlood;
        }
        var tiers = ["cold", "warming", "close", "devoted"];
        for (var i = 0; i < tiers.length; i++) {
            var list = charTopics[tiers[i]] || [];
            for (var j = 0; j < list.length; j++) {
                if (list[j].id === topicId) return list[j];
            }
        }
        return null;
    }

    // 結算玩家在聊天話題中的選擇（扣除 15 AP、記錄今日聊天、套用對應好感獎勵）
    GameInteraction.resolveTalkChoice = function (charId, topicId, choiceIdx) {
        var cid = GameCore.normalizeCharId(charId);
        var topic = findTopicById(cid, topicId);
        if (!topic || !topic.choices || !topic.choices[choiceIdx]) {
            return { ok: false, message: "找不到指定的對話選項。" };
        }

        var choice = topic.choices[choiceIdx];
        var res = GameAffection.interactDetailed(cid, "talk", { overrideReward: choice.reward });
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

        var triggeredEvent = GameInteraction.checkAutoEvents(GameRoom.getCurrentId());
        return {
            ok: true,
            charId: cid,
            actionId: "talk",
            reward: res.reward,
            moodTag: choice.moodTag,
            expression: choice.expression || "base",
            dialogue: choice.reply,
            message: choice.moodTag + "｜" + res.message,
            triggeredEvent: triggeredEvent
        };
    };

    GameInteraction.getItem = function (itemId) {
        return GameInteraction.items[itemId] || null;
    };

    GameInteraction.getAllItems = function () {
        return Object.keys(GameInteraction.items).map(function (id) {
            return GameInteraction.items[id];
        });
    };

    // 撿取當前房間內道具（0 AP；支援一次性解謎道具與每日小驚喜金幣袋）
    GameInteraction.pickupItem = function (roomId, slotKey, itemId) {
        if (GameTime.isFinished()) {
            return { ok: false, message: "遊戲期限已結束。" };
        }
        var item = GameInteraction.getItem(itemId);
        if (!item) {
            return { ok: false, message: "找不到該道具資料。" };
        }

        var isPuzzleSlot = typeof slotKey === "string" && slotKey.indexOf("puzzle_") === 0;
        if (isPuzzleSlot) {
            if (!GameCore.state.pickedPuzzleItems) {
                GameCore.state.pickedPuzzleItems = {};
            }
            if (GameCore.state.pickedPuzzleItems[slotKey]) {
                return { ok: false, message: "這個關鍵道具已經拿過了。" };
            }
            GameCore.state.pickedPuzzleItems[slotKey] = true;
            GameCore.addItem(itemId, 1);
            var pMsg = "發現關鍵道具「" + item.name + "」！（已放入背包）";
            GameCore.addLog(pMsg);
            return { ok: true, item: item, isPuzzle: true, message: pMsg };
        }

        var day = GameCore.state.day;
        if (!GameCore.state.dailyRoomPickups || GameCore.state.dailyRoomPickups.day !== day) {
            GameCore.state.dailyRoomPickups = { day: day, picked: {} };
        }
        if (GameCore.state.dailyRoomPickups.picked[slotKey]) {
            return { ok: false, message: "此處的小驚喜今天已經領取過了。" };
        }

        GameCore.state.dailyRoomPickups.picked[slotKey] = true;

        if (item.goldReward) {
            GameCore.addGold(item.goldReward);
            var gMsg = "撿到「" + item.name + "」，獲得 " + item.goldReward + " G（餘額 " + GameCore.getGold() + " G）。";
            GameCore.addLog(gMsg);
            return { ok: true, item: item, goldGain: item.goldReward, message: gMsg };
        }

        GameCore.addItem(itemId, 1);
        var msg = "發現今日小驚喜：「" + item.name + "」× 1（已放入背包）。";
        GameCore.addLog(msg);
        return { ok: true, item: item, message: msg };
    };

    // 房間解謎機關互動（對齊《區域&道具》：盔甲、料理鍋、調藥桌、木箱、水晶球）
    GameInteraction.roomPuzzles = {
        hallway_2f: {
            flag: "armor_cleaned",
            label: "🛡️ 檢視陳年盔甲",
            hint: "「陳年盔甲，非常的髒……要是有菜瓜布也許能擦出什麼。」",
            reqItems: ["item_sponge"],
            consume: true,
            rewardItem: "item_sword",
            successText: "用菜瓜布擦拭陳年盔甲，暗格彈開獲得「長劍」！（「這是給我的嗎？好重」）"
        },
        kitchen: {
            flag: "steak_cooked",
            label: "🍲 檢視料理鍋",
            hint: "「讓我想想做什麼料理好呢……如果有食譜就能做補血牛排了。」",
            reqItems: ["item_recipe"],
            consume: true,
            rewardItem: "item_steak",
            successText: "依古舊食譜烹調完成，獲得「補血牛排」× 1！（「吃點補血料理吧。」）"
        },
        lab: {
            flag: "slime_summoned",
            label: "📖 檢視調藥秘方",
            hint: "「缺少素材：驅鬼藥草、死掉的蝴蝶、黏呼呼的液體。」",
            reqItems: ["item_herb", "item_butterfly", "item_slime_liquid"],
            consume: true,
            rewardItem: null,
            successText: "三種素材融合發光——「密室裡好像出現了什麼……」（已解鎖密室彩蛋旗標）"
        },
        basement: {
            flag: "basement_chest_opened",
            label: "📦 檢視上鎖木箱",
            hint: "「木箱似乎上鎖了……需要一把古堡鑰匙。」",
            reqItems: ["item_key"],
            consume: true,
            rewardItem: "item_holy_water",
            successText: "用古堡鑰匙打開木箱，獲得「聖水」！（「這水是拿來喝的嗎？」）"
        },
        stairs_2f: {
            flag: "crystal_verified",
            label: "🔮 檢視水晶球",
            hint: "「十字架能驗證您的身分……也許教堂裡能找到十字架項鍊。」",
            reqItems: ["item_cross"],
            consume: false,
            rewardItem: null,
            successText: "十字架項鍊在水晶球前泛起微光——「血月之夜，以聖水喚醒教堂講台，便能揭開古堡源頭的真相。」"
        }
    };

    GameInteraction.getRoomPuzzle = function (roomId) {
        var rid = GameCore.normalizeRoomId(roomId || GameRoom.getCurrentId());
        var cfg = GameInteraction.roomPuzzles[rid];
        if (!cfg) return null;
        var flags = GameCore.state.puzzleFlags || {};
        if (flags[cfg.flag]) return null;
        return cfg;
    };

    GameInteraction.interactRoomPuzzle = function (roomId) {
        var rid = GameCore.normalizeRoomId(roomId || GameRoom.getCurrentId());
        var cfg = GameInteraction.getRoomPuzzle(rid);
        if (!cfg) {
            return { ok: false, solved: false, message: "此處目前沒有待解開的機關。" };
        }
        var hasAll = cfg.reqItems.every(function (id) {
            return GameCore.getItemCount(id) > 0;
        });
        if (!hasAll) {
            return { ok: true, solved: false, message: cfg.hint };
        }
        if (cfg.consume) {
            cfg.reqItems.forEach(function (id) {
                GameCore.removeItem(id, 1);
            });
        }
        if (!GameCore.state.puzzleFlags) {
            GameCore.state.puzzleFlags = {};
        }
        GameCore.state.puzzleFlags[cfg.flag] = true;
        if (cfg.rewardItem) {
            GameCore.addItem(cfg.rewardItem, 1);
        }
        GameCore.addLog(cfg.successText);
        return { ok: true, solved: true, rewardItem: cfg.rewardItem, message: cfg.successText };
    };

    // 使用背包消耗品（例如糖果／牛排補血：0 AP、不推進時段、每日無上限）
    GameInteraction.useItem = function (itemId) {
        if (GameTime.isFinished()) {
            return { ok: false, message: "遊戲期限已結束。" };
        }
        var item = GameInteraction.getItem(itemId);
        if (!item) {
            return { ok: false, message: "找不到此道具。" };
        }
        if (!item.consumable) {
            return { ok: false, message: "「" + item.name + "」不是消耗品，僅可檢視說明或作為探索／禮物用途。" };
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

    // 贈送禮物（會先檢查條件與每日總送禮上限再扣除道具；解謎關鍵道具不可送出）
    GameInteraction.giveGift = function (charId, itemId) {
        var cid = GameCore.normalizeCharId(charId);
        var item = GameInteraction.getItem(itemId);
        if (!item) {
            return { ok: false, message: "找不到指定道具。" };
        }
        if (item.puzzleItem) {
            return { ok: false, message: "「" + item.name + "」是探索解謎關鍵道具，不能拿去送禮喔！" };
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

        var tierBefore = GameInteraction.getToneTier(cid);
        var isCold = tierBefore.id === "cold";
        GameCore.removeItem(itemId, 1);
        var res = GameAffection.interactDetailed(cid, actionId);
        var bank = GameInteraction.dialogueBank[cid];
        var dialogue = isFav
            ? (isCold && bank.giftFavCold ? bank.giftFavCold : bank.giftFav)
            : (isCold && bank.giftNormalCold ? bank.giftNormalCold : bank.giftNormal);
        var expression = isFav ? (isCold ? "base" : "smile") : (isCold ? "upset" : "base");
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
        var tierBefore = GameInteraction.getToneTier(cid);
        var isCold = tierBefore.id === "cold";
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
        var expression = "base";
        if (actionId === "talk") {
            var talkObj = bank.talk || {};
            var list = Array.isArray(talkObj) ? talkObj : (talkObj[tierBefore.id] || talkObj.cold || ["（日常對話佔位）"]);
            dialogue = pickRandom(list, "（日常對話佔位）");
            expression = isCold ? "upset" : (tierBefore.id === "warming" ? "base" : "smile");
        } else if (actionId === "blood") {
            dialogue = (isCold && bank.bloodCold) ? bank.bloodCold : (bank.blood || "（獻血互動佔位）");
            expression = isCold ? "base" : "smile";
        } else {
            dialogue = bank[actionId] || "（互動演出佔位）";
            expression = "smile";
        }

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
