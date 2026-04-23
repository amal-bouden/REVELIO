import React, { useState } from 'react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import './index.css';

function App() {
    const [token, setToken] = useState(localStorage.getItem('revelio_token') || null);

    const handleLogon = (newToken) => {
        localStorage.setItem('revelio_token', newToken);
        setToken(newToken);
    };

    const handleLogout = () => {
        localStorage.removeItem('revelio_token');
        setToken(null);
    };

    return (
        <>
           {token ? <Dashboard token={token} onLogout={handleLogout} /> : <Login onLogon={handleLogon} />}
        </>
    );
}

export default App;
