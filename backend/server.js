const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const http = require('http');

const authRoutes = require('./routes/auth');
const uploadRoutes = require('./routes/upload');
const streamRoutes = require('./routes/stream');
const filesRoutes = require('./routes/files');

const app = express();
const PORT = process.env.PORT || 5000;

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/stream', streamRoutes);
app.use('/api/files', filesRoutes);

// --- Network Programming Features (Website Checker) ---
app.post('/api/network/check', async (req, res) => {
    let { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });

    // Format URL
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
    }

    try {
        const start = Date.now();
        const response = await fetch(url, { method: 'GET', redirect: 'follow' });
        const end = Date.now();

        res.json({
            url: response.url,
            status: response.status,
            statusText: response.statusText,
            latency: end - start
        });
    } catch (err) {
        res.status(500).json({ error: 'Gagal mencapai website. Mungkin URL salah atau sedang down.' });
    }
});

const server = http.createServer(app);

// --- Socket.IO for Live Chat ---
const { Server } = require("socket.io");
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('A user connected for chat:', socket.id);
    
    socket.on('chat message', (msg) => {
        // Broadcast the message to all connected clients
        io.emit('chat message', msg);
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
