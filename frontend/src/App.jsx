import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

function App() {
    const [userEmail, setUserEmail] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const email = localStorage.getItem('email');
        if (token && email) {
            setUserEmail(email);
        }
        setLoading(false);
    }, []);

    const handleLogin = (email) => {
        setUserEmail(email);
        navigate('/dashboard');
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        setUserEmail(null);
        navigate('/login');
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--text-primary)' }}>
                Memuat...
            </div>
        );
    }

    return (
        <Routes>
            <Route 
                path="/login" 
                element={userEmail ? <Navigate to="/dashboard" replace /> : <Auth onLogin={handleLogin} />} 
            />
            <Route 
                path="/dashboard" 
                element={userEmail ? <Dashboard user={userEmail} onLogout={handleLogout} /> : <Navigate to="/login" replace />} 
            />
            <Route 
                path="/" 
                element={<Navigate to={userEmail ? "/dashboard" : "/login"} replace />} 
            />
            <Route 
                path="*" 
                element={<Navigate to={userEmail ? "/dashboard" : "/login"} replace />} 
            />
        </Routes>
    );
}

export default App;
