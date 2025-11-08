// Defensive, DOM-ready todo app with date/time and robust localStorage parsing
document.addEventListener('DOMContentLoaded', () => {
  // Select DOM elements (guard against missing ids)
  const input = document.getElementById('todo-input');
  const addBtn = document.getElementById('add-btn');
  const list = document.getElementById('todo-list');
  const statusMsg = document.getElementById('status-msg');
  const clearAllBtn = document.getElementById('clear-all');

  if (!input || !addBtn || !list) {
    console.error('Required DOM elements missing. Check IDs in HTML.');
    if (statusMsg) statusMsg.textContent = 'Error: page not set up correctly.';
    return;
  }

  // Load todos from localStorage safely
  let todos = [];
  try {
    const raw = localStorage.getItem('todos');
    if (raw) {
      const parsed = JSON.parse(raw);
      // ensure parsed is an array
      if (Array.isArray(parsed)) {
        todos = parsed;
      } else {
        console.warn('localStorage "todos" is not an array. Resetting to empty.');
        todos = [];
      }
    }
  } catch (err) {
    console.warn('Could not parse saved todos. Clearing corrupted data.', err);
    localStorage.removeItem('todos');
    todos = [];
  }

  // Ensure every todo has the fields we expect (backwards-compat fix)
  todos = todos.map(t => ({
    text: typeof t.text === 'string' ? t.text : '',
    completed: !!t.completed,
    date: t.date || new Date().toLocaleString()
  }));

  function saveTodos() {
    try {
      localStorage.setItem('todos', JSON.stringify(todos));
      if (statusMsg) statusMsg.textContent = `Saved ${todos.length} task(s).`;
    } catch (err) {
      console.error('Failed to save todos to localStorage:', err);
      if (statusMsg) statusMsg.textContent = 'Save failed (localStorage).';
    }
  }

  function createTodoNode(todo, index) {
    const li = document.createElement('li');

    const mainRow = document.createElement('div');
    mainRow.className = 'todo-main';

    const leftGroup = document.createElement('div');
    leftGroup.style.display = 'flex';
    leftGroup.style.alignItems = 'center';
    leftGroup.style.gap = '10px';
    leftGroup.style.flex = '1';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todo.completed;
    checkbox.addEventListener('change', () => {
      todo.completed = checkbox.checked;
      textSpan.style.textDecoration = todo.completed ? 'line-through' : '';
      saveTodos();
      render(); // re-render to keep indexes consistent
    });

    const textSpan = document.createElement('span');
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text || '';
    if (todo.completed) textSpan.style.textDecoration = 'line-through';

    // Double-click to edit
    textSpan.addEventListener('dblclick', () => {
      const newText = prompt('Edit your task:', todo.text);
      if (newText !== null) {
        todo.text = newText.trim();
        // if empty after trimming, keep previous (or you can choose to delete)
        if (!todo.text) {
          alert('Task cannot be empty.');
          todo.text = textSpan.textContent;
        } else {
          saveTodos();
          render();
        }
      }
    });

    leftGroup.appendChild(checkbox);
    leftGroup.appendChild(textSpan);

    const rightGroup = document.createElement('div');
    rightGroup.style.display = 'flex';
    rightGroup.style.alignItems = 'center';
    rightGroup.style.gap = '8px';

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Delete';
    delBtn.className = 'delete-btn';
    delBtn.addEventListener('click', () => {
      if (confirm('Delete this task?')) {
        todos.splice(index, 1);
        saveTodos();
        render();
      }
    });

    rightGroup.appendChild(delBtn);

    mainRow.appendChild(leftGroup);
    mainRow.appendChild(rightGroup);

    const dateSpan = document.createElement('small');
    dateSpan.className = 'todo-date';
    dateSpan.textContent = `Added on: ${todo.date || 'Unknown'}`;

    li.appendChild(mainRow);
    li.appendChild(dateSpan);

    return li;
  }

  function render() {
    list.innerHTML = '';
    if (todos.length === 0) {
      const empty = document.createElement('p');
      empty.style.color = '#555';
      empty.style.textAlign = 'center';
      empty.textContent = 'No tasks yet — add your first task above.';
      list.appendChild(empty);
      if (statusMsg) statusMsg.textContent = 'No tasks';
      return;
    }
    todos.forEach((todo, i) => {
      const node = createTodoNode(todo, i);
      list.appendChild(node);
    });
    if (statusMsg) statusMsg.textContent = `${todos.length} task(s) loaded`;
  }

  function addTodo() {
    const text = input.value.trim();
    if (!text) {
      alert('Please enter a task.');
      return;
    }
    const now = new Date();
    const dateTime = now.toLocaleString();

    todos.push({ text, completed: false, date: dateTime });
    input.value = '';
    saveTodos();
    render();
  }

  // Clear all button
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      if (!todos.length) return alert('No tasks to clear.');
      if (confirm('Clear ALL tasks? This cannot be undone.')) {
        todos.length = 0;
        saveTodos();
        render();
      }
    });
  }

  // Event listeners
  addBtn.addEventListener('click', addTodo);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });

  // Initial render
  render();

  // Helpful dev hints: open console to see messages
  console.log('Todo app initialized. If you see errors, check element IDs and console logs.');
});
