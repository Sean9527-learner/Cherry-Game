/*:
 * @plugindesc 小遊戲系統 V1.0（衣物分類／花園翻牌／烤蛋糕）
 * @author Developer
 *
 * @help
 * 1. 管理三款階段鎖突破小遊戲（消耗 10 AP，完成後推進 1 時段）
 * 2. 提供無頭結算函式 GameMinigame.complete() 與互動式 DOM 小遊戲啟動器
 * 3. 高分通關可獲得對應男主偏好禮物獎勵（書本／玫瑰花／蛋糕）
 *
 * 必須在 01~07 插件之後載入
 */

(function () {
    "use strict";

    var GameMinigame = {};
    window.GameMinigame = GameMinigame;

    GameMinigame.configs = {
        laundry: {
            id: "laundry",
            name: "衣物分類",
            cost: 10,
            targetChar: "char_A",
            targetCharName: "男主 1",
            passLabel: "分類正確 ≥ 7 / 10 件",
            highScoreLabel: "分類正確 ≥ 9 / 10 件（獎勵：書本 × 1）",
            rewardItem: "item_book",
            rewardItemName: "書本",
            assets: ["mini_laundry_01.png", "mini_laundry_02.png", "mini_laundry_03.png"],
            controlsHint: "滑鼠點擊左右籃子，或鍵盤 ← / A（男裝）、→ / D（女裝）"
        },
        cards: {
            id: "cards",
            name: "花園翻牌",
            cost: 10,
            targetChar: "char_B",
            targetCharName: "男主 2",
            passLabel: "配對成功 ≥ 4 / 6 組",
            highScoreLabel: "35 秒內全數配對且剩餘 ≥ 8 秒（獎勵：玫瑰花 × 1）",
            rewardItem: "item_rose",
            rewardItemName: "玫瑰花",
            assets: ["mini_cards_01.png", "mini_cards_02.png", "mini_cards_03.png"],
            controlsHint: "滑鼠點擊／觸控翻開兩張卡片進行配對"
        },
        baking: {
            id: "baking",
            name: "烤蛋糕",
            cost: 10,
            targetChar: "char_C",
            targetCharName: "男主 3",
            passLabel: "3 回合內成功命中 ≥ 2 次",
            highScoreLabel: "3 回合全中且總分 ≥ 250（獎勵：蛋糕 × 1）",
            rewardItem: "item_cake",
            rewardItemName: "蛋糕",
            assets: ["mini_baking_01.png", "mini_baking_02.png", "mini_baking_03.png"],
            controlsHint: "在指針進入金色／綠色區域時按下 ENTER / 空白鍵 或點擊按鈕"
        }
    };

    var activeCleanup = null;

    GameMinigame.stopActive = function () {
        if (typeof activeCleanup === "function") {
            activeCleanup();
            activeCleanup = null;
        }
    };

    GameMinigame.canStart = function (gameId) {
        if (GameTime.isFinished()) {
            return { ok: false, message: "遊戲期限已結束。" };
        }
        var cfg = GameMinigame.configs[gameId];
        if (!cfg) {
            return { ok: false, message: "找不到此小遊戲。" };
        }
        if (!GameAP.canSpend(cfg.cost)) {
            return { ok: false, message: "體力不足！（需要 " + cfg.cost + " AP）" };
        }
        return { ok: true, config: cfg };
    };

    // 結算小遊戲成績、階段突破、高分道具與 AP／時間消耗
    GameMinigame.complete = function (gameId, metrics) {
        var check = GameMinigame.canStart(gameId);
        if (!check.ok) {
            return { ok: false, message: check.message };
        }

        var cfg = check.config;
        var m = metrics || {};
        var passed = false;
        var highScore = false;
        var scoreSummary = "";

        if (gameId === "laundry") {
            var correct = Number(m.correct || 0);
            var total = Number(m.total || 10);
            passed = correct >= 7;
            highScore = correct >= 9;
            scoreSummary = "正確分類 " + correct + " / " + total + " 件";
        } else if (gameId === "cards") {
            var matched = Number(m.matchedPairs || 0);
            var timeLeft = Number(m.timeLeft || 0);
            passed = matched >= 4;
            highScore = matched >= 6 && timeLeft >= 8;
            scoreSummary = "成功配對 " + matched + " / 6 組（剩餘 " + timeLeft + " 秒）";
        } else if (gameId === "baking") {
            var hits = Number(m.hits || 0);
            var perfects = Number(m.perfects || 0);
            var score = Number(m.score || 0);
            passed = hits >= 2;
            highScore = hits >= 3 && (perfects >= 2 || score >= 250);
            scoreSummary = "命中 " + hits + " / 3 回合（完美 " + perfects + " 次，得分 " + score + "）";
        }

        var breakthrough = { unlocked: false };
        var candyAwarded = 0;
        var goldAwarded = 0;
        if (passed) {
            GameCore.state.stats.minigamesCleared = (GameCore.state.stats.minigamesCleared || 0) + 1;
            breakthrough = GameAffection.tryBreakthrough(gameId);
            candyAwarded = 1;
            goldAwarded = highScore ? 60 : 35;
            GameCore.addItem("item_candy", candyAwarded);
            GameCore.addGold(goldAwarded);
            GameCore.addLog("小遊戲通關獎勵：獲得「糖果」× 1 與 " + goldAwarded + " G。");
        }

        var rewardItemId = null;
        if (highScore && cfg.rewardItem) {
            GameCore.addItem(cfg.rewardItem, 1);
            rewardItemId = cfg.rewardItem;
            GameCore.addLog("小遊戲高分獎勵：獲得「" + cfg.rewardItemName + "」× 1。");
        }

        var apMessage = GameAP.performAction(gameId);

        return {
            ok: true,
            gameId: gameId,
            name: cfg.name,
            passed: passed,
            highScore: highScore,
            scoreSummary: scoreSummary,
            breakthrough: breakthrough,
            candyAwarded: candyAwarded,
            goldAwarded: goldAwarded,
            rewardItemId: rewardItemId,
            rewardItemName: rewardItemId ? cfg.rewardItemName : null,
            apMessage: apMessage
        };
    };

    function renderResultCard(containerEl, cfg, summary, onDone) {
        var btText = summary.breakthrough && summary.breakthrough.unlocked
            ? "已突破 " + summary.breakthrough.name + " 好感上限：" + summary.breakthrough.oldCap + " → " + summary.breakthrough.newCap + "！"
            : (summary.passed ? "突破挑戰成功（目標角色目前未受階段鎖限制或已達對應階段）" : "未達通關標準，下次再接再厲");

        var passLootText = summary.passed
            ? "通關獎勵：🍬 糖果 × " + summary.candyAwarded + "、💰 " + summary.goldAwarded + " G"
            : "（通關可獲得 🍬 糖果 × 1 與金幣獎勵）";

        var rewardText = summary.rewardItemName
            ? "高分額外獎勵：獲得「" + summary.rewardItemName + "」× 1"
            : "（達成高分門檻可額外獲得「" + cfg.rewardItemName + "」）";

        containerEl.innerHTML =
            '<div class="mg-result-panel">' +
            '<div class="mg-asset-tag">預留圖組：' + cfg.assets.join(" / ") + '</div>' +
            '<h3 class="mg-title">' + cfg.name + ' — ' + (summary.passed ? '挑戰成功' : '挑戰結束') + '</h3>' +
            '<p class="mg-score-line">' + summary.scoreSummary + '</p>' +
            '<div class="mg-result-box ' + (summary.passed ? 'is-pass' : 'is-fail') + '">' +
            '<div>' + btText + '</div>' +
            '<div>' + passLootText + '</div>' +
            '<div>' + rewardText + '</div>' +
            '<div class="mg-ap-note">' + summary.apMessage + '</div>' +
            '</div>' +
            '<button type="button" class="btn-gold mg-finish-btn">確認返回城堡</button>' +
            '</div>';

        var btn = containerEl.querySelector(".mg-finish-btn");
        if (btn) {
            btn.addEventListener("click", function () {
                if (typeof onDone === "function") {
                    onDone(summary);
                }
            });
        }
    }

    // 1. 衣物分類小遊戲
    function runLaundryGame(containerEl, cfg, onDone) {
        var pool = [
            { name: "深色男士襯衫", gender: "male", icon: "👔" },
            { name: "修身西裝背心", gender: "male", icon: "🦺" },
            { name: "酒紅絲質領帶", gender: "male", icon: "👔" },
            { name: "長版風衣外套", gender: "male", icon: "🧥" },
            { name: "古典馬甲禮服", gender: "male", icon: "🧥" },
            { name: "蕾絲荷葉洋裝", gender: "female", icon: "👗" },
            { name: "百褶長裙", gender: "female", icon: "👗" },
            { name: "絲絨蝴蝶結髮帶", gender: "female", icon: "🎀" },
            { name: "刺繡女式襯衫", gender: "female", icon: "👚" },
            { name: "細紗披肩圍巾", gender: "female", icon: "🧣" }
        ];
        // 洗牌抽 10 件
        var queue = pool.slice().sort(function () { return Math.random() - 0.5; });
        var idx = 0;
        var correct = 0;
        var wrong = 0;
        var timeLeft = 20;
        var finished = false;
        var timerId = null;

        function cleanup() {
            if (timerId) {
                clearInterval(timerId);
                timerId = null;
            }
            window.removeEventListener("keydown", onKey);
        }

        function finish() {
            if (finished) {
                return;
            }
            finished = true;
            cleanup();
            activeCleanup = null;
            var summary = GameMinigame.complete("laundry", {
                correct: correct,
                wrong: wrong,
                total: queue.length
            });
            renderResultCard(containerEl, cfg, summary, onDone);
        }

        function choose(gender) {
            if (finished || idx >= queue.length) {
                return;
            }
            var current = queue[idx];
            var hit = current.gender === gender;
            if (hit) {
                correct += 1;
            } else {
                wrong += 1;
            }
            idx += 1;
            if (idx >= queue.length) {
                finish();
            } else {
                renderStep(hit ? "分類正確！" : "分錯籃子了！", hit);
            }
        }

        function onKey(ev) {
            if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
                ev.preventDefault();
                choose("male");
            } else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
                ev.preventDefault();
                choose("female");
            }
        }

        function renderStep(feedback, hit) {
            var item = queue[idx];
            containerEl.innerHTML =
                '<div class="mg-stage">' +
                '<div class="mg-header">' +
                '<span>剩餘時間：<strong id="mg-timer">' + timeLeft + '</strong> 秒</span>' +
                '<span>進度：' + (idx + 1) + ' / ' + queue.length + '</span>' +
                '<span>正確：<strong>' + correct + '</strong></span>' +
                '</div>' +
                '<div class="mg-laundry-card">' +
                '<div class="mg-laundry-icon">' + item.icon + '</div>' +
                '<div class="mg-laundry-name">' + item.name + '</div>' +
                '<div class="mg-feedback ' + (hit === true ? 'ok' : (hit === false ? 'err' : '')) + '">' + (feedback || '請選擇要放入的分類籃') + '</div>' +
                '</div>' +
                '<div class="mg-laundry-bins">' +
                '<button type="button" class="mg-bin-btn male" data-choice="male">← 男生衣物籃 (A / ←)</button>' +
                '<button type="button" class="mg-bin-btn female" data-choice="female">女生衣物籃 (D / →) →</button>' +
                '</div>' +
                '</div>';

            containerEl.querySelectorAll(".mg-bin-btn").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    choose(btn.getAttribute("data-choice"));
                });
            });
        }

        window.addEventListener("keydown", onKey);
        timerId = setInterval(function () {
            timeLeft -= 1;
            var tEl = containerEl.querySelector("#mg-timer");
            if (tEl) {
                tEl.textContent = String(Math.max(0, timeLeft));
            }
            if (timeLeft <= 0) {
                finish();
            }
        }, 1000);

        activeCleanup = cleanup;
        renderStep("", null);
    }

    // 2. 花園翻牌小遊戲
    function runCardsGame(containerEl, cfg, onDone) {
        var pairs = [
            { key: "rose", label: "紅玫瑰", symbol: "🌹" },
            { key: "moonflower", label: "月見草", symbol: "🌙" },
            { key: "herb", label: "迷迭香", symbol: "🌿" },
            { key: "potion", label: "藥草瓶", symbol: "⚗️" },
            { key: "lily", label: "夜百合", symbol: "⚜️" },
            { key: "quill", label: "筆記羽", symbol: "🪶" }
        ];
        var deck = [];
        pairs.forEach(function (p) {
            deck.push({ key: p.key, label: p.label, symbol: p.symbol, flipped: false, matched: false });
            deck.push({ key: p.key, label: p.label, symbol: p.symbol, flipped: false, matched: false });
        });
        deck.sort(function () { return Math.random() - 0.5; });

        var timeLeft = 35;
        var matchedPairs = 0;
        var firstIdx = -1;
        var lockBoard = false;
        var finished = false;
        var timerId = null;
        var flipTimeout = null;

        function cleanup() {
            if (timerId) {
                clearInterval(timerId);
                timerId = null;
            }
            if (flipTimeout) {
                clearTimeout(flipTimeout);
                flipTimeout = null;
            }
        }

        function finish() {
            if (finished) {
                return;
            }
            finished = true;
            cleanup();
            activeCleanup = null;
            var summary = GameMinigame.complete("cards", {
                matchedPairs: matchedPairs,
                timeLeft: Math.max(0, timeLeft)
            });
            renderResultCard(containerEl, cfg, summary, onDone);
        }

        function renderBoard() {
            var cardsHtml = deck.map(function (c, i) {
                var open = c.flipped || c.matched;
                return (
                    '<button type="button" class="mg-card ' +
                    (open ? 'is-open ' : '') +
                    (c.matched ? 'is-matched' : '') +
                    '" data-idx="' + i + '">' +
                    (open
                        ? '<span class="mg-card-sym">' + c.symbol + '</span><span class="mg-card-lbl">' + c.label + '</span>'
                        : '<span class="mg-card-back">✦</span>') +
                    '</button>'
                );
            }).join("");

            containerEl.innerHTML =
                '<div class="mg-stage">' +
                '<div class="mg-header">' +
                '<span>剩餘時間：<strong id="mg-timer">' + timeLeft + '</strong> 秒</span>' +
                '<span>已配對：<strong id="mg-pairs">' + matchedPairs + '</strong> / 6 組</span>' +
                '</div>' +
                '<div class="mg-cards-grid">' + cardsHtml + '</div>' +
                '</div>';

            containerEl.querySelectorAll(".mg-card").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    var idx = Number(btn.getAttribute("data-idx"));
                    onCardClick(idx);
                });
            });
        }

        function onCardClick(idx) {
            if (finished || lockBoard) {
                return;
            }
            var card = deck[idx];
            if (!card || card.flipped || card.matched) {
                return;
            }
            card.flipped = true;
            if (firstIdx === -1) {
                firstIdx = idx;
                renderBoard();
                return;
            }

            var prev = deck[firstIdx];
            if (prev.key === card.key) {
                prev.matched = true;
                card.matched = true;
                matchedPairs += 1;
                firstIdx = -1;
                renderBoard();
                if (matchedPairs >= 6) {
                    finish();
                }
            } else {
                lockBoard = true;
                var prevIndexCopy = firstIdx;
                firstIdx = -1;
                renderBoard();
                flipTimeout = setTimeout(function () {
                    deck[prevIndexCopy].flipped = false;
                    card.flipped = false;
                    lockBoard = false;
                    if (!finished) {
                        renderBoard();
                    }
                }, 520);
            }
        }

        timerId = setInterval(function () {
            timeLeft -= 1;
            var tEl = containerEl.querySelector("#mg-timer");
            if (tEl) {
                tEl.textContent = String(Math.max(0, timeLeft));
            }
            if (timeLeft <= 0) {
                finish();
            }
        }, 1000);

        activeCleanup = cleanup;
        renderBoard();
    }

    // 3. 烤蛋糕小遊戲（烤箱時機計量條）
    function runBakingGame(containerEl, cfg, onDone) {
        var round = 1;
        var totalRounds = 3;
        var hits = 0;
        var perfects = 0;
        var score = 0;
        var pos = 10;
        var dir = 1;
        var speed = 1.45;
        var rafId = null;
        var finished = false;
        var lastFeedback = "觀察指針移動，在綠色或金色區間按下出爐！";

        function cleanup() {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            window.removeEventListener("keydown", onKey);
        }

        function finish() {
            if (finished) {
                return;
            }
            finished = true;
            cleanup();
            activeCleanup = null;
            var summary = GameMinigame.complete("baking", {
                hits: hits,
                perfects: perfects,
                score: score
            });
            renderResultCard(containerEl, cfg, summary, onDone);
        }

        function strike() {
            if (finished) {
                return;
            }
            if (pos >= 44 && pos <= 56) {
                hits += 1;
                perfects += 1;
                score += 100;
                lastFeedback = "第 " + round + " 回合：完美火候！(+100 分)";
            } else if (pos >= 32 && pos <= 68) {
                hits += 1;
                score += 75;
                lastFeedback = "第 " + round + " 回合：烘焙成功！(+75 分)";
            } else {
                lastFeedback = "第 " + round + " 回合：火候偏差 (+0 分)";
            }

            if (round >= totalRounds) {
                finish();
                return;
            }

            round += 1;
            speed += 0.35;
            updateUI();
        }

        function onKey(ev) {
            if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                strike();
            }
        }

        function updateUI() {
            var rEl = containerEl.querySelector("#mg-bake-round");
            var sEl = containerEl.querySelector("#mg-bake-score");
            var fEl = containerEl.querySelector("#mg-bake-feedback");
            if (rEl) rEl.textContent = round + " / " + totalRounds;
            if (sEl) sEl.textContent = String(score);
            if (fEl) fEl.textContent = lastFeedback;
        }

        function tick() {
            if (finished) {
                return;
            }
            pos += dir * speed;
            if (pos >= 98) {
                pos = 98;
                dir = -1;
            } else if (pos <= 2) {
                pos = 2;
                dir = 1;
            }
            var needle = containerEl.querySelector("#mg-bake-needle");
            if (needle) {
                needle.style.left = pos + "%";
            }
            rafId = requestAnimationFrame(tick);
        }

        containerEl.innerHTML =
            '<div class="mg-stage">' +
            '<div class="mg-header">' +
            '<span>回合：<strong id="mg-bake-round">1 / 3</strong></span>' +
            '<span>累計得分：<strong id="mg-bake-score">0</strong></span>' +
            '</div>' +
            '<div class="mg-baking-oven">' +
            '<div class="mg-oven-icon">🎂</div>' +
            '<div class="mg-gauge-wrap">' +
            '<div class="mg-gauge-good"></div>' +
            '<div class="mg-gauge-perfect"></div>' +
            '<div id="mg-bake-needle" class="mg-gauge-needle"></div>' +
            '</div>' +
            '<div id="mg-bake-feedback" class="mg-feedback">' + lastFeedback + '</div>' +
            '<button type="button" id="mg-bake-btn" class="btn-gold">按下出爐 (ENTER / 空白鍵)</button>' +
            '</div>' +
            '</div>';

        var btn = containerEl.querySelector("#mg-bake-btn");
        if (btn) {
            btn.addEventListener("click", strike);
        }
        window.addEventListener("keydown", onKey);
        activeCleanup = cleanup;
        rafId = requestAnimationFrame(tick);
    }

    GameMinigame.launch = function (gameId, containerEl, onDone) {
        GameMinigame.stopActive();
        var check = GameMinigame.canStart(gameId);
        if (!check.ok) {
            return check;
        }
        var cfg = check.config;

        if (gameId === "laundry") {
            runLaundryGame(containerEl, cfg, onDone);
        } else if (gameId === "cards") {
            runCardsGame(containerEl, cfg, onDone);
        } else if (gameId === "baking") {
            runBakingGame(containerEl, cfg, onDone);
        }
        return { ok: true, config: cfg };
    };

    console.log("Game Minigame V1.0 載入成功！");
})();