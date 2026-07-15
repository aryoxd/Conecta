import React, { useState, useEffect } from 'react';
import api from '../api';
import FileUpload from './FileUpload';
import VideoPlayer from './VideoPlayer';
import WebsiteChecker from './WebsiteChecker';
import LiveChat from './LiveChat';
import { FiLogOut, FiPlay, FiFile, FiDownload } from 'react-icons/fi';

const Dashboard = ({ user, onLogout }) => {
    const [files, setFiles] = useState([]);
    const [playingVideo, setPlayingVideo] = useState(null);
    const [viewingImage, setViewingImage] = useState(null);

    const loadFiles = async () => {
        try {
            const res = await api.get('/files');
            setFiles(res.data);
        } catch (err) {
            console.error("Error loading files", err);
        }
    };

    useEffect(() => {
        loadFiles();
    }, []);

    const isVideo = (mimeType) => mimeType && mimeType.startsWith('video/');
    const isImage = (mimeType) => mimeType && mimeType.startsWith('image/');

    const getInitials = (email) => {
        if (!email) return 'U';
        return email.charAt(0).toUpperCase();
    };

    return (
        <>
            <div className="container animate-fade-in">
                <header className="dashboard-header">
                    <div className="user-profile-badge">
                        <div className="user-avatar">{getInitials(user)}</div>
                        <div>
                            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '2px' }}>Conecta</h2>
                            <p className="text-gray text-sm" style={{ wordBreak: 'break-all' }}>Aktif sebagai <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user}</span></p>
                        </div>
                    </div>
                    <button className="btn-outline" onClick={onLogout}>
                        <FiLogOut /> Keluar
                    </button>
                </header>

                <div className="dashboard-grid">
                    <div>
                        <FileUpload onUploadSuccess={loadFiles} />

                        <div className="glass-panel" style={{ padding: '1.75rem' }}>
                            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <FiFile style={{ color: 'var(--primary)' }} /> Berkas Anda
                            </h3>
                            {files.length === 0 ? (
                                <p className="text-gray text-center" style={{ padding: '3rem 0', fontSize: '0.9rem' }}>Belum ada berkas yang diunggah.</p>
                            ) : (
                                <div className="file-list">
                                    {files.map(file => (
                                        <div key={file.id} className="file-item">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0, flex: 1 }}>
                                                <div className="file-thumbnail">
                                                    {isVideo(file.mimeType) ? (
                                                        <video
                                                            src={`${api.defaults.baseURL}/stream/${file.id}`}
                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                            preload="metadata"
                                                            muted
                                                            playsInline
                                                        />
                                                    ) : file.mimeType && file.mimeType.startsWith('image/') ? (
                                                        <img
                                                            src={`${api.defaults.baseURL}/stream/${file.id}`}
                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                            alt="pratinjau"
                                                        />
                                                    ) : (
                                                        <FiFile size={20} />
                                                    )}
                                                </div>
                                                <div style={{ minWidth: 0, flex: 1 }}>
                                                    <div style={{ fontWeight: 600, fontSize: '0.925rem', color: 'var(--text-primary)', marginBottom: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={file.originalName}>
                                                        {file.originalName}
                                                    </div>
                                                    <div className="text-sm text-gray" style={{ fontSize: '0.8rem' }}>
                                                        {(file.size / 1024 / 1024).toFixed(2)} MB • {new Date(file.uploadedAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>
                                            <div style={{ marginLeft: '1rem', flexShrink: 0 }}>
                                                {isVideo(file.mimeType) ? (
                                                    <button className="btn-primary" style={{ padding: '0.5rem 1rem' }} onClick={() => setPlayingVideo(file)}>
                                                        <FiPlay /> Putar
                                                    </button>
                                                ) : isImage(file.mimeType) ? (
                                                    <button className="btn-primary" style={{ padding: '0.5rem 1rem', background: 'var(--accent)', boxShadow: '0 4px 12px rgba(6, 182, 212, 0.15)' }} onClick={() => setViewingImage(file)}>
                                                        Lihat
                                                    </button>
                                                ) : (
                                                    <a
                                                        href={`${api.defaults.baseURL}/stream/${file.id}`}
                                                        download={file.originalName}
                                                        className="btn-outline"
                                                        style={{ display: 'inline-flex', padding: '0.5rem' }}
                                                    >
                                                        <FiDownload />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                        <LiveChat />
                        <WebsiteChecker />
                    </div>
                </div>
            </div>

            {playingVideo && (
                <VideoPlayer
                    fileId={playingVideo.id}
                    mimeType={playingVideo.mimeType}
                    onClose={() => setPlayingVideo(null)}
                />
            )}

            {viewingImage && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(5, 7, 8, 0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '2rem',
                    backdropFilter: 'blur(10px)'
                }} onClick={() => setViewingImage(null)}>
                    <div style={{ position: 'relative', maxWidth: '90%', maxHeight: '90%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <img
                            src={`${api.defaults.baseURL}/stream/${viewingImage.id}`}
                            style={{ maxWidth: '100%', maxHeight: '70vh', borderRadius: '14px', border: '1px solid var(--surface-border)', boxShadow: '0 24px 50px rgba(0,0,0,0.6)' }}
                            alt="Pratinjau lengkap"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
                            <span style={{ color: 'white', fontWeight: 600, fontSize: '0.95rem' }}>{viewingImage.originalName}</span>
                            <a
                                href={`${api.defaults.baseURL}/stream/${viewingImage.id}`}
                                download={viewingImage.originalName}
                                className="btn-primary"
                                style={{ textDecoration: 'none', padding: '0.5rem 1.25rem' }}
                            >
                                <FiDownload /> Unduh
                            </a>
                            <button className="btn-outline" style={{ color: 'white', borderColor: 'var(--surface-border)', padding: '0.5rem 1.25rem' }} onClick={() => setViewingImage(null)}>Tutup</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default Dashboard;
