const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'pjar.db');
const db = new sqlite3.Database(dbPath);
const uploadDir = path.join(__dirname, 'uploads');

console.log("🧹 Memulai sinkronisasi dan pembersihan database & disk...\n");

// 1. Ambil seluruh data file dari database
db.all(`SELECT id, filename, originalName FROM files`, [], (err, rows) => {
    if (err) {
        console.error("Error database:", err.message);
        db.close();
        return;
    }

    // 2. Baca file yang ada di disk (folder backend/uploads)
    fs.readdir(uploadDir, (readErr, filesOnDisk) => {
        if (readErr) {
            console.error("Error membaca folder uploads:", readErr.message);
            db.close();
            return;
        }

        const diskFiles = new Set(filesOnDisk);
        const dbFiles = new Set(rows.map(row => row.filename));

        let deletedDiskCount = 0;
        let deletedDbCount = 0;

        // A. Hapus file di DISK yang tidak terdaftar di DATABASE
        filesOnDisk.forEach(file => {
            if (file === '.gitkeep') return;
            if (!dbFiles.has(file)) {
                try {
                    fs.unlinkSync(path.join(uploadDir, file));
                    console.log(`🗑️ Hapus dari DISK (tidak ada di DB): ${file}`);
                    deletedDiskCount++;
                } catch (delErr) {
                    console.error(`❌ Gagal menghapus file ${file}:`, delErr.message);
                }
            }
        });

        // B. Hapus baris di DATABASE yang file fisiknya sudah tidak ada di DISK
        const deletePromises = [];
        rows.forEach(row => {
            if (!diskFiles.has(row.filename)) {
                deletePromises.push(new Promise((resolve) => {
                    db.run(`DELETE FROM files WHERE id = ?`, [row.id], function(dbErr) {
                        if (dbErr) {
                            console.error(`❌ Gagal menghapus baris DB untuk ${row.originalName}:`, dbErr.message);
                        } else {
                            console.log(`🗑️ Hapus dari DB (karena file fisik tidak ada di disk): ${row.originalName}`);
                            deletedDbCount++;
                        }
                        resolve();
                    });
                }));
            }
        });

        // Tunggu semua proses penghapusan DB selesai
        Promise.all(deletePromises).then(() => {
            console.log("\n--- RINGKASAN PEMBERSIHAN ---");
            console.log(`• File sampah terhapus dari folder: ${deletedDiskCount}`);
            console.log(`• Data terhapus dari database (tabel files): ${deletedDbCount}`);
            console.log("-----------------------------");
            console.log("✅ Sinkronisasi selesai!");
            db.close();
        });
    });
});
