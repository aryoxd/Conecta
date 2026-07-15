const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'pjar.db');
const db = new sqlite3.Database(dbPath);

const email = process.argv[2];

if (!email) {
    console.log("Cara penggunaan: node delete-user.js <email_yang_mau_dihapus>");
    process.exit(1);
}

// Hapus user
db.run(`DELETE FROM users WHERE email = ?`, [email], function(err) {
    if (err) {
        return console.error("Error:", err.message);
    }
    if (this.changes > 0) {
        console.log(`✅ Berhasil menghapus user dengan email: ${email}`);
        
        // Opsional: Hapus juga data file milik user ini agar bersih
        db.run(`DELETE FROM files WHERE user_id = (SELECT id FROM users WHERE email = ?)`, [email], (err2) => {
            db.close();
        });
    } else {
        console.log(`❌ User dengan email ${email} tidak ditemukan di database.`);
        db.close();
    }
});
