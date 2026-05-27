// State
let currentValue = '0';
let previousValue = '';
let operation = null;
let shouldResetScreen = false;
let history = JSON.parse(localStorage.getItem('calcHistory')) || [];

// DOM Elements
const currentDisplay = document.getElementById('current');
const previousDisplay = document.getElementById('previous');
const buttons = document.getElementById('buttons');
const scientificButtons = document.getElementById('scientificButtons');
const modeToggle = document.getElementById('modeToggle');
const themeToggle = document.getElementById('themeToggle');
const historyPanel = document.getElementById('history');
const historyList = document.getElementById('historyList');
const clearHistory = document.getElementById('clearHistory');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    setupEventListeners();
    renderHistory();
});

// Event Listeners
function setupEventListeners() {
    // Button clicks
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', handleButtonClick);
    });

    // Keyboard support
    document.addEventListener('keydown', handleKeyboard);

    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);

    // Mode toggle
    modeToggle.addEventListener('click', toggleScientificMode);

    // History
    clearHistory.addEventListener('click', clearHistoryData);
}

// Handle Button Clicks
function handleButtonClick(e) {
    const btn = e.target;
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 200);

    if (btn.dataset.number !== undefined) {
        appendNumber(btn.dataset.number);
    } else if (btn.dataset.action) {
        handleAction(btn.dataset.action);
    }
}

// Handle Keyboard Input
function handleKeyboard(e) {
    if (e.key >= '0' && e.key <= '9') appendNumber(e.key);
    if (e.key === '.') handleAction('decimal');
    if (e.key === '+') handleAction('add');
    if (e.key === '-') handleAction('subtract');
    if (e.key === '*') handleAction('multiply');
    if (e.key === '/') { e.preventDefault(); handleAction('divide'); }
    if (e.key === 'Enter' || e.key === '=') handleAction('equals');
    if (e.key === 'Escape') handleAction('clear');
    if (e.key === 'Backspace') handleAction('delete');
    if (e.key === '%') handleAction('percent');
}

// Append Number
function appendNumber(number) {
    if (shouldResetScreen) {
        currentValue = '';
        shouldResetScreen = false;
    }
    
    if (currentValue === '0' && number !== '.') {
        currentValue = number;
    } else if (currentValue.length < 15) {
        currentValue += number;
    }
    
    updateDisplay();
}

// Handle Actions
function handleAction(action) {
    switch (action) {
        case 'clear':
            clear();
            break;
        case 'delete':
            deleteDigit();
            break;
        case 'decimal':
            addDecimal();
            break;
        case 'add':
        case 'subtract':
        case 'multiply':
        case 'divide':
            setOperation(action);
            break;
        case 'equals':
            calculate();
            break;
        case 'percent':
            percentage();
            break;
        case 'sin':
        case 'cos':
        case 'tan':
            trigFunction(action);
            break;
        case 'sqrt':
            squareRoot();
            break;
        case 'square':
            square();
            break;
        case 'log':
            logarithm();
            break;
        case 'ln':
            naturalLog();
            break;
        case 'power':
            setOperation('power');
            break;
    }
}

// Clear
function clear() {
    currentValue = '0';
    previousValue = '';
    operation = null;
    updateDisplay();
}

// Delete Last Digit
function deleteDigit() {
    if (currentValue.length > 1) {
        currentValue = currentValue.slice(0, -1);
    } else {
        currentValue = '0';
    }
    updateDisplay();
}

// Add Decimal
function addDecimal() {
    if (shouldResetScreen) {
        currentValue = '0';
        shouldResetScreen = false;
    }
    
    if (!currentValue.includes('.')) {
        currentValue += '.';
    }
    
    updateDisplay();
}

// Set Operation
function setOperation(op) {
    if (operation !== null && !shouldResetScreen) {
        calculate();
    }
    
    operation = op;
    previousValue = currentValue;
    shouldResetScreen = true;
    updateDisplay();
}

// Calculate
function calculate() {
    if (operation === null || shouldResetScreen) return;
    
    const prev = parseFloat(previousValue);
    const current = parseFloat(currentValue);
    
    if (isNaN(prev) || isNaN(current)) return;
    
    let result;
    
    switch (operation) {
        case 'add':
            result = prev + current;
            break;
        case 'subtract':
            result = prev - current;
            break;
        case 'multiply':
            result = prev * current;
            break;
        case 'divide':
            if (current === 0) {
                alert('Cannot divide by zero!');
                clear();
                return;
            }
            result = prev / current;
            break;
        case 'power':
            result = Math.pow(prev, current);
            break;
        default:
            return;
    }
    
    // Add to history
    const expression = `${previousValue} ${getOperatorSymbol(operation)} ${currentValue}`;
    addToHistory(expression, result);
    
    currentValue = roundResult(result).toString();
    operation = null;
    previousValue = '';
    shouldResetScreen = true;
    updateDisplay();
}

// Percentage
function percentage() {
    const current = parseFloat(currentValue);
    if (isNaN(current)) return;
    
    currentValue = (current / 100).toString();
    updateDisplay();
}

// Trigonometric Functions
function trigFunction(func) {
    const current = parseFloat(currentValue);
    if (isNaN(current)) return;
    
    const radians = current * (Math.PI / 180);
    let result;
    
    switch (func) {
        case 'sin':
            result = Math.sin(radians);
            break;
        case 'cos':
            result = Math.cos(radians);
            break;
        case 'tan':
            result = Math.tan(radians);
            break;
    }
    
    addToHistory(`${func}(${current})`, result);
    currentValue = roundResult(result).toString();
    shouldResetScreen = true;
    updateDisplay();
}

// Square Root
function squareRoot() {
    const current = parseFloat(currentValue);
    if (isNaN(current) || current < 0) {
        alert('Invalid input for square root!');
        return;
    }
    
    const result = Math.sqrt(current);
    addToHistory(`√${current}`, result);
    currentValue = roundResult(result).toString();
    shouldResetScreen = true;
    updateDisplay();
}

// Square
function square() {
    const current = parseFloat(currentValue);
    if (isNaN(current)) return;
    
    const result = current * current;
    addToHistory(`${current}²`, result);
    currentValue = roundResult(result).toString();
    shouldResetScreen = true;
    updateDisplay();
}

// Logarithm
function logarithm() {
    const current = parseFloat(currentValue);
    if (isNaN(current) || current <= 0) {
        alert('Invalid input for logarithm!');
        return;
    }
    
    const result = Math.log10(current);
    addToHistory(`log(${current})`, result);
    currentValue = roundResult(result).toString();
    shouldResetScreen = true;
    updateDisplay();
}

// Natural Logarithm
function naturalLog() {
    const current = parseFloat(currentValue);
    if (isNaN(current) || current <= 0) {
        alert('Invalid input for natural log!');
        return;
    }
    
    const result = Math.log(current);
    addToHistory(`ln(${current})`, result);
    currentValue = roundResult(result).toString();
    shouldResetScreen = true;
    updateDisplay();
}

// Update Display
function updateDisplay() {
    currentDisplay.textContent = currentValue;
    
    if (operation && previousValue) {
        previousDisplay.textContent = `${previousValue} ${getOperatorSymbol(operation)}`;
    } else {
        previousDisplay.textContent = '';
    }
}

// Get Operator Symbol
function getOperatorSymbol(op) {
    const symbols = {
        add: '+',
        subtract: '−',
        multiply: '×',
        divide: '÷',
        power: '^'
    };
    return symbols[op] || '';
}

// Round Result
function roundResult(num) {
    return Math.round(num * 100000000) / 100000000;
}

// History Functions
function addToHistory(expression, result) {
    const item = {
        expression,
        result: roundResult(result),
        timestamp: new Date().toLocaleTimeString()
    };
    
    history.unshift(item);
    if (history.length > 20) history.pop();
    
    localStorage.setItem('calcHistory', JSON.stringify(history));
    renderHistory();
    
    if (!historyPanel.classList.contains('show')) {
        historyPanel.classList.add('show');
    }
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<p style="text-align: center; color: var(--text-secondary); padding: 10px;">No history yet</p>';
        return;
    }
    
    historyList.innerHTML = history.map(item => `
        <div class="history-item" onclick="useHistoryResult(${item.result})">
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
        </div>
    `).join('');
}

function useHistoryResult(result) {
    currentValue = result.toString();
    shouldResetScreen = true;
    updateDisplay();
}

function clearHistoryData() {
    if (confirm('Clear all history?')) {
        history = [];
        localStorage.removeItem('calcHistory');
        renderHistory();
        historyPanel.classList.remove('show');
    }
}

// Toggle Scientific Mode
function toggleScientificMode() {
    scientificButtons.classList.toggle('show');
    document.querySelector('.calculator').classList.toggle('scientific');
    modeToggle.textContent = scientificButtons.classList.contains('show') ? '🔢' : '🔬';
}

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('calcTheme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const theme = localStorage.getItem('calcTheme');
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
}
