import { observer } from "mobx-react-lite";
import TodoStore from '../stores/todostore';
import './TodoApp.css';
// import * as Yup from 'yup';
// import {Field, Form, Formik, ErrorMessage} from 'formik';
import FormikForm from "./FormikForm";
import SignupForm from "./SignupForm";
import { useEffect, useState } from "react";
import todoStore from "../stores/todostore";
import { toast } from 'react-toastify';
import { useDroppable } from '@dnd-kit/core';

import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';

import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';

import { CSS } from '@dnd-kit/utilities';


const SortableTodoItem = observer(({ todo }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: todo.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        cursor: isDragging ? "grabing" : "grab",
    }

    return (
        <li
            ref={setNodeRef}
            {...attributes}
            {...listeners}
            style={style}
            className={`todo-item ${todo.completed ? "completed" : "incomplete"}`
            }>
            <div className="todo-top">
                <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => TodoStore.toggleTodo(todo.id)}
                />
                <span className="todo-text"> {todo.text}</span>
            </div>

            <div className="todo-time">
                <small>
                    Start Time:
                    {new Date(todo.startDate).toLocaleString()}
                    <br />
                    End Time:
                    {new Date(todo.endDate).toLocaleString()}
                </small>
            </div>
            <div className="todo-actions">
                <button onClick={() => TodoStore.editTodo(todo.id)} className="edit-btn">Edit</button>
                <button onClick={() => TodoStore.deleteTodo(todo.id)} className="delete-btn">Delete</button>
            </div>
        </li>
    );
});

const FormDropZone = observer(() => {
    const { setNodeRef, isOver } = useDroppable({
        id: "formik-drop-zone",
    });

    return (
        <div
            ref={setNodeRef}
            style={{
                border: isOver ? "2px dashed #4CAF50" : "2px dashed transparent",
                borderRadius: "8px",
                transition: "border 0.2s ease",
            }}
        >
            <FormikForm />
        </div>
    )
});

const TodoApp = observer(() => {
    const [user, setUser] = useState(() => {
        const stored = sessionStorage.getItem("user");
        return stored ? JSON.parse(stored) : null;
    });

    useEffect(() => {
        if (user) {
            TodoStore.loadTodos();
        }
    }, [user]);

    const handleLogout = () => {
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("currentUser");
        setUser(null);
        todoStore.todos = [];
        toast.success("Logout successful!");
    }
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: { distance: 8 }
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over) return;
        if (over.id === "formik-drop-zone") {
            TodoStore.editTodo(active.id);
            return
        }

        if (over && active.id !== over.id) {
            TodoStore.reorderTodos(active.id, over.id);
        }
    };
    return (
        <div className="mainDiv">

            {!user ? (
                <SignupForm onLogin={(loggedInUser) => setUser(loggedInUser)} />
            ) : (
                <>
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <div className="page-wrapper">
                            <div className="header">
                                {/* {console.log(user)}; */}
                                <h2 className="welcome">Welcome! {user.firstName}</h2>
                                <button className="welcome-btn" onClick={handleLogout}>Logout</button>
                            </div>

                            <div className="main-content">
                                {/* <SignupForm /> */}
                                <div className="formik-form">
                                    <FormDropZone />
                                    <div className="completed-div">
                                        <p>Completed Tasks: {TodoStore.completedTodoCount}</p>
                                        <p>Incompleted Tasks: {TodoStore.incompletedTodoCount}</p>
                                    </div>
                                </div>


                                <div className="todo-container">
                                    <h2 className="todo-title">Tasks!</h2>
                                    <SortableContext
                                        items={todoStore.todos.map(t => t.id)}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        <ul className="todo-list">
                                            {TodoStore.todos.map(todo => (
                                                <SortableTodoItem key={todo.id} todo={todo} />
                                            ))}
                                        </ul>
                                    </SortableContext>
                                </div>
                            </div>
                        </div>
                    </DndContext>
                </>
            )}

        </div>
    )
})
export default TodoApp