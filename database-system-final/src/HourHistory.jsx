import { useState, useEffect } from 'react';
import './HourHistory.css';

export default function HourHisotry({ UserID }) {

    //1. Role and view state
    // TODO: Ensure the login response from Flask sets 'isSupervisor: true/false'
    // on the loggedInUser object in App.jsx

    const isSupervisor = UserID?.isSupervisor ?? true; //Defaulted to true for UI testint; change to '?? false for production
    
}