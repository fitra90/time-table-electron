const clockEl = document.getElementById('clock');
const dateEl = document.getElementById('date');
const taskListEl = document.getElementById('task-list');
const activeStartEl = document.getElementById('active-start');
const activeEndEl = document.getElementById('active-end');
const activeDescEl = document.getElementById('active-desc');
const activeCardEl = document.querySelector('.active-card');

const alarmModal = document.getElementById('alarm-modal');
const alarmModalTaskName = document.getElementById('alarm-modal-task-name');
const modalStopAlarmBtn = document.getElementById('modal-stop-alarm-btn');

const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const startTimeInput = document.getElementById('start-time');
const endTimeInput = document.getElementById('end-time');
const taskDescInput = document.getElementById('task-desc');
const alarmAudio = document.getElementById('alarm-sound');
const dayCheckboxes = document.querySelectorAll('.day-checkbox');

const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');
const deleteBtn = document.getElementById('delete-btn');
const addBtn = document.getElementById('add-btn');

let tasks = [];
let editingTaskId = null;

// Settings elements
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const startupToggle = document.getElementById('startup-toggle');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const cancelSettingsBtn = document.getElementById('cancel-settings-btn');

let currentSettings = { startupAsked: false, runAtStartup: false };

// Initial Load
async function init() {
    tasks = await window.electronAPI.getTasks();
    tasks.sort((a, b) => a.start.localeCompare(b.start));
    renderTasks();
    updateClock();
    setInterval(updateClock, 1000);

    window.electronAPI.onPlayAlarm((taskName) => {
        playAlarm(taskName);
    });

    // Load Settings
    currentSettings = await window.electronAPI.getSettings();
    if (!currentSettings.startupAsked) {
        // Ask for startup permission
        const userWantsStartup = confirm("Do you want Time Reminder to start automatically with Windows?");
        currentSettings.runAtStartup = userWantsStartup;
        currentSettings.startupAsked = true;
        await window.electronAPI.saveSettings(currentSettings);
    }
}



function playAlarm(taskName) {
    alarmAudio.currentTime = 0;
    alarmAudio.play().catch(e => console.log("Audio play failed (user interaction needed?):", e));
    
    if (taskName) {
        alarmModalTaskName.textContent = taskName;
    } else {
        alarmModalTaskName.textContent = 'Active Task';
    }
    alarmModal.classList.remove('hidden');
}

function stopAlarm() {
    alarmAudio.pause();
    alarmAudio.currentTime = 0;
    alarmModal.classList.add('hidden');
}

// Clock & Active Task Update
function updateClock() {
    const now = new Date();
    const day = now.getDay();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeString = `${hours}:${minutes}`;

    clockEl.textContent = timeString;
    dateEl.textContent = now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    updateActiveTask(timeString, day);
}

function updateActiveTask(currentTime, currentDay) {
    const activeTask = tasks.find(t => {
        if (t.days && !t.days.includes(currentDay)) return false;
        return currentTime >= t.start && currentTime < t.end
    });

    if (activeTask) {
        activeStartEl.textContent = activeTask.start;
        activeEndEl.textContent = activeTask.end;
        activeDescEl.textContent = activeTask.task;
        activeCardEl.style.borderColor = 'var(--accent)';
        activeCardEl.style.boxShadow = '0 0 20px rgba(88, 166, 255, 0.2)';
    } else {
        activeStartEl.textContent = '--:--';
        activeEndEl.textContent = '--:--';
        activeDescEl.textContent = 'No active task';
        activeCardEl.style.borderColor = 'var(--glass-border)';
        activeCardEl.style.boxShadow = 'none';
    }

    // Highlight in list
    document.querySelectorAll('.task-item').forEach(el => {
        el.classList.remove('active-now');
        if (activeTask && el.dataset.id == activeTask.id) {
            el.classList.add('active-now');
        }
    });
}

// Rendering
function renderTasks() {
    taskListEl.innerHTML = '';
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    tasks.forEach(task => {
        const item = document.createElement('div');
        item.className = 'task-item';
        item.dataset.id = task.id;
        item.onclick = () => openEditModal(task);

        let daysText = "All Week";
        if (task.days && task.days.length < 7) {
            daysText = task.days.map(d => dayNames[d]).join(', ');
        }

        item.innerHTML = `
            <div class="task-content">
                <div class="task-header">
                    <span class="task-times">${task.start} - ${task.end}</span>
                    <span style="font-size: 0.8em; color: var(--text-secondary); white-space: nowrap;">${daysText}</span>
                </div>
                <div class="task-name">${task.task}</div>
            </div>
        `;
        taskListEl.appendChild(item);
    });
}

// Modal Handling
function openAddModal() {
    editingTaskId = null;
    modalTitle.textContent = 'Add Task';
    startTimeInput.value = '';
    endTimeInput.value = '';
    taskDescInput.value = '';

    // Reset checkboxes to all checked
    dayCheckboxes.forEach(cb => cb.checked = true);

    deleteBtn.classList.add('hidden');
    modal.classList.remove('hidden');
}

function openEditModal(task) {
    editingTaskId = task.id;
    modalTitle.textContent = 'Edit Task';
    startTimeInput.value = task.start;
    endTimeInput.value = task.end;
    taskDescInput.value = task.task;

    // Set checkboxes
    if (task.days) {
        dayCheckboxes.forEach(cb => {
            cb.checked = task.days.includes(parseInt(cb.value));
        });
    } else {
        dayCheckboxes.forEach(cb => cb.checked = true);
    }

    deleteBtn.classList.remove('hidden');
    modal.classList.remove('hidden');
}

function closeModal() {
    modal.classList.add('hidden');
}

// Actions
async function saveTask() {
    const start = startTimeInput.value;
    const end = endTimeInput.value;
    const desc = taskDescInput.value;

    const selectedDays = Array.from(dayCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => parseInt(cb.value));

    if (!start || !end || !desc) {
        alert('Please fill all fields');
        return;
    }

    if (selectedDays.length === 0) {
        alert('Please select at least one day');
        return;
    }

    if (start >= end) {
        alert('End time must be after start time');
        return;
    }

    if (editingTaskId) {
        // Update
        const index = tasks.findIndex(t => t.id === editingTaskId);
        if (index !== -1) {
            tasks[index] = { ...tasks[index], start, end, task: desc, days: selectedDays };
        }
    } else {
        // Create
        const newTask = {
            id: Date.now(),
            start,
            end,
            task: desc,
            days: selectedDays
        };
        tasks.push(newTask);
    }

    tasks.sort((a, b) => a.start.localeCompare(b.start));
    await window.electronAPI.saveTasks(tasks);
    renderTasks();
    updateClock(); // Immediate update
    closeModal();
}

async function deleteTask() {
    if (editingTaskId) {
        tasks = tasks.filter(t => t.id !== editingTaskId);
        await window.electronAPI.saveTasks(tasks);
        renderTasks();
        updateClock();
        closeModal();
    }
}

// Event Listeners
addBtn.addEventListener('click', openAddModal);
cancelBtn.addEventListener('click', closeModal);
saveBtn.addEventListener('click', saveTask);
deleteBtn.addEventListener('click', deleteTask);
modalStopAlarmBtn.addEventListener('click', stopAlarm);

alarmAudio.addEventListener('ended', () => {
    alarmModal.classList.add('hidden');
});

// Close modal when clicking outside
modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
});

// Settings Modal Handling
settingsBtn.addEventListener('click', () => {
    startupToggle.checked = currentSettings.runAtStartup;
    settingsModal.classList.remove('hidden');
});

cancelSettingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('hidden');
});

saveSettingsBtn.addEventListener('click', async () => {
    currentSettings.runAtStartup = startupToggle.checked;
    await window.electronAPI.saveSettings(currentSettings);
    settingsModal.classList.add('hidden');
});

settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) settingsModal.classList.add('hidden');
});

init();
