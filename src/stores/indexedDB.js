import {openDB} from 'idb';
const DB_NAME = "mobFormikTodo";
const DB_VERSION=1;
export const initDB = async () =>{
    return openDB(DB_NAME,DB_VERSION,{
        upgrade(db){
            //users
            if(!db.objectStoreNames.contains('users')){
                const userStore = db.createObjectStore("users", {
                    keyPath:"id",
                    autoIncrement:true,
                });
                userStore.createIndex('username', 'username', {unique:true});
            }
            //todos
            if(!db.objectStoreNames.contains('todos')){
                const todoStore = db.createObjectStore("todos",{
                    keyPath:"id",
                    autoIncrement:true,
                });
                todoStore.createIndex("userId", "userId");
                todoStore.createIndex('startDate', 'startDate');
                todoStore.createIndex('completed','completed');
            }
        }
    })
}

//users
//signup
export const signupUser = async ({username,password,firstName,lastName}) =>{
    const db = await initDB();
    try{
        return await db.add('users',{
            firstName,
            lastName,
            username,
            password,
            createdAt: new Date().toISOString(),
        });
    }catch(err){
        if(err.name === 'ConstraintError'){
            throw new Error("user already exists");
        }
        throw err;
    };
}

//login
export const loginUser = async(username,password) =>{
    const db = await initDB();
    const user = await db.getFromIndex('users','username', username);
    if(user && user.password === password) {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
        return user;
    }
    return null;
}

