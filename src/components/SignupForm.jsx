import { ErrorMessage, Field, Form, Formik } from 'formik';
import React from 'react'
import { useState } from 'react';
import * as Yup from 'yup';
import { loginUser, signupUser } from '../stores/indexedDB';
import todoStore from '../stores/todostore';
import { observer } from "mobx-react-lite";
import { toast } from 'react-toastify';

const SignupSchema = Yup.object({
    firstName: Yup.string().required("FirstName is required!").min(3, "FirstName should have atleast 3 characters!"),
    lastName: Yup.string(),
    username: Yup.string().email("Email address should be valid!").required("Email is required field!"),
    password: Yup.string().required("You should enter password!").min(6, "Password should be atleast 6 character length!"),
    confirmPassword: Yup.string().required("Required!").oneOf([Yup.ref('password'), null], "Password should match!"),
});

const LoginSchema = Yup.object({
    username: Yup.string().email("Email address should be valid!!").required("Required!"),
    password: Yup.string().required("Required!"),
})
const SignupForm = observer(({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [user, setUser] = useState(null);


    // const handleLogout = () => {
    //     sessionStorage.removeItem("user");
    //     sessionStorage.removeItem("currentUser");
    //     setIsLogin(false);
    //     setUser(null);
    //     todoStore.todos = [];
    // }

    return (
        <div className='signupContainer'>
            {user ? (
                <div>
                    {/* <p>Welcome, {user.firstName}!</p> 
                    <button onClick={handleLogout}>Logout</button> */}
                </div>
            ) : (
                <>
                    <h2 className='signupTitle'> {isLogin ? "Login" : "Signup"}</h2>

                    <Formik
                        initialValues={{
                            firstName: "",
                            lastName: "",
                            username: "",
                            password: "",
                            confirmPassword: ""
                        }}
                        validationSchema={isLogin ? LoginSchema : SignupSchema}
                        onSubmit={async (values, { resetForm }) => {
                            const { username, password, firstName, lastName } = values;
                            if (isLogin) {
                                // Handle Login
                                const foundUser = await loginUser(username, password);
                                if (!foundUser) {
                                    toast.error("Invalid username or password");
                                    return;
                                }
                                setUser(foundUser);
                                sessionStorage.setItem("user", JSON.stringify(foundUser));
                                todoStore.loadTodos(); 
                                if (onLogin) onLogin(foundUser);
                            } else {
                                // Handle Signup
                                await signupUser({ username, password, firstName, lastName });
                                toast.success("Signup successful! Please log in.");
                                setIsLogin(true);
                                resetForm();
                            }
                        }}
                    >
                        {() => (
                            <Form className='signupForm'>
                                {!isLogin && (
                                    <>
                                        <div className='signupGroup'>
                                            <label>First Name</label>
                                            <Field type='text' name='firstName' placeholder='First Name' />
                                            <ErrorMessage name='firstName' component='div' />
                                        </div>
                                        <div className='signupGroup'>
                                            <label>Last Name</label>
                                            <Field type='text' name='lastName' placeholder='Last Name' />
                                            <ErrorMessage name='lastName' component='div' />
                                        </div>
                                    </>
                                )}

                                <div className='signupGroup'>
                                    <label>Email</label>
                                    <Field type='email' name='username' placeholder='Email' />
                                    <ErrorMessage name='username' component='div' />
                                </div>
                                <div className='signupGroup'>
                                    <label>Password</label>
                                    <Field type='password' name='password' placeholder='Password' />
                                    <ErrorMessage name='password' component='div' />
                                </div>

                                {!isLogin && (
                                    <div className='signupGroup'>
                                        <label>Confirm Password</label>
                                        <Field type='password' name='confirmPassword' placeholder='Confirm Password' />
                                        <ErrorMessage name='confirmPassword' component='div' />
                                    </div>
                                )}

                                <button className="submit" type='submit'>{isLogin ? "Login" : "SignUp"}</button>

                                <p>
                                    {isLogin ? "No account? " : "Already have an account? "}
                                    <button type='button' onClick={() => setIsLogin(!isLogin)}>
                                        {isLogin ? "Sign Up" : "Login"}
                                    </button>
                                </p>
                            </Form>
                        )}

                    </Formik>
                </>
            )}

        </div>
    )
})

export default SignupForm;