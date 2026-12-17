/*:
 * @plugindesc NPC 7 日循環自動行程系統 V1.0
 * @author Developer
 *
 * @help
 * 1. 完整實作《遊戲企劃表.xlsx》「日常週表」Mon-Sun × 4 時段 × 3 位男主行程
 * 2. 對應各動作之專屬日常立繪檔名（spr_char_*.png）
 * 3. 支援同房間出現多位男主（如週三／週六下午浴室、週二夜晚客廳）
 *
 * 必須在 01~05 插件之後載入
 */

(function () {
    "use strict";

    var GameSchedule = {};
    window.GameSchedule = GameSchedule;

    // 行程表結構：[Mon(0), Tue(1), Wed(2), Thu(3), Fri(4), Sat(5), Sun(6)]
    // 每格為 [上午(0), 下午(1), 夜晚(2), 深夜(3)]
    function e(room, activity, sprite, isSpecialCG) {
        return {
            room: room,
            activity: activity,
            sprite: sprite,
            isSpecialCG: Boolean(isSpecialCG)
        };
    }

    GameSchedule.tables = {
        char_A: [
            // Mon (0)
            [
                e("room_charA", "睡覺", "spr_char_a_sleep.png", false),
                e("bathroom", "戴耳機泡澡", "spr_char_a_bath.png", false),
                e("balcony", "澆玫瑰花", "spr_char_a_water_roses.png", true),
                e("garden", "賞花", "spr_char_a_flowers.png", false)
            ],
            // Tue (1)
            [
                e("basement", "欣賞遺體", "spr_char_a_observe.png", true),
                e("basement", "欣賞遺體", "spr_char_a_observe.png", true),
                e("living_room", "躺沙發聽音樂", "spr_char_a_sofa_music.png", false),
                e("basement", "欣賞遺體", "spr_char_a_observe.png", true)
            ],
            // Wed (2)
            [
                e("room_charA", "睡覺", "spr_char_a_sleep.png", false),
                e("bathroom", "戴耳機泡澡", "spr_char_a_bath.png", false),
                e("garden", "賞花", "spr_char_a_flowers.png", false),
                e("balcony", "看月亮", "spr_char_a_moon.png", false)
            ],
            // Thu (3)
            [
                e("room_charA", "睡覺", "spr_char_a_sleep.png", false),
                e("bathroom", "戴耳機泡澡", "spr_char_a_bath.png", false),
                e("garden", "賞花", "spr_char_a_flowers.png", false),
                e("garden", "賞花", "spr_char_a_flowers.png", false)
            ],
            // Fri (4)
            [
                e("room_charA", "睡覺", "spr_char_a_sleep.png", false),
                e("bathroom", "戴耳機泡澡", "spr_char_a_bath.png", false),
                e("balcony", "澆玫瑰花", "spr_char_a_water_roses.png", true),
                e("basement", "欣賞遺體", "spr_char_a_observe.png", true)
            ],
            // Sat (5)
            [
                e("room_charA", "睡覺", "spr_char_a_sleep.png", false),
                e("bathroom", "戴耳機泡澡", "spr_char_a_bath.png", false),
                e("balcony", "澆玫瑰花", "spr_char_a_water_roses.png", true),
                e("basement", "欣賞遺體", "spr_char_a_observe.png", true)
            ],
            // Sun (6)
            [
                e("room_charA", "睡覺", "spr_char_a_sleep.png", false),
                e("bathroom", "戴耳機泡澡", "spr_char_a_bath.png", false),
                e("garden", "賞花", "spr_char_a_flowers.png", false),
                e("balcony", "看月亮", "spr_char_a_moon.png", false)
            ]
        ],
        char_B: [
            // Mon (0)
            [
                e("kitchen", "煮咖啡", "spr_char_b_coffee.png", false),
                e("lab", "調配藥水", "spr_char_b_mix.png", false),
                e("lab", "整理筆記／看書", "spr_char_b_read.png", false),
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false)
            ],
            // Tue (1)
            [
                e("kitchen", "煮咖啡", "spr_char_b_coffee.png", false),
                e("lab", "調配藥水", "spr_char_b_mix.png", false),
                e("kitchen", "煮咖啡", "spr_char_b_coffee.png", true),
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false)
            ],
            // Wed (2)
            [
                e("kitchen", "煮咖啡", "spr_char_b_coffee.png", false),
                e("bathroom", "瘋狂洗手", "spr_char_b_wash.png", true),
                e("lab", "整理筆記／看書", "spr_char_b_read.png", false),
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false)
            ],
            // Thu (3)
            [
                e("kitchen", "煮咖啡", "spr_char_b_coffee.png", false),
                e("lab", "調配藥水", "spr_char_b_mix.png", false),
                e("lab", "整理筆記／看書", "spr_char_b_read.png", false),
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false)
            ],
            // Fri (4)
            [
                e("kitchen", "煮咖啡", "spr_char_b_coffee.png", false),
                e("lab", "調配藥水", "spr_char_b_mix.png", false),
                e("lab", "整理筆記／看書", "spr_char_b_read.png", false),
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false)
            ],
            // Sat (5)
            [
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false),
                e("bathroom", "瘋狂洗手", "spr_char_b_wash.png", true),
                e("lab", "整理筆記／看書", "spr_char_b_read.png", false),
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false)
            ],
            // Sun (6)
            [
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false),
                e("lab", "調配藥水", "spr_char_b_mix.png", false),
                e("lab", "整理筆記／看書", "spr_char_b_read.png", false),
                e("lab_secret", "深夜研究", "spr_char_b_research.png", false)
            ]
        ],
        char_C: [
            // Mon (0)
            [
                e("room_charC", "抱娃娃賴床", "spr_char_c_sleep.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("room_charC", "忌妒", "spr_char_c_jealous.png", true)
            ],
            // Tue (1)
            [
                e("living_room", "抱娃娃躺地上", "spr_char_c_lie_doll.png", false),
                e("room_charC", "抱兔娃娃", "spr_char_c_hold_doll.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("room_charC", "忌妒", "spr_char_c_jealous.png", true)
            ],
            // Wed (2)
            [
                e("room_charC", "抱娃娃賴床", "spr_char_c_sleep.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("room_charC", "忌妒", "spr_char_c_jealous.png", true)
            ],
            // Thu (3)
            [
                e("room_charC", "抱娃娃賴床", "spr_char_c_sleep.png", false),
                e("room_charC", "抱兔娃娃", "spr_char_c_hold_doll.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("room_charC", "忌妒", "spr_char_c_jealous.png", true)
            ],
            // Fri (4)
            [
                e("living_room", "抱娃娃躺地上", "spr_char_c_lie_doll.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("kitchen", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("room_charC", "忌妒", "spr_char_c_jealous.png", true)
            ],
            // Sat (5)
            [
                e("bathroom", "在上廁所", "spr_char_c_toilet.png", true),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("kitchen", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("room_charC", "忌妒", "spr_char_c_jealous.png", true)
            ],
            // Sun (6)
            [
                e("room_charC", "抱娃娃賴床", "spr_char_c_sleep.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("living_room", "跟兔娃娃說話", "spr_char_c_talk_doll.png", false),
                e("room_charC", "忌妒", "spr_char_c_jealous.png", true)
            ]
        ]
    };

    GameSchedule.getEntry = function (charId, weekdayIdx, periodIdx) {
        var cid = GameCore.normalizeCharId(charId);
        var w = weekdayIdx !== undefined ? weekdayIdx : GameTime.getWeekdayIndex();
        var p = periodIdx !== undefined ? periodIdx : GameTime.getPeriodIndex();
        var table = GameSchedule.tables[cid];
        if (!table || !table[w] || !table[w][p]) {
            return null;
        }
        return table[w][p];
    };

    GameSchedule.getAllCurrentPositions = function () {
        if (GameTime.isFinished()) {
            return [];
        }
        var w = GameTime.getWeekdayIndex();
        var p = GameTime.getPeriodIndex();
        return GameAffection.getAllIds().map(function (cid) {
            var entry = GameSchedule.getEntry(cid, w, p);
            var charData = GameAffection.getCharData(cid);
            var roomObj = entry ? GameRoom.get(entry.room) : null;
            return {
                charId: cid,
                name: charData ? charData.name : cid,
                room: entry ? entry.room : null,
                roomName: roomObj ? roomObj.name : "",
                activity: entry ? entry.activity : "",
                sprite: entry ? entry.sprite : "",
                isSpecialCG: entry ? entry.isSpecialCG : false
            };
        });
    };

    // 取得指定房間內目前出現的所有男主陣列（可為 0、1 或 2 位）
    GameSchedule.getCharactersInRoom = function (roomId) {
        var rid = GameCore.normalizeRoomId(roomId || GameRoom.getCurrentId());
        return GameSchedule.getAllCurrentPositions().filter(function (pos) {
            return pos.room === rid;
        });
    };

    GameSchedule.getWeeklyTable = function (charId) {
        var cid = GameCore.normalizeCharId(charId);
        var table = GameSchedule.tables[cid] || [];
        return table.map(function (daySlots, wIdx) {
            return {
                weekday: GameTime.weekdays[wIdx],
                weekdayCode: GameTime.weekdayCodes[wIdx],
                slots: daySlots.map(function (slot, pIdx) {
                    var roomObj = GameRoom.get(slot.room);
                    return {
                        period: GameCore.config.periods[pIdx],
                        roomId: slot.room,
                        roomName: roomObj ? roomObj.name : slot.room,
                        activity: slot.activity,
                        sprite: slot.sprite,
                        isSpecialCG: slot.isSpecialCG
                    };
                })
            };
        });
    };

    console.log("Game Schedule V1.0 載入成功！");
})();