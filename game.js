// ============================================
// SUDOKU GAME - Core Logic & UI Controller
// ============================================

// Game State
let puzzle = [];          // Current puzzle (with prefilled values)
let solution = [];        // Complete solution
let timerInterval = null;
let seconds = 0;
let isGameActive = false;

// ============================================
// 1. PUZZLE GENERATION
// ============================================

/**
 * Generate a complete valid Sudoku solution using backtracking
 */
function generateSolution() {
    const board = Array(9).fill(null).map(() => Array(9).fill(0));
    fillBoard(board);
    return board;
}

/**
 * Recursively fill the board with valid numbers
 */
function fillBoard(board) {
    const emptyCell = findEmptyCell(board);
    if (!emptyCell) return true; // Board is complete

    const [row, col] = emptyCell;
    const numbers = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);

    for (let num of numbers) {
        if (isValidPlacement(board, row, col, num)) {
            board[row][col] = num;
            if (fillBoard(board)) return true;
            board[row][col] = 0; // Backtrack
        }
    }

    return false;
}

/**
 * Find the first empty cell (containing 0)
 */
function findEmptyCell(board) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) return [row, col];
        }
    }
    return null;
}

/**
 * Check if placing a number at position is valid
 */
function isValidPlacement(board, row, col, num) {
    // Check row
    for (let c = 0; c < 9; c++) {
        if (board[row][c] === num) return false;
    }

    // Check column
    for (let r = 0; r < 9; r++) {
        if (board[r][col] === num) return false;
    }

    // Check 3×3 box
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let r = boxRow; r < boxRow + 3; r++) {
        for (let c = boxCol; c < boxCol + 3; c++) {
            if (board[r][c] === num) return false;
        }
    }

    return true;
}

/**
 * Shuffle array (Fisher-Yates algorithm)
 */
function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/**
 * Create puzzle by removing numbers from solution
 */
function createPuzzle(solution, cellsToRemove = 45) {
    const puzzle = solution.map(row => [...row]);
    let removed = 0;

    while (removed < cellsToRemove) {
        const row = Math.floor(Math.random() * 9);
        const col = Math.floor(Math.random() * 9);

        if (puzzle[row][col] !== 0) {
            puzzle[row][col] = 0;
            removed++;
        }
    }

    return puzzle;
}

// ============================================
// 2. VALIDATION LOGIC
// ============================================

/**
 * Check if a value is valid in its row
 */
function isValidInRow(row, col, value) {
    for (let c = 0; c < 9; c++) {
        if (c !== col && puzzle[row][c] === value) {
            return false;
        }
    }
    return true;
}

/**
 * Check if a value is valid in its column
 */
function isValidInColumn(row, col, value) {
    for (let r = 0; r < 9; r++) {
        if (r !== row && puzzle[r][col] === value) {
            return false;
        }
    }
    return true;
}

/**
 * Check if a value is valid in its 3×3 box
 */
function isValidInBox(row, col, value) {
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;

    for (let r = boxRow; r < boxRow + 3; r++) {
        for (let c = boxCol; c < boxCol + 3; c++) {
            if ((r !== row || c !== col) && puzzle[r][c] === value) {
                return false;
            }
        }
    }
    return true;
}

/**
 * Combined validation: check row, column, and box
 */
function validateCell(row, col, value) {
    return isValidInRow(row, col, value) &&
        isValidInColumn(row, col, value) &&
        isValidInBox(row, col, value);
}

/**
 * Check if the entire puzzle is correctly solved
 */
function isPuzzleSolved() {
    // Check if all cells are filled
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (puzzle[row][col] === 0) return false;
        }
    }

    // Check if all cells are valid
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const value = puzzle[row][col];
            if (!validateCell(row, col, value)) return false;
        }
    }

    return true;
}

// ============================================
// 3. TIMER FUNCTIONALITY
// ============================================

/**
 * Start the game timer
 */
function startTimer() {
    seconds = 0;
    updateTimerDisplay();

    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        seconds++;
        updateTimerDisplay();
    }, 1000);

    isGameActive = true;
}

/**
 * Stop the game timer
 */
function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    isGameActive = false;
}

/**
 * Update timer display in MM:SS format
 */
function updateTimerDisplay() {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const display = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    document.getElementById('timer').textContent = display;
}

// ============================================
// 4. UI RENDERING
// ============================================

/**
 * Render the Sudoku grid
 */
function renderGrid() {
    const gridElement = document.getElementById('sudoku-grid');
    gridElement.innerHTML = '';

    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;

            const value = puzzle[row][col];

            if (value !== 0) {
                // Prefilled cell
                cell.classList.add('prefilled');
                cell.textContent = value;
            } else {
                // Editable cell
                const input = document.createElement('input');
                input.type = 'text';
                input.maxLength = 1;
                input.dataset.row = row;
                input.dataset.col = col;

                // Input event - restrict to 1-9 and validate in real-time
                input.addEventListener('input', handleInput);

                cell.appendChild(input);
            }

            gridElement.appendChild(cell);
        }
    }
}

/**
 * Handle user input in editable cells
 */
function handleInput(event) {
    const input = event.target;
    const row = parseInt(input.dataset.row);
    const col = parseInt(input.dataset.col);
    let value = input.value;

    // Only allow numbers 1-9
    if (value && !/^[1-9]$/.test(value)) {
        input.value = '';
        return;
    }

    // Update puzzle state
    puzzle[row][col] = value ? parseInt(value) : 0;

    // Real-time validation
    const cell = input.parentElement;
    cell.classList.remove('invalid');

    if (value) {
        const numValue = parseInt(value);
        if (!validateCell(row, col, numValue)) {
            cell.classList.add('invalid');
        }
    }
}

// ============================================
// 5. GAME CONTROLS
// ============================================

/**
 * Check solution and show appropriate modal
 */
function checkSolution() {
    if (!isGameActive) return;

    // Check if the puzzle is correctly solved
    if (isPuzzleSolved()) {
        // User won!
        stopTimer();
        showSuccessModal();
    } else {
        // User failed - show the solution
        puzzle = solution.map(row => [...row]);
        stopTimer();

        // Re-render the grid with the solution
        renderGrid();

        // Show failure modal after brief delay
        setTimeout(() => {
            showFailureModal();
        }, 300);
    }
}

/**
 * Generate and start a new game
 */
function newGame() {
    // Stop existing timer
    stopTimer();

    // Generate new puzzle
    solution = generateSolution();
    puzzle = createPuzzle(solution);

    // Render grid and start timer
    renderGrid();
    startTimer();
}

/**
 * Show success modal
 */
function showSuccessModal() {
    const modal = document.getElementById('success-modal');
    const finalTime = document.getElementById('final-time');

    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    finalTime.textContent = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    modal.classList.add('active');
}

/**
 * Show failure modal
 */
function showFailureModal() {
    const modal = document.getElementById('failure-modal');
    const failureTime = document.getElementById('failure-time');

    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    failureTime.textContent = `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    modal.classList.add('active');
}

/**
 * Close success modal
 */
function closeSuccessModal() {
    const modal = document.getElementById('success-modal');
    modal.classList.remove('active');
}

/**
 * Close failure modal
 */
function closeFailureModal() {
    const modal = document.getElementById('failure-modal');
    modal.classList.remove('active');
}

// ============================================
// 6. EVENT LISTENERS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize game
    newGame();

    // Button event listeners
    document.getElementById('check-btn').addEventListener('click', checkSolution);
    document.getElementById('new-game-btn').addEventListener('click', newGame);
    document.getElementById('close-success-btn').addEventListener('click', closeSuccessModal);
    document.getElementById('close-failure-btn').addEventListener('click', closeFailureModal);
});
