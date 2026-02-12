// Navigation between screens
function showMainMenu() {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById('main-menu').classList.add('active');
    checkPuzzleAvailability();
}

function relockPuzzles() {
    localStorage.removeItem('wordleCompleted');
    localStorage.removeItem('spellingBeeCompleted');
    localStorage.removeItem('spellingBeeUnlocked');
    localStorage.removeItem('connectionsUnlocked');
    checkPuzzleAvailability();
    showMainMenu();
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Format time remaining helper
function formatTimeRemaining(ms) {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}

// Check puzzle availability and update UI
function checkPuzzleAvailability() {
    const now = Date.now();
    const FOUR_HOURS = 4 * 60 * 60 * 1000; // 4 hours in milliseconds
    
    // Wordle is always available
    const wordleCard = document.querySelector('[data-puzzle="wordle"]');
    wordleCard.classList.remove('locked');
    document.getElementById('wordle-countdown').textContent = '';
    
    // Check Spelling Bee availability
    const wordleCompleted = localStorage.getItem('wordleCompleted');
    const spellingBeeUnlocked = localStorage.getItem('spellingBeeUnlocked');
    const spellingBeeCard = document.querySelector('[data-puzzle="spelling-bee"]');
    const spellingBeeCountdown = document.getElementById('spelling-bee-countdown');
    
    // Check if manually unlocked via password
    if (spellingBeeUnlocked === 'manual') {
        spellingBeeCard.classList.remove('locked');
        spellingBeeCountdown.textContent = '';
    } else if (!wordleCompleted) {
        // Wordle not completed - lock spelling bee
        spellingBeeCard.classList.add('locked');
        spellingBeeCountdown.textContent = 'Complete Wordle first!';
    } else {
        const wordleTime = parseInt(wordleCompleted);
        const spellingBeeUnlockTime = wordleTime + FOUR_HOURS;
        
        if (now >= spellingBeeUnlockTime) {
            // Spelling bee is unlocked
            spellingBeeCard.classList.remove('locked');
            spellingBeeCountdown.textContent = '';
            if (!localStorage.getItem('spellingBeeUnlocked')) {
                localStorage.setItem('spellingBeeUnlocked', now.toString());
            }
        } else {
            // Show countdown
            spellingBeeCard.classList.add('locked');
            const timeRemaining = spellingBeeUnlockTime - now;
            spellingBeeCountdown.textContent = `Unlocks in: ${formatTimeRemaining(timeRemaining)}`;
        }
    }
    
    // Check Connections availability
    const spellingBeeCompleted = localStorage.getItem('spellingBeeCompleted');
    const connectionsUnlocked = localStorage.getItem('connectionsUnlocked');
    const connectionsCard = document.querySelector('[data-puzzle="connections"]');
    const connectionsCountdown = document.getElementById('connections-countdown');
    
    // Check if manually unlocked via password
    if (connectionsUnlocked === 'manual') {
        connectionsCard.classList.remove('locked');
        connectionsCountdown.textContent = '';
    } else if (!spellingBeeCompleted) {
        // Spelling bee not completed - lock connections
        connectionsCard.classList.add('locked');
        connectionsCountdown.textContent = 'Complete Spelling Bee first!';
    } else {
        const spellingBeeTime = parseInt(spellingBeeCompleted);
        const connectionsUnlockTime = spellingBeeTime + FOUR_HOURS;
        
        if (now >= connectionsUnlockTime) {
            // Connections is unlocked
            connectionsCard.classList.remove('locked');
            connectionsCountdown.textContent = '';
            if (!localStorage.getItem('connectionsUnlocked')) {
                localStorage.setItem('connectionsUnlocked', now.toString());
            }
        } else {
            // Show countdown
            connectionsCard.classList.add('locked');
            const timeRemaining = connectionsUnlockTime - now;
            connectionsCountdown.textContent = `Unlocks in: ${formatTimeRemaining(timeRemaining)}`;
        }
    }
}

// Initialize puzzle cards
document.addEventListener('DOMContentLoaded', () => {
    // Check puzzle availability on load
    checkPuzzleAvailability();
    
    // Update countdown every minute
    setInterval(checkPuzzleAvailability, 60000);
    
    const puzzleCards = document.querySelectorAll('.puzzle-card');
    puzzleCards.forEach(card => {
        card.addEventListener('click', () => {
            const puzzle = card.getAttribute('data-puzzle');
            
            // Check if puzzle is locked
            if (card.classList.contains('locked')) {
                // Prompt for password
                const password = prompt('Enter password to unlock this puzzle:');
                if (password === null) {
                    // User cancelled
                    return;
                }
                if (password === 'password') {
                    // Unlock the puzzle
                    if (puzzle === 'spelling-bee') {
                        localStorage.setItem('spellingBeeUnlocked', 'manual');
                    } else if (puzzle === 'connections') {
                        localStorage.setItem('connectionsUnlocked', 'manual');
                    }
                    checkPuzzleAvailability();
                    // Now proceed to open the puzzle
                } else {
                    alert('Incorrect password!');
                    return;
                }
            }
            
            if (puzzle === 'wordle') {
                showScreen('wordle-screen');
                initWordle();
            } else if (puzzle === 'spelling-bee') {
                showScreen('spelling-bee-screen');
                initSpellingBee();
            } else if (puzzle === 'connections') {
                showScreen('connections-screen');
                initConnections();
            }
        });
    });
});
