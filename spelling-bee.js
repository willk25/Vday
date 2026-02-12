// Spelling Bee Game - Nicknames Theme
let centerLetter = '';
let outerLetters = [];
let foundWords = new Set();
let currentWord = '';
let score = 0;

// Nicknames - specific words for this puzzle
const validWords = [
    'LOVEY', 'BOOGER', 'LOVE', 'GOOB', 'POOKY'
];

// Generate letters for spelling bee
function initSpellingBee() {
    // Always reset game state when entering (allow replay)
    foundWords.clear();
    currentWord = '';
    score = 0;
    beeGameOver = false;
    
    // Fixed letters: B, E, G, L, O, P, R, A, K, Y
    // Center letter: O
    // Outer letters: B, E, G, L, P, R, A, K, Y (9 letters)
    centerLetter = 'O';
    outerLetters = ['B', 'E', 'G', 'L', 'P', 'R', 'A', 'K', 'Y'];
    
    // Display letters
    displayLetters();
    
    // Display found words
    updateFoundWords();
    updateScore();
    updateCurrentWord();
    
    // Clear message
    document.getElementById('bee-message').textContent = '';
    
    // Add submit button
    addSubmitButton();
    
    // Add event listeners
    setupLetterListeners();
}

function addSubmitButton() {
    // Remove existing actions if any
    const existingActions = document.getElementById('bee-actions');
    if (existingActions) {
        existingActions.remove();
    }
    
    const container = document.querySelector('.spelling-bee-container');
    const actions = document.createElement('div');
    actions.id = 'bee-actions';
    actions.className = 'bee-actions';

    const submitBtn = document.createElement('button');
    submitBtn.id = 'bee-submit-btn';
    submitBtn.className = 'bee-action-btn';
    submitBtn.textContent = 'Submit Word';
    submitBtn.addEventListener('click', submitWord);

    const deleteBtn = document.createElement('button');
    deleteBtn.id = 'bee-delete-btn';
    deleteBtn.className = 'bee-action-btn bee-delete-btn';
    deleteBtn.textContent = 'Delete Letter';
    deleteBtn.addEventListener('click', removeLastLetter);
    
    actions.appendChild(submitBtn);
    actions.appendChild(deleteBtn);
    
    const messageEl = document.getElementById('bee-message');
    messageEl.parentNode.insertBefore(actions, messageEl);
}

function displayLetters() {
    const centerEl = document.getElementById('center-letter');
    centerEl.textContent = centerLetter;
    
    const outerEl = document.getElementById('outer-letters');
    outerEl.innerHTML = '';
    
    // Position letters in a nonagon (9-sided polygon)
    // Calculate positions around a circle
    const numLetters = outerLetters.length; // 9
    const radius = 45; // Percentage from center
    const centerX = 50; // Center X position in percentage
    const centerY = 50; // Center Y position in percentage
    
    // Start from top (90 degrees) and go clockwise
    // Each letter is 360/9 = 40 degrees apart
    const positions = [];
    for (let i = 0; i < numLetters; i++) {
        const angle = (90 - (i * 360 / numLetters)) * (Math.PI / 180); // Convert to radians, start from top
        const x = centerX + radius * Math.cos(angle);
        const y = centerY - radius * Math.sin(angle); // Negative because CSS top increases downward
        positions.push({ top: y + '%', left: x + '%' });
    }
    
    outerLetters.forEach((letter, index) => {
        const letterEl = document.createElement('div');
        letterEl.className = 'outer-letter';
        letterEl.textContent = letter;
        letterEl.style.top = positions[index].top;
        letterEl.style.left = positions[index].left;
        letterEl.style.transform = 'translate(-50%, -50%)';
        letterEl.addEventListener('click', () => selectLetter(letter));
        outerEl.appendChild(letterEl);
    });
    
    // Make center letter clickable too
    centerEl.style.cursor = 'pointer';
    centerEl.addEventListener('click', () => selectLetter(centerLetter));
}

function setupLetterListeners() {
    // Remove old listener if exists
    if (window.beeKeyHandler) {
        document.removeEventListener('keydown', window.beeKeyHandler);
    }
    
    // Keyboard support
    window.beeKeyHandler = (e) => {
        if (beeGameOver) return;
        const key = e.key.toUpperCase();
        if (key === 'ENTER') {
            submitWord();
        } else if (key === 'BACKSPACE') {
            removeLastLetter();
        } else if ((centerLetter + outerLetters.join('')).includes(key)) {
            selectLetter(key);
        }
    };
    
    document.addEventListener('keydown', window.beeKeyHandler);
}

function selectLetter(letter) {
    if (beeGameOver) return;
    currentWord += letter;
    updateCurrentWord();
    showMessage('', 'bee-message');
}

function removeLastLetter() {
    if (currentWord.length > 0) {
        currentWord = currentWord.slice(0, -1);
        updateCurrentWord();
    }
}

function updateCurrentWord() {
    const currentWordEl = document.getElementById('bee-current-word');
    if (!currentWordEl) return;
    if (currentWord.length > 0) {
        currentWordEl.textContent = 'Current word: ' + currentWord;
    } else {
        currentWordEl.textContent = '';
    }
}

function submitWord() {
    if (currentWord.length < 4) {
        showMessage('Words must be at least 4 letters!', 'bee-message');
        return;
    }
    
    if (!currentWord.includes(centerLetter)) {
        showMessage('Must include the center letter!', 'bee-message');
        return;
    }
    
    // Check if word uses only valid letters
    const allLetters = centerLetter + outerLetters.join('');
    for (let letter of currentWord) {
        if (!allLetters.includes(letter)) {
            showMessage('Invalid letter!', 'bee-message');
            currentWord = '';
            updateCurrentWord();
            return;
        }
    }
    
    // Check if word is valid
    const wordUpper = currentWord.toUpperCase();
    if (!validWords.includes(wordUpper)) {
        showMessage('Not a valid word!', 'bee-message');
        currentWord = '';
        updateCurrentWord();
        return;
    }
    
    // Check if already found
    if (foundWords.has(wordUpper)) {
        showMessage('Already found!', 'bee-message');
        currentWord = '';
        updateCurrentWord();
        return;
    }
    
    // Add word
    foundWords.add(wordUpper);
    score += calculateScore(wordUpper);
    updateFoundWords();
    updateScore();
    showMessage('Great! +' + calculateScore(wordUpper) + ' points!', 'bee-message');
    currentWord = '';
    updateCurrentWord();
    
    // Check if all words found (completion)
    const allWords = ['LOVEY', 'BOOGER', 'LOVE', 'GOOB', 'POOKY'];
    if (allWords.every(word => foundWords.has(word))) {
        // All words found - game complete!
        if (!localStorage.getItem('spellingBeeCompleted')) {
            localStorage.setItem('spellingBeeCompleted', Date.now().toString());
            // Trigger puzzle availability check
            if (typeof checkPuzzleAvailability === 'function') {
                checkPuzzleAvailability();
            }
        }
        beeGameOver = true;
        showMessage('🎉 Amazing! You found all the words! 💕', 'bee-message');
    }
}

function calculateScore(word) {
    if (word.length === 4) return 1;
    return word.length;
}

function updateFoundWords() {
    const wordsList = document.getElementById('words-list');
    wordsList.innerHTML = '';
    
    const sortedWords = Array.from(foundWords).sort();
    sortedWords.forEach(word => {
        const badge = document.createElement('div');
        badge.className = 'word-badge';
        badge.textContent = word;
        wordsList.appendChild(badge);
    });
}

function updateScore() {
    document.getElementById('bee-score').textContent = score;
}

function showMessage(text, elementId) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = text;
}

let beeGameOver = false;
