import { useState } from 'react';
import CreateAccount from "../src/CreateAccount"
import './MainPage.css'

export default function MainPage(){
    function handleClick(){
        
    }

    return (
        <>
        <h1>
            (C)Lock-In
        </h1>
        <div className="buttons">
            <button onClick={handleClick}>Login</button>
            <button onClick={handleClick}>Create Account</button>
        </div>
        </>
    );
}
