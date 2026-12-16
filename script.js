/* =====================================================
   بازی آموزشی الگوها و سودوکو
   طراحی: آموزگار مرضیه محمدی
   مدرسه دخترانه شریعتی
   ===================================================== */

"use strict";

/* ---------- ابزارهای عمومی ---------- */

const $ = (id) => document.getElementById(id);

const faDigits = "۰۱۲۳۴۵۶۷۸۹";

function toPersianNumber(value) {
    return String(value).replace(/\d/g, d => faDigits[d]);
}

function toEnglishNumber(value) {
    const digits = {
        "۰": "0", "۱": "1", "۲": "2", "۳": "3",
        "۴": "4", "۵": "5", "۶": "6", "۷": "7",
        "۸": "8", "۹": "9",
        "٠": "0", "١": "1", "٢": "2", "٣": "3",
        "٤": "4", "٥": "5", "٦": "6",
        "٧": "7", "٨": "8", "٩": "9"
    };

    return String(value).replace(/[۰-۹٠-٩]/g, d => digits[d]);
}

function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

/* ---------- اطلاعات مراحل ---------- */

const stages = [
    {
        title: "مرحله اول: الگوهای هندسی",
        instruction: "خانه‌های خالی را با شکل درست کامل کن.",
        guideTitle: "راهنمای بازی",
        guideText: "به ترتیب شکل‌ها دقت کن. شکل مناسب را انتخاب کن و در خانه خالی قرار بده."
    },
    {
        title: "مرحله دوم: سودوکوی اعداد ۱ تا ۵",
        instruction: "اعداد ۱ تا ۵ را در خانه‌های خالی قرار بده.",
        guideTitle: "قانون سودوکو",
        guideText: "در هر سطر و هر ستون، هر عدد فقط یک بار می‌تواند قرار بگیرد."
    },
    {
        title: "مرحله سوم: سودوکوی اعداد ۱ تا ۹",
        instruction: "جدول را با اعداد ۱ تا ۹ کامل کن.",
        guideTitle: "قانون سودوکو",
        guideText: "در هر سطر، هر ستون و هر مربع ۳ در ۳، اعداد ۱ تا ۹ باید بدون تکرار باشند."
    }
];

/* ---------- الگوی شکل‌ها ---------- */

const shapeNames = {
    triangle: "مثلث",
    circle: "دایره",
    square: "مربع"
};

const shapeAnswers = [
    "triangle", "circle", "square",
    "circle", "square", "triangle",
    "square", "triangle", "circle"
];

const shapeFixed = [
    true, false, true,
    false, true, false,
    true, false, true
];

/* ---------- سودوکوی ۵ در ۵ ---------- */

const sudoku5Solution = [
    [1, 2, 3, 4, 5],
    [2, 3, 4, 5, 1],
    [3, 4, 5, 1, 2],
    [4, 5, 1, 2, 3],
    [5, 1, 2, 3, 4]
];

const sudoku5Fixed = [
    [true, false, true, false, true],
    [false, true, false, true, false],
    [true, false, true, false, true],
    [false, true, false, true, false],
    [true, false, true, false, true]
];

/* ---------- سودوکوی ۹ در ۹ ---------- */

function createSudoku9Solution() {
    const solution = [];

    for (let row = 0; row < 9; row++) {
        const currentRow = [];

        for (let col = 0; col < 9; col++) {
            const number =
                (row * 3 + Math.floor(row / 3) + col) % 9 + 1;

            currentRow.push(number);
        }

        solution.push(currentRow);
    }

    return solution;
}

const sudoku9Solution = createSudoku9Solution();

const sudoku9Fixed = [
    [true, false, false, true, false, false, true, false, false],
    [false, false, true, false, true, false, false, true, false],
    [false, true, false, false, false, true, false, false, true],

    [true, false, false, false, true, false, false, false, true],
    [false, true, false, false, false, true, false, true, false],
    [false, false, true, true, false, false, true, false, false],

    [true, false, false, true, false, false, false, true, false],
    [false, true, false, false, true, false, true, false, false],
    [false, false, true, false, false, true, false, false, true]
];

/* ---------- وضعیت بازی ---------- */

let currentStage = 1;
let studentName = "";

let answers = {
    1: Array(9).fill(""),
    2: Array.from({ length: 5 }, () => Array(5).fill("")),
    3: Array.from({ length: 9 }, () => Array(9).fill(""))
};

let mistakes = {
    1: 0,
    2: 0,
    3: 0
};

let completed = {
    1: false,
    2: false,
    3: false
};

let scores = {
    1: 0,
    2: 0,
    3: 0
};

let selectedShape = "triangle";
let selectedCell = null;

let fireworksAnimation = null;
let fireworksActive = false;

/* ---------- پیام وضعیت ---------- */

function setStatus(message, type = "") {
    const status = $("statusMessage");

    if (!status) return;

    status.textContent = message;
    status.className = "status-message";

    if (type) {
        status.classList.add(type);
    }
}

/* ---------- شروع بازی ---------- */

function startGame() {
    const nameInput = $("introName");

    if (!nameInput) return;

    studentName = nameInput.value.trim();

    if (studentName.length < 2) {
        nameInput.focus();
        alert("لطفاً نام دانش‌آموز را وارد کن.");
        return;
    }

    const intro = $("introScreen");

    if (intro) {
        intro.classList.add("is-hidden");
    }

    if ($("learnerName")) {
        $("learnerName").textContent = studentName;
    }

    if ($("greeting")) {
        $("greeting").textContent =
            `آفرین ${studentName} عزیز! آماده‌ای بازی را شروع کنیم؟`;
    }

    renderStage(1);
}

/* ---------- نمایش مرحله ---------- */

function renderStage(stageNumber) {
    if (stageNumber < 1 || stageNumber > 3) return;

    if (stageNumber > 1 && !completed[stageNumber - 1]) {
        setStatus("ابتدا مرحله قبلی را کامل کن.", "error");
        return;
    }

    currentStage = stageNumber;
    selectedCell = null;

    const stage = stages[stageNumber - 1];

    if ($("stageLabel")) {
        $("stageLabel").textContent =
            `مرحله ${toPersianNumber(stageNumber)}`;
    }

    if ($("stageTitle")) {
        $("stageTitle").textContent = stage.title;
    }

    if ($("instruction")) {
        $("instruction").textContent = stage.instruction;
    }

    if ($("guideTitle")) {
        $("guideTitle").textContent = stage.guideTitle;
    }

    if ($("guideText")) {
        $("guideText").textContent = stage.guideText;
    }

    if ($("completionNumber")) {
        $("completionNumber").textContent =
            toPersianNumber(stageNumber);
    }

    renderBoard();
    updateNavigation();
    updateProgress();

    setStatus(
        `${studentName} عزیز، با دقت به جدول نگاه کن و جواب بده.`
    );
}

/* ---------- نمایش جدول ---------- */

function renderBoard() {
    const board = $("gameBoard");

    if (!board) return;

    board.innerHTML = "";

    if (currentStage === 1) {
        renderShapeBoard(board);
    }

    if (currentStage === 2) {
        renderSudokuBoard(board, 5);
    }

    if (currentStage === 3) {
        renderSudokuBoard(board, 9);
    }
}

/* ---------- ساخت شکل ---------- */

function createShapeElement(shape) {
    const element = document.createElement("span");

    element.className = `shape-${shape}`;
    element.setAttribute("aria-label", shapeNames[shape] || "");

    return element;
}

/* ---------- جدول شکل‌ها ---------- */

function renderShapeBoard(board) {
    board.className = "grid-board shapes";

    const picker = document.createElement("div");
    picker.className = "shape-picker";

    ["triangle", "circle", "square"].forEach(shape => {
        const option = document.createElement("button");

        option.type = "button";
        option.className = "shape-option";
        option.dataset.shape = shape;
        option.setAttribute("aria-label", shapeNames[shape]);

        option.appendChild(createShapeElement(shape));

        option.addEventListener("click", () => {
            selectedShape = shape;

            document.querySelectorAll(".shape-option")
                .forEach(item => item.classList.remove("selected"));

            option.classList.add("selected");

            setStatus(
                `${shapeNames[shape]} انتخاب شد. حالا خانه موردنظر را انتخاب کن.`
            );
        });

        picker.appendChild(option);
    });

    board.appendChild(picker);

    const grid = document.createElement("div");
    grid.className = "shape-grid";

    shapeAnswers.forEach((shape, index) => {
        const cell = document.createElement("button");

        cell.type = "button";
        cell.className = "grid-cell";

        if (shapeFixed[index]) {
            cell.classList.add("fixed", "shape-fixed");
            cell.appendChild(createShapeElement(shape));
            cell.disabled = true;
        } else {
            cell.classList.add("shape-slot");

            if (answers[1][index]) {
                cell.appendChild(createShapeElement(answers[1][index]));
            } else {
                const placeholder = document.createElement("span");
                placeholder.className = "shape-placeholder";
                placeholder.textContent = "؟";
                cell.appendChild(placeholder);
            }

            cell.addEventListener("click", () => {
                if (completed[1]) return;

                selectedCell = index;

                grid.querySelectorAll(".grid-cell")
                    .forEach(item => item.classList.remove("selected"));

                cell.classList.add("selected");

                if (selectedShape) {
                    answers[1][index] = selectedShape;
                    renderBoard();
                    setStatus("شکل انتخاب شد. می‌توانی آن را تغییر بدهی.");
                }
            });
        }

        grid.appendChild(cell);
    });

    board.appendChild(grid);
}

/* ---------- جدول سودوکو ---------- */

function renderSudokuBoard(board, size) {
    board.className = `grid-board ${size === 5 ? "five" : "nine"}`;

    const solution = size === 5
        ? sudoku5Solution
        : sudoku9Solution;

    const fixed = size === 5
        ? sudoku5Fixed
        : sudoku9Fixed;

    const grid = document.createElement("div");
    grid.className = "sudoku-grid";

    grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            const cell = document.createElement("input");

            cell.type = "text";
            cell.inputMode = "numeric";
            cell.maxLength = 1;
            cell.autocomplete = "off";
            cell.className = "grid-cell";

            cell.dataset.row = row;
            cell.dataset.col = col;

            if (fixed[row][col]) {
                cell.value = toPersianNumber(solution[row][col]);
                cell.classList.add("fixed");
                cell.readOnly = true;
            } else {
                cell.value = answers[currentStage][row][col]
                    ? toPersianNumber(answers[currentStage][row][col])
                    : "";

                cell.addEventListener("input", () => {
                    let value = toEnglishNumber(cell.value)
                        .replace(/[^0-9]/g, "");

                    if (value.length > 1) {
                        value = value.slice(-1);
                    }

                    if (value && (
                        Number(value) < 1 ||
                        Number(value) > size
                    )) {
                        value = "";
                    }

                    cell.value = value
                        ? toPersianNumber(value)
                        : "";

                    answers[currentStage][row][col] =
                        value ? Number(value) : "";

                    cell.classList.remove("good", "bad");
                });

                cell.addEventListener("keydown", event => {
                    if (event.key === "Enter") {
                        event.preventDefault();

                        const inputs = [
                            ...grid.querySelectorAll("input:not([readonly])")
                        ];

                        const index = inputs.indexOf(cell);

                        if (inputs[index + 1]) {
                            inputs[index + 1].focus();
                        }
                    }
                });
            }

            if (size === 9) {
                if (col === 2 || col === 5) {
                    cell.classList.add("block-right");
                }

                if (row === 2 || row === 5) {
                    cell.classList.add("block-bottom");
                }
            }

            grid.appendChild(cell);
        }
    }

    board.appendChild(grid);
}

/* ---------- بررسی پاسخ‌ها ---------- */

function checkAnswers() {
    if (completed[currentStage]) {
        setStatus("این مرحله قبلاً با موفقیت کامل شده است.", "success");
        return;
    }

    if (currentStage === 1) {
        checkShapes();
    } else {
        checkSudoku(currentStage === 2 ? 5 : 9);
    }
}

/* ---------- بررسی شکل‌ها ---------- */

function checkShapes() {
    let correct = 0;
    let total = 0;

    shapeAnswers.forEach((answer, index) => {
        if (shapeFixed[index]) return;

        total++;

        const userAnswer = answers[1][index];

        if (userAnswer === answer) {
            correct++;
        }
    });

    if (correct === total) {
        completeStage();
        return;
    }

    mistakes[1]++;

    renderBoard();

    setStatus(
        `آفرین ${studentName} عزیز! ${toPersianNumber(correct)} پاسخ از ${toPersianNumber(total)} پاسخ درست است. پاسخ‌های اشتباه را اصلاح کن.`,
        "error"
    );
}

/* ---------- بررسی سودوکو ---------- */

function checkSudoku(size) {
    const solution = size === 5
        ? sudoku5Solution
        : sudoku9Solution;

    const fixed = size === 5
        ? sudoku5Fixed
        : sudoku9Fixed;

    const userAnswers = answers[currentStage];

    let correct = 0;
    let total = 0;
    let empty = 0;

    for (let row = 0; row < size; row++) {
        for (let col = 0; col < size; col++) {
            if (fixed[row][col]) continue;

            total++;

            const value = userAnswers[row][col];

            if (value === "" || value === null) {
                empty++;
                continue;
            }

            if (Number(value) === solution[row][col]) {
                correct++;
            }
        }
    }

    if (empty > 0) {
        setStatus(
            `${toPersianNumber(empty)} خانه هنوز خالی است. جدول را کامل کن.`,
            "error"
        );

        highlightSudokuErrors(size);
        return;
    }

    if (correct === total) {
        completeStage();
        return;
    }

    mistakes[currentStage]++;

    highlightSudokuErrors(size);

    setStatus(
        `${studentName} عزیز، ${toPersianNumber(correct)} پاسخ درست است. خانه‌های مشخص‌شده را بررسی و اصلاح کن.`,
        "error"
    );
}

/* ---------- مشخص کردن پاسخ‌های درست و نادرست ---------- */

function highlightSudokuErrors(size) {
    const solution = size === 5
        ? sudoku5Solution
        : sudoku9Solution;

    const fixed = size === 5
        ? sudoku5Fixed
        : sudoku9Fixed;

    const inputs = document.querySelectorAll(
        "#gameBoard input:not([readonly])"
    );

    inputs.forEach(input => {
        const row = Number(input.dataset.row);
        const col = Number(input.dataset.col);

        input.classList.remove("good", "bad");

        const value = answers[currentStage][row][col];

        if (value === "" || value === null) return;

        if (Number(value) === solution[row][col]) {
            input.classList.add("good");
        } else {
            input.classList.add("bad");
        }
    });
}

/* ---------- پاک کردن پاسخ‌ها ---------- */

function clearAnswers() {
    if (completed[currentStage]) {
        setStatus("این مرحله کامل شده است و امکان پاک کردن آن وجود ندارد.");
        return;
    }

    if (currentStage === 1) {
        answers[1] = Array(9).fill("");
    } else {
        const size = currentStage === 2 ? 5 : 9;

        answers[currentStage] = Array.from(
            { length: size },
            () => Array(size).fill("")
        );
    }

    selectedCell = null;

    renderBoard();

    setStatus("پاسخ‌های انتخاب‌شده پاک شدند. دوباره تلاش کن.");
}

/* ---------- راهنمایی ---------- */

function showHint() {
    if (completed[currentStage]) return;

    if (currentStage === 1) {
        setStatus(
            "به ترتیب شکل‌ها نگاه کن. در هر ردیف و ستون، هر سه شکل باید یک بار دیده شوند."
        );
    }

    if (currentStage === 2) {
        setStatus(
            "در سودوکوی ۵ در ۵، هر سطر و هر ستون باید شامل اعداد ۱ تا ۵ باشد."
        );
    }

    if (currentStage === 3) {
        setStatus(
            "در سودوکوی ۹ در ۹، به سطرها، ستون‌ها و مربع‌های کوچک ۳ در ۳ توجه کن."
        );
    }
}

/* ---------- امتیاز ---------- */

function calculateScore(stageNumber) {
    const errors = mistakes[stageNumber];

    if (errors === 0) return 100;
    if (errors === 1) return 85;

    return 70;
}

function updateScore() {
    const total = scores[1] + scores[2] + scores[3];

    if ($("scoreValue")) {
        $("scoreValue").textContent = toPersianNumber(total);
    }
}

/* ---------- تکمیل مرحله ---------- */

function completeStage() {
    completed[currentStage] = true;
    scores[currentStage] = calculateScore(currentStage);

    updateScore();
    updateProgress();
    updateNavigation();

    playSuccessSound();
    startFireworks();

    const celebration = $("celebration");

    if (celebration) {
        celebration.classList.add("visible");
    }

    if ($("celebrationTitle")) {
        $("celebrationTitle").textContent = "آفرین! عالی بود!";
    }

    if ($("celebrationText")) {
        $("celebrationText").textContent =
            `${studentName} عزیز، مرحله ${toPersianNumber(currentStage)} را با موفقیت کامل کردی. امتیاز تو ${toPersianNumber(scores[currentStage])} است.`;
    }

    setStatus("مرحله با موفقیت کامل شد.", "success");
}

/* ---------- بستن جشن و رفتن به مرحله بعد ---------- */

function closeCelebration() {
    const celebration = $("celebration");

    if (celebration) {
        celebration.classList.remove("visible");
    }

    stopFireworks();

    if (currentStage < 3) {
        renderStage(currentStage + 1);
    } else {
        showReport();
    }
}

/* ---------- نوار پیشرفت ---------- */

function updateProgress() {
    const completedCount = Object.values(completed)
        .filter(Boolean).length;

    const percent = Math.round(completedCount / 3 * 100);

    if ($("overallProgressFill")) {
        $("overallProgressFill").style.width = `${percent}%`;
    }

    if ($("overallProgressText")) {
        $("overallProgressText").textContent =
            `${toPersianNumber(percent)}٪`;
    }
}

/* ---------- کنترل دکمه‌های مراحل ---------- */

function updateNavigation() {
    document.querySelectorAll(".stage-tab").forEach(tab => {
        const number = Number(tab.dataset.stage);

        tab.classList.toggle("active", number === currentStage);

        tab.disabled =
            number > 1 && !completed[number - 1];
    });

    if ($("previousButton")) {
        $("previousButton").disabled = currentStage === 1;
    }

    if ($("nextButton")) {
        $("nextButton").disabled =
            currentStage === 3 || !completed[currentStage];
    }

    if ($("stageCounter")) {
        $("stageCounter").textContent =
            `${toPersianNumber(currentStage)} از ۳`;
    }
}

/* ---------- جابه‌جایی بین مراحل ---------- */

function previousStage() {
    if (currentStage > 1) {
        renderStage(currentStage - 1);
    }
}

function nextStage() {
    if (currentStage < 3 && completed[currentStage]) {
        renderStage(currentStage + 1);
    }
}

/* ---------- صدای تشویق ---------- */

function playSuccessSound() {
    try {
        const AudioContext =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        const context = new AudioContext();

        const notes = [523.25, 659.25, 783.99, 1046.5];

        notes.forEach((frequency, index) => {
            const oscillator = context.createOscillator();
            const gain = context.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = frequency;

            const startTime = context.currentTime + index * 0.16;

            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.exponentialRampToValueAtTime(
                0.18,
                startTime + 0.04
            );
            gain.gain.exponentialRampToValueAtTime(
                0.001,
                startTime + 0.3
            );

            oscillator.connect(gain);
            gain.connect(context.destination);

            oscillator.start(startTime);
            oscillator.stop(startTime + 0.32);
        });

        setTimeout(() => context.close(), 1500);

    } catch (error) {
        console.warn("صدای تشویق در این مرورگر پشتیبانی نمی‌شود.");
    }
}

/* ---------- فشفشه ---------- */

function startFireworks() {
    const canvas = $("fireworksCanvas");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    stopFireworks();

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    fireworksActive = true;

    const particles = [];

    function createBurst() {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height * 0.65;

        const colors = [
            "#e53935",
            "#159ed0",
            "#55ad48",
            "#f4c62f",
            "#e9782c",
            "#7851b8"
        ];

        for (let i = 0; i < 45; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.5 + Math.random() * 4;

            particles.push({
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 65,
                color: colors[
                    Math.floor(Math.random() * colors.length)
                ]
            });
        }
    }

    let burstCounter = 0;

    function animate() {
        if (!fireworksActive) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        burstCounter++;

        if (burstCounter % 16 === 0) {
            createBurst();
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            const particle = particles[i];

            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.035;
            particle.life--;

            ctx.globalAlpha = Math.max(0, particle.life / 65);
            ctx.fillStyle = particle.color;

            ctx.beginPath();
            ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
            ctx.fill();

            if (particle.life <= 0) {
                particles.splice(i, 1);
            }
        }

        ctx.globalAlpha = 1;

        fireworksAnimation = requestAnimationFrame(animate);
    }

    animate();

    setTimeout(() => {
        stopFireworks();
    }, 3500);
}

function stopFireworks() {
    fireworksActive = false;

    if (fireworksAnimation) {
        cancelAnimationFrame(fireworksAnimation);
        fireworksAnimation = null;
    }

    const canvas = $("fireworksCanvas");

    if (canvas) {
        const ctx = canvas.getContext("2d");

        if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
}

/* ---------- کارنامه ---------- */

function showReport() {
    const report = $("reportScreen");

    if (!report) return;

    if ($("reportName")) {
        $("reportName").textContent = studentName;
    }

    if ($("reportScore")) {
        const total = scores[1] + scores[2] + scores[3];

        $("reportScore").textContent =
            `${toPersianNumber(total)} از ۳۰۰`;
    }

    if ($("reportDate")) {
        $("reportDate").textContent =
            new Intl.DateTimeFormat("fa-IR", {
                year: "numeric",
                month: "long",
                day: "numeric"
            }).format(new Date());
    }

    if ($("reportStages")) {
        $("reportStages").innerHTML = "";

        stages.forEach((stage, index) => {
            const number = index + 1;

            const item = document.createElement("div");
            item.className = "report-stage";

            const title = document.createElement("span");
            title.textContent = stage.title;

            const result = document.createElement("strong");
            result.textContent = completed[number]
                ? `${toPersianNumber(scores[number])} امتیاز`
                : "تکمیل نشده";

            item.append(title, result);

            $("reportStages").appendChild(item);
        });
    }

    report.classList.add("visible");
}

/* ---------- بستن کارنامه ---------- */

function closeReport() {
    const report = $("reportScreen");

    if (report) {
        report.classList.remove("visible");
    }
}

/* ---------- چاپ کارنامه ---------- */

function printReport() {
    window.print();
}

/* ---------- اتصال دکمه‌ها ---------- */

function attachEvents() {
    if ($("startGameButton")) {
        $("startGameButton").addEventListener("click", startGame);
    }

    if ($("checkButton")) {
        $("checkButton").addEventListener("click", checkAnswers);
    }

    if ($("clearButton")) {
        $("clearButton").addEventListener("click", clearAnswers);
    }

    if ($("hintButton")) {
        $("hintButton").addEventListener("click", showHint);
    }

    if ($("previousButton")) {
        $("previousButton").addEventListener("click", previousStage);
    }

    if ($("nextButton")) {
        $("nextButton").addEventListener("click", nextStage);
    }

    if ($("celebrationClose")) {
        $("celebrationClose").addEventListener(
            "click",
            closeCelebration
        );
    }

    if ($("reportButton")) {
        $("reportButton").addEventListener("click", showReport);
    }

    if ($("printReportButton")) {
        $("printReportButton").addEventListener("click", printReport);
    }

    if ($("closeReportButton")) {
        $("closeReportButton").addEventListener("click", closeReport);
    }

    document.querySelectorAll(".stage-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            renderStage(Number(tab.dataset.stage));
        });
    });

    if ($("introName")) {
        $("introName").addEventListener("keydown", event => {
            if (event.key === "Enter") {
                startGame();
            }
        });
    }
}

/* ---------- آماده‌سازی بازی ---------- */

document.addEventListener("DOMContentLoaded", () => {
    attachEvents();

    updateScore();
    updateProgress();
    updateNavigation();

    renderStage(1);
});
