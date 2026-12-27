/*:
 * @plugindesc 1280x720 灰模遊戲介面與演出控制器 V1.1
 * @author Developer
 *
 * @help
 * 1. 完整實作 00_start ~ 05_saving 七種構圖介面：
 *    - 00_start：頂部置中標題＋左下底線選單（New game / Load 載入 / 回想 / 結束）
 *    - 01_main：2:1 等角菱形 19 區場景、四向門檻箭頭、左上場景/bag/boys、左下女主頭像+AP/血條、右下 date/Time
 *    - 02_bag_open & select：點選道具顯示粗框，僅消耗品（糖果）出現「使用」按鈕
 *    - 03_boys：三位男主中型立繪並排，顯示好感與忠誠（捐血值）雙條＋週表分頁
 *    - 04_talk：右側大型立繪＋下方半透明對話框
 *    - 05_saving：每日入睡／昏倒結算過場與 saving... 自動存檔提示
 * 2. 新增教堂告解室商店介面與雙軌（好感度＋忠誠度）第 30 天多結局判定
 *
 * 必須在 01~07、09~11 插件之後載入
 */

(function () {
    "use strict";

    var GameUI = {};
    window.GameUI = GameUI;

    var state = {
        screen: "title", // "title" | "play" | "ending"
        modeB: null, // { charId, expression, dialogue, giftOpen, selectedGroupIdx, selectedPosIdx }
        cgEvent: null,
        savingSummary: null, // lastSleepSummary for 05_saving overlay
        modal: null, // "bag" | "boys" | "map" | "shop" | "gallery" | "minigame" | "esc" | "logs"
        selectedBagItem: null,
        boysTab: "status", // "status" | "schedule"
        boysSchedChar: "char_A",
        galleryFilter: "all",
        toast: "歡迎來到月影古堡。請點擊人物、道具或四向門檻開始探索。"
    };

    var el = {};

    function $(id) {
        return document.getElementById(id);
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function assetTag(filename) {
        if (!GameCore.config.showAssetLabels || !filename) {
            return "";
        }
        return '<span class="asset-slot-tag">' + escapeHtml(filename) + "</span>";
    }

    GameUI.fitViewport = function () {
        var vp = $("game-viewport");
        if (!vp) return;
        var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
        vp.style.transform = "scale(" + Math.max(0.25, scale) + ")";
    };

    // 2:1 等角菱形房間 SVG 灰模（對齊 01_main.png 與 19 區）
    function buildRoomSVG(roomId) {
        var palettes = {
            living_room: { wallL: "#332524", wallR: "#291d1d", floor: "#1e1616", accent: "#d4a25e", label: "1F 客廳｜壁爐與絲絨沙發" },
            room_charC: { wallL: "#3b2e26", wallR: "#2f241e", floor: "#221a16", accent: "#dfb071", label: "男主 3 房｜兔娃娃與暖色寢室" },
            kitchen: { wallL: "#382b22", wallR: "#2c221b", floor: "#1f1814", accent: "#d99859", label: "廚房｜磚造烤箱與料理中島" },
            bathroom: { wallL: "#293439", wallR: "#212b30", floor: "#192125", accent: "#88aeb8", label: "廁所／浴室｜大理石浴缸與鏡台" },
            stairs_2f: { wallL: "#302427", wallR: "#261c1f", floor: "#1b1416", accent: "#d9b982", label: "2F 樓梯口｜古堡迴旋階梯樞紐" },
            room_charB: { wallL: "#252d33", wallR: "#1d2429", floor: "#161b1f", accent: "#6d98ab", label: "男主 2 房｜古籍高牆書房" },
            lab: { wallL: "#233033", wallR: "#1c2629", floor: "#141c1e", accent: "#71a69e", label: "調藥室｜蒸餾儀器與草藥台" },
            lab_secret: { wallL: "#1e2229", wallR: "#171a20", floor: "#111318", accent: "#c49456", label: "密室｜禁書櫃與封印研究台" },
            hallway_2f: { wallL: "#2e2328", wallR: "#241b1f", floor: "#1a1316", accent: "#cfa870", label: "2F 長廊｜四向走廊與掛畫" },
            room_mc: { wallL: "#36272c", wallR: "#2b1f23", floor: "#1e1619", accent: "#cfa66f", label: "女主房｜四柱床與梳妝鏡" },
            room_charA: { wallL: "#2d2025", wallR: "#23191d", floor: "#191215", accent: "#b54954", label: "男主 1 房｜暗紅絲絨臥室" },
            balcony: { wallL: "#1d2433", wallR: "#161c28", floor: "#1c2129", accent: "#bd505d", label: "陽台｜夜色石欄與玫瑰花架" },
            attic_3f: { wallL: "#332922", wallR: "#271f1a", floor: "#1c1613", accent: "#c99b63", label: "3F 閣樓｜斜頂天窗與古董箱籠" },
            castle_gate: { wallL: "#1e242e", wallR: "#171c24", floor: "#1d1c20", accent: "#d9b982", label: "城堡門外｜古堡正門與石階分岔" },
            garden: { wallL: "#192a25", wallR: "#14221e", floor: "#16261f", accent: "#c24f5d", label: "花園｜月光玫瑰園與藥草花圃" },
            church: { wallL: "#232530", wallR: "#1b1d26", floor: "#16171f", accent: "#d9c28a", label: "教堂｜彩繪玻璃與祈禱長椅" },
            confessional: { wallL: "#2c211d", wallR: "#221916", floor: "#181210", accent: "#d9b171", label: "告解室｜雕花木格交易窗口" },
            basement_entrance: { wallL: "#21252d", wallR: "#191c22", floor: "#15171c", accent: "#a8444e", label: "堡壘入口｜玫瑰紋章厚重石門" },
            basement: { wallL: "#1b2026", wallR: "#14181d", floor: "#101418", accent: "#5c8c9c", label: "堡壘｜地下拱頂石室與保存槽" }
        };
        var p = palettes[roomId] || palettes.living_room;
        var room = GameRoom.get(roomId);
        var nb = (room && room.neighbors) || {};

        // 2:1 等角菱形牆面與地板 + 依 neighbors 動態繪製四向拱門/門檻
        var doorNw = nb.nw ? '<path d="M360,365 L360,210 Q405,175 450,210 L450,320 Z" fill="#130f11" stroke="' + p.accent + '" stroke-width="2.5"/>' : "";
        var doorNe = nb.ne ? '<path d="M830,320 L830,210 Q875,175 920,210 L920,365 Z" fill="#130f11" stroke="' + p.accent + '" stroke-width="2.5"/>' : "";
        var doorSw = nb.sw ? '<polygon points="415,515 495,555 470,572 390,532" fill="#2c2224" stroke="' + p.accent + '" stroke-width="2"/>' : "";
        var doorSe = nb.se ? '<polygon points="785,555 865,515 890,532 810,572" fill="#2c2224" stroke="' + p.accent + '" stroke-width="2"/>' : "";

        return (
            '<svg viewBox="0 0 1280 720" width="1280" height="720" xmlns="http://www.w3.org/2000/svg">' +
            '<rect width="1280" height="720" fill="#120e10"/>' +
            // 左上牆面 (2:1 斜率)
            '<polygon points="640,38 220,248 220,468 640,258" fill="' + p.wallL + '" stroke="' + p.accent + '" stroke-opacity="0.45" stroke-width="2"/>' +
            // 右上牆面 (2:1 斜率)
            '<polygon points="640,38 1060,248 1060,468 640,258" fill="' + p.wallR + '" stroke="' + p.accent + '" stroke-opacity="0.45" stroke-width="2"/>' +
            // 2:1 等角地板菱形
            '<polygon points="640,258 1060,468 640,678 220,468" fill="' + p.floor + '" stroke="' + p.accent + '" stroke-opacity="0.55" stroke-width="2.5"/>' +
            // 地板中央輔助 2:1 紋路
            '<polygon points="640,338 900,468 640,598 380,468" fill="none" stroke="' + p.accent + '" stroke-opacity="0.16" stroke-width="1.5"/>' +
            doorNw + doorNe + doorSw + doorSe +
            '<text x="640" y="96" text-anchor="middle" fill="' + p.accent + '" fill-opacity="0.55" font-size="16" font-family="serif">' +
            escapeHtml(p.label) +
            "</text></svg>"
        );
    }

    // 女主左下狀態頭像 SVG（依血量切換正常／低血疲憊）
    function buildHeroineAvatarSVG() {
        var blood = GameAP.getBlood();
        var isLow = blood < GameCore.config.lowBloodThreshold;
        var skin = isLow ? "#e2d6d4" : "#f2e1d5";
        var mouth = isLow ? "M 42 63 Q 50 58 58 63" : "M 42 60 Q 50 66 58 60";
        var sweat = isLow ? '<path d="M68,36 Q72,44 68,48 Q64,44 68,36 Z" fill="#8bc2db"/>' : "";

        return (
            '<svg viewBox="0 0 100 120" width="84" height="106" xmlns="http://www.w3.org/2000/svg">' +
            '<path d="M18,118 L28,76 Q50,68 72,76 L82,118 Z" fill="#4f222a" stroke="#d9b982" stroke-width="2"/>' +
            '<circle cx="50" cy="46" r="24" fill="' + skin + '" stroke="#2c1d20" stroke-width="2"/>' +
            '<path d="M24,46 Q26,14 50,14 Q74,14 76,46 Q62,30 50,34 Q38,30 24,46 Z" fill="#2c1c22"/>' +
            '<circle cx="40" cy="48" r="3" fill="#5e2a35"/><circle cx="60" cy="48" r="3" fill="#5e2a35"/>' +
            '<path d="' + mouth + '" fill="none" stroke="#7d4448" stroke-width="2" stroke-linecap="round"/>' +
            sweat +
            "</svg>"
        );
    }

    function buildCharacterSVG(charId, expression, heightPx) {
        var cfg = {
            char_A: { coat: "#471e25", hair: "#1f181c", trim: "#d9b982", motif: "🌹", eyes: "#c94b58" },
            char_B: { coat: "#22333b", hair: "#2a2f36", trim: "#88aeb8", motif: "⚗️", eyes: "#73b0c4" },
            char_C: { coat: "#4c3825", hair: "#5a422b", trim: "#e3bd80", motif: "🐰", eyes: "#d99d55" }
        }[charId] || { coat: "#3b2c30", hair: "#221b1d", trim: "#d9b982", motif: "✦", eyes: "#d9b982" };

        var mouthPath = "M 92 78 Q 100 78 108 78";
        var browShift = 0;
        if (expression === "smile") {
            mouthPath = "M 90 76 Q 100 84 110 76";
        } else if (expression === "upset") {
            mouthPath = "M 91 82 Q 100 76 109 82";
            browShift = 3;
        }

        return (
            '<svg viewBox="0 0 200 280" style="height:' + (heightPx || 190) + 'px; width:auto;" xmlns="http://www.w3.org/2000/svg">' +
            '<ellipse cx="100" cy="264" rx="58" ry="10" fill="rgba(0,0,0,0.48)"/>' +
            '<path d="M52,258 L64,128 Q100,112 136,128 L148,258 Z" fill="' + cfg.coat + '" stroke="' + cfg.trim + '" stroke-width="2.5"/>' +
            '<path d="M84,122 L100,164 L116,122" fill="none" stroke="' + cfg.trim + '" stroke-width="2"/>' +
            '<circle cx="100" cy="64" r="34" fill="#efe2d4" stroke="' + cfg.hair + '" stroke-width="2"/>' +
            '<path d="M64,58 Q68,20 100,20 Q134,20 136,58 Q118,38 100,44 Q82,38 64,58 Z" fill="' + cfg.hair + '"/>' +
            '<line x1="80" y1="' + (54 + browShift) + '" x2="92" y2="' + (56 - browShift) + '" stroke="#2c2220" stroke-width="2.5" stroke-linecap="round"/>' +
            '<line x1="108" y1="' + (56 - browShift) + '" x2="120" y2="' + (54 + browShift) + '" stroke="#2c2220" stroke-width="2.5" stroke-linecap="round"/>' +
            '<circle cx="86" cy="63" r="3.5" fill="' + cfg.eyes + '"/><circle cx="114" cy="63" r="3.5" fill="' + cfg.eyes + '"/>' +
            '<path d="' + mouthPath + '" fill="none" stroke="#6b3e3e" stroke-width="2.4" stroke-linecap="round"/>' +
            '<text x="100" y="206" text-anchor="middle" font-size="24">' + cfg.motif + "</text>" +
            "</svg>"
        );
    }

    function renderImageOrSVG(filename, fallbackHtml, className) {
        if (!GameCore.config.useExternalImages || !filename) {
            return fallbackHtml;
        }
        var safeUrl = "img/pictures/" + encodeURIComponent(filename);
        var encodedFallback = encodeURIComponent(fallbackHtml);
        return (
            '<img src="' + safeUrl + '" class="' + (className || "layer-img") + '" alt="' + escapeHtml(filename) +
            '" onerror="var p=this.parentNode; if(p){p.innerHTML=decodeURIComponent(\'' + encodedFallback + "');}\">"
        );
    }

    function setToast(msg) {
        state.toast = msg;
        if (el.toastText) {
            el.toastText.textContent = msg;
        }
    }

    function getItemEmoji(item) {
        if (!item) return "📦";
        if (item.emoji) return item.emoji;
        var map = {
            item_daily: "🧴",
            item_book: "📖",
            item_potion: "⚗️",
            item_dark_potion: "🧪",
            item_forbidden_book: "📕",
            item_food: "🥐",
            item_toy: "🧸",
            item_rose: "🌹",
            item_cake: "🍰",
            item_floral_tool: "✂️",
            item_headphones: "🎧",
            item_candy: "🍬"
        };
        return map[item.id] || "📦";
    }

    function renderHUD() {
        var room = GameRoom.getCurrent();
        if (room) {
            el.hudRoomFloor.textContent = room.floor + " · " + room.floorKey;
            el.hudRoomName.textContent = room.name;
        }

        // AP bar
        var ap = GameAP.getAP();
        var maxAp = GameAP.getMaxAP();
        var apPct = Math.max(0, Math.min(100, (ap / maxAp) * 100));
        el.hudApText.textContent = ap + " / " + maxAp;
        el.hudApFill.style.width = apPct + "%";
        el.hudApFill.style.background =
            apPct <= 20 ? "var(--ap-low)" : apPct <= 50 ? "var(--ap-mid)" : "var(--ap-high)";

        // Blood bar & Heroine status portrait
        var blood = GameAP.getBlood();
        var maxBlood = GameAP.getMaxBlood();
        var isLow = GameAP.isLowBlood();
        el.hudBloodText.textContent = blood + " / " + maxBlood;
        el.hudBloodFill.style.width = Math.max(0, Math.min(100, (blood / maxBlood) * 100)) + "%";
        el.hudBloodTrack.classList.toggle("is-alert", isLow);
        el.mcAvatarFrame.classList.toggle("is-low-blood", isLow);
        var statusFile = isLow ? "ui_mc_status_tired.png" : "ui_mc_status_normal.png";
        el.mcAvatarFrame.innerHTML = renderImageOrSVG(statusFile, buildHeroineAvatarSVG(), "layer-img");
        el.mcStatusLabel.textContent = isLow ? "⚠️ 貧血警戒（可吃糖果）" : "狀態：良好";
        el.mcStatusLabel.style.color = isLow ? "#ff8b94" : "var(--accent-gold)";
        el.hudGoldText.textContent = "💰 " + GameCore.getGold() + " G";

        // Bottom-right Date & Time box
        el.hudDateBar.textContent = GameTime.isFinished()
            ? "第 30 天完結"
            : "DAY " + String(GameTime.getDay()).padStart(2, "0") + " · " + GameTime.getWeekday();
        el.hudTimePeriod.textContent = GameTime.isFinished() ? "結束" : GameTime.getPeriod();
        el.hudTimeRange.textContent = GameTime.isFinished() ? "—" : GameTime.getPeriodTimeRange();
        el.btnSleep.textContent = (room && room.id === "room_mc") ? "💤 就寢睡覺" : "🛏️ 回房睡覺";
    }

    function renderModeA() {
        var room = GameRoom.getCurrent();
        if (!room) return;

        el.layerBg.innerHTML = renderImageOrSVG(room.bg, buildRoomSVG(room.id), "layer-img");

        var pKey = GameTime.getPeriodKey() || "morning";
        var lightFile = GameRoom.getLightFilename(room.id);
        el.layerLight.className = "stage-layer light-" + pKey;
        if (GameCore.config.useExternalImages && lightFile) {
            el.layerLight.innerHTML =
                '<img src="img/pictures/' + encodeURIComponent(lightFile) + '" class="layer-img" alt="" onerror="this.remove()">';
        } else {
            el.layerLight.innerHTML = "";
        }

        if (GameCore.config.useExternalImages && room.fg) {
            el.layerFg.innerHTML =
                '<img src="img/pictures/' + encodeURIComponent(room.fg) + '" class="layer-img" alt="" onerror="this.remove()">';
        } else {
            el.layerFg.innerHTML = "";
        }

        var slotsText = room.bg + (lightFile ? " + " + lightFile : "");
        el.bgAssetBadge.innerHTML = assetTag(slotsText);

        // Entities: Characters, Pickups, Facilities (sleep / minigame / shop)
        var charsHere = GameSchedule.getCharactersInRoom(room.id);
        var pickups = GameRoom.getAvailablePickups(room.id);
        var entitiesHtml = "";

        if (charsHere.length > 0) {
            entitiesHtml += '<div class="room-characters-stage">';
            charsHere.forEach(function (ch) {
                var aff = GameAffection.get(ch.charId);
                var cap = GameAffection.getCap(ch.charId);
                var loy = GameAffection.getLoyalty(ch.charId);
                var locked = GameAffection.isStageLocked(ch.charId);
                var spriteMarkup = renderImageOrSVG(ch.sprite, buildCharacterSVG(ch.charId, "base", 185), "layer-img");
                entitiesHtml +=
                    '<button type="button" class="char-hotspot" data-char="' + ch.charId + '">' +
                    (ch.isSpecialCG || locked ? '<span class="char-hotspot-badge">!</span>' : "") +
                    '<div class="char-sprite-frame">' + spriteMarkup + "</div>" +
                    '<div class="char-hotspot-name">' + escapeHtml(ch.name) + "</div>" +
                    '<div class="char-hotspot-act">' + escapeHtml(ch.activity) + "</div>" +
                    '<div class="char-hotspot-aff">好感 ' + aff + "/" + cap + (locked ? "🔒" : "") + " · 忠誠 " + loy + "</div>" +
                    assetTag(ch.sprite) +
                    "</button>";
            });
            entitiesHtml += "</div>";
        }

        pickups.forEach(function (pk) {
            var item = GameInteraction.getItem(pk.itemId);
            if (!item) return;
            var prefix = pk.isPuzzle ? "🔍 關鍵：" : "✨ 小驚喜：";
            entitiesHtml +=
                '<button type="button" class="pickup-hotspot" style="left:' + pk.x + "%; top:" + pk.y + '%;" data-slot="' + escapeHtml(pk.slotKey) + '" data-item="' + escapeHtml(pk.itemId) + '">' +
                "<span>" + prefix + getItemEmoji(item) + " " + escapeHtml(item.name) + "</span>" +
                "</button>";
        });

        var facilityBtns = "";
        if (room.canSleep) {
            facilityBtns += '<button type="button" class="btn-gold facility-hotspot" data-facility="sleep">🛏️ ' + escapeHtml(room.facilityLabel) + "</button>";
        } else if (room.hasShop) {
            facilityBtns += '<button type="button" class="btn-gold facility-hotspot" data-facility="shop">🛒 ' + escapeHtml(room.facilityLabel) + "</button>";
        } else if (room.minigame) {
            facilityBtns += '<button type="button" class="btn-gold facility-hotspot" data-facility="minigame" data-game="' + escapeHtml(room.minigame) + '">✦ ' + escapeHtml(room.facilityLabel) + "</button>";
        }

        var roomPuzzle = GameInteraction.getRoomPuzzle(room.id);
        if (roomPuzzle) {
            var puzzleStyle = facilityBtns ? ' style="bottom:118px;"' : "";
            facilityBtns += '<button type="button" class="btn-gold facility-hotspot" data-facility="puzzle"' + puzzleStyle + ">" + escapeHtml(roomPuzzle.label) + "</button>";
        }
        entitiesHtml += facilityBtns;

        el.layerEntities.innerHTML = entitiesHtml;

        el.layerEntities.querySelectorAll(".char-hotspot").forEach(function (btn) {
            btn.addEventListener("click", function () {
                GameUI.openModeB(btn.getAttribute("data-char"));
            });
        });

        el.layerEntities.querySelectorAll(".pickup-hotspot").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var res = GameInteraction.pickupItem(room.id, btn.getAttribute("data-slot"), btn.getAttribute("data-item"));
                setToast(res.message);
                GameUI.render();
            });
        });

        el.layerEntities.querySelectorAll(".facility-hotspot").forEach(function (facBtn) {
            facBtn.addEventListener("click", function () {
                var kind = facBtn.getAttribute("data-facility");
                if (kind === "sleep") {
                    GameUI.doSleep();
                } else if (kind === "shop") {
                    state.modal = "shop";
                    GameUI.render();
                } else if (kind === "minigame") {
                    GameUI.openMinigame(facBtn.getAttribute("data-game"));
                } else if (kind === "puzzle") {
                    var pRes = GameInteraction.interactRoomPuzzle(room.id);
                    setToast(pRes.message);
                    GameUI.render();
                }
            });
        });

        // 4 Isometric Diagonal Arrows (nw ↖ / ne ↗ / sw ↙ / se ↘)
        var dirs = [
            { key: "nw", cls: "nav-nw", arrow: "↖" },
            { key: "ne", cls: "nav-ne", arrow: "↗" },
            { key: "sw", cls: "nav-sw", arrow: "↙" },
            { key: "se", cls: "nav-se", arrow: "↘" }
        ];
        var arrowsHtml = "";
        dirs.forEach(function (d) {
            var targetId = room.neighbors && room.neighbors[d.key];
            if (!targetId) return;
            var target = GameRoom.get(targetId);
            if (!target) return;
            var unlocked = GameRoom.isUnlocked(targetId);
            var labelText = (room.dirLabels && room.dirLabels[d.key]) || target.name;
            arrowsHtml +=
                '<button type="button" class="nav-arrow ' + d.cls + (unlocked ? "" : " is-locked") + '" data-dir="' + d.key + '">' +
                "<span>" + d.arrow + " " + escapeHtml(labelText) + (unlocked ? "" : " 🔒") + "</span>" +
                "</button>";
        });
        el.navContainer.innerHTML = arrowsHtml;
        el.navContainer.querySelectorAll(".nav-arrow").forEach(function (btn) {
            btn.addEventListener("click", function () {
                GameUI.moveByDir(btn.getAttribute("data-dir"));
            });
        });
    }

    // 04_talk.png: Right Large Portrait + Semi-transparent Bottom Dialogue
    function renderModeB() {
        if (!state.modeB) {
            el.overlayModeB.classList.add("hidden");
            return;
        }
        el.overlayModeB.classList.remove("hidden");
        var mb = state.modeB;
        var cid = mb.charId;
        var charData = GameAffection.getCharData(cid);
        var aff = GameAffection.get(cid);
        var cap = GameAffection.getCap(cid);
        var loy = GameAffection.getLoyalty(cid);
        var locked = GameAffection.isStageLocked(cid);
        var roomId = GameRoom.getCurrentId();

        var portraitFile = charData.portraitPrefix + "_" + (mb.expression || "base") + ".png";
        var portraitSvg = buildCharacterSVG(cid, mb.expression || "base", 610);

        var talkCount = GameAffection.getDailyCount(cid, "talk");
        var giftCount = GameAffection.getDailyCount(cid, "gift");
        var bloodCount = GameAffection.getDailyCount(cid, "blood");

        var intReq = GameAffection.getRequired(cid, "intimate");
        var intAdvReq = GameAffection.getRequired(cid, "intimateAdv");
        var bloodReq = GameAffection.getRequired(cid, "blood");

        var invList = GameCore.getInventoryList().filter(function (entry) {
            var it = GameInteraction.getItem(entry.id);
            return it && !it.puzzleItem;
        });
        var giftTrayHtml = "";
        if (mb.giftOpen) {
            if (invList.length === 0) {
                giftTrayHtml = '<div class="gift-tray"><div>背包內目前沒有可贈送的道具。</div></div>';
            } else {
                var btns = invList.map(function (entry) {
                    var item = GameInteraction.getItem(entry.id);
                    var isFav = GameAffection.isFavoriteItem(cid, entry.id);
                    return (
                        '<button type="button" class="gift-item-btn" data-item="' + entry.id + '">' +
                        getItemEmoji(item) + " " + escapeHtml(item ? item.name : entry.id) + " ×" + entry.qty +
                        (isFav ? " ★偏好" : "") +
                        "</button>"
                    );
                }).join("");
                giftTrayHtml =
                    '<div class="gift-tray">' +
                    '<div style="font-size:12.5px; color:var(--accent-gold);">選擇贈送道具（每日送禮限 1 次）：</div>' +
                    '<div class="gift-tray-items">' + btns + "</div>" +
                    "</div>";
            }
        }

        var sceneGroups = GameInteraction.getAvailableSceneMoves(cid, roomId);
        var sceneMoveHtml = "";
        if (sceneGroups.length > 0) {
            var grpIdx = Math.min(mb.selectedGroupIdx || 0, sceneGroups.length - 1);
            var grp = sceneGroups[grpIdx];
            var posIdx = Math.min(mb.selectedPosIdx || 0, grp.positions.length - 1);
            var pos = grp.positions[posIdx];
            var posTabs = grp.positions.map(function (p, i) {
                return '<button type="button" class="pos-tab' + (i === posIdx ? " active" : "") + '" data-pos="' + i + '">' + escapeHtml(p.label) + "</button>";
            }).join("");
            sceneMoveHtml =
                '<div class="scene-move-panel">' +
                '<div style="font-size:12.5px; color:var(--accent-gold); font-weight:600;">專屬場所互動：' + escapeHtml(grp.title) + "</div>" +
                '<div class="pos-tabs">' + posTabs + "</div>" +
                '<div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-top:6px;">' +
                '<div style="font-size:12px; color:var(--text-muted);">' + escapeHtml(pos.desc) + "</div>" +
                '<button type="button" class="btn-crimson" id="btn-exec-scene-move" data-grp="' + grp.groupId + '" data-pos="' + posIdx + '">執行 (-30 AP)</button>' +
                "</div></div>";
        }

        var toneTier = GameInteraction.getToneTier(cid);
        var topicHtml = "";
        if (mb.activeTopic) {
            var choiceBtns = mb.activeTopic.choices.map(function (ch, idx) {
                return (
                    '<button type="button" class="talk-choice-btn" data-choice="' + idx + '">' +
                    (idx + 1) + ". " + escapeHtml(ch.text) +
                    "</button>"
                );
            }).join("");
            topicHtml =
                '<div class="talk-topic-panel">' +
                '<div class="talk-topic-head"><span>💬 選擇回應（' + escapeHtml(mb.activeTopic.tag) + '｜-15 AP）</span>' +
                '<button type="button" id="btn-cancel-topic" style="padding:2px 8px; font-size:11.5px;">先算了</button></div>' +
                '<div class="talk-choice-list">' + choiceBtns + "</div>" +
                "</div>";
        }

        var actionsSectionHtml = mb.activeTopic
            ? topicHtml
            : (
                '<div class="modeb-actions-grid">' +
                '<button type="button" class="action-tile" data-act="talk" ' + (talkCount >= 1 ? "disabled" : "") + ">" +
                '<span class="action-tile-title">💬 日常聊天</span><span class="action-tile-sub">-15 AP｜依回應 +2~5</span></button>' +
                '<button type="button" class="action-tile" data-act="toggleGift" ' + (giftCount >= 1 ? "disabled" : "") + ">" +
                '<span class="action-tile-title">🎁 贈送禮物</span><span class="action-tile-sub">-10 AP｜普通+1~2／偏好+5~10</span></button>' +
                '<button type="button" class="action-tile" data-act="blood" ' + (aff < bloodReq || bloodCount >= 1 ? "disabled" : "") + ">" +
                '<span class="action-tile-title">🩸 獻血</span><span class="action-tile-sub">-20 AP · 血-20｜忠誠+10~15</span></button>' +
                '<button type="button" class="action-tile" data-act="intimate" ' + (aff < intReq ? "disabled" : "") + ">" +
                '<span class="action-tile-title">✦ 親密互動</span><span class="action-tile-sub">門檻 ' + intReq + "｜-30 AP</span></button>" +
                '<button type="button" class="action-tile" data-act="intimateAdv" ' + (aff < intAdvReq ? "disabled" : "") + ">" +
                '<span class="action-tile-title">❖ 進階親密</span><span class="action-tile-sub">門檻 ' + intAdvReq + "｜-30 AP</span></button>" +
                "</div>" +
                giftTrayHtml +
                sceneMoveHtml
            );

        el.overlayModeB.innerHTML =
            '<div class="talk-portrait-meta">' + assetTag(portraitFile) + '<button type="button" id="btn-modeb-close">返回探索</button></div>' +
            '<div class="talk-portrait-right">' + renderImageOrSVG(portraitFile, portraitSvg, "layer-img") + "</div>" +
            '<div class="talk-control-panel">' +
            '<div class="talk-char-head">' +
            "<div>" +
            '<div class="talk-char-name">' + escapeHtml(charData.name + " · " + charData.title) + "</div>" +
            '<div class="talk-char-sub">個性：' + escapeHtml(charData.traits) + "｜偏好：" + escapeHtml(charData.favoriteLabel) + "</div>" +
            "</div>" +
            '<span class="tone-tier-badge tier-' + toneTier.id + '">關係：' + escapeHtml(toneTier.label) + "</span>" +
            "</div>" +
            '<div class="dual-bars-grid">' +
            '<div><div class="stat-bar-head"><span>♥ 好感度</span><span>' + aff + " / " + cap + "</span></div>" +
            '<div class="aff-track"><div class="aff-fill" style="width:' + Math.min(100, aff) + '%"></div></div></div>' +
            '<div><div class="stat-bar-head"><span>🩸 忠誠度（捐血值）</span><span>' + loy + " / 100</span></div>" +
            '<div class="aff-track"><div class="loyalty-fill" style="width:' + Math.min(100, loy) + '%"></div></div></div>' +
            "</div>" +
            (locked ? '<div class="stage-lock-banner">🔒 已達本階段上限 ' + cap + '，請完成【' + escapeHtml(charData.breakthroughName) + "】突破至 " + GameAffection.getNextCap(cid) + "。</div>" : "") +
            '<div class="daily-chips">' +
            '<span class="daily-chip">今日聊天 ' + talkCount + '/1</span>' +
            '<span class="daily-chip">今日送禮 ' + giftCount + '/1</span>' +
            '<span class="daily-chip">今日獻血 ' + bloodCount + '/1</span>' +
            '<span class="daily-chip">目前血量 ' + GameAP.getBlood() + '/100</span>' +
            "</div>" +
            actionsSectionHtml +
            "</div>" +
            '<div class="talk-dialogue-translucent">' +
            '<div><div class="talk-speaker-tag">' + escapeHtml(charData.name) + '</div><div class="talk-dialogue-text">' + escapeHtml(mb.dialogue) + "</div></div>" +
            '<div class="talk-dialogue-foot">' + assetTag("ui_dialogue.png / 04_talk") + "<span>" + escapeHtml((mb.contextTag ? mb.contextTag + "｜" : "") + "地點：" + GameRoom.getCurrent().name) + "</span></div>" +
            "</div>";

        $("btn-modeb-close").addEventListener("click", function () {
            state.modeB = null;
            GameUI.render();
        });

        var cancelTopicBtn = $("btn-cancel-topic");
        if (cancelTopicBtn) {
            cancelTopicBtn.addEventListener("click", function () {
                mb.activeTopic = null;
                var g = GameInteraction.getGreeting(cid, roomId);
                mb.dialogue = g.dialogue;
                mb.expression = g.expression;
                mb.contextTag = g.contextTag;
                renderModeB();
            });
        }

        el.overlayModeB.querySelectorAll(".talk-choice-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                if (!mb.activeTopic) return;
                var idx = Number(btn.getAttribute("data-choice"));
                var topicId = mb.activeTopic.id;
                var res = GameInteraction.resolveTalkChoice(cid, topicId, idx);
                mb.activeTopic = null;
                mb.expression = res.expression;
                mb.dialogue = res.dialogue;
                mb.contextTag = res.moodTag || toneTier.label;
                setToast(res.message);
                handlePostActionTransition(res.triggeredEvent, cid, false);
            });
        });

        el.overlayModeB.querySelectorAll(".action-tile").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var act = btn.getAttribute("data-act");
                if (act === "toggleGift") {
                    mb.giftOpen = !mb.giftOpen;
                    renderModeB();
                    return;
                }
                if (act === "talk") {
                    var topicRes = GameInteraction.startTalkTopic(cid, roomId);
                    if (!topicRes.ok) {
                        mb.expression = "upset";
                        mb.dialogue = "（" + topicRes.message + "）";
                        setToast(topicRes.message);
                        renderModeB();
                        return;
                    }
                    mb.giftOpen = false;
                    mb.activeTopic = topicRes.topic;
                    mb.expression = topicRes.topic.promptExpression || "base";
                    mb.dialogue = topicRes.topic.prompt;
                    mb.contextTag = "話題：" + topicRes.topic.tag;
                    renderModeB();
                    return;
                }
                var res = GameInteraction.performCharacterAction(cid, act);
                mb.expression = res.expression;
                mb.dialogue = res.dialogue;
                setToast(res.message);
                handlePostActionTransition(res.triggeredEvent, cid, res.fainted);
            });
        });

        el.overlayModeB.querySelectorAll(".gift-item-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var res = GameInteraction.giveGift(cid, btn.getAttribute("data-item"));
                mb.giftOpen = false;
                mb.expression = res.ok ? res.expression : "upset";
                if (res.ok) mb.dialogue = res.dialogue;
                setToast(res.message);
                handlePostActionTransition(res.triggeredEvent, cid, false);
            });
        });

        el.overlayModeB.querySelectorAll(".pos-tab").forEach(function (btn) {
            btn.addEventListener("click", function () {
                mb.selectedPosIdx = Number(btn.getAttribute("data-pos"));
                renderModeB();
            });
        });

        var execSceneBtn = $("btn-exec-scene-move");
        if (execSceneBtn) {
            execSceneBtn.addEventListener("click", function () {
                var res = GameInteraction.performSceneMove(
                    execSceneBtn.getAttribute("data-grp"),
                    Number(execSceneBtn.getAttribute("data-pos"))
                );
                if (res.ok) {
                    mb.expression = "smile";
                    mb.dialogue = "【" + res.position.label + "】" + res.position.desc;
                }
                setToast(res.message);
                handlePostActionTransition(null, cid, false);
            });
        }
    }

    function handlePostActionTransition(triggeredEvent, activeCharId, fainted) {
        if (fainted) {
            state.modeB = null;
            state.savingSummary = GameCore.state.lastSleepSummary;
            GameUI.render();
            return;
        }
        if (GameTime.isFinished()) {
            state.modeB = null;
            state.screen = "ending";
            GameUI.render();
            return;
        }
        if (triggeredEvent) {
            state.cgEvent = triggeredEvent;
            GameUI.render();
            return;
        }
        if (state.modeB && activeCharId) {
            var roomId = GameRoom.getCurrentId();
            var stillHere = GameSchedule.getCharactersInRoom(roomId).some(function (c) {
                return c.charId === activeCharId;
            });
            if (!stillHere) {
                state.modeB = null;
            }
        }
        GameUI.render();
    }

    // 05_saving.png: 每日入睡／昏倒結算與自動存檔畫面
    function renderSavingOverlay() {
        if (!state.savingSummary) {
            el.overlaySaving.classList.add("hidden");
            return;
        }
        el.overlaySaving.classList.remove("hidden");
        var s = state.savingSummary;
        var titleMap = {
            normal: "DAY " + String(s.dayEnded).padStart(2, "0") + " 結束 · 充足睡眠",
            late: "DAY " + String(s.dayEnded).padStart(2, "0") + " 結束 · 深夜就寢",
            forced: "DAY " + String(s.dayEnded).padStart(2, "0") + " 結束 · 強制睡眠",
            faint: "DAY " + String(s.dayEnded).padStart(2, "0") + " 中斷 · 貧血昏倒"
        };
        var bloodDeltaStr = s.type === "faint"
            ? "重置至 " + s.bloodAfter + " / 100"
            : (s.bloodDelta >= 0 ? "+" + s.bloodDelta : String(s.bloodDelta)) + "（" + s.bloodAfter + " / 100）";

        el.overlaySaving.innerHTML =
            '<div class="saving-center-box">' +
            '<h2 class="saving-title">' + escapeHtml(titleMap[s.type] || "每日結算") + "</h2>" +
            '<p class="saving-narrative">' + escapeHtml(s.narrative) + "</p>" +
            '<div class="saving-deltas">' +
            '<div class="saving-pill">⚡ 隔天 AP：<strong>' + s.apRestored + " / 100</strong></div>" +
            '<div class="saving-pill">🩸 血量變化：<strong>' + escapeHtml(bloodDeltaStr) + "</strong></div>" +
            "</div>" +
            '<button type="button" class="btn-gold" id="btn-saving-continue">' +
            (s.finished ? "前往第 30 天結局結算" : "迎接 DAY " + String(s.newDay).padStart(2, "0") + " 上午") +
            "</button>" +
            "</div>" +
            '<div class="saving-corner-badge">' +
            '<div class="saving-dots">saving...</div>' +
            '<div class="saving-sub">每日結束自動存檔完成</div>' +
            assetTag("05_saving / sys_saving_bg.png") +
            "</div>";

        $("btn-saving-continue").addEventListener("click", function () {
            var isDone = Boolean(s.finished || GameTime.isFinished());
            state.savingSummary = null;
            if (isDone) {
                state.screen = "ending";
            }
            GameUI.render();
        });
    }

    function renderCGEventOverlay() {
        if (!state.cgEvent) {
            el.overlayCG.classList.add("hidden");
            return;
        }
        el.overlayCG.classList.remove("hidden");
        var evt = state.cgEvent;
        var file = evt.cgFile || evt.file || "cg_placeholder.png";
        var title = evt.title || evt.id;
        var note = evt.scriptNote || evt.hint || "【CG 圖鑑檢視模式】";

        var cgSvg =
            '<svg viewBox="0 0 1280 720" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' +
            '<defs><radialGradient id="cgBg" cx="50%" cy="40%" r="70%"><stop offset="0%" stop-color="#3a2329"/><stop offset="100%" stop-color="#120d0f"/></radialGradient></defs>' +
            '<rect width="1280" height="720" fill="url(#cgBg)"/>' +
            '<rect x="64" y="48" width="1152" height="540" rx="12" fill="none" stroke="#d9b982" stroke-opacity="0.45" stroke-width="2"/>' +
            '<text x="640" y="250" text-anchor="middle" fill="#d9b982" font-size="34" font-family="serif">' + escapeHtml(title) + "</text>" +
            '<text x="640" y="310" text-anchor="middle" fill="#efe6d8" font-size="20">預留事件 CG 插槽：' + escapeHtml(file) + "</text>" +
            '<text x="640" y="365" text-anchor="middle" fill="#b5a798" font-size="16">' + escapeHtml(evt.conditionText || evt.hint || "") + "</text>" +
            "</svg>";

        el.overlayCG.innerHTML =
            '<div class="cg-stage-frame">' + renderImageOrSVG(file, cgSvg, "layer-img") +
            '<div style="position:absolute; top:14px; left:16px;">' + assetTag(file) + "</div></div>" +
            '<div class="cg-dialogue-card"><div>' +
            '<div style="font-family:var(--font-serif); font-size:18px; color:var(--accent-gold); margin-bottom:4px;">' + escapeHtml(evt.id + " · " + title) + "</div>" +
            '<div style="font-size:14px; color:var(--text-primary); line-height:1.6;">' + escapeHtml(note) + "</div></div>" +
            '<button type="button" class="btn-gold" id="btn-close-cg">' + (evt.previewOnly ? "關閉預覽" : "收錄圖鑑並繼續") + "</button></div>";

        $("btn-close-cg").addEventListener("click", function () {
            state.cgEvent = null;
            GameUI.render();
        });
    }

    function renderModal() {
        if (!state.modal) {
            el.modalBackdrop.classList.add("hidden");
            return;
        }
        el.modalBackdrop.classList.remove("hidden");

        var title = "";
        var bodyHtml = "";

        if (state.modal === "bag") {
            // 02_bag_open.png & 02_bag_open&select.png
            title = "🎒 bag 隨身背包（點選道具檢視，消耗品可直接使用）";
            var list = GameCore.getInventoryList();
            if (list.length === 0) {
                state.selectedBagItem = null;
                bodyHtml = '<p style="color:var(--text-muted);">背包目前為空。可在各房間拾取道具、通過小遊戲獲得糖果，或至「教堂 → 告解室」商店購買。</p>';
            } else {
                if (!state.selectedBagItem || GameCore.getItemCount(state.selectedBagItem) <= 0) {
                    state.selectedBagItem = list[0].id;
                }
                var slotsHtml = list.map(function (entry) {
                    var item = GameInteraction.getItem(entry.id);
                    var selected = entry.id === state.selectedBagItem;
                    return (
                        '<button type="button" class="bag-slot' + (selected ? " is-selected" : "") + '" data-bag-item="' + entry.id + '">' +
                        '<span class="bag-slot-emoji">' + getItemEmoji(item) + "</span>" +
                        '<span class="bag-slot-name">' + escapeHtml(item ? item.name : entry.id) + "</span>" +
                        '<span class="bag-slot-qty">×' + entry.qty + "</span>" +
                        "</button>"
                    );
                }).join("");

                var selItem = GameInteraction.getItem(state.selectedBagItem);
                var useBtnHtml = (selItem && selItem.consumable)
                    ? '<button type="button" class="btn-gold" id="btn-bag-use" data-item="' + selItem.id + '">使用（回復 +' + (selItem.bloodRestore || 0) + " 血量）</button>"
                    : '<span style="font-size:12px; color:var(--text-muted);">（不可消耗道具：僅顯示說明，可於對話中贈送）</span>';

                bodyHtml =
                    '<div class="bag-grid">' + slotsHtml + "</div>" +
                    '<div class="bag-detail-panel">' +
                    '<div class="bag-detail-top">' +
                    '<div><strong style="font-size:17px; color:var(--accent-gold);">' + getItemEmoji(selItem) + " " + escapeHtml(selItem.name) + "</strong>" +
                    ' <span style="font-size:12px; color:var(--text-muted);">[' + escapeHtml(selItem.category) + "]</span> " + assetTag(selItem.icon) + "</div>" +
                    useBtnHtml +
                    "</div>" +
                    '<div style="font-size:14px; line-height:1.6;">' + escapeHtml(selItem.desc) + "</div>" +
                    "</div>";
            }
        } else if (state.modal === "boys") {
            // 03_boys.png: 3 Medium Portraits + Affection & Loyalty Bars + Weekly Schedule tab
            title = "♥ boys 男主狀態總覽（好感與忠誠／捐血值）";
            var tabs =
                '<div class="tab-strip">' +
                '<button type="button" class="tab-btn' + (state.boysTab === "status" ? " active" : "") + '" data-btab="status">三位男主好感＆忠誠</button>' +
                '<button type="button" class="tab-btn' + (state.boysTab === "schedule" ? " active" : "") + '" data-btab="schedule">7 日日常週表查詢</button>' +
                "</div>";

            if (state.boysTab === "status") {
                var cards = GameAffection.getAllIds().map(function (cid) {
                    var d = GameAffection.getCharData(cid);
                    var aff = GameAffection.get(cid);
                    var cap = GameAffection.getCap(cid);
                    var loy = GameAffection.getLoyalty(cid);
                    var locked = GameAffection.isStageLocked(cid);
                    var posNow = GameSchedule.getAllCurrentPositions().find(function (p) { return p.charId === cid; });
                    var midFile = d.portraitPrefix + "_mid.png";
                    return (
                        '<div class="boy-card">' +
                        '<div class="boy-mid-portrait">' + renderImageOrSVG(midFile, buildCharacterSVG(cid, "base", 190), "layer-img") + "</div>" +
                        '<strong style="font-family:var(--font-serif); font-size:17px; color:var(--accent-gold);">' + escapeHtml(d.name + " · " + d.title) + "</strong>" +
                        '<div style="font-size:12px; color:var(--text-muted);">目前：' + escapeHtml(posNow ? posNow.roomName + "（" + posNow.activity + "）" : "—") + "</div>" +
                        '<div class="boy-bars">' +
                        '<div><div class="stat-bar-head"><span>♥ 好感</span><span>' + aff + " / " + cap + (locked ? " 🔒" : "") + "</span></div>" +
                        '<div class="aff-track"><div class="aff-fill" style="width:' + Math.min(100, aff) + '%"></div></div></div>' +
                        '<div><div class="stat-bar-head"><span>🩸 忠誠（捐血值）</span><span>' + loy + " / 100</span></div>" +
                        '<div class="aff-track"><div class="loyalty-fill" style="width:' + Math.min(100, loy) + '%"></div></div></div>' +
                        "</div>" +
                        (locked ? '<div style="font-size:11.5px; color:#ffadb4;">突破任務：' + escapeHtml(d.breakthroughName) + "</div>" : "") +
                        assetTag(midFile) +
                        "</div>"
                    );
                }).join("");
                bodyHtml = tabs + '<div class="boys-grid-3">' + cards + "</div>";
            } else {
                var cTabs = GameAffection.getAllIds().map(function (cid) {
                    return '<button type="button" class="tab-btn' + (state.boysSchedChar === cid ? " active" : "") + '" data-bchar="' + cid + '">' + escapeHtml(GameAffection.getName(cid)) + "</button>";
                }).join("");
                var rows = GameSchedule.getWeeklyTable(state.boysSchedChar);
                var wNow = GameTime.getWeekdayIndex();
                var pNow = GameTime.getPeriodIndex();
                var tbody = rows.map(function (r, wi) {
                    var tds = r.slots.map(function (s, pi) {
                        var isNow = wi === wNow && pi === pNow;
                        return '<td class="' + (isNow ? "sched-cell-now" : "") + '"><div><strong>' + escapeHtml(s.roomName) + '</strong></div><div style="font-size:11.5px; color:var(--text-muted);">' + escapeHtml(s.activity) + (s.isSpecialCG ? " ★" : "") + "</div></td>";
                    }).join("");
                    return "<tr><td><strong>" + escapeHtml(r.weekday) + "</strong></td>" + tds + "</tr>";
                }).join("");
                bodyHtml = tabs + '<div class="tab-strip">' + cTabs + '</div><table class="sched-table"><thead><tr><th>星期</th><th>上午</th><th>下午</th><th>夜晚</th><th>深夜</th></tr></thead><tbody>' + tbody + "</tbody></table>";
            }
        } else if (state.modal === "shop") {
            title = "🛒 教堂告解室商店（目前金幣：💰 " + GameCore.getGold() + " G）";
            var shopCards = GameInteraction.shopCatalog.map(function (entry) {
                var item = GameInteraction.getItem(entry.itemId);
                var owned = GameCore.getItemCount(entry.itemId);
                var canAfford = GameCore.getGold() >= entry.price;
                return (
                    '<div class="info-card" style="display:flex; flex-direction:column; justify-content:space-between; gap:8px;">' +
                    "<div>" +
                    '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                    '<strong style="color:var(--accent-gold);">' + getItemEmoji(item) + " " + escapeHtml(item.name) + "</strong>" +
                    '<span style="font-size:12px; color:#e6c283;">' + entry.price + " G</span></div>" +
                    '<div style="font-size:11.5px; color:var(--text-muted); margin:4px 0;">' + escapeHtml(entry.tag) + "｜持有：" + owned + "</div>" +
                    '<div style="font-size:12.5px; line-height:1.45;">' + escapeHtml(item.desc) + "</div>" +
                    "</div>" +
                    '<button type="button" class="btn-gold btn-buy-item" data-buy="' + entry.itemId + '" ' + (canAfford ? "" : "disabled") + ">購買（" + entry.price + " G）</button>" +
                    "</div>"
                );
            }).join("");
            bodyHtml = '<p style="margin-top:0; font-size:13px; color:var(--text-muted);">通過小遊戲可獲得金幣與糖果獎勵；糖果可於背包無限次食用補血。</p><div class="grid-cards">' + shopCards + "</div>";
        } else if (state.modal === "map") {
            title = "🗺️ 古堡與周邊 19 區域地圖（移動 0 AP）";
            var currentId = GameRoom.getCurrentId();
            var positions = GameSchedule.getAllCurrentPositions();
            bodyHtml = GameRoom.getFloorLayout().map(function (fl) {
                var cards = fl.rooms.map(function (rid) {
                    var r = GameRoom.get(rid);
                    var unlocked = GameRoom.isUnlocked(rid);
                    var chars = positions.filter(function (p) { return p.room === rid; });
                    var pills = chars.map(function (c) {
                        return '<span class="map-char-pill">' + escapeHtml(c.name) + "</span>";
                    }).join("");
                    return (
                        '<button type="button" class="map-room-btn' + (rid === currentId ? " is-current" : "") + (unlocked ? "" : " is-locked") + '" data-room="' + rid + '">' +
                        '<div style="font-weight:700; font-size:13.5px;">' + escapeHtml(r.name) + (rid === currentId ? "（目前）" : "") + (unlocked ? "" : " 🔒") + "</div>" +
                        '<div class="map-char-pills">' + pills + "</div>" +
                        (!unlocked ? '<div style="font-size:11px; color:#e699a0;">' + escapeHtml(r.lock.reason) + "</div>" : "") +
                        "</button>"
                    );
                }).join("");
                return '<div class="map-floor-group"><div class="map-floor-title">' + escapeHtml(fl.floorName) + '</div><div class="map-rooms-row">' + cards + "</div></div>";
            }).join("");
        } else if (state.modal === "gallery") {
            var prog = GameGallery.getProgress();
            title = "🖼️ 回想與 CG 圖鑑（已解鎖 " + prog.unlocked + " / " + prog.total + " · " + prog.percent + "%）";
            var filterBtns =
                '<div class="tab-strip">' +
                '<button type="button" class="tab-btn' + (state.galleryFilter === "all" ? " active" : "") + '" data-gfilter="all">全部插槽</button>' +
                '<button type="button" class="tab-btn' + (state.galleryFilter === "event" ? " active" : "") + '" data-gfilter="event">特殊事件 CG (9)</button>' +
                '<button type="button" class="tab-btn' + (state.galleryFilter === "move" ? " active" : "") + '" data-gfilter="move">互動演出槽</button>' +
                "</div>";
            var items = GameGallery.getAll(state.galleryFilter === "all" ? null : state.galleryFilter);
            bodyHtml = filterBtns + '<div class="grid-cards">' + items.map(function (item) {
                return (
                    '<div class="info-card gallery-card' + (item.unlocked ? "" : " is-locked") + '">' +
                    '<div style="font-weight:700; color:' + (item.unlocked ? "var(--accent-gold)" : "var(--text-muted)") + ';">' + (item.unlocked ? "★ " : "🔒 ") + escapeHtml(item.title) + "</div>" +
                    '<div style="font-size:12px; color:var(--text-muted); margin:6px 0;">' + escapeHtml(item.hint) + "</div>" +
                    '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">' + assetTag(item.file) +
                    (item.unlocked ? '<button type="button" class="btn-preview-cg" data-cg="' + item.id + '">檢視</button>' : "") + "</div></div>"
                );
            }).join("") + "</div>";
        } else if (state.modal === "esc") {
            title = "⚙️ 系統選單：存檔／讀檔／設定（ESC）";
            var slots = GameSave.listSlots().map(function (s) {
                var timeStr = (!s.empty && s.entry.savedAt) ? " · " + new Date(s.entry.savedAt).toLocaleString("zh-TW", { hour12: false }) : "";
                var desc = s.empty ? "尚無存檔資料" : "DAY " + String(s.entry.summary.day).padStart(2, "0") + " · " + s.entry.summary.period + " · " + s.entry.summary.roomName + timeStr;
                var affLine = s.empty ? "" : "男主1:" + s.entry.summary.affection.char_A + " / 男主2:" + s.entry.summary.affection.char_B + " / 男主3:" + s.entry.summary.affection.char_C;
                return (
                    '<div class="save-slot-row"><div>' +
                    '<div style="font-weight:700; color:var(--accent-gold);">' + escapeHtml(s.label) + "</div>" +
                    '<div style="font-size:12px; color:var(--text-primary);">' + escapeHtml(desc) + "</div>" +
                    (affLine ? '<div style="font-size:11px; color:var(--text-muted);">' + escapeHtml(affLine) + "</div>" : "") +
                    '</div><div class="save-slot-actions">' +
                    (s.slotKey !== "auto" && state.screen === "play" ? '<button type="button" class="btn-gold btn-save-slot" data-slot="' + s.slotKey + '">存檔</button>' : "") +
                    (!s.empty ? '<button type="button" class="btn-load-slot" data-slot="' + s.slotKey + '">讀取</button>' : "") +
                    (!s.empty ? '<button type="button" class="btn-del-slot" data-slot="' + s.slotKey + '">刪除</button>' : "") +
                    "</div></div>"
                );
            }).join("");
            bodyHtml =
                '<div class="save-slots-list">' + slots + "</div>" +
                '<div class="info-card" style="margin-top:14px; display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between;">' +
                '<label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="chk-asset-labels" ' + (GameCore.config.showAssetLabels ? "checked" : "") + "> 顯示預留美術檔名</label>" +
                '<label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="checkbox" id="chk-ext-imgs" ' + (GameCore.config.useExternalImages ? "checked" : "") + "> 嘗試載入 img/pictures/ PNG</label>" +
                '<div style="display:flex; gap:8px;"><button type="button" id="btn-export-json">匯出 JSON</button><button type="button" id="btn-back-title">回主畫面</button></div></div>';
        } else if (state.modal === "logs") {
            title = "📜 近期行動紀錄";
            var logs = (GameCore.state.logs || []).slice().reverse();
            bodyHtml = logs.length === 0
                ? '<p style="color:var(--text-muted);">尚無行動紀錄。</p>'
                : logs.map(function (line) {
                    return '<div style="padding:6px 0; border-bottom:1px solid rgba(217,185,130,0.14); font-size:13px;">' + escapeHtml(line) + "</div>";
                }).join("");
        } else if (state.modal === "minigame") {
            return;
        }

        el.modalTitle.textContent = title;
        el.modalBody.innerHTML = bodyHtml;
        bindModalEvents();
    }

    function bindModalEvents() {
        el.modalBody.querySelectorAll("[data-bag-item]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.selectedBagItem = btn.getAttribute("data-bag-item");
                renderModal();
            });
        });

        var useBtn = $("btn-bag-use");
        if (useBtn) {
            useBtn.addEventListener("click", function () {
                var res = GameInteraction.useItem(useBtn.getAttribute("data-item"));
                setToast(res.message);
                GameUI.render();
            });
        }

        el.modalBody.querySelectorAll("[data-btab]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.boysTab = btn.getAttribute("data-btab");
                renderModal();
            });
        });

        el.modalBody.querySelectorAll("[data-bchar]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.boysSchedChar = btn.getAttribute("data-bchar");
                renderModal();
            });
        });

        el.modalBody.querySelectorAll(".btn-buy-item").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var res = GameInteraction.buyItem(btn.getAttribute("data-buy"));
                setToast(res.message);
                GameUI.render();
            });
        });

        el.modalBody.querySelectorAll(".map-room-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var res = GameRoom.moveTo(btn.getAttribute("data-room"));
                setToast(res.message);
                if (res.ok) {
                    state.modal = null;
                    if (res.triggeredEvent) state.cgEvent = res.triggeredEvent;
                }
                GameUI.render();
            });
        });

        el.modalBody.querySelectorAll("[data-gfilter]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.galleryFilter = btn.getAttribute("data-gfilter");
                renderModal();
            });
        });

        el.modalBody.querySelectorAll(".btn-preview-cg").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var cgId = btn.getAttribute("data-cg");
                var entry = GameGallery.entries.find(function (e) { return e.id === cgId; });
                if (entry) {
                    state.modal = null;
                    state.cgEvent = Object.assign({}, entry, { previewOnly: true });
                    GameUI.render();
                }
            });
        });

        el.modalBody.querySelectorAll(".btn-save-slot").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var res = GameSave.save(btn.getAttribute("data-slot"));
                setToast(res.message);
                renderModal();
            });
        });

        el.modalBody.querySelectorAll(".btn-load-slot").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var res = GameSave.load(btn.getAttribute("data-slot"));
                setToast(res.message);
                if (res.ok) {
                    state.modal = null;
                    state.modeB = null;
                    state.savingSummary = null;
                    state.screen = GameTime.isFinished() ? "ending" : "play";
                }
                GameUI.render();
            });
        });

        el.modalBody.querySelectorAll(".btn-del-slot").forEach(function (btn) {
            btn.addEventListener("click", function () {
                GameSave.deleteSlot(btn.getAttribute("data-slot"));
                renderModal();
            });
        });

        var chkLabels = $("chk-asset-labels");
        if (chkLabels) {
            chkLabels.addEventListener("change", function () {
                GameCore.config.showAssetLabels = chkLabels.checked;
                GameUI.render();
            });
        }
        var chkExt = $("chk-ext-imgs");
        if (chkExt) {
            chkExt.addEventListener("change", function () {
                GameCore.config.useExternalImages = chkExt.checked;
                GameUI.render();
            });
        }
        var btnExport = $("btn-export-json");
        if (btnExport) {
            btnExport.addEventListener("click", function () {
                var blob = new Blob([GameSave.exportJSON()], { type: "application/json" });
                var url = URL.createObjectURL(blob);
                var a = document.createElement("a");
                a.href = url;
                a.download = "cherry_game_save_v1.1.json";
                a.click();
                setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
                setToast("已匯出 JSON 存檔。");
            });
        }
        var btnTitle = $("btn-back-title");
        if (btnTitle) {
            btnTitle.addEventListener("click", function () {
                state.modal = null;
                state.modeB = null;
                state.screen = "title";
                GameUI.render();
            });
        }
    }

    // 結合「好感度＋忠誠度」的第 30 天結局判定
    function renderEndingScreen() {
        if (state.screen !== "ending") {
            el.screenEnding.classList.add("hidden");
            return;
        }
        el.screenEnding.classList.remove("hidden");

        var sorted = GameAffection.getAllIds().map(function (cid) {
            return {
                charId: cid,
                name: GameAffection.getName(cid),
                aff: GameAffection.get(cid),
                loy: GameAffection.getLoyalty(cid)
            };
        }).sort(function (a, b) {
            return (b.aff + b.loy) - (a.aff + a.loy);
        });

        var top = sorted[0];
        var evCount = (GameCore.state.unlockedEvents || []).length;
        var cgProg = GameGallery.getProgress();
        var endingTitle = "普通結局｜平靜的三十日滿月";
        var endingDesc = "三十天期限結束，妳離開了古堡。（提高好感度至 60 以上並累積獻血忠誠度可解鎖專屬／守護真結局）";

        if (top.aff >= 80 && top.loy >= 60) {
            endingTitle = "真結局／守護血契｜與「" + top.name + "」的永恆盟約";
            endingDesc = top.name + "（好感 " + top.aff + "｜忠誠 " + top.loy + "）因長期的血契羈絆誓言守護妳，解開古堡最終真相。（正式結局劇本待填入）";
        } else if (top.aff >= 60 && top.loy < 40) {
            endingTitle = "低忠誠分岐｜「" + top.name + "」的失控執念";
            endingDesc = "雖與 " + top.name + " 關係親近（好感 " + top.aff + "），但忠誠度不足（忠誠 " + top.loy + "），最終走向背叛／軟禁線。（正式結局劇本待填入）";
        } else if (top.aff >= 60) {
            endingTitle = "專屬結局｜與「" + top.name + "」的血色約定";
            endingDesc = "三十日期滿之際，" + top.name + "（好感 " + top.aff + "｜忠誠 " + top.loy + "）向妳發出留駐古堡的邀請。（正式結局劇本待填入）";
        }

        el.screenEnding.innerHTML =
            '<div class="ending-card">' + assetTag("sys_ending.png") +
            '<h1 style="font-family:var(--font-serif); color:var(--accent-gold); margin:12px 0 8px;">' + escapeHtml(endingTitle) + "</h1>" +
            '<p style="color:var(--text-primary); line-height:1.7;">' + escapeHtml(endingDesc) + "</p>" +
            '<div class="ending-stats">' +
            '<div class="info-card"><strong>男主 1</strong><div>好感 ' + GameAffection.get("char_A") + " · 忠誠 " + GameAffection.getLoyalty("char_A") + "</div></div>" +
            '<div class="info-card"><strong>男主 2</strong><div>好感 ' + GameAffection.get("char_B") + " · 忠誠 " + GameAffection.getLoyalty("char_B") + "</div></div>" +
            '<div class="info-card"><strong>男主 3</strong><div>好感 ' + GameAffection.get("char_C") + " · 忠誠 " + GameAffection.getLoyalty("char_C") + "</div></div>" +
            '<div class="info-card"><strong>特殊事件</strong><div>' + evCount + " / 9</div></div>" +
            '<div class="info-card"><strong>CG 圖鑑</strong><div>' + cgProg.unlocked + " / " + cgProg.total + "</div></div>" +
            '<div class="info-card"><strong>昏倒／糖果</strong><div>昏倒 ' + (GameCore.state.stats.faintCount || 0) + " 次 · 糖果 " + (GameCore.state.stats.candiesEaten || 0) + " 顆</div></div>" +
            "</div>" +
            '<div style="display:flex; justify-content:center; gap:12px;">' +
            '<button type="button" class="btn-gold" id="end-new-game">重新開始三十日</button>' +
            '<button type="button" id="end-gallery">瀏覽回想圖鑑</button>' +
            '<button type="button" id="end-load">讀取存檔</button>' +
            "</div></div>";

        $("end-new-game").addEventListener("click", GameUI.startNewGame);
        $("end-gallery").addEventListener("click", function () { state.modal = "gallery"; renderModal(); });
        $("end-load").addEventListener("click", function () { state.modal = "esc"; renderModal(); });
    }

    GameUI.startNewGame = function () {
        GameCore.reset();
        state.modeB = null;
        state.cgEvent = null;
        state.savingSummary = null;
        state.modal = null;
        state.screen = "play";
        setToast("第 1 天開始：目前位於「1F 客廳」。背包已附 1 顆糖果，點擊四向門檻或左上角開啟背包與男主狀態。");
        GameUI.render();
    };

    GameUI.openModeB = function (charId) {
        var cid = GameCore.normalizeCharId(charId);
        var charData = GameAffection.getCharData(cid);
        if (!charData) return;
        var greeting = GameInteraction.getGreeting(cid, GameRoom.getCurrentId());
        state.modeB = {
            charId: cid,
            expression: greeting.expression || "base",
            dialogue: greeting.dialogue,
            contextTag: greeting.contextTag || "",
            activeTopic: null,
            giftOpen: false,
            selectedGroupIdx: 0,
            selectedPosIdx: 0
        };
        GameUI.render();
    };

    GameUI.moveByDir = function (dir) {
        var res = GameRoom.moveByDirection(dir);
        setToast(res.message);
        if (res.ok && res.triggeredEvent) {
            state.cgEvent = res.triggeredEvent;
        }
        GameUI.render();
    };

    GameUI.doWaitPeriod = function () {
        if (GameTime.isFinished()) return;
        var res = GameTime.nextPeriod();
        if (res === "forcedSleep") {
            state.savingSummary = GameCore.state.lastSleepSummary;
            setToast("深夜結束進入強制睡眠，隔天體力恢復為 50 AP。");
        } else if (res === "finished") {
            state.savingSummary = GameCore.state.lastSleepSummary;
        } else {
            setToast("消磨了一段時間，目前進入「" + GameTime.getPeriod() + "」。");
            var evt = GameInteraction.checkAutoEvents(GameRoom.getCurrentId());
            if (evt) state.cgEvent = evt;
        }
        GameUI.render();
    };

    GameUI.doSleep = function () {
        if (GameTime.isFinished()) return;
        if (GameRoom.getCurrentId() !== "room_mc") {
            var moveRes = GameRoom.moveTo("room_mc");
            setToast(moveRes.ok ? "已回到二樓「女主房」，再點擊一次「就寢睡覺」即可結束本日。" : moveRes.message);
            GameUI.render();
            return;
        }
        if (GameAP.sleepNow()) {
            state.savingSummary = GameCore.state.lastSleepSummary;
        }
        GameUI.render();
    };

    GameUI.openMinigame = function (gameId) {
        var check = GameMinigame.canStart(gameId);
        if (!check.ok) {
            setToast(check.message);
            GameUI.render();
            return;
        }
        state.modal = "minigame";
        el.modalBackdrop.classList.remove("hidden");
        el.modalTitle.textContent = "✦ 突破小遊戲：" + check.config.name + "（-" + check.config.cost + " AP）";
        el.modalBody.innerHTML =
            '<div style="display:flex; justify-content:space-between; font-size:12.5px; color:var(--text-muted); margin-bottom:10px;">' +
            "<span>通關：" + escapeHtml(check.config.passLabel) + "（獎 🍬 糖果＋金幣）</span>" +
            "<span>操作：" + escapeHtml(check.config.controlsHint) + "</span>" +
            '</div><div id="mg-host-container"></div>';

        GameMinigame.launch(gameId, $("mg-host-container"), function (summary) {
            state.modal = null;
            if (summary && summary.apMessage) {
                setToast(summary.name + "結束：" + summary.scoreSummary + "。" + summary.apMessage);
            }
            if (GameCore.state.lastSleepSummary && GameCore.state.lastSleepSummary.newDay === GameTime.getDay() && GameTime.getPeriodIndex() === 0 && summary && summary.apMessage.indexOf("強制睡眠") !== -1) {
                state.savingSummary = GameCore.state.lastSleepSummary;
            } else if (GameTime.isFinished()) {
                state.screen = "ending";
            }
            GameUI.render();
        });
    };

    GameUI.render = function () {
        if (state.screen === "title") {
            el.screenTitle.classList.remove("hidden");
            el.screenEnding.classList.add("hidden");
            el.overlayModeB.classList.add("hidden");
            el.overlaySaving.classList.add("hidden");
            renderCGEventOverlay();
            renderModal();
            return;
        }

        el.screenTitle.classList.add("hidden");

        if (state.savingSummary) {
            renderHUD();
            renderModeA();
            el.overlayModeB.classList.add("hidden");
            renderSavingOverlay();
            renderCGEventOverlay();
            renderModal();
            return;
        }
        el.overlaySaving.classList.add("hidden");

        if (GameTime.isFinished() || state.screen === "ending") {
            state.screen = "ending";
            renderHUD();
            renderEndingScreen();
            renderCGEventOverlay();
            renderModal();
            return;
        }

        el.screenEnding.classList.add("hidden");
        renderHUD();
        renderModeA();
        renderModeB();
        renderCGEventOverlay();
        renderModal();
        setToast(state.toast);
    };

    GameUI.init = function () {
        el.layerBg = $("layer-bg");
        el.layerLight = $("layer-light");
        el.layerEntities = $("layer-entities");
        el.layerFg = $("layer-fg");
        el.hudRoomFloor = $("hud-room-floor");
        el.hudRoomName = $("hud-room-name");
        el.hudApText = $("hud-ap-text");
        el.hudApFill = $("hud-ap-fill");
        el.hudBloodText = $("hud-blood-text");
        el.hudBloodFill = $("hud-blood-fill");
        el.hudBloodTrack = $("hud-blood-track");
        el.mcAvatarFrame = $("mc-avatar-frame");
        el.mcStatusLabel = $("mc-status-label");
        el.hudGoldText = $("hud-gold-text");
        el.hudDateBar = $("hud-date-bar");
        el.hudTimePeriod = $("hud-time-period");
        el.hudTimeRange = $("hud-time-range");
        el.btnSleep = $("btn-hud-sleep");
        el.bgAssetBadge = $("bg-asset-badge");
        el.navContainer = $("nav-arrows-container");
        el.toastText = $("toast-text");
        el.screenTitle = $("screen-title");
        el.screenEnding = $("screen-ending");
        el.overlayModeB = $("overlay-mode-b");
        el.overlayCG = $("overlay-cg-event");
        el.overlaySaving = $("overlay-saving");
        el.modalBackdrop = $("modal-backdrop");
        el.modalTitle = $("modal-title");
        el.modalBody = $("modal-body");

        // 00_start.png buttons
        $("btn-title-new").addEventListener("click", GameUI.startNewGame);
        $("btn-title-load").addEventListener("click", function () {
            state.modal = "esc";
            GameUI.render();
        });
        $("btn-title-gallery").addEventListener("click", function () {
            state.modal = "gallery";
            GameUI.render();
        });
        $("btn-title-exit").addEventListener("click", function () {
            setToast("網頁版請直接關閉分頁即可結束遊戲。");
            window.close();
        });

        // 01_main.png HUD buttons
        $("btn-hud-bag").addEventListener("click", function () { state.modal = "bag"; GameUI.render(); });
        $("btn-hud-boys").addEventListener("click", function () { state.modal = "boys"; GameUI.render(); });
        $("btn-hud-map").addEventListener("click", function () { state.modal = "map"; GameUI.render(); });
        $("btn-hud-gallery").addEventListener("click", function () { state.modal = "gallery"; GameUI.render(); });
        $("btn-hud-wait").addEventListener("click", GameUI.doWaitPeriod);
        $("btn-hud-sleep").addEventListener("click", GameUI.doSleep);
        $("btn-hud-esc").addEventListener("click", function () { state.modal = "esc"; GameUI.render(); });
        $("toast-log-btn").addEventListener("click", function () { state.modal = "logs"; GameUI.render(); });
        $("btn-modal-close").addEventListener("click", function () {
            GameMinigame.stopActive();
            state.modal = null;
            GameUI.render();
        });

        window.addEventListener("keydown", function (ev) {
            if (ev.key !== "Escape") return;
            ev.preventDefault();
            if (state.savingSummary) return;
            if (state.modal) {
                GameMinigame.stopActive();
                state.modal = null;
                GameUI.render();
            } else if (state.cgEvent) {
                state.cgEvent = null;
                GameUI.render();
            } else if (state.modeB) {
                state.modeB = null;
                GameUI.render();
            } else if (state.screen === "play") {
                state.modal = "esc";
                GameUI.render();
            }
        });

        window.addEventListener("resize", GameUI.fitViewport);
        GameUI.fitViewport();
        GameUI.render();
    };

    if (typeof document !== "undefined") {
        document.addEventListener("DOMContentLoaded", GameUI.init);
    }

    console.log("Game UI V1.1 載入成功！");
})();