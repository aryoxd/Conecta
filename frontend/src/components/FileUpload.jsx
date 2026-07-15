import React, { useState } from 'react';
import { FiUploadCloud } from 'react-icons/fi';
import api from '../api';

const FileUpload = ({ onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [isDragOver, setIsDragOver] = useState(false);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setError('');
    };

    const handleUpload = async () => {
        if (!file) {
            setError('Silakan pilih berkas terlebih dahulu.');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        setError('');

        try {
            await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFile(null);
            onUploadSuccess();
        } catch (err) {
            setError('Unggah gagal. Silakan coba lagi.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="glass-panel" style={{ padding: '1.75rem', textAlign: 'center', marginBottom: '1.75rem' }}>
            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                <FiUploadCloud style={{ color: 'var(--primary)' }} /> Unggah Media
            </h3>
            
            <div 
                className="upload-zone"
                style={{
                    borderColor: isDragOver ? 'var(--primary)' : 'var(--surface-border)',
                    backgroundColor: isDragOver ? 'var(--primary-light)' : 'rgba(13, 15, 17, 0.3)',
                    marginBottom: '1.25rem'
                }}
                onClick={() => document.getElementById('fileInput').click()}
                onDragOver={(e) => { 
                    e.preventDefault(); 
                    e.stopPropagation(); 
                    setIsDragOver(true);
                }}
                onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDragOver(false);
                }}
                onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsDragOver(false);
                    if(e.dataTransfer.files && e.dataTransfer.files[0]) {
                        setFile(e.dataTransfer.files[0]);
                    }
                }}
            >
                <FiUploadCloud size={40} className="upload-zone-icon" style={{ marginBottom: '0.75rem', color: file ? 'var(--primary)' : 'var(--text-muted)' }} />
                <p style={{ fontSize: '0.875rem', fontWeight: 500, color: file ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {file ? file.name : 'Klik atau seret berkas ke area ini untuk mengunggah'}
                </p>
                {file && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                )}
                <input 
                    id="fileInput"
                    type="file" 
                    style={{ display: 'none' }} 
                    onChange={handleFileChange}
                />
            </div>
            
            {error && (
                <div className="badge badge-danger" style={{ display: 'flex', width: '100%', padding: '0.5rem', borderRadius: '8px', marginBottom: '1rem', justifyContent: 'center', textTransform: 'none', letterSpacing: 'normal' }}>
                    {error}
                </div>
            )}
            
            <button 
                className="btn-primary" 
                onClick={handleUpload} 
                disabled={!file || uploading}
                style={{ width: '100%' }}
            >
                {uploading ? 'Mengunggah...' : 'Unggah Berkas'}
            </button>
        </div>
    );
};

export default FileUpload;
