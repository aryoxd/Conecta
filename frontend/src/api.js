import axios from 'axios';

// Cek apakah diakses secara lokal atau via Cloudflare Tunnel
const isLocal = ['localhost', '127.0.0.1', '192.168.18.70'].includes(window.location.hostname);

const baseURL = isLocal
    ? `http://${window.location.hostname}:5000/api`
    : 'https://aryoapi.jaringankomputer.space/api';

const api = axios.create({
    baseURL: baseURL,
});

api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    const email = localStorage.getItem('email');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    if (email) {
        config.headers['user-id'] = email;
    }
    return config;
});

export default api;
