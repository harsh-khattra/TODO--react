import { makeAutoObservable, reaction } from 'mobx';
import { toast } from 'react-toastify';
import { initDB } from './indexedDB';

class TodoStore {
    //observable
    //actions
    //computed
    todos = [];
    editId = null;


    constructor() {
        makeAutoObservable(this);

        // const storedItems = localStorage.getItem('todos');
        // if (storedItems) {
        //     try {
        //         this.todos = JSON.parse(storedItems);
        //     } catch {
        //         this.todos = [];
        //     }
        // }

        // reaction(
        //     () => this.todos.map(t => ({
        //         id: t.id,
        //         text: t.text,
        //         startDate: t.startDate,
        //         endDate: t.endDate,
        //         completed: t.completed,
        //     })),
        //     todos => {
        //         localStorage.setItem("todos", JSON.stringify(todos));
        //     }
        // )
    };
    getCurrentUser = () => {
        return JSON.parse(sessionStorage.getItem("currentUser"));
    };
    async loadTodos() {
        const user = this.getCurrentUser();
        if (!user) return;

        const db = await initDB();
        const todos = await db.getAllFromIndex("todos", "userId", user.id);

        this.todos = todos;
    }

    hasTimeConflict(newStart, newEnd) {
        return this.todos.some(todo => {
            if (todo.id === this.editId) return false;
            return newStart < todo.endDate && newEnd > todo.startDate;
        });
    }

    async addTodo(values) {
        const user = this.getCurrentUser();
        if (!user) return;
        const { text, startDate, endDate } = values;
        const db = await initDB();

        const newStart = new Date(startDate).getTime();
        const newEnd = new Date(endDate).getTime();

        if (this.hasTimeConflict(newStart, newEnd)) {
            toast.error("Task time overlaps with another task");
            return false;
        }


        if (this.editId !== null) {
            const todo = this.todos.find(t => t.id === this.editId);
            if (todo) {
                const updatedTodo = {
                    ...todo,
                    text,
                    startDate: newStart,
                    endDate: newEnd,
                }
                await db.put("todos", updatedTodo);
                todo.text = text;
                todo.startDate = newStart;
                todo.endDate = newEnd;
            }
            this.editId = null;
            toast.success("Task Updated");


        } else {
            const newTodo = {
                userId: user.id,
                text,
                startDate: newStart,
                endDate: newEnd,
                completed: false,
            };

            const id = await db.add("todos", newTodo);
            this.todos.push({ ...newTodo, id });
            toast.success("Task Added");

        }
        return true;
    }


    reorderTodos(activeId,overId){
        const oldIndex = this.todos.findIndex(t=>t.id === activeId);
        const newIndex = this.todos.findIndex(t=>t.id === overId);
        if(oldIndex === -1 || newIndex === -1|| oldIndex===newIndex) return;
        const[moved] = this.todos.splice(oldIndex,1);
        this.todos.splice(newIndex,0,moved);
    }

    async toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            const db = await initDB();
            await db.put("todos", { ...todo });
        }
    }

    async deleteTodo(id) {
        const db = await initDB();
        db.delete('todos', id);
        this.todos = this.todos.filter(t => t.id !== id);
        toast.success("Task deleted!");
    }

    editTodo(id) {
        this.editId = id;
        console.log("edit clicked");
    }

    get completedTodoCount() {
        return this.todos.filter(t => t.completed).length;
    }
    get incompletedTodoCount(){
        const total = this.todos.length;
        const completedTodo = this.todos.filter(t => t.completed).length
        return(total- completedTodo);
    }

    get editingTodo() {
        return this.todos.find(t => t.id === this.editId) || null;
    }


}

const todoStore = new TodoStore();
export default todoStore;