const STORAGE_KEYS = {
    THEME: 'portfolio-theme',
    TASKS: 'portfolio-tasks'
};

// Global task engine database array
let taskInventory = JSON.parse(localStorage.getItem(STORAGE_KEYS.TASKS)) || [];

/* ==========================================================================
   2. DOM ELEMENT REGISTRY
   ========================================================================== */
const DOM = {
    html: document.documentElement,
    themeBtn: document.getElementById('theme-toggle-btn'),
    taskForm: document.getElementById('task-form'),
    taskInput: document.getElementById('task-input'),
    taskDisplayList: document.getElementById('task-display-list'),
    taskCounter: document.getElementById('task-counter')
};

/* ==========================================================================
   3. THEME TOGGLE ENGINE
   ========================================================================== */
function initializeThemeEngine() {
    // 1. Check local storage or fall back to system preference
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const activeTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    
    // 2. Inject initial theme state into core HTML node
    DOM.html.setAttribute('data-theme', activeTheme);
    updateThemeIcon(activeTheme);

    // 3. Bind click event pipeline
    DOM.themeBtn.addEventListener('click', () => {
        const currentTheme = DOM.html.getAttribute('data-theme');
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        DOM.html.setAttribute('data-theme', nextTheme);
        localStorage.setItem(STORAGE_KEYS.THEME, nextTheme);
        updateThemeIcon(nextTheme);
    });
}

function updateThemeIcon(theme) {
    const iconSpan = DOM.themeBtn.querySelector('.mode-icon');
    if (iconSpan) {
        iconSpan.textContent = theme === 'dark' ? '🌙' : '☀️';
    }
}

/* ==========================================================================
   4. TASK MANAGER LOGIC (CRUD SYSTEM)
   ========================================================================== */
function initializeTaskEngine() {
    // Render stored records from local memory thread on launch
    renderTasks();

    // Intercept form dispatch sequences
    DOM.taskForm.addEventListener('submit', (event) => {
        event.preventDefault();
        
        const rawContent = DOM.taskInput.value.trim();
        if (!rawContent) return;

        // Push new operational map payload into tracking array
        const payload = {
            id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
            text: rawContent,
            timestamp: new Date().toISOString()
        };

        taskInventory.push(payload);
        commitTasksToMemory();
        
        // Wipe interface inputs and regenerate display arrays
        DOM.taskInput.value = '';
        renderTasks();
    });

    // Event Delegation: Route dynamic list interaction clicks
    DOM.taskDisplayList.addEventListener('click', (event) => {
        if (event.target.classList.contains('btn-delete-task')) {
            const TargetId = event.target.getAttribute('data-id');
            executeTaskTermination(TargetId);
        }
    });
}

function commitTasksToMemory() {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(taskInventory));
}

function executeTaskTermination(id) {
    // Filter array to remove item matching targeted ID string
    taskInventory = taskInventory.filter(item => item.id !== id);
    commitTasksToMemory();
    renderTasks();
}

function renderTasks() {
    // Clear list structural components entirely
    DOM.taskDisplayList.innerHTML = '';

    // Render operational map arrays out into Document Fragments
    taskInventory.forEach(task => {
        const li = document.createElement('li');
        
        // Escape special characters to prevent code injection vulnerabilities
        const safeText = task.text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        
        li.innerHTML = `
            <span class="task-text">${safeText}</span>
            <button class="btn-delete-task" data-id="${task.id}" aria-label="Terminate Task" style="
                background: transparent;
                border: none;
                color: #ef4444;
                cursor: pointer;
                font-weight: bold;
                font-size: 1.1rem;
                padding: 0 4px;
            ">✕</button>
        `;
        DOM.taskDisplayList.appendChild(li);
    });

    // Recalculate component counter tracking totals
    const taskCount = taskInventory.length;
    DOM.taskCounter.textContent = `${taskCount} ${taskCount === 1 ? 'Task' : 'Tasks'} Pending`;
}

/* ==========================================================================
   5. ENGINE CORE INITIALIZATION CALLS
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    initializeThemeEngine();
    initializeTaskEngine();
});