import React, { useState } from 'react';
import api from '../api';
import { FiGlobe, FiSearch, FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';

const WebsiteChecker = () => {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const checkWebsite = async (e) => {
        e.preventDefault();
        if (!url.trim()) return;

        setLoading(true);
        setError('');
        // We do NOT clear result here to prevent the component from shrinking and causing a scroll jump

        try {
            const res = await api.post('/network/check', { url });
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Terjadi kesalahan jaringan.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: 'auto' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--surface-border)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FiGlobe color="var(--primary)" size={20} />
                <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Pengecek HTTP Website</h3>
            </div>
            
            <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
                <p className="text-gray text-sm" style={{ marginBottom: '-0.25rem', lineHeight: '1.5' }}>
                    Cek status kehidupan (HTTP Status) sebuah website beserta waktu respon jaringannya.
                </p>

                <form onSubmit={checkWebsite} className="checker-form">
                    <input 
                        type="text" 
                        placeholder="Contoh: google.com" 
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        style={{ margin: 0, flex: 1 }}
                        required
                    />
                    <button type="submit" className="btn-primary" disabled={loading} style={{ padding: '0 1.25rem' }}>
                        <FiSearch /> {loading ? 'Memeriksa...' : 'Periksa'}
                    </button>
                </form>

                {error && (
                    <div className="badge badge-danger" style={{ display: 'flex', width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', textTransform: 'none', letterSpacing: 'normal', justifyContent: 'flex-start', gap: '0.5rem' }}>
                        <FiXCircle size={16} style={{ flexShrink: 0 }} />
                        <span style={{ fontSize: '0.85rem' }}>{error}</span>
                    </div>
                )}

                {result && (
                    <div className="animate-fade-in checker-result-list" style={{ opacity: loading ? 0.6 : 1, transition: 'opacity 0.2s' }}>
                        <h4 style={{ marginBottom: '1rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hasil Pengecekan</h4>
                        
                        <div className="checker-row">
                            <span className="text-gray text-sm">URL Target</span>
                            <span style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '180px', whiteSpace: 'nowrap' }} title={result.url}>{result.url}</span>
                        </div>
                        
                        <div className="checker-row">
                            <span className="text-gray text-sm">HTTP Status</span>
                            <span className={`badge ${result.status >= 200 && result.status < 300 ? 'badge-success' : 'badge-danger'}`} style={{ textTransform: 'none', letterSpacing: 'normal', padding: '0.25rem 0.6rem', fontSize: '0.8rem' }}>
                                {result.status >= 200 && result.status < 300 ? <FiCheckCircle /> : <FiXCircle />}
                                {result.status} {result.statusText}
                            </span>
                        </div>

                        <div className="checker-row">
                            <span className="text-gray text-sm">Waktu Respon</span>
                            <span style={{ 
                                fontWeight: 700, 
                                fontSize: '0.875rem', 
                                color: result.latency < 150 ? 'var(--primary-hover)' : result.latency < 400 ? 'var(--warning)' : 'var(--danger)', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '0.25rem' 
                            }}>
                                <FiClock /> {result.latency} ms
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default WebsiteChecker;
