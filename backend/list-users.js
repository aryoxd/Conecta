const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'pjar.db');
const db = new sqlite3.Database(dbPath);

console.log("🔍 Mengambil data seluruh user terdaftar...\n");

db.all(`SELECT id, email, isVerified, otp FROM users`, [], (err, rows) => {
    if (err) {
        return console.error("Error:", err.message);
    }
    
    if (rows.length === 0) {
        console.log("📭 Belum ada user yang terdaftar di database.");
    } else {
        console.table(rows.map(row => ({
            ID: row.id,
            Email: row.email,
            'Terverifikasi (OTP)': row.isVerified === 1 ? 'YA (Aktif)' : 'BELUM',
            'OTP Terakhir': row.otp || '-'
        })));
    }
    db.close();
});
