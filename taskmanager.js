/**
 * LAB EXERCISE 2: KANBAN BOARD
 * Author: [Your Name]
 */

let taskStore = [];
let targetColumn = 'todo';
let activeEditId = null;

// DOM Elements
const taskModal = document.getElementById('editor-modal');
const allLists = document.querySelectorAll('.list-container');
const totalCounter = document.getElementById('task-badge');

// --- TASK 2: Core CRUD Functions ---

function createTaskCard(taskObj) {
    // Create container <li>
    const li = document.createElement('li');
    li.className = 'task-card';
    li.setAttribute('data-id', taskObj.id);
    li.setAttribute('data-prio', taskObj.priority);

    // Title with Inline Edit (Task 3)
    const titleH4 = document.createElement('h4');
    titleH4.textContent = taskObj.title;
    titleH4.className = 'card-title';
    titleH4.ondblclick = () => handleInlineEdit(titleH4, taskObj);

    // Description
    const descP = document.createElement('p');
    descP.textContent = taskObj.description;

    // Badge
    const badge = document.createElement('span');
    badge.className = `badge prio-${taskObj.priority}`;
    badge.textContent = taskObj.priority;

    // Button Area
    const footer = document.createElement('div');
    footer.style.marginTop = "12px";

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('data-action', 'edit');
    editBtn.setAttribute('data-id', taskObj.id);

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('data-action', 'delete');
    delBtn.setAttribute('data-id', taskObj.id);

    footer.append(editBtn, delBtn);
    li.append(badge, titleH4, descP, footer);
    
    return li;
}

function deleteTask(taskId) {
    const card = document.querySelector(`li[data-id="${taskId}"]`);
    if (!card) return;

    card.classList.add('fade-out');
    card.addEventListener('transitionend', () => {
        card.remove();
        taskStore = taskStore.filter(t => t.id !== taskId);
        syncCounter();
    }, { once: true });
}

function editTask(taskId) {
    const task = taskStore.find(t => t.id === taskId);
    if (!task) return;

    activeEditId = taskId;
    document.getElementById('form-heading').textContent = "Update Task";
    document.getElementById('field-title').value = task.title;
    document.getElementById('field-desc').value = task.description;
    document.getElementById('field-priority').value = task.priority;
    document.getElementById('field-date').value = task.dueDate;

    taskModal.classList.remove('is-hidden');
}

// --- TASK 3: Advanced Handling ---

// Event Delegation for Edit/Delete buttons
allLists.forEach(list => {
    list.addEventListener('click', (e) => {
        const action = e.target.getAttribute('data-action');
        const id = parseInt(e.target.getAttribute('data-id'));

        if (action === 'delete') deleteTask(id);
        if (action === 'edit') editTask(id);
    });
});

// Inline Editing Logic (Task 3)
function handleInlineEdit(element, taskObj) {
    const input = document.createElement('input');
    input.type = 'text';
    input.value = element.textContent;
    input.className = 'inline-input';

    const saveChange = () => {
        const newVal = input.value.trim() || taskObj.title;
        taskObj.title = newVal;
        element.textContent = newVal;
        input.replaceWith(element);
    };

    input.onblur = saveChange;
    input.onkeydown = (e) => { if(e.key === 'Enter') saveChange(); };
    
    element.replaceWith(input);
    input.focus();
}

// Priority Filter Logic
document.getElementById('filter-select').addEventListener('change', (e) => {
    const filterValue = e.target.value;
    document.querySelectorAll('.task-card').forEach(card => {
        const matches = (filterValue === 'all') || (card.getAttribute('data-prio') === filterValue);
        card.classList.toggle('is-hidden', !matches);
    });
});

// Staggered Clear for Done Column
document.getElementById('clear-all-done').onclick = () => {
    const doneItems = Array.from(document.getElementById('list-done').children);
    doneItems.forEach((card, index) => {
        setTimeout(() => {
            const id = parseInt(card.getAttribute('data-id'));
            deleteTask(id);
        }, index * 100); // 100ms staggered delay
    });
};

// --- Modal & Utility ---

document.querySelectorAll('.open-modal-btn').forEach(btn => {
    btn.onclick = () => {
        activeEditId = null;
        targetColumn = btn.getAttribute('data-col');
        document.getElementById('form-heading').textContent = "Create Task";
        clearForm();
        taskModal.classList.remove('is-hidden');
    };
});

document.getElementById('btn-save').onclick = () => {
    const taskData = {
        title: document.getElementById('field-title').value,
        description: document.getElementById('field-desc').value,
        priority: document.getElementById('field-priority').value,
        dueDate: document.getElementById('field-date').value
    };

    if (activeEditId) {
        // Update existing
        const taskIndex = taskStore.findIndex(t => t.id === activeEditId);
        taskStore[taskIndex] = { ...taskStore[taskIndex], ...taskData };
        const oldCard = document.querySelector(`li[data-id="${activeEditId}"]`);
        oldCard.replaceWith(createTaskCard(taskStore[taskIndex]));
    } else {
        // Add new
        const newTask = { ...taskData, id: Date.now() };
        taskStore.push(newTask);
        document.getElementById(`list-${targetColumn}`).append(createTaskCard(newTask));
    }

    syncCounter();
    taskModal.classList.add('is-hidden');
};

document.getElementById('btn-close').onclick = () => taskModal.classList.add('is-hidden');

function clearForm() {
    document.getElementById('field-title').value = "";
    document.getElementById('field-desc').value = "";
    document.getElementById('field-date').value = "";
}

function syncCounter() {
    totalCounter.textContent = `${taskStore.length} Tasks Total`;
}