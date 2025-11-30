document.addEventListener('DOMContentLoaded', () => {
    // Screens
    const gradeScreen = document.getElementById('grade-screen');
    const startScreen = document.getElementById('start-screen');
    const gameContainer = document.getElementById('game-container');

    // Game Elements
    const questionText = document.getElementById('question-text');
    const optionsGrid = document.getElementById('options-grid');
    const scoreValue = document.getElementById('score-value');
    const livesContainer = document.getElementById('lives-container');
    const feedback = document.getElementById('feedback');
    const feedbackText = document.getElementById('feedback-text');
    const restartBtn = document.getElementById('restart-btn');
    const confettiCanvas = document.getElementById('confetti-canvas');
    const hintBtn = document.getElementById('hint-btn');
    const hintContainer = document.getElementById('hint-container');
    const winMsg = document.getElementById('win-message');
    const gameOverMsg = document.getElementById('game-over-message');

    // State
    let score = 0;
    let lives = 5;
    let maxLives = 5;
    let currentGrade = 1;
    let currentAnswer = 0;
    let currentNum1 = 0;
    let currentNum2 = 0;
    let currentOperation = 'add';
    let isProcessing = false;

    let difficultyLevel = 'easy'; // 'easy', 'medium', 'hard'

    // Confetti Logic
    const ctx = confettiCanvas.getContext('2d');
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    let confettiParticles = [];

    // Grade Selection
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentGrade = parseInt(btn.dataset.grade);
            gradeScreen.classList.add('hidden');
            startScreen.classList.remove('hidden');
        });
    });

    // Difficulty Selection
    document.querySelectorAll('.diff-btn-lives').forEach(btn => {
        btn.addEventListener('click', () => {
            maxLives = parseInt(btn.dataset.lives);
            // Map lives to difficulty
            if (maxLives === 5) difficultyLevel = 'easy';
            else if (maxLives === 4) difficultyLevel = 'medium';
            else difficultyLevel = 'hard';

            startGame();
        });
    });

    function startGame() {
        startScreen.classList.add('hidden');
        gameContainer.classList.remove('hidden');
        initGame();
    }

    function initGame() {
        score = 0;
        lives = maxLives;

        // Reset UI
        winMsg.classList.add('hidden');
        gameOverMsg.classList.add('hidden');
        document.querySelector('.question-card').classList.remove('hidden');
        optionsGrid.classList.remove('hidden');
        feedback.classList.add('hidden');

        updateScore();
        updateLives();
        generateQuestion();
    }

    function updateLives() {
        livesContainer.innerHTML = '';
        for (let i = 0; i < maxLives; i++) {
            const heart = document.createElement('span');
            heart.className = 'heart';
            heart.textContent = '❤️';
            if (i >= lives) {
                heart.classList.add('lost');
            }
            livesContainer.appendChild(heart);
        }
    }

    let wrongAttempts = 0;

    // ... (existing code)

    function generateQuestion() {
        isProcessing = false;
        wrongAttempts = 0; // Reset attempts
        hintBtn.classList.add('hidden'); // Hide hint initially
        feedback.classList.add('hidden');
        hintContainer.classList.add('hidden');
        hintContainer.innerHTML = '';
        optionsGrid.innerHTML = '';

        // ... (existing generation logic)
        let ops = [];
        let max = 10;

        // Curriculum Logic
        switch (currentGrade) {
            case 1: // Add/Sub
                ops = ['add', 'sub'];
                if (difficultyLevel === 'easy') max = 10;
                else if (difficultyLevel === 'medium') max = 20;
                else max = 30;
                break;
            case 2: // Add/Sub
                ops = ['add', 'sub'];
                if (difficultyLevel === 'easy') max = 50;
                else if (difficultyLevel === 'medium') max = 100;
                else max = 150;
                break;
            case 3: // Mult
                ops = ['mul'];
                if (difficultyLevel === 'easy') max = 5;
                else if (difficultyLevel === 'medium') max = 10;
                else max = 12;
                break;
            case 4: // Mul/Div
                ops = ['mul', 'div'];
                if (difficultyLevel === 'easy') max = 5;
                else if (difficultyLevel === 'medium') max = 10;
                else max = 12;
                break;
            case 5: // Mixed Basic
                ops = ['add', 'sub', 'mul', 'div'];
                if (difficultyLevel === 'easy') max = 20;
                else if (difficultyLevel === 'medium') max = 50;
                else max = 100;
                break;
            case 6: // Mixed Advanced
                ops = ['add', 'sub', 'mul', 'div'];
                if (difficultyLevel === 'easy') max = 50;
                else if (difficultyLevel === 'medium') max = 100;
                else max = 200;
                break;
            default:
                ops = ['add', 'sub'];
                max = 10;
        }

        currentOperation = ops[Math.floor(Math.random() * ops.length)];

        if (currentOperation === 'add') {
            currentNum1 = Math.floor(Math.random() * (max + 1));
            currentNum2 = Math.floor(Math.random() * (max - currentNum1 + 1));
            currentAnswer = currentNum1 + currentNum2;
            questionText.textContent = `\u202A${currentNum1} + ${currentNum2} = ?\u202C`;
        } else if (currentOperation === 'sub') {
            currentNum1 = Math.floor(Math.random() * (max + 1));
            currentNum2 = Math.floor(Math.random() * (currentNum1 + 1));
            currentAnswer = currentNum1 - currentNum2;
            questionText.textContent = `\u202A${currentNum1} - ${currentNum2} = ?\u202C`;
        } else if (currentOperation === 'mul') {
            currentNum1 = Math.floor(Math.random() * 11); // 0-10
            currentNum2 = Math.floor(Math.random() * 11);
            currentAnswer = currentNum1 * currentNum2;
            questionText.textContent = `\u202A${currentNum1} × ${currentNum2} = ?\u202C`;
        } else if (currentOperation === 'div') {
            currentNum2 = Math.floor(Math.random() * 9) + 1; // 1-9 (no div by 0)
            currentAnswer = Math.floor(Math.random() * 11); // Result 0-10
            currentNum1 = currentNum2 * currentAnswer;
            questionText.textContent = `\u202A${currentNum1} ÷ ${currentNum2} = ?\u202C`;
        }

        generateOptions(currentAnswer);
    }

    function showHint() {
        hintContainer.innerHTML = '';
        hintContainer.classList.remove('hidden');

        if (currentOperation === 'div') {
            // Improved Division Hint: Visual Grouping
            const groupSize = currentNum2;
            const numGroups = currentAnswer;

            const explanation = document.createElement('div');
            explanation.style.fontSize = '1.2rem';
            explanation.style.marginBottom = '10px';
            explanation.textContent = `כמה פעמים ${currentNum2} נכנס ב-${currentNum1}?`;
            hintContainer.appendChild(explanation);

            for (let i = 0; i < numGroups; i++) {
                const group = document.createElement('div');
                group.style.border = '2px dashed white';
                group.style.padding = '5px';
                group.style.margin = '5px';
                group.style.display = 'inline-block';

                for (let j = 0; j < groupSize; j++) {
                    const dot = document.createElement('div');
                    dot.className = 'hint-dot';
                    dot.style.width = '8px';
                    dot.style.height = '8px';
                    group.appendChild(dot);
                }
                hintContainer.appendChild(group);
            }
        } else if (currentOperation === 'mul') {
            // ... (existing multiplication hint logic)
            for (let i = 0; i < currentNum1; i++) {
                const group = document.createElement('div');
                group.style.border = '1px solid white';
                group.style.padding = '2px';
                group.style.margin = '2px';
                group.style.display = 'inline-block';
                for (let j = 0; j < currentNum2; j++) {
                    const dot = document.createElement('div');
                    dot.className = 'hint-dot';
                    dot.style.width = '10px';
                    dot.style.height = '10px';
                    group.appendChild(dot);
                }
                hintContainer.appendChild(group);
            }
        } else {
            // Addition / Subtraction
            if (currentNum1 > 20 || currentNum2 > 20 || currentAnswer > 20) {
                // Vertical Math for large numbers
                const verticalDiv = document.createElement('div');
                verticalDiv.className = 'vertical-math';
                const opSymbol = currentOperation === 'add' ? '+' : '-';
                verticalDiv.innerHTML = `
                    <div>${currentNum1}</div>
                    <div class="line"><span class="operator">${opSymbol}</span>${currentNum2}</div>
                    <div>?</div>
                `;
                hintContainer.appendChild(verticalDiv);
            } else {
                // Dots for small numbers
                if (currentOperation === 'add') {
                    for (let i = 0; i < currentNum1; i++) createDot();
                    addSymbol('+');
                    for (let i = 0; i < currentNum2; i++) createDot();
                } else if (currentOperation === 'sub') {
                    for (let i = 0; i < currentNum1; i++) {
                        const dot = createDot();
                        if (i >= currentNum1 - currentNum2) dot.classList.add('crossed');
                    }
                }
            }
        }
    }

    function addSymbol(sym) {
        const s = document.createElement('span');
        s.textContent = sym;
        s.style.color = 'white';
        s.style.fontSize = '1.5rem';
        s.style.margin = '0 8px';
        s.style.display = 'flex';
        s.style.alignItems = 'center';
        hintContainer.appendChild(s);
    }

    function createDot() {
        const dot = document.createElement('div');
        dot.className = 'hint-dot';
        hintContainer.appendChild(dot);
        return dot;
    }

    hintBtn.addEventListener('click', showHint);

    function generateOptions(correct) {
        const options = new Set();
        options.add(correct);

        while (options.size < 4) {
            let range = 10;
            if (currentGrade >= 2) range = 20;
            if (currentGrade >= 5) range = 50;

            let wrong = correct + Math.floor(Math.random() * range * 2) - range;
            if (wrong < 0) wrong = Math.abs(wrong); // No negative options
            if (wrong !== correct) options.add(wrong);
        }

        const shuffledOptions = Array.from(options).sort(() => Math.random() - 0.5);

        shuffledOptions.forEach(opt => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt;
            btn.onclick = () => checkAnswer(opt, btn);
            optionsGrid.appendChild(btn);
        });
    }

    function checkAnswer(selected, btn) {
        if (isProcessing) return;
        isProcessing = true;

        if (selected === currentAnswer) {
            btn.classList.add('correct');
            score += 10;
            updateScore();

            if (score >= 100) {
                endGame(true);
                return;
            }

            showFeedback(true);
            fireConfetti();
            setTimeout(generateQuestion, 1500);
        } else {
            btn.classList.add('wrong');
            lives--;
            updateLives();
            wrongAttempts++; // Track wrong attempts

            // Show hint button after 2 wrong attempts
            if (wrongAttempts >= 2) {
                hintBtn.classList.remove('hidden');
            }

            if (lives <= 0) {
                endGame(false);
                return;
            }

            showFeedback(false);
            setTimeout(() => {
                btn.classList.remove('wrong');
                isProcessing = false;
            }, 1000);
        }
    }

    function endGame(isWin) {
        const questionCard = document.querySelector('.question-card');
        questionCard.classList.add('hidden');
        optionsGrid.classList.add('hidden');
        feedback.classList.add('hidden');

        if (isWin) {
            winMsg.classList.remove('hidden');
            // Massive Confetti
            let duration = 5 * 1000;
            let animationEnd = Date.now() + duration;
            let interval = setInterval(function () {
                let timeLeft = animationEnd - Date.now();
                if (timeLeft <= 0) return clearInterval(interval);
                fireConfetti();
            }, 250);
        } else {
            gameOverMsg.classList.remove('hidden');
        }
    }

    function updateScore() {
        scoreValue.textContent = score;
    }

    function showFeedback(isCorrect) {
        feedback.classList.remove('hidden');
        if (isCorrect) {
            feedbackText.textContent = 'כל הכבוד! 🎉';
            feedbackText.style.color = '#4ECDC4';
        } else {
            feedbackText.textContent = 'אוי לא! 💔';
            feedbackText.style.color = '#FF6B6B';
        }
    }

    restartBtn.addEventListener('click', () => {
        gameContainer.classList.add('hidden');
        gradeScreen.classList.remove('hidden');
    });

    function fireConfetti() {
        for (let i = 0; i < 50; i++) {
            confettiParticles.push({
                x: window.innerWidth / 2,
                y: window.innerHeight / 2,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                color: `hsl(${Math.random() * 360}, 100%, 50%)`, // Rainbow colors
                life: 100
            });
        }
    }

    function updateConfetti() {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiParticles.forEach((p, index) => {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            p.vy += 0.2;

            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, 6, 6);

            if (p.life <= 0) confettiParticles.splice(index, 1);
        });
        requestAnimationFrame(updateConfetti);
    }
    updateConfetti();
});
