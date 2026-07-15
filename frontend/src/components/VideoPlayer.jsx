import React from 'react';
import api from '../api';

const VideoPlayer = ({ fileId, mimeType, onClose }) => {
    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(5, 7, 8, 0.95)',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(10px)'
        }} className="animate-fade-in">
            <button 
                onClick={onClose}
                className="btn-outline"
                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', color: 'white', borderColor: 'var(--surface-border)', padding: '0.5rem 1rem' }}
            >
                Tutup Pemutar
            </button>
            <div style={{ padding: '0.5rem', width: '90%', maxWidth: '960px', background: '#0d0f11', border: '1px solid var(--surface-border)', borderRadius: '16px', boxShadow: '0 24px 50px rgba(0,0,0,0.7)' }}>
                <video 
                    controls 
                    autoPlay 
                    style={{ width: '100%', borderRadius: '12px', display: 'block', maxHeight: '70vh' }}
                >
                    <source src={`${api.defaults.baseURL}/stream/${fileId}`} type={mimeType} />
                    Browser Anda tidak mendukung tag video.
                </video>
            </div>
        </div>
    );
};

export default VideoPlayer;
