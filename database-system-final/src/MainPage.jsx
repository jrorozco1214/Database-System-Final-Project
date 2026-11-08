import { useState } from 'react';
import CreateAccount from "../src/CreateAccount"
import './MainPage.css'

export default function MainPage(){
    function handleClick(){

    }

    return (
        <>
        <div className="Login">
            <button onClick={handleClick}>Login</button>
        </div>
        <div className="CreateAccount">
            <button onClick={handleClick}>Create Account</button>
        </div>
        </>
    );
}
