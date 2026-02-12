// Wordle Game
let wordleWord = 'FLOWER';
let currentGuess = '';
let currentRow = 0;
let wordleGameOver = false;

// Common 6-letter words for validation
const wordleWords = [
    'FLOWER', 'BEAUTY', 'SWEET', 'HEARTS', 'LOVELY', 'ROMANT', 'DREAMS', 'HAPPY',
    'DANCES', 'MUSICS', 'STARTS', 'SUNNY', 'PEACES', 'FAITHS', 'TRUSTS', 'WARMS',
    'ROMANS', 'SHINES', 'SPARKS', 'MAGICS', 'BLISSS', 'CHEERS', 'GRACES', 'LIGHTS',
    'GARDEN', 'ROSES', 'CANDYS', 'CUPIDS', 'ANGELS', 'PRETTY', 'GENTLE', 'TENDER'
];

function initWordle() {
    // Always reset game state when entering (allow replay)
    currentGuess = '';
    currentRow = 0;
    wordleGameOver = false;
    
    const grid = document.getElementById('wordle-grid');
    grid.innerHTML = '';
    
    // Create 6 rows of 6 cells
    for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 6; j++) {
            const cell = document.createElement('div');
            cell.className = 'wordle-cell';
            cell.id = `cell-${i}-${j}`;
            grid.appendChild(cell);
        }
    }
    
    // Create keyboard
    createKeyboard();
    
    // Clear message
    document.getElementById('wordle-message').textContent = '';
    
    // Add keyboard event listeners
    document.addEventListener('keydown', handleWordleKeyPress);
}

function createKeyboard() {
    const keyboard = document.getElementById('wordle-keyboard');
    keyboard.innerHTML = '';
    
    const rows = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK']
    ];
    
    rows.forEach(row => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'keyboard-row';
        row.forEach(key => {
            const keyBtn = document.createElement('button');
            keyBtn.className = 'key';
            if (key === 'ENTER' || key === 'BACK') {
                keyBtn.classList.add('wide-key');
            }
            keyBtn.textContent = key;
            keyBtn.addEventListener('click', () => handleWordleKeyPress({ key: key === 'BACK' ? 'Backspace' : key === 'ENTER' ? 'Enter' : key }));
            rowDiv.appendChild(keyBtn);
        });
        keyboard.appendChild(rowDiv);
    });
}

function handleWordleKeyPress(event) {
    if (wordleGameOver) return;
    
    const key = event.key.toUpperCase();
    
    if (key === 'BACKSPACE' || key === 'DELETE') {
        if (currentGuess.length > 0) {
            currentGuess = currentGuess.slice(0, -1);
            updateWordleGrid();
        }
    } else if (key === 'ENTER') {
        if (currentGuess.length === 6) {
            submitGuess();
        } else {
            showMessage('Not enough letters!', 'wordle-message');
        }
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < 6) {
        currentGuess += key;
        updateWordleGrid();
    }
}

function updateWordleGrid() {
    for (let i = 0; i < 6; i++) {
        const cell = document.getElementById(`cell-${currentRow}-${i}`);
        if (i < currentGuess.length) {
            cell.textContent = currentGuess[i];
            cell.classList.add('filled');
        } else {
            cell.textContent = '';
            cell.classList.remove('filled');
        }
    }
}

function submitGuess() {
    const guess = currentGuess.toUpperCase();
    
    // Check if word is 6 letters (allow any 6-letter word)
    if (guess.length !== 6) {
        showMessage('Word must be 6 letters!', 'wordle-message');
        return;
    }
    
    // Basic validation - allow any 6-letter word
    if (!/^[A-Z]{6}$/.test(guess)) {
        showMessage('Invalid word!', 'wordle-message');
        return;
    }
    
    // Check each letter
    const wordleArray = wordleWord.split('');
    const guessArray = guess.split('');
    const result = [];
    
    // First pass: mark correct positions
    for (let i = 0; i < 6; i++) {
        if (guessArray[i] === wordleArray[i]) {
            result[i] = 'correct';
            wordleArray[i] = null; // Mark as used
        } else {
            result[i] = null;
        }
    }
    
    // Second pass: mark present letters
    for (let i = 0; i < 6; i++) {
        if (result[i] === null) {
            const index = wordleArray.indexOf(guessArray[i]);
            if (index !== -1) {
                result[i] = 'present';
                wordleArray[index] = null; // Mark as used
            } else {
                result[i] = 'absent';
            }
        }
    }
    
    // Update grid with colors
    for (let i = 0; i < 6; i++) {
        const cell = document.getElementById(`cell-${currentRow}-${i}`);
        cell.classList.add(result[i]);
        
        // Update keyboard
        const keyButtons = document.querySelectorAll('.key');
        keyButtons.forEach(btn => {
            if (btn.textContent === guessArray[i]) {
                if (result[i] === 'correct') {
                    btn.classList.add('correct');
                    btn.classList.remove('present', 'absent');
                } else if (result[i] === 'present' && !btn.classList.contains('correct')) {
                    btn.classList.add('present');
                    btn.classList.remove('absent');
                } else if (result[i] === 'absent' && !btn.classList.contains('correct') && !btn.classList.contains('present')) {
                    btn.classList.add('absent');
                }
            }
        });
    }
    
    // Check win condition
    if (guess === wordleWord) {
        wordleGameOver = true;
        // Save completion to localStorage
        if (!localStorage.getItem('wordleCompleted')) {
            localStorage.setItem('wordleCompleted', Date.now().toString());
            // Trigger puzzle availability check
            if (typeof checkPuzzleAvailability === 'function') {
                checkPuzzleAvailability();
            }
        }
        showMessage('You got it! 💕 Now close your eyes!', 'wordle-message');
    } else if (currentRow === 5) {
        wordleGameOver = true;
        showMessage('The word was: ' + wordleWord + ' 💕', 'wordle-message');
    } else {
        currentRow++;
        currentGuess = '';
    }
}

function showMessage(text, elementId) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = text;
    setTimeout(() => {
        messageEl.textContent = '';
    }, 3000);
}
