import React, { useState } from 'react';

export const Login = ({ onLogon }) => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('password');
    const [error, setError] = useState('');

    const toggleMode = () => {
        setIsSignUp(!isSignUp);
        setError('');
        setUsername('');
        setPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const endpoint = isSignUp ? '/api/signup' : '/api/login';

        try {
            const response = await fetch(`http://localhost:8080${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();
            if (response.ok) {
                onLogon(data.token);
            } else {
                setError(data.error || `${isSignUp ? 'Signup' : 'Login'} failed`);
            }
        } catch (err) {
            setError('Could not connect to backend server. Is it running?');
        }
    };

    return (
        <div className="login-wrapper">
            <form className="login-card" onSubmit={handleSubmit}>
                <h1 className="login-title">REVELIO</h1>
                <p className="login-subtitle">Secure ADAS Gateway</p>
                
                {error && <div className="login-error">{error}</div>}

                <div className="input-group">
                    <label>Username</label>
                    <input type="text" value={username} onChange={e => setUsername(e.target.value)} required />
                </div>

                <div className="input-group">
                    <label>Password</label>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                </div>

                <button type="submit" className="action-button">
                    {isSignUp ? 'Create Authorization' : 'Connect Engine'}
                </button>

                <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', color: '#888899' }}>
                    {isSignUp ? 'Already have access?' : "Don't have an auth module?"}
                    <span 
                        onClick={toggleMode} 
                        style={{ color: '#00F2FF', cursor: 'pointer', marginLeft: '0.5rem', textDecoration: 'underline' }}
                    >
                        {isSignUp ? 'Sign In' : 'Sign Up'}
                    </span>
                </p>
            </form>
        </div>
    );
};
