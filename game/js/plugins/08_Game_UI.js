/*:
 * @plugindesc 1280x720 灰模遊戲介面與演出控制器 V1.0
 * @author Developer
 *
 * @help
 * 1. 實作五層圖層結構：背景 -> 光影 -> 人物道具 -> 前景 -> UI
 * 2. 提供標題畫面、模式 A 城堡探索、模式 B 立繪互動、全螢幕事件 CG、
 *    地圖／背包／好感週表／圖鑑／小遊戲／ESC 存讀檔選單及 30 天結局畫面
 * 3. 支援預留美術檔名標籤顯示與 img/pictures/ 外部圖片切換（預設純 SVG 灰模零 404）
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
        cgEvent: null, // special event object or gallery preview object
        modal: null, // "map" | "bag" | "notebook" | "gallery" | "minigame" | "esc" | "logs" | "assets"
        notebookTab: "affection", // "affection" | "schedule"
        notebookChar: "char_A",
        galleryFilter: "all", // "all" | "event" | "move"
        toast: "歡迎來到月影古堡。請點擊人物、道具或方向箭頭開始探索。"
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

    // 計算並縮放 1280x720 舞台以適應任何視窗尺寸
    GameUI.fitViewport = function () {
        var vp = $("game-viewport");
        if (!vp) {
            return;
        }
        var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
        vp.style.transform = "scale(" + Math.max(0.25, scale) + ")";
    };

    // 各房間專屬 SVG 灰模建築構圖（1280x720）
    function buildRoomSVG(roomId) {
        var palettes = {
            room_mc: { sky: "#281e22", wall: "#35272b", accent: "#c8a36a", label: "女主房間｜四柱床與梳妝鏡" },
            stairs_2f: { sky: "#231b1c", wall: "#302426", accent: "#d9b982", label: "二樓樓梯口｜古堡迴旋階梯與二樓長廊" },
            room_charA: { sky: "#1f191d", wall: "#2b2025", accent: "#a8444e", label: "男主 1 房間｜暗紅絲絨臥室" },
            balcony: { sky: "#131c28", wall: "#232833", accent: "#b54c58", label: "二樓陽台｜夜色石欄與玫瑰花架" },
            room_charB: { sky: "#1a2024", wall: "#252c31", accent: "#6d98ab", label: "男主 2 房間｜高牆古籍書架" },
            lab: { sky: "#192224", wall: "#243033", accent: "#71a69e", label: "調藥室｜蒸餾儀器與草藥工作台" },
            lab_secret: { sky: "#14181c", wall: "#1e2329", accent: "#c49456", label: "調藥室密室｜禁書櫃與封印研究台" },
            room_charC: { sky: "#2a221d", wall: "#382c25", accent: "#d4a668", label: "男主 3 房間｜玩偶架與暖色寢室" },
            living_room: { sky: "#241b1a", wall: "#332522", accent: "#cf9e5c", label: "古堡客廳｜挑高壁爐與絲絨長沙發" },
            bathroom: { sky: "#1c2326", wall: "#293338", accent: "#88aeb8", label: "一樓浴室｜雕花鏡台與大理石浴缸" },
            kitchen: { sky: "#261f1a", wall: "#362b23", accent: "#d49556", label: "古堡廚房｜磚造烤箱與中島檯面" },
            castle_gate: { sky: "#141a24", wall: "#202630", accent: "#d9b982", label: "城堡門口｜古堡正門與石階分岔路" },
            garden: { sky: "#111b1e", wall: "#192927", accent: "#bd4e5a", label: "戶外花園｜月光玫瑰園與石徑" },
            basement_entrance: { sky: "#13161b", wall: "#22262e", accent: "#a8444e", label: "地下堡壘門口｜玫瑰紋章厚重石門" },
            basement: { sky: "#121518", wall: "#1c2026", accent: "#5c8c9c", label: "地下堡壘裡面｜拱頂石室與大型保存槽" }
        };
        var p = palettes[roomId] || palettes.living_room;
        var extraProp = "";

        if (roomId === "living_room") {
            extraProp =
                '<rect x="520" y="210" width="240" height="250" rx="8" fill="#1b1414" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<ellipse cx="640" cy="400" rx="58" ry="40" fill="#a84a2a" opacity="0.55"/>' +
                '<rect x="340" y="455" width="600" height="105" rx="18" fill="#46262a" stroke="' + p.accent + '" stroke-width="2"/>';
        } else if (roomId === "stairs_2f") {
            extraProp =
                '<rect x="180" y="160" width="920" height="320" fill="none" stroke="' + p.accent + '" stroke-opacity="0.32" stroke-width="2"/>' +
                '<rect x="460" y="340" width="360" height="18" fill="#3a2826" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<polygon points="490,358 790,358 840,535 440,535" fill="#261a19" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<line x1="470" y1="395" x2="810" y2="395" stroke="' + p.accent + '" stroke-opacity="0.55" stroke-width="2"/>' +
                '<line x1="460" y1="435" x2="820" y2="435" stroke="' + p.accent + '" stroke-opacity="0.55" stroke-width="2"/>' +
                '<line x1="450" y1="475" x2="830" y2="475" stroke="' + p.accent + '" stroke-opacity="0.55" stroke-width="2"/>';
        } else if (roomId === "bathroom") {
            extraProp =
                '<rect x="440" y="130" width="400" height="180" rx="12" fill="#202a2e" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<path d="M360,440 Q640,470 920,440 L880,565 Q640,590 400,565 Z" fill="#dcd6cc" opacity="0.22" stroke="' + p.accent + '" stroke-width="2"/>';
        } else if (roomId === "kitchen") {
            extraProp =
                '<rect x="170" y="230" width="260" height="280" rx="10" fill="#241c17" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<path d="M235,390 A65,75 0 0 1 365,390 L365,450 L235,450 Z" fill="#a84f2a" opacity="0.5" stroke="' + p.accent + '"/>' +
                '<rect x="470" y="430" width="590" height="110" rx="6" fill="#2d231d" stroke="' + p.accent + '" stroke-width="2"/>';
        } else if (roomId === "castle_gate") {
            extraProp =
                '<circle cx="980" cy="140" r="48" fill="#efe6d5" opacity="0.68"/>' +
                '<path d="M460,535 L460,210 Q640,120 820,210 L820,535 Z" fill="#282328" stroke="' + p.accent + '" stroke-width="3"/>' +
                '<line x1="640" y1="168" x2="640" y2="535" stroke="' + p.accent + '" stroke-opacity="0.55" stroke-width="2"/>' +
                '<polygon points="320,535 960,535 1120,720 160,720" fill="#231f22" stroke="' + p.accent + '" stroke-opacity="0.3"/>';
        } else if (roomId === "garden") {
            extraProp =
                '<circle cx="960" cy="145" r="56" fill="#efe6d5" opacity="0.72"/>' +
                '<path d="M0,490 Q640,420 1280,490 L1280,720 L0,720 Z" fill="#172821"/>' +
                '<circle cx="240" cy="510" r="14" fill="#bd4e5a"/><circle cx="310" cy="530" r="12" fill="#bd4e5a"/>' +
                '<circle cx="960" cy="520" r="14" fill="#bd4e5a"/><circle cx="1025" cy="495" r="11" fill="#bd4e5a"/>';
        } else if (roomId === "basement_entrance") {
            extraProp =
                '<path d="M430,535 L430,220 Q640,145 850,220 L850,535 Z" fill="#1c1f26" stroke="' + p.accent + '" stroke-width="3"/>' +
                '<circle cx="640" cy="360" r="44" fill="none" stroke="' + p.accent + '" stroke-width="3"/>' +
                '<circle cx="640" cy="360" r="14" fill="' + p.accent + '" opacity="0.65"/>';
        } else if (roomId === "basement") {
            extraProp =
                '<rect x="220" y="160" width="140" height="330" rx="16" fill="#253b42" opacity="0.55" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<rect x="570" y="160" width="140" height="330" rx="16" fill="#253b42" opacity="0.55" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<rect x="920" y="160" width="140" height="330" rx="16" fill="#253b42" opacity="0.55" stroke="' + p.accent + '" stroke-width="2"/>';
        } else if (roomId === "lab" || roomId === "lab_secret") {
            extraProp =
                '<rect x="190" y="140" width="220" height="320" fill="#1a2124" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<rect x="870" y="140" width="220" height="320" fill="#1a2124" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<rect x="440" y="425" width="400" height="120" rx="6" fill="#282f33" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<circle cx="570" cy="395" r="24" fill="' + p.accent + '" opacity="0.45"/><circle cx="670" cy="390" r="18" fill="#c95d67" opacity="0.45"/>';
        } else if (roomId === "balcony") {
            extraProp =
                '<circle cx="640" cy="145" r="52" fill="#f3ebd9" opacity="0.72"/>' +
                '<rect x="80" y="445" width="1120" height="16" fill="#3a3d47" stroke="' + p.accent + '"/>' +
                '<rect x="120" y="461" width="1040" height="120" fill="none" stroke="#4c515e" stroke-width="4"/>';
        } else {
            extraProp =
                '<rect x="200" y="150" width="180" height="290" rx="90" fill="' + p.sky + '" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<rect x="900" y="150" width="180" height="290" rx="90" fill="' + p.sky + '" stroke="' + p.accent + '" stroke-width="2"/>' +
                '<rect x="430" y="380" width="420" height="175" rx="10" fill="#2d2024" stroke="' + p.accent + '" stroke-width="2"/>';
        }

        return (
            '<svg viewBox="0 0 1280 720" width="1280" height="720" xmlns="http://www.w3.org/2000/svg">' +
            '<defs><linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="' + p.sky + '"/><stop offset="100%" stop-color="' + p.wall + '"/>' +
            '</linearGradient></defs>' +
            '<rect width="1280" height="535" fill="url(#wallGrad)"/>' +
            '<polygon points="0,535 1280,535 1280,720 0,720" fill="#181214"/>' +
            '<line x1="0" y1="535" x2="1280" y2="535" stroke="' + p.accent + '" stroke-opacity="0.4" stroke-width="2"/>' +
            '<path d="M90,535 L90,115 Q90,70 135,70 L1145,70 Q1190,70 1190,115 L1190,535" fill="none" stroke="' + p.accent + '" stroke-opacity="0.22" stroke-width="2"/>' +
            extraProp +
            '<text x="640" y="132" text-anchor="middle" fill="' + p.accent + '" fill-opacity="0.38" font-size="16" font-family="serif">' +
            escapeHtml(p.label) +
            "</text></svg>"
        );
    }

    // 人物向量立繪／剪影生成（灰模通用，支援 base / smile / upset 表情標註）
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
            '<svg viewBox="0 0 200 280" style="height:' + (heightPx || 235) + 'px; width:auto;" xmlns="http://www.w3.org/2000/svg">' +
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
            '<img src="' +
            safeUrl +
            '" class="' +
            (className || "layer-img") +
            '" alt="' +
            escapeHtml(filename) +
            '" onerror="var p=this.parentNode; if(p){p.innerHTML=decodeURIComponent(\'' +
            encodedFallback +
            "');}\">"
        );
    }

    function setToast(msg) {
        state.toast = msg;
        if (el.toastText) {
            el.toastText.textContent = msg;
        }
    }

    function renderHUD() {
        var room = GameRoom.getCurrent();
        if (el.hudTime) {
            var range = GameTime.isFinished() ? "" : ' <span class="hud-period-range">(' + GameTime.getPeriodTimeRange() + ")</span>";
            el.hudTime.innerHTML = escapeHtml(GameTime.getDisplayText()) + range;
        }
        if (el.hudApText && el.hudApFill) {
            var ap = GameAP.getAP();
            var max = GameAP.getMaxAP();
            var pct = Math.max(0, Math.min(100, (ap / max) * 100));
            el.hudApText.textContent = "AP " + ap + " / " + max;
            el.hudApFill.style.width = pct + "%";
            el.hudApFill.style.background =
                pct <= 20 ? "var(--ap-low)" : pct <= 50 ? "var(--ap-mid)" : "var(--ap-high)";
        }
        if (el.hudRoom && room) {
            el.hudRoom.innerHTML =
                '<span class="hud-floor-tag">' +
                escapeHtml(room.floor) +
                "</span><span>" +
                escapeHtml(room.name) +
                "</span>";
        }
        if (el.btnSleep) {
            var inMcRoom = room && room.id === "room_mc";
            el.btnSleep.textContent = inMcRoom ? "💤 就寢睡覺" : "🛏️ 回房睡覺";
        }
    }

    function renderModeA() {
        var room = GameRoom.getCurrent();
        if (!room) {
            return;
        }

        // 1. 背景層
        var bgSvg = buildRoomSVG(room.id);
        el.layerBg.innerHTML = renderImageOrSVG(room.bg, bgSvg, "layer-img");

        // 2. 光影層
        var pKey = GameTime.getPeriodKey() || "morning";
        var lightFile = GameRoom.getLightFilename(room.id);
        el.layerLight.className = "stage-layer light-" + pKey;
        if (GameCore.config.useExternalImages && lightFile) {
            el.layerLight.innerHTML =
                '<img src="img/pictures/' +
                encodeURIComponent(lightFile) +
                '" class="layer-img" alt="" onerror="this.remove()">';
        } else {
            el.layerLight.innerHTML = "";
        }

        // 3. 前景層預留插槽
        if (GameCore.config.useExternalImages && room.fg) {
            el.layerFg.innerHTML =
                '<img src="img/pictures/' +
                encodeURIComponent(room.fg) +
                '" class="layer-img" alt="" onerror="this.remove()">';
        } else {
            el.layerFg.innerHTML = "";
        }

        // 美術槽位除錯標籤與房間資訊
        var slotsText = room.bg + (lightFile ? " + " + lightFile : "") + (room.fg ? " + " + room.fg : "");
        el.bgAssetBadge.innerHTML = assetTag(slotsText);
        el.roomDescCard.innerHTML =
            "<strong>" + escapeHtml(room.name) + "（" + escapeHtml(room.floor) + "）</strong>" +
            "<div>" + escapeHtml(room.note) + "</div>";

        // 4. 實體層（人物、可撿取道具、房間設施）
        var charsHere = GameSchedule.getCharactersInRoom(room.id);
        var pickups = GameRoom.getAvailablePickups(room.id);
        var hasFacility = Boolean(room.canSleep || room.minigame);

        var entitiesHtml = "";
        if (charsHere.length > 0) {
            entitiesHtml += '<div class="room-characters-stage' + (hasFacility ? " has-facility" : "") + '">';
            charsHere.forEach(function (ch) {
                var aff = GameAffection.get(ch.charId);
                var cap = GameAffection.getCap(ch.charId);
                var locked = GameAffection.isStageLocked(ch.charId);
                var charSvg = buildCharacterSVG(ch.charId, "base", 225);
                var spriteMarkup = renderImageOrSVG(ch.sprite, charSvg, "layer-img");
                entitiesHtml +=
                    '<button type="button" class="char-hotspot" data-char="' + ch.charId + '">' +
                    (ch.isSpecialCG || locked ? '<span class="char-hotspot-badge">!</span>' : "") +
                    '<div class="char-sprite-frame">' + spriteMarkup + "</div>" +
                    '<div class="char-hotspot-name">' + escapeHtml(ch.name) + "</div>" +
                    '<div class="char-hotspot-act">' + escapeHtml(ch.activity) + "</div>" +
                    '<div class="char-hotspot-aff">好感 ' + aff + " / " + cap + (locked ? " 🔒" : "") + "</div>" +
                    assetTag(ch.sprite) +
                    "</button>";
            });
            entitiesHtml += "</div>";
        }

        pickups.forEach(function (pk) {
            var item = GameInteraction.getItem(pk.itemId);
            if (!item) return;
            entitiesHtml +=
                '<button type="button" class="pickup-hotspot" style="left:' + pk.x + "%; top:" + pk.y + '%;" data-slot="' + escapeHtml(pk.slotKey) + '" data-item="' + escapeHtml(pk.itemId) + '">' +
                "<span>✨ 拾取：" + escapeHtml(item.name) + "</span>" +
                assetTag(item.icon) +
                "</button>";
        });

        if (room.canSleep) {
            entitiesHtml +=
                '<button type="button" class="btn-gold facility-hotspot" data-facility="sleep">🛏️ ' +
                escapeHtml(room.facilityLabel) +
                "</button>";
        } else if (room.minigame) {
            entitiesHtml +=
                '<button type="button" class="btn-gold facility-hotspot" data-facility="minigame" data-game="' +
                escapeHtml(room.minigame) +
                '">✦ ' +
                escapeHtml(room.facilityLabel) +
                "</button>";
        }

        el.layerEntities.innerHTML = entitiesHtml;

        // 綁定人物、拾取與設施事件
        el.layerEntities.querySelectorAll(".char-hotspot").forEach(function (btn) {
            btn.addEventListener("click", function () {
                GameUI.openModeB(btn.getAttribute("data-char"));
            });
        });

        el.layerEntities.querySelectorAll(".pickup-hotspot").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var res = GameInteraction.pickupItem(
                    room.id,
                    btn.getAttribute("data-slot"),
                    btn.getAttribute("data-item")
                );
                setToast(res.message);
                GameUI.render();
            });
        });

        var facBtn = el.layerEntities.querySelector(".facility-hotspot");
        if (facBtn) {
            facBtn.addEventListener("click", function () {
                var kind = facBtn.getAttribute("data-facility");
                if (kind === "sleep") {
                    GameUI.doSleep();
                } else if (kind === "minigame") {
                    GameUI.openMinigame(facBtn.getAttribute("data-game"));
                }
            });
        }

        // 5. 四向移動箭頭與客廳樓梯（上二樓選擇）
        var dirs = [
            { key: "left", cls: "nav-left", arrow: "◀" },
            { key: "right", cls: "nav-right", arrow: "▶" },
            { key: "up", cls: "nav-up", arrow: "▲" },
            { key: "down", cls: "nav-down", arrow: "▼" }
        ];
        var arrowsHtml = "";
        if (room.hasStairsUp) {
            arrowsHtml +=
                '<button type="button" class="nav-arrow nav-up btn-gold" data-action="stairs-up">' +
                "<span>▲ " + escapeHtml(room.stairsLabel || "🪜 樓梯（上二樓）") + "</span>" +
                "</button>";
        }
        dirs.forEach(function (d) {
            var targetId = room.neighbors && room.neighbors[d.key];
            if (!targetId) return;
            var target = GameRoom.get(targetId);
            if (!target) return;
            var unlocked = GameRoom.isUnlocked(targetId);
            var lockText = unlocked ? "" : " 🔒";
            var labelText =
                (d.key === "up" && room.upLabel) ? room.upLabel :
                (d.key === "down" && room.downLabel) ? room.downLabel :
                target.name;
            arrowsHtml +=
                '<button type="button" class="nav-arrow ' + d.cls + (unlocked ? "" : " is-locked") + '" data-dir="' + d.key + '">' +
                "<span>" + d.arrow + " " + escapeHtml(labelText) + lockText + "</span>" +
                "</button>";
        });
        el.navContainer.innerHTML = arrowsHtml;
        el.navContainer.querySelectorAll(".nav-arrow").forEach(function (btn) {
            btn.addEventListener("click", function () {
                if (btn.getAttribute("data-action") === "stairs-up") {
                    state.modal = "stairs";
                    GameUI.render();
                    return;
                }
                GameUI.moveByDir(btn.getAttribute("data-dir"));
            });
        });
    }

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
        var locked = GameAffection.isStageLocked(cid);
        var roomId = GameRoom.getCurrentId();

        var portraitFile = charData.portraitPrefix + "_" + (mb.expression || "base") + ".png";
        var portraitSvg = buildCharacterSVG(cid, mb.expression || "base", 460);

        var talkCount = GameAffection.getDailyCount(cid, "talk");
        var giftCount = GameAffection.getDailyCount(cid, "gift");
        var bloodCount = GameAffection.getDailyCount(cid, "blood");

        var intReq = GameAffection.getRequired(cid, "intimate");
        var intAdvReq = GameAffection.getRequired(cid, "intimateAdv");
        var bloodReq = GameAffection.getRequired(cid, "blood");

        var invList = GameCore.getInventoryList();
        var giftTrayHtml = "";
        if (mb.giftOpen) {
            if (invList.length === 0) {
                giftTrayHtml = '<div class="gift-tray"><div>背包內目前沒有可贈送的道具，請先至各房間探索拾取。</div></div>';
            } else {
                var btns = invList.map(function (entry) {
                    var item = GameInteraction.getItem(entry.id);
                    var isFav = GameAffection.isFavoriteItem(cid, entry.id);
                    return (
                        '<button type="button" class="gift-item-btn" data-item="' + entry.id + '">' +
                        escapeHtml(item ? item.name : entry.id) + " ×" + entry.qty +
                        (isFav ? " ★偏好" : "") +
                        "</button>"
                    );
                }).join("");
                giftTrayHtml =
                    '<div class="gift-tray">' +
                    '<div style="font-size:13px; color:var(--accent-gold);">選擇要贈送的道具（每日總送禮限 1 次）：</div>' +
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
                return (
                    '<button type="button" class="pos-tab' + (i === posIdx ? " active" : "") + '" data-pos="' + i + '">' +
                    escapeHtml(p.label) +
                    "</button>"
                );
            }).join("");

            sceneMoveHtml =
                '<div class="scene-move-panel">' +
                '<div style="font-size:13px; color:var(--accent-gold); font-weight:600;">專屬場所互動：' + escapeHtml(grp.title) + "（可切換位置）</div>" +
                '<div class="pos-tabs">' + posTabs + "</div>" +
                '<div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">' +
                '<div style="font-size:12px; color:var(--text-muted);">' + escapeHtml(pos.desc) + " " + assetTag(pos.asset) + "</div>" +
                '<button type="button" class="btn-crimson" id="btn-exec-scene-move" data-grp="' + grp.groupId + '" data-pos="' + posIdx + '">執行互動 (-30 AP / +1時段)</button>' +
                "</div>" +
                "</div>";
        }

        el.overlayModeB.innerHTML =
            '<div class="modeb-portrait-panel">' +
            '<div class="modeb-portrait-svg">' + renderImageOrSVG(portraitFile, portraitSvg, "layer-img") + "</div>" +
            '<div class="modeb-portrait-meta">' +
            "<span>立繪差分：" + escapeHtml(mb.expression || "base") + "</span>" +
            assetTag(portraitFile) +
            "</div>" +
            "</div>" +
            '<div class="modeb-right">' +
            '<div class="modeb-header-card">' +
            '<div class="modeb-char-top">' +
            "<div>" +
            '<div class="modeb-char-name">' + escapeHtml(charData.name) + " · " + escapeHtml(charData.title) + "</div>" +
            '<div class="modeb-char-traits">個性：' + escapeHtml(charData.traits) + "｜偏好禮物：" + escapeHtml(charData.favoriteLabel) + "</div>" +
            "</div>" +
            '<button type="button" id="btn-modeb-close">返回探索</button>' +
            "</div>" +
            '<div class="aff-bar-wrap">' +
            '<div class="aff-bar-label"><span>好感度</span><strong>' + aff + " / " + cap + "（總上限 100）</strong></div>" +
            '<div class="aff-track"><div class="aff-fill" style="width:' + Math.min(100, aff) + '%"></div></div>' +
            "</div>" +
            (locked
                ? '<div class="stage-lock-banner">🔒 好感度已達本階段上限 ' + cap + '！請前往對應區域完成【' + escapeHtml(charData.breakthroughName) + "】小遊戲突破至 " + GameAffection.getNextCap(cid) + "。</div>"
                : "") +
            '<div class="daily-chips">' +
            '<span class="daily-chip">今日聊天：' + talkCount + ' / 1</span>' +
            '<span class="daily-chip">今日送禮：' + giftCount + ' / 1</span>' +
            '<span class="daily-chip">今日獻血：' + bloodCount + ' / 1</span>' +
            "</div>" +
            "</div>" +
            '<div class="modeb-actions-card">' +
            '<div class="modeb-actions-grid">' +
            '<button type="button" class="action-tile" data-act="talk" ' + (talkCount >= 1 ? "disabled" : "") + ">" +
            '<span class="action-tile-title">💬 日常聊天</span>' +
            '<span class="action-tile-sub">-15 AP｜好感 +3~5｜不推進時段</span>' +
            "</button>" +
            '<button type="button" class="action-tile" data-act="toggleGift" ' + (giftCount >= 1 ? "disabled" : "") + ">" +
            '<span class="action-tile-title">🎁 贈送禮物</span>' +
            '<span class="action-tile-sub">-10 AP｜普通+1~2／偏好+5~10</span>' +
            "</button>" +
            '<button type="button" class="action-tile" data-act="blood" ' + (aff < bloodReq || bloodCount >= 1 ? "disabled" : "") + ">" +
            '<span class="action-tile-title">🩸 獻血</span>' +
            '<span class="action-tile-sub">門檻 ' + bloodReq + "｜-20 AP｜+1 時段</span>" +
            "</button>" +
            '<button type="button" class="action-tile" data-act="intimate" ' + (aff < intReq ? "disabled" : "") + ">" +
            '<span class="action-tile-title">✦ 親密互動</span>' +
            '<span class="action-tile-sub">門檻 ' + intReq + "｜-30 AP｜+1 時段</span>" +
            "</button>" +
            '<button type="button" class="action-tile" data-act="intimateAdv" ' + (aff < intAdvReq ? "disabled" : "") + ">" +
            '<span class="action-tile-title">❖ 進階親密互動</span>' +
            '<span class="action-tile-sub">門檻 ' + intAdvReq + "｜-30 AP｜+1 時段</span>" +
            "</button>" +
            "</div>" +
            giftTrayHtml +
            sceneMoveHtml +
            "</div>" +
            '<div class="modeb-dialogue-box">' +
            '<div class="modeb-dialogue-text">' + escapeHtml(mb.dialogue) + "</div>" +
            '<div class="modeb-dialogue-footer">' +
            assetTag("ui_dialogue.png") +
            '<span style="font-size:12px; color:var(--text-muted);">目前地點：' + escapeHtml(GameRoom.getCurrent().name) + "</span>" +
            "</div>" +
            "</div>" +
            "</div>";

        $("btn-modeb-close").addEventListener("click", function () {
            state.modeB = null;
            GameUI.render();
        });

        el.overlayModeB.querySelectorAll(".action-tile").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var act = btn.getAttribute("data-act");
                if (act === "toggleGift") {
                    mb.giftOpen = !mb.giftOpen;
                    renderModeB();
                    return;
                }
                var res = GameInteraction.performCharacterAction(cid, act);
                mb.expression = res.expression;
                mb.dialogue = res.dialogue;
                setToast(res.message);
                handlePostActionTransition(res.triggeredEvent, cid);
            });
        });

        el.overlayModeB.querySelectorAll(".gift-item-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var itemId = btn.getAttribute("data-item");
                var res = GameInteraction.giveGift(cid, itemId);
                mb.giftOpen = false;
                if (res.ok) {
                    mb.expression = res.expression;
                    mb.dialogue = res.dialogue;
                } else {
                    mb.expression = "upset";
                }
                setToast(res.message);
                handlePostActionTransition(res.triggeredEvent, cid);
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
                handlePostActionTransition(null, cid);
            });
        }
    }

    function handlePostActionTransition(triggeredEvent, activeCharId) {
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
        // 若時段推進導致角色已離開目前房間（或深夜強制睡眠回 room_mc），自動結束模式 B 並提示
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
            '<text x="640" y="310" text-anchor="middle" fill="#efe6d8" font-size="20">預留事件 CG 插槽：' + escapeHtml(file) + "（原稿 2560×1440）</text>" +
            '<text x="640" y="365" text-anchor="middle" fill="#b5a798" font-size="16">' + escapeHtml(evt.conditionText || evt.hint || "") + "</text>" +
            "</svg>";

        el.overlayCG.innerHTML =
            '<div class="cg-stage-frame">' +
            renderImageOrSVG(file, cgSvg, "layer-img") +
            '<div style="position:absolute; top:14px; left:16px;">' + assetTag(file) + "</div>" +
            "</div>" +
            '<div class="cg-dialogue-card">' +
            "<div>" +
            '<div style="font-family:var(--font-serif); font-size:18px; color:var(--accent-gold); margin-bottom:4px;">' +
            escapeHtml(evt.id + " · " + title) +
            "</div>" +
            '<div style="font-size:14px; color:var(--text-primary); line-height:1.6;">' + escapeHtml(note) + "</div>" +
            "</div>" +
            '<button type="button" class="btn-gold" id="btn-close-cg">' + (evt.previewOnly ? "關閉預覽" : "收錄圖鑑並繼續") + "</button>" +
            "</div>";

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

        if (state.modal === "stairs") {
            title = "🪜 古堡樓梯 — 要上二樓嗎？（移動 0 AP）";
            var posAll = GameSchedule.getAllCurrentPositions();
            var targets = GameRoom.getSecondFloorStairsTargets();
            var subNotes = {
                room_charA: "可由此前往「陽台」",
                room_mc: "可在此就寢結束本日",
                room_charB: "男主 2 書房與寢室",
                lab: "可由此前往「調藥室密室 🔒」"
            };
            var cardsHtml = targets.map(function (rid) {
                var r = GameRoom.get(rid);
                var chars = posAll.filter(function (p) { return p.room === rid; });
                var pills = chars.map(function (c) {
                    return '<span class="map-char-pill">' + escapeHtml(c.name) + "</span>";
                }).join("");
                return (
                    '<button type="button" class="map-room-btn" data-room="' + rid + '">' +
                    '<div style="font-weight:700; font-size:15px;">' + escapeHtml(r.name) + "</div>" +
                    '<div style="font-size:12px; color:var(--text-muted);">' + escapeHtml(subNotes[rid] || "") + "</div>" +
                    '<div class="map-char-pills">' + pills + "</div>" +
                    "</button>"
                );
            }).join("");
            bodyHtml =
                '<p style="color:var(--text-muted); margin-top:0;">請選擇要前往的二樓房間，或留在客廳：</p>' +
                '<div class="map-rooms-row" style="grid-template-columns: repeat(2, minmax(0, 1fr));">' + cardsHtml + "</div>" +
                '<div style="margin-top:16px; text-align:right;">' +
                '<button type="button" id="btn-stairs-stay">暫不上樓（留在一樓客廳）</button>' +
                "</div>";
        } else if (state.modal === "map") {
            title = "🗺️ 古堡 15 區域地圖（移動 0 AP）";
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
                        '<button type="button" class="map-room-btn' +
                        (rid === currentId ? " is-current" : "") +
                        (unlocked ? "" : " is-locked") +
                        '" data-room="' + rid + '">' +
                        '<div style="font-weight:700; font-size:14px;">' +
                        escapeHtml(r.name) + (rid === currentId ? "（目前）" : "") + (unlocked ? "" : " 🔒") +
                        "</div>" +
                        '<div class="map-char-pills">' + pills + "</div>" +
                        (!unlocked ? '<div style="font-size:11px; color:#e699a0;">' + escapeHtml(r.lock.reason) + "</div>" : "") +
                        "</button>"
                    );
                }).join("");
                return '<div class="map-floor-group"><div class="map-floor-title">' + escapeHtml(fl.floorName) + '</div><div class="map-rooms-row">' + cards + "</div></div>";
            }).join("");
        } else if (state.modal === "bag") {
            title = "🎒 隨身背包";
            var list = GameCore.getInventoryList();
            if (list.length === 0) {
                bodyHtml = '<p style="color:var(--text-muted);">背包目前為空。可於城堡各房間點擊發光道具免費拾取，或透過小遊戲高分獎勵取得禮物。</p>';
            } else {
                bodyHtml = '<div class="grid-cards">' + list.map(function (entry) {
                    var item = GameInteraction.getItem(entry.id);
                    return (
                        '<div class="info-card">' +
                        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">' +
                        '<strong style="color:var(--accent-gold);">' + escapeHtml(item.name) + "</strong>" +
                        "<span>× " + entry.qty + "</span>" +
                        "</div>" +
                        '<div style="font-size:12px; color:var(--text-muted); margin-bottom:6px;">分類：' + escapeHtml(item.category) + "</div>" +
                        '<div style="font-size:13px; line-height:1.5;">' + escapeHtml(item.desc) + "</div>" +
                        '<div style="margin-top:8px;">' + assetTag(item.icon) + "</div>" +
                        "</div>"
                    );
                }).join("") + "</div>";
            }
        } else if (state.modal === "notebook") {
            title = "📖 好感度階段與 7 日日常週表";
            var tabs =
                '<div class="tab-strip">' +
                '<button type="button" class="tab-btn' + (state.notebookTab === "affection" ? " active" : "") + '" data-ntab="affection">好感度＆階段突破總覽</button>' +
                '<button type="button" class="tab-btn' + (state.notebookTab === "schedule" ? " active" : "") + '" data-ntab="schedule">7 日日常週表查詢</button>' +
                "</div>";

            if (state.notebookTab === "affection") {
                var charCards = GameAffection.getAllIds().map(function (cid) {
                    var d = GameAffection.getCharData(cid);
                    var aff = GameAffection.get(cid);
                    var cap = GameAffection.getCap(cid);
                    var locked = GameAffection.isStageLocked(cid);
                    var posNow = GameSchedule.getAllCurrentPositions().find(function (p) { return p.charId === cid; });
                    var evts = GameInteraction.specialEvents.filter(function (e) { return e.charId === cid; }).map(function (e) {
                        var done = GameCore.state.unlockedEvents.indexOf(e.id) !== -1;
                        return '<div style="font-size:12px; margin-top:4px; color:' + (done ? "#84d3a7" : "var(--text-muted)") + ';">' +
                            (done ? "✔ " : "○ ") + escapeHtml(e.title) + "（" + escapeHtml(e.conditionText) + "）</div>";
                    }).join("");

                    return (
                        '<div class="info-card" style="margin-bottom:12px;">' +
                        '<div style="display:flex; justify-content:space-between; align-items:center;">' +
                        '<strong style="font-size:17px; color:var(--accent-gold);">' + escapeHtml(d.name + " · " + d.title) + "</strong>" +
                        "<span>好感度 <strong>" + aff + " / " + cap + "</strong>（階段上限：" + d.stageCaps.join(" → ") + "）</span>" +
                        "</div>" +
                        '<div style="font-size:13px; color:var(--text-muted); margin:6px 0;">目前位置：' + escapeHtml(posNow ? posNow.roomName + "（" + posNow.activity + "）" : "—") + "｜偏好禮物：" + escapeHtml(d.favoriteLabel) + "</div>" +
                        (locked ? '<div class="stage-lock-banner">🔒 突破任務：完成【' + escapeHtml(d.breakthroughName) + "】小遊戲</div>" : "") +
                        '<div style="margin-top:8px;">' + evts + "</div>" +
                        "</div>"
                    );
                }).join("");
                bodyHtml = tabs + charCards;
            } else {
                var cTabs = GameAffection.getAllIds().map(function (cid) {
                    return '<button type="button" class="tab-btn' + (state.notebookChar === cid ? " active" : "") + '" data-nchar="' + cid + '">' + escapeHtml(GameAffection.getName(cid)) + "</button>";
                }).join("");
                var rows = GameSchedule.getWeeklyTable(state.notebookChar);
                var wNow = GameTime.getWeekdayIndex();
                var pNow = GameTime.getPeriodIndex();
                var tbody = rows.map(function (r, wi) {
                    var tds = r.slots.map(function (s, pi) {
                        var isNow = wi === wNow && pi === pNow;
                        return '<td class="' + (isNow ? "sched-cell-now" : "") + '">' +
                            "<div><strong>" + escapeHtml(s.roomName) + "</strong></div>" +
                            '<div style="font-size:12px; color:var(--text-muted);">' + escapeHtml(s.activity) + (s.isSpecialCG ? " ★" : "") + "</div>" +
                            "</td>";
                    }).join("");
                    return "<tr><td><strong>" + escapeHtml(r.weekday + " (" + r.weekdayCode + ")") + "</strong></td>" + tds + "</tr>";
                }).join("");
                bodyHtml =
                    tabs +
                    '<div class="tab-strip">' + cTabs + "</div>" +
                    '<table class="sched-table"><thead><tr><th>星期</th><th>上午</th><th>下午</th><th>夜晚</th><th>深夜</th></tr></thead><tbody>' +
                    tbody +
                    "</tbody></table>";
            }
        } else if (state.modal === "gallery") {
            var prog = GameGallery.getProgress();
            title = "🖼️ CG 與場景演出圖鑑（已解鎖 " + prog.unlocked + " / " + prog.total + " · " + prog.percent + "%）";
            var filterBtns =
                '<div class="tab-strip">' +
                '<button type="button" class="tab-btn' + (state.galleryFilter === "all" ? " active" : "") + '" data-gfilter="all">全部插槽</button>' +
                '<button type="button" class="tab-btn' + (state.galleryFilter === "event" ? " active" : "") + '" data-gfilter="event">特殊事件 CG (9)</button>' +
                '<button type="button" class="tab-btn' + (state.galleryFilter === "move" ? " active" : "") + '" data-gfilter="move">互動演出槽</button>' +
                "</div>";
            var items = GameGallery.getAll(state.galleryFilter === "all" ? null : state.galleryFilter);
            var grid = '<div class="grid-cards">' + items.map(function (item) {
                return (
                    '<div class="info-card gallery-card' + (item.unlocked ? "" : " is-locked") + '">' +
                    '<div style="font-weight:700; color:' + (item.unlocked ? "var(--accent-gold)" : "var(--text-muted)") + ';">' +
                    (item.unlocked ? "★ " : "🔒 ") + escapeHtml(item.title) +
                    "</div>" +
                    '<div style="font-size:12px; color:var(--text-muted); margin:6px 0;">' + escapeHtml(item.hint) + "</div>" +
                    '<div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">' +
                    assetTag(item.file) +
                    (item.unlocked ? '<button type="button" class="btn-preview-cg" data-cg="' + item.id + '">檢視</button>' : "") +
                    "</div></div>"
                );
            }).join("") + "</div>";
            bodyHtml = filterBtns + grid;
        } else if (state.modal === "esc") {
            title = "⚙️ 系統選單：存檔／讀檔／設定（ESC）";
            var slots = GameSave.listSlots().map(function (s) {
                var timeStr = (!s.empty && s.entry.savedAt) ? " · " + new Date(s.entry.savedAt).toLocaleString("zh-TW", { hour12: false }) : "";
                var desc = s.empty
                    ? "尚無存檔資料"
                    : "DAY " + String(s.entry.summary.day).padStart(2, "0") + " · " + s.entry.summary.period + " · " + s.entry.summary.roomName + timeStr;
                var affLine = s.empty
                    ? ""
                    : "男主1:" + s.entry.summary.affection.char_A + " / 男主2:" + s.entry.summary.affection.char_B + " / 男主3:" + s.entry.summary.affection.char_C;
                return (
                    '<div class="save-slot-row">' +
                    "<div>" +
                    '<div style="font-weight:700; color:var(--accent-gold);">' + escapeHtml(s.label) + "</div>" +
                    '<div style="font-size:12px; color:var(--text-primary);">' + escapeHtml(desc) + "</div>" +
                    (affLine ? '<div style="font-size:11px; color:var(--text-muted);">' + escapeHtml(affLine) + "</div>" : "") +
                    "</div>" +
                    '<div class="save-slot-actions">' +
                    (s.slotKey !== "auto" && state.screen === "play" ? '<button type="button" class="btn-gold btn-save-slot" data-slot="' + s.slotKey + '">存檔</button>' : "") +
                    (!s.empty ? '<button type="button" class="btn-load-slot" data-slot="' + s.slotKey + '">讀取</button>' : "") +
                    (!s.empty ? '<button type="button" class="btn-del-slot" data-slot="' + s.slotKey + '">刪除</button>' : "") +
                    "</div>" +
                    "</div>"
                );
            }).join("");

            bodyHtml =
                '<div class="save-slots-list">' + slots + "</div>" +
                '<div class="info-card" style="margin-top:16px; display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between;">' +
                '<label style="display:flex; align-items:center; gap:8px; cursor:pointer;"><input type="checkbox" id="chk-asset-labels" ' + (GameCore.config.showAssetLabels ? "checked" : "") + "> 顯示預留美術檔名標籤（灰模除錯）</label>" +
                '<label style="display:flex; align-items:center; gap:8px; cursor:pointer;"><input type="checkbox" id="chk-ext-imgs" ' + (GameCore.config.useExternalImages ? "checked" : "") + "> 嘗試載入 img/pictures/ 外部 PNG 圖檔</label>" +
                '<div style="display:flex; gap:8px;">' +
                '<button type="button" id="btn-export-json">匯出存檔 JSON</button>' +
                '<button type="button" id="btn-back-title">回到標題畫面</button>' +
                "</div></div>";
        } else if (state.modal === "logs") {
            title = "📜 近期行動紀錄";
            var logs = (GameCore.state.logs || []).slice().reverse();
            bodyHtml = logs.length === 0
                ? '<p style="color:var(--text-muted);">尚無行動紀錄。</p>'
                : logs.map(function (line) {
                    return '<div style="padding:6px 0; border-bottom:1px solid rgba(217,185,130,0.14); font-size:13px;">' + escapeHtml(line) + "</div>";
                }).join("");
        } else if (state.modal === "minigame") {
            return; // 由 openMinigame 自行控制
        }

        el.modalTitle.textContent = title;
        el.modalBody.innerHTML = bodyHtml;
        bindModalEvents();
    }

    function bindModalEvents() {
        el.modalBody.querySelectorAll(".map-room-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var targetId = btn.getAttribute("data-room");
                var res = GameRoom.moveTo(targetId);
                setToast(res.message);
                if (res.ok) {
                    state.modal = null;
                    if (res.triggeredEvent) {
                        state.cgEvent = res.triggeredEvent;
                    }
                }
                GameUI.render();
            });
        });

        var btnStairsStay = $("btn-stairs-stay");
        if (btnStairsStay) {
            btnStairsStay.addEventListener("click", function () {
                state.modal = null;
                setToast("決定先留在一樓客廳。");
                GameUI.render();
            });
        }

        el.modalBody.querySelectorAll("[data-ntab]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.notebookTab = btn.getAttribute("data-ntab");
                renderModal();
            });
        });

        el.modalBody.querySelectorAll("[data-nchar]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.notebookChar = btn.getAttribute("data-nchar");
                renderModal();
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
                var data = GameSave.exportJSON();
                var blob = new Blob([data], { type: "application/json" });
                var url = URL.createObjectURL(blob);
                var a = document.createElement("a");
                a.href = url;
                a.download = "vampire_castle_save.json";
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
                aff: GameAffection.get(cid)
            };
        }).sort(function (a, b) { return b.aff - a.aff; });

        var top = sorted[0];
        var evCount = (GameCore.state.unlockedEvents || []).length;
        var cgProg = GameGallery.getProgress();
        var endingTitle = "結局｜平靜的三十日滿月";
        var endingDesc = "三十天期限結束，妳整理好行李離開了古堡。（提高任一男主好感至 60 以上並觸發特殊事件可解鎖專屬路線結局）";

        if (sorted[0].aff >= 80 && sorted[1].aff >= 80) {
            endingTitle = "真結局｜月影古堡的共主契約";
            endingDesc = "多位男主皆對妳傾心且秘密揭曉，古堡迎來全新秩序。（正式結局劇本待填入）";
        } else if (top.aff >= 60) {
            endingTitle = "專屬結局｜與「" + top.name + "」的血色約定";
            endingDesc = "三十日期滿之際，" + top.name + "（好感度 " + top.aff + "）向妳伸出邀請之手。（正式結局劇本待填入）";
        }

        el.screenEnding.innerHTML =
            '<div class="ending-card">' +
            assetTag("sys_ending.png") +
            '<h1 style="font-family:var(--font-serif); color:var(--accent-gold); margin:14px 0 8px;">' + escapeHtml(endingTitle) + "</h1>" +
            '<p style="color:var(--text-primary); line-height:1.7;">' + escapeHtml(endingDesc) + "</p>" +
            '<div class="ending-stats">' +
            '<div class="info-card"><strong>男主 1 好感</strong><div style="font-size:22px; color:var(--accent-gold); margin-top:4px;">' + GameAffection.get("char_A") + "</div></div>" +
            '<div class="info-card"><strong>男主 2 好感</strong><div style="font-size:22px; color:var(--accent-gold); margin-top:4px;">' + GameAffection.get("char_B") + "</div></div>" +
            '<div class="info-card"><strong>男主 3 好感</strong><div style="font-size:22px; color:var(--accent-gold); margin-top:4px;">' + GameAffection.get("char_C") + "</div></div>" +
            '<div class="info-card"><strong>特殊事件</strong><div style="font-size:18px; margin-top:4px;">' + evCount + " / 9</div></div>" +
            '<div class="info-card"><strong>CG 圖鑑</strong><div style="font-size:18px; margin-top:4px;">' + cgProg.unlocked + " / " + cgProg.total + "</div></div>" +
            '<div class="info-card"><strong>小遊戲通關</strong><div style="font-size:18px; margin-top:4px;">' + (GameCore.state.stats.minigamesCleared || 0) + " 次</div></div>" +
            "</div>" +
            '<div style="display:flex; justify-content:center; gap:12px;">' +
            '<button type="button" class="btn-gold" id="end-new-game">重新開始三十日</button>' +
            '<button type="button" id="end-gallery">瀏覽 CG 圖鑑</button>' +
            '<button type="button" id="end-load">讀取存檔</button>' +
            "</div></div>";

        $("end-new-game").addEventListener("click", GameUI.startNewGame);
        $("end-gallery").addEventListener("click", function () {
            state.modal = "gallery";
            renderModal();
        });
        $("end-load").addEventListener("click", function () {
            state.modal = "esc";
            renderModal();
        });
    }

    GameUI.startNewGame = function () {
        GameCore.reset();
        state.modeB = null;
        state.cgEvent = null;
        state.modal = null;
        state.screen = "play";
        setToast("第 1 天開始：目前位於一樓「客廳」。可走「樓梯」前往二樓樓梯口、「出門」前往城堡門口，或左右探索一樓。");
        GameUI.render();
    };

    GameUI.openModeB = function (charId) {
        var cid = GameCore.normalizeCharId(charId);
        var charData = GameAffection.getCharData(cid);
        if (!charData) return;
        state.modeB = {
            charId: cid,
            expression: "base",
            dialogue: "「" + charData.name + " 正在此處。請選擇要進行的互動。」（立繪互動模式佔位）",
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
        if (GameTime.isFinished()) {
            return;
        }
        var res = GameTime.nextPeriod();
        if (res === "forcedSleep") {
            setToast("深夜結束進入強制睡眠，隔天體力恢復為 50 AP，已回到女主房間。");
        } else if (res === "finished") {
            state.screen = "ending";
            setToast("30 天期限已結束！");
        } else {
            setToast("消磨了一段時間，目前進入「" + GameTime.getPeriod() + "」。");
            var evt = GameInteraction.checkAutoEvents(GameRoom.getCurrentId());
            if (evt) {
                state.cgEvent = evt;
            }
        }
        if (GameTime.isFinished()) {
            state.screen = "ending";
        }
        GameUI.render();
    };

    GameUI.doSleep = function () {
        if (GameTime.isFinished()) {
            return;
        }
        if (GameRoom.getCurrentId() !== "room_mc") {
            var moveRes = GameRoom.moveTo("room_mc");
            setToast(moveRes.ok ? "已回到女主房間，再點擊一次「就寢睡覺」即可結束本日。" : moveRes.message);
            GameUI.render();
            return;
        }
        var ok = GameAP.sleepNow();
        if (ok) {
            if (GameTime.isFinished()) {
                state.screen = "ending";
                setToast("第 30 天結束，進入結局結算！");
            } else {
                setToast("就寢完畢，迎來第 " + GameTime.getDay() + " 天上午（AP 恢復為 " + GameAP.getAP() + "）。");
            }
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
            '<div style="display:flex; justify-content:space-between; font-size:13px; color:var(--text-muted); margin-bottom:10px;">' +
            "<span>通關條件：" + escapeHtml(check.config.passLabel) + "｜" + escapeHtml(check.config.highScoreLabel) + "</span>" +
            "<span>操作：" + escapeHtml(check.config.controlsHint) + "</span>" +
            "</div>" +
            '<div id="mg-host-container"></div>';

        var host = $("mg-host-container");
        GameMinigame.launch(gameId, host, function (summary) {
            state.modal = null;
            if (summary && summary.apMessage) {
                setToast(summary.name + "結束：" + summary.scoreSummary + "。" + summary.apMessage);
            }
            if (GameTime.isFinished()) {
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
            var btnCont = $("btn-title-continue");
            if (btnCont) {
                btnCont.disabled = !GameSave.hasAnySave();
            }
            renderCGEventOverlay();
            renderModal();
            return;
        }

        el.screenTitle.classList.add("hidden");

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
        el.hudTime = $("hud-time");
        el.hudApText = $("hud-ap-text");
        el.hudApFill = $("hud-ap-fill");
        el.hudRoom = $("hud-room");
        el.btnSleep = $("btn-hud-sleep");
        el.bgAssetBadge = $("bg-asset-badge");
        el.roomDescCard = $("room-desc-card");
        el.navContainer = $("nav-arrows-container");
        el.toastText = $("toast-text");
        el.screenTitle = $("screen-title");
        el.screenEnding = $("screen-ending");
        el.overlayModeB = $("overlay-mode-b");
        el.overlayCG = $("overlay-cg-event");
        el.modalBackdrop = $("modal-backdrop");
        el.modalTitle = $("modal-title");
        el.modalBody = $("modal-body");

        // 標題按鈕
        $("btn-title-new").addEventListener("click", GameUI.startNewGame);
        $("btn-title-continue").addEventListener("click", function () {
            var latest = GameSave.getLatestSlotKey();
            if (latest) {
                var res = GameSave.load(latest);
                if (res.ok) {
                    state.screen = GameTime.isFinished() ? "ending" : "play";
                    setToast(res.message);
                    GameUI.render();
                    return;
                }
            }
            state.modal = "esc";
            GameUI.render();
        });
        $("btn-title-gallery").addEventListener("click", function () {
            state.modal = "gallery";
            GameUI.render();
        });

        // 頂部 HUD 按鈕
        $("btn-hud-map").addEventListener("click", function () {
            state.modal = "map";
            GameUI.render();
        });
        $("btn-hud-bag").addEventListener("click", function () {
            state.modal = "bag";
            GameUI.render();
        });
        $("btn-hud-notebook").addEventListener("click", function () {
            state.modal = "notebook";
            GameUI.render();
        });
        $("btn-hud-gallery").addEventListener("click", function () {
            state.modal = "gallery";
            GameUI.render();
        });
        $("btn-hud-wait").addEventListener("click", GameUI.doWaitPeriod);
        $("btn-hud-sleep").addEventListener("click", GameUI.doSleep);
        $("btn-hud-esc").addEventListener("click", function () {
            state.modal = "esc";
            GameUI.render();
        });
        $("toast-log-btn").addEventListener("click", function () {
            state.modal = "logs";
            GameUI.render();
        });
        $("btn-modal-close").addEventListener("click", function () {
            GameMinigame.stopActive();
            state.modal = null;
            GameUI.render();
        });

        // ESC 快捷鍵（隨時關閉視窗或開啟存讀檔選單）
        window.addEventListener("keydown", function (ev) {
            if (ev.key !== "Escape") {
                return;
            }
            ev.preventDefault();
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

    console.log("Game UI V1.0 載入成功！");
})();