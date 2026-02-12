// Connections Game
console.log('Connections.js loaded');
let selectedWords = [];
let foundGroups = [];
let connectionsGameOver = false;
let mistakesRemaining = 4;
let allWords = [];

// Boston Symphony Orchestra themed word groups (4 groups of 4 words each)
// Ordered by difficulty: Yellow (easiest), Green, Blue, Purple (hardest)
const wordGroups = [
    {
        theme: 'Boston Landmarks',
        words: ['FENWAY', 'ENCORE', 'COMMON', 'CHARLES'],
        difficulty: 'green',
        color: 'group-green'
    },
    {
        theme: 'Conductors',
        words: ['TRAFFIC COP', 'MAESTRO', 'BATON', 'WIRE'],
        difficulty: 'yellow',
        color: 'group-yellow'
    },
    {
        theme: 'Venues',
        words: ['HALL', 'STAGE', 'BALCONY', 'PARK'],
        difficulty: 'blue',
        color: 'group-blue'
    },
    {
        theme: 'Ensemble Types',
        words: ['BRASS', 'PERCUSSION', 'STRINGS', 'WIND'],
        difficulty: 'purple',
        color: 'group-purple'
    }
];

function initConnections() {
    console.log('initConnections called');
    // Always reset game state when entering (allow replay)
    selectedWords = [];
    foundGroups = [];
    connectionsGameOver = false;
    mistakesRemaining = 4;
    
    // Build all words array
    allWords = [];
    wordGroups.forEach(group => {
        group.words.forEach(word => {
            // Handle multi-word entries (e.g., "TRAFFIC COP" -> display as "TRAFFIC COP" but match as "TRAFFICCOP")
            allWords.push({ 
                word: word, // Display word as-is
                matchWord: word.toUpperCase().replace(/\s+/g, ''), // Remove spaces for matching
                group: group.theme, 
                color: group.color,
                difficulty: group.difficulty,
                found: false
            });
        });
    });
    
    // Shuffle words
    shuffleWords();
    
    // Display grid
    displayGrid();
    
    // Remove any prior completion reveal
    const container = document.querySelector('.connections-container');
    if (container) {
        container.querySelectorAll('.completion-reveal').forEach(node => node.remove());
    }

    // Update mistakes indicator
    updateMistakesIndicator();
    
    // Clear message and groups
    document.getElementById('connections-message').textContent = '';
    document.getElementById('groups-list').innerHTML = '';
    
    // Setup button handlers
    document.getElementById('shuffle-btn').onclick = shuffleWords;
    document.getElementById('deselect-btn').onclick = deselectAll;
    document.getElementById('submit-btn').onclick = submitGroup;
}

function shuffleWords() {
    // Shuffle the words array
    for (let i = allWords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allWords[i], allWords[j]] = [allWords[j], allWords[i]];
    }
    displayGrid();
}

function deselectAll() {
    selectedWords.forEach(word => {
        const wordEl = document.querySelector(`[data-word="${word}"]`);
        if (wordEl) {
            wordEl.classList.remove('selected');
        }
    });
    selectedWords = [];
    updateSelectedDisplay();
}

function displayGrid() {
    const grid = document.getElementById('connections-grid');
    if (!grid) {
        console.error('Connections grid element not found!');
        return;
    }
    grid.innerHTML = '';
    
    if (!allWords || allWords.length === 0) {
        console.error('allWords array is empty!');
        return;
    }
    
    allWords.forEach((item, index) => {
        const wordEl = document.createElement('div');
        wordEl.className = 'connection-word';
        if (item.found) {
            wordEl.classList.add('found');
            wordEl.classList.add(item.color);
        }
        wordEl.textContent = item.word;
        wordEl.dataset.word = item.word;
        wordEl.dataset.matchWord = item.matchWord || item.word.toUpperCase().replace(/\s+/g, '');
        wordEl.dataset.group = item.group;
        wordEl.dataset.color = item.color;
        wordEl.dataset.difficulty = item.difficulty;
        
        wordEl.addEventListener('click', () => selectWord(item.word, wordEl));
        grid.appendChild(wordEl);
    });
    
    console.log(`Displayed ${allWords.length} words in connections grid`);
}

function selectWord(word, element) {
    if (connectionsGameOver) return;
    
    // Check if word is already in a found group
    if (element.classList.contains('found')) {
        return;
    }
    
    // Toggle selection
    if (selectedWords.includes(word)) {
        selectedWords = selectedWords.filter(w => w !== word);
        element.classList.remove('selected');
    } else {
        if (selectedWords.length < 4) {
            selectedWords.push(word);
            element.classList.add('selected');
        } else {
            showMessage('You can only select 4 words at a time!', 'connections-message');
            return;
        }
    }
    
    updateSelectedDisplay();
}

function submitGroup() {
    if (selectedWords.length !== 4) {
        showMessage('Please select exactly 4 words!', 'connections-message');
        return;
    }
    
    checkGroup();
}

function updateSelectedDisplay() {
    // Visual feedback is handled by selected class
}

function updateMistakesIndicator() {
    const indicator = document.getElementById('mistakes-indicator');
    indicator.innerHTML = '';
    for (let i = 0; i < 4; i++) {
        const dot = document.createElement('div');
        dot.className = 'mistake-dot';
        if (i < mistakesRemaining) {
            dot.classList.add('active');
        }
        indicator.appendChild(dot);
    }
}

function checkGroup() {
    // Find which group these words belong to
    let matchedGroup = null;
    let correctCount = 0;
    
    for (let group of wordGroups) {
        // Skip if already found
        if (foundGroups.includes(group.theme)) {
            continue;
        }
        
        const groupWords = group.words.map(w => w.toUpperCase().replace(/\s+/g, ''));
        const selectedUpper = selectedWords.map(w => {
            const wordEl = document.querySelector(`[data-word="${w}"]`);
            return wordEl ? wordEl.dataset.matchWord.toUpperCase() : w.toUpperCase().replace(/\s+/g, '');
        });
        
        // Count how many words match
        const matches = selectedUpper.filter(w => groupWords.includes(w)).length;
        
        if (matches === 4 && 
            groupWords.every(w => selectedUpper.includes(w)) && 
            selectedUpper.every(w => groupWords.includes(w))) {
            matchedGroup = group;
            break;
        } else if (matches === 3) {
            correctCount = 3;
        }
    }
    
    if (matchedGroup) {
        // Correct group!
        foundGroups.push(matchedGroup.theme);
        
        // Mark words as found in allWords array
        selectedWords.forEach(word => {
            const wordItem = allWords.find(w => w.word === word);
            if (wordItem) {
                wordItem.found = true;
            }
            const wordEl = document.querySelector(`[data-word="${word}"]`);
            if (wordEl) {
                wordEl.classList.add('found');
                wordEl.classList.add(matchedGroup.color);
                wordEl.classList.remove('selected');
            }
        });
        
        // Add to found groups list
        const groupsList = document.getElementById('groups-list');
        const groupBadge = document.createElement('div');
        groupBadge.className = 'group-badge';
        groupBadge.classList.add('group-' + matchedGroup.difficulty);
        groupBadge.textContent = matchedGroup.theme + ': ' + matchedGroup.words.join(', ');
        groupsList.appendChild(groupBadge);
        
        showMessage('🎉 Correct! ' + matchedGroup.theme, 'connections-message');
        selectedWords = [];
        deselectAll();
        
        // Check if all groups found
        if (foundGroups.length === 4) {
            connectionsGameOver = true;
            setTimeout(() => {
                showMessage('🎊 Amazing! You found all the connections! 💕', 'connections-message');
                setTimeout(() => {
                    // Show a reveal icon; message appears when clicked
                    const revealContainer = document.createElement('div');
                    revealContainer.className = 'completion-reveal';
                    revealContainer.innerHTML = `
                        <button class="reveal-icon" aria-label="Open letter">💌</button>
                        <div class="reveal-message" hidden>
                            <h2>🎼 Your Special Evening Awaits! 🎼</h2>
                            <p style="font-size: 1.3em; margin: 20px 0;">Boston Symphony Orchestra</p>
                            <p style="font-size: 1.5em; font-weight: bold; color: #8b1538; margin: 20px 0;">
                                Date and details will be revealed soon! 💕
                            </p>
                        </div>
                    `;
                    const container = document.querySelector('.connections-container');
                    container.appendChild(revealContainer);
                    const revealBtn = revealContainer.querySelector('.reveal-icon');
                    const revealMessage = revealContainer.querySelector('.reveal-message');
                    revealBtn.addEventListener('click', () => {
                        revealMessage.hidden = false;
                        revealBtn.disabled = true;
                    });
                }, 2000);
            }, 1000);
        }
    } else if (correctCount === 3) {
        // One away!
        showMessage('One away!', 'connections-message');
        // Don't count as mistake, just deselect
        setTimeout(() => {
            deselectAll();
        }, 1500);
    } else {
        // Wrong group - count as mistake
        mistakesRemaining--;
        updateMistakesIndicator();
        
        if (mistakesRemaining <= 0) {
            connectionsGameOver = true;
            showMessage('Game Over! You ran out of mistakes.', 'connections-message');
        } else {
            showMessage('Not quite! Try again.', 'connections-message');
        }
        
        // Deselect words after a delay
        setTimeout(() => {
            deselectAll();
        }, 1500);
    }
}

function showMessage(text, elementId) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = text;
}
