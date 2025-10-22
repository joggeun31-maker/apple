class TodoApp {
    constructor() {
        this.todos = [];
        this.currentDate = new Date();
        this.editingId = null;
        
        this.init();
    }

    init() {
        this.loadTodos();
        this.bindEvents();
        this.renderListView();
        this.renderCalendar();
    }

    bindEvents() {
        // 뷰 토글
        document.getElementById('listView').addEventListener('click', () => this.switchView('list'));
        document.getElementById('calendarView').addEventListener('click', () => this.switchView('calendar'));

        // 투두 추가
        document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 달력 네비게이션
        document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));

        // 모달 이벤트
        document.getElementById('saveEdit').addEventListener('click', () => this.saveEdit());
        document.getElementById('cancelEdit').addEventListener('click', () => this.closeModal());
    }

    switchView(view) {
        // 뷰 버튼 활성화
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(view + 'View').classList.add('active');

        // 뷰 컨테이너 전환
        document.querySelectorAll('.view-container').forEach(container => container.classList.remove('active'));
        document.getElementById(view + 'ViewContainer').classList.add('active');

        if (view === 'calendar') {
            this.renderCalendar();
        }
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const dateInput = document.getElementById('todoDate');
        
        const text = input.value.trim();
        const date = dateInput.value;

        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }

        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.renderListView();
        this.renderCalendar();

        input.value = '';
        dateInput.value = '';
    }

    deleteTodo(id) {
        if (confirm('정말 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.renderListView();
            this.renderCalendar();
        }
    }

    toggleComplete(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.renderListView();
            this.renderCalendar();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            this.editingId = id;
            document.getElementById('editInput').value = todo.text;
            document.getElementById('editDate').value = todo.date;
            document.getElementById('editModal').style.display = 'block';
        }
    }

    saveEdit() {
        const text = document.getElementById('editInput').value.trim();
        const date = document.getElementById('editDate').value;

        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }

        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }

        const todo = this.todos.find(todo => todo.id === this.editingId);
        if (todo) {
            todo.text = text;
            todo.date = date;
            this.saveTodos();
            this.renderListView();
            this.renderCalendar();
        }

        this.closeModal();
    }

    closeModal() {
        document.getElementById('editModal').style.display = 'none';
        this.editingId = null;
    }

    renderListView() {
        const todoList = document.getElementById('todoList');
        todoList.innerHTML = '';

        // 날짜순으로 정렬
        const sortedTodos = [...this.todos].sort((a, b) => new Date(a.date) - new Date(b.date));

        sortedTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="todo-content">
                    <div>
                        <div class="todo-text">${todo.text}</div>
                        <div class="todo-date">${this.formatDate(todo.date)}</div>
                    </div>
                    <div class="todo-actions">
                        <button class="todo-btn complete-btn" onclick="app.toggleComplete(${todo.id})">
                            ${todo.completed ? '완료취소' : '완료'}
                        </button>
                        <button class="todo-btn edit-btn" onclick="app.editTodo(${todo.id})">수정</button>
                        <button class="todo-btn delete-btn" onclick="app.deleteTodo(${todo.id})">삭제</button>
                    </div>
                </div>
            `;
            
            todoList.appendChild(li);
        });
    }

    renderCalendar() {
        const currentMonth = document.getElementById('currentMonth');
        const calendarDays = document.getElementById('calendarDays');
        
        currentMonth.textContent = this.currentDate.toLocaleDateString('ko-KR', { 
            year: 'numeric', 
            month: 'long' 
        });

        calendarDays.innerHTML = '';

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // 이번 달 첫째 날과 마지막 날
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        // 6주 표시를 위해 42일 생성
        for (let i = 0; i < 42; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            if (date.getMonth() !== month) {
                dayElement.classList.add('other-month');
            }
            
            if (this.isToday(date)) {
                dayElement.classList.add('today');
            }

            const dayNumber = document.createElement('div');
            dayNumber.className = 'day-number';
            dayNumber.textContent = date.getDate();
            dayElement.appendChild(dayNumber);

            // 해당 날짜의 할 일들 표시
            const dayTodos = this.todos.filter(todo => todo.date === this.formatDateForCalendar(date));
            if (dayTodos.length > 0) {
                const todosContainer = document.createElement('div');
                todosContainer.className = 'day-todos';
                
                dayTodos.slice(0, 3).forEach(todo => {
                    const todoPreview = document.createElement('div');
                    todoPreview.className = 'todo-preview';
                    todoPreview.textContent = todo.text;
                    todoPreview.style.textDecoration = todo.completed ? 'line-through' : 'none';
                    todoPreview.style.opacity = todo.completed ? '0.6' : '1';
                    todosContainer.appendChild(todoPreview);
                });
                
                if (dayTodos.length > 3) {
                    const moreText = document.createElement('div');
                    moreText.className = 'todo-preview';
                    moreText.textContent = `+${dayTodos.length - 3}개 더`;
                    moreText.style.fontStyle = 'italic';
                    moreText.style.color = '#6c5ce7';
                    todosContainer.appendChild(moreText);
                }
                
                dayElement.appendChild(todosContainer);
            }

            calendarDays.appendChild(dayElement);
        }
    }

    changeMonth(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.renderCalendar();
    }

    isToday(date) {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    formatDateForCalendar(date) {
        return date.toISOString().split('T')[0];
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    loadTodos() {
        const saved = localStorage.getItem('todos');
        if (saved) {
            this.todos = JSON.parse(saved);
        }
    }
}

// 앱 초기화
const app = new TodoApp();

// 모달 외부 클릭시 닫기
window.addEventListener('click', (event) => {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        app.closeModal();
    }
});
