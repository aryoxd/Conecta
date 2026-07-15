const express = require('express');
const fs = require('fs');
const path = require('path');
const db = require('../database');

const router = express.Router();

router.get('/:id', (req, res) => {
    const fileId = req.params.id;

    db.get(`SELECT * FROM files WHERE id = ?`, [fileId], (err, fileData) => {
        if (err || !fileData) return res.status(404).json({ error: 'File not found' });

        const videoPath = path.join(__dirname, '../uploads', fileData.filename);
        if (!fs.existsSync(videoPath)) {
            return res.status(404).json({ error: 'File on disk not found' });
        }

        const videoSize = fs.statSync(videoPath).size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : videoSize - 1;
            const chunksize = (end - start) + 1;
            
            const file = fs.createReadStream(videoPath, { start, end });
            const head = {
                'Content-Range': `bytes ${start}-${end}/${videoSize}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': fileData.mimeType,
            };
            res.writeHead(206, head);
            file.pipe(res);
        } else {
            const head = {
                'Content-Length': videoSize,
                'Content-Type': fileData.mimeType,
            };
            res.writeHead(200, head);
            fs.createReadStream(videoPath).pipe(res);
        }
    });
});

module.exports = router;
