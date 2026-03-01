import React from 'react'
import * as Yup from 'yup';
import { Field, Form, Formik, ErrorMessage } from 'formik';
import TodoStore from '../stores/todostore';
import './FormikForm.css';
import { observer } from "mobx-react-lite";

const formatForInput = (timestamp) => {
    if (!timestamp) return "";

    const d = new Date(timestamp);
    const pad = (n) => n.toString().padStart(2, "0");

    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};


// const today = new Date();
// today.setHours(0, 0, 0, 0);
// .min(today, 'Date must not be in past')

export const todoSchema = Yup.object({
    text: Yup.string()
        .min(3, 'Todo must be of 3 char')
        .trim().required("text is required"),
    startDate: Yup.date()
        .test(
            "not-in-past",
            "Date cannot be in the past",
            function (value) {
                if (!value) return false;

                const selected = new Date(value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                return selected >= today;
            }
        )
        .required("need to enter start Date"),
    endDate: Yup.date().required("you need to add end date").min(Yup.ref("startDate"), "End time must be after start time."),
});

const FormikForm = observer(() => {
    return (
        <div className='signupContainer'>
            <h2 className='signupTitle'>Todo Using Mobx </h2>
            <Formik
                enableReinitialize
                initialValues={{
                    text: TodoStore.editingTodo?.text || "",
                    startDate: TodoStore.editingTodo ? formatForInput(TodoStore.editingTodo.startDate) : "",
                    endDate: TodoStore.editingTodo ? formatForInput(TodoStore.editingTodo.endDate) : "",
                }}
                validationSchema={todoSchema}
                onSubmit={(values, { resetForm }) => {
                    // debugger
                    const success = TodoStore.addTodo(values);
                    if (success) resetForm();
                }}
            > 

                {({ isSubmitting }) => (
                    <Form className='signupForm'>
                        <div className='signupGroup'>
                            <label>Task: </label>
                            <Field type="text" name="text" />
                            <ErrorMessage name="text" component="div" className="error" />
                        </div>
                        <div className='signupGroup'>
                            <label>Start Time: </label>
                            <Field type="datetime-local" name="startDate" />
                            <ErrorMessage name="startDate" component="div" className="error" />
                        </div>
                        <div className='signupGroup'>
                            <label>End Time: </label>
                            <Field type="datetime-local" name="endDate" />
                            <ErrorMessage name="endDate" component="div" className="error" />
                        </div>
                        <button type="submit" disabled={isSubmitting} className="submit">
                            {TodoStore.editId ? "Update" : "Add"}
                        </button>
                    </Form>
                )}

            </Formik>
        </div>
    )
})

export default FormikForm;