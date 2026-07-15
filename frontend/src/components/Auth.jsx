import React, { useState } from 'react';
import api from '../api';

const Auth = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMsg('');
        try {
            if (isLogin) {
                const res = await api.post('/auth/login', { email, password });
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('email', res.data.email);
                onLogin(res.data.email);
            } else {
                const res = await api.post('/auth/register', { email, password });
                setOtpSent(true);
                setMsg(res.data.message);
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Terjadi kesalahan');
            if (err.response?.status === 403) {
                setOtpSent(true);
                setIsLogin(false);
            }
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await api.post('/auth/verify', { email, otp });
            setMsg(res.data.message);
            setOtpSent(false);
            setIsLogin(true); 
            setPassword('');
        } catch (err) {
            setError(err.response?.data?.error || 'OTP tidak valid');
        }
    };

    const handleResendOTP = async () => {
        setError('');
        setMsg('');
        try {
            const res = await api.post('/auth/resend-otp', { email });
            setMsg(res.data.message);
        } catch (err) {
            setError(err.response?.data?.error || 'Gagal mengirim ulang OTP');
        }
    };

    return (
        <div className="auth-container animate-fade-in">
            <div className="glass-panel auth-box">
                <div key={otpSent ? 'verify' : (isLogin ? 'login' : 'register')} className="animate-fade-in">
                    <h2 className="text-center mb-4" style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
                        {otpSent ? 'Verifikasi OTP' : (isLogin ? 'Selamat Datang Kembali' : 'Buat Akun')}
                    </h2>
                    
                    {error && (
                        <div className="badge badge-danger" style={{ display: 'flex', width: '100%', padding: '0.75rem', borderRadius: '10px', marginBottom: '1.25rem', justifyContent: 'center', textTransform: 'none', letterSpacing: 'normal' }}>
                            {error}
                        </div>
                    )}
                    {msg && (
                        <div className="badge badge-success" style={{ display: 'flex', width: '100%', padding: '0.75rem', borderRadius: '10px', marginBottom: '1.25rem', justifyContent: 'center', textTransform: 'none', letterSpacing: 'normal' }}>
                            {msg}
                        </div>
                    )}

                    {!otpSent ? (
                        <form onSubmit={handleSubmit}>
                            <input 
                                type="email" 
                                placeholder="Alamat Email" 
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                style={{ marginBottom: '1rem' }}
                            />
                            <input 
                                type="password" 
                                placeholder="Kata Sandi" 
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                style={{ marginBottom: '1.25rem' }}
                            />
                            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                                {isLogin ? 'Masuk' : 'Daftar'}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerify}>
                            <p className="text-sm text-gray mb-4 text-center">Kami telah mengirimkan kode 6 digit ke <strong style={{ color: 'var(--text-primary)' }}>{email}</strong></p>
                            <input 
                                type="text" 
                                placeholder="Masukkan OTP" 
                                value={otp}
                                onChange={e => setOtp(e.target.value)}
                                required
                                style={{ marginBottom: '1.25rem' }}
                            />
                            <button type="submit" className="btn-primary" style={{ width: '100%', marginBottom: '0.75rem' }}>Verifikasi Akun</button>
                            <button type="button" className="btn-outline" style={{ width: '100%' }} onClick={handleResendOTP}>Kirim Ulang OTP</button>
                        </form>
                    )}

                    {!otpSent && (
                        <p className="text-center mt-4 text-sm text-gray">
                            {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
                            <span 
                                style={{ color: 'var(--primary-hover)', cursor: 'pointer', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '4px' }} 
                                onClick={() => { setIsLogin(!isLogin); setError(''); setMsg(''); }}
                            >
                                {isLogin ? 'Daftar di sini' : 'Masuk di sini'}
                            </span>
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Auth;
