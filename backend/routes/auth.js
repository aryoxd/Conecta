const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const db = require('../database');

const router = express.Router();
const JWT_SECRET = 'supersecretpjar';

// Nodemailer config (using Gmail)
// NOTE: Require dotenv if not already required in server.js
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // e.g., 'your.email@gmail.com'
        pass: process.env.EMAIL_PASS  // your Gmail App Password
    }
});

console.log('Nodemailer configured for Gmail');

// Generate 6 digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Register
router.post('/register', async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const otp = generateOTP();
        const otpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes

        db.run(`INSERT INTO users (email, password, otp, otpExpiry) VALUES (?, ?, ?, ?)`, 
            [email, hashedPassword, otp, otpExpiry], 
            function(err) {
                console.log(`\n🔑 [DEBUG OTP] OTP baru untuk ${email} adalah: ${otp}\n`);
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(400).json({ error: 'Email already exists' });
                    }
                    return res.status(500).json({ error: 'Database error' });
                }

                // Send Email
                const mailOptions = {
                    from: '"Conecta" <no-reply@conecta.com>',
                    to: email,
                    subject: 'Kode Verifikasi (OTP) Anda',
                    html: `
                    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f172a; padding: 40px 20px; color: #f8fafc; text-align: center;">
                        <div style="max-width: 500px; margin: 0 auto; background-color: #1e293b; padding: 30px; border-radius: 16px; border: 1px solid #334155; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
                            <h2 style="color: #05b378; margin-top: 0; font-size: 24px;">Conecta</h2>
                            <p style="font-size: 16px; color: #cbd5e1; line-height: 1.5;">Halo, selamat datang!</p>
                            <p style="font-size: 16px; color: #cbd5e1; line-height: 1.5;">Terima kasih telah mendaftar. Berikut adalah kode verifikasi Anda. Mohon jangan berikan kode ini kepada siapapun.</p>
                            
                            <div style="background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%); padding: 15px 30px; border-radius: 12px; margin: 30px auto; display: inline-block;">
                                <span style="font-size: 36px; font-weight: bold; letter-spacing: 12px; color: #ffffff;">${otp}</span>
                            </div>
                            
                            <p style="font-size: 14px; color: #94a3b8; margin-bottom: 0;">Kode ini akan kedaluwarsa dalam waktu 10 menit.</p>
                        </div>
                        <p style="font-size: 12px; color: #64748b; margin-top: 20px;">© 2026 Conecta. All rights reserved.</p>
                    </div>
                    `
                };

                if (transporter) {
                    transporter.sendMail(mailOptions, (error, info) => {
                        if (error) {
                            return console.error('Error sending email:', error);
                        }
                        console.log('Email sent: %s', info.messageId);
                    });
                }

                res.status(201).json({ message: 'User registered. Please check email for OTP.', email: email });
            }
        );
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Resend OTP
router.post('/resend-otp', (req, res) => {
    const { email } = req.body;
    db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
        if (err || !user) return res.status(400).json({ error: 'User not found' });
        
        if (user.isVerified) return res.status(400).json({ error: 'User already verified' });

        const otp = generateOTP();
        const otpExpiry = Date.now() + 10 * 60 * 1000;

        db.run(`UPDATE users SET otp = ?, otpExpiry = ? WHERE id = ?`, [otp, otpExpiry, user.id], function(updateErr) {
            console.log(`\n🔑 [DEBUG OTP - RESEND] OTP baru untuk ${email} adalah: ${otp}\n`);
            if (updateErr) return res.status(500).json({ error: 'Database error' });

            const mailOptions = {
                from: '"Conecta" <no-reply@conecta.com>',
                to: email,
                subject: 'Kode Verifikasi (OTP) Baru Anda',
                html: `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f172a; padding: 40px 20px; color: #f8fafc; text-align: center;">
                    <div style="max-width: 500px; margin: 0 auto; background-color: #1e293b; padding: 30px; border-radius: 16px; border: 1px solid #334155; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
                        <h2 style="color: #05b378; margin-top: 0; font-size: 24px;">Conecta</h2>
                        <p style="font-size: 16px; color: #cbd5e1; line-height: 1.5;">Halo!</p>
                        <p style="font-size: 16px; color: #cbd5e1; line-height: 1.5;">Anda baru saja meminta pengiriman ulang kode OTP. Berikut adalah kode verifikasi terbaru Anda:</p>
                        
                        <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 15px 30px; border-radius: 12px; margin: 30px auto; display: inline-block;">
                            <span style="font-size: 36px; font-weight: bold; letter-spacing: 12px; color: #ffffff;">${otp}</span>
                        </div>
                        
                        <p style="font-size: 14px; color: #94a3b8; margin-bottom: 0;">Kode ini akan kedaluwarsa dalam waktu 10 menit.</p>
                    </div>
                    <p style="font-size: 12px; color: #64748b; margin-top: 20px;">© 2026 Conecta. All rights reserved.</p>
                </div>
                `
            };

            if (transporter) {
                transporter.sendMail(mailOptions, (error, info) => {
                    if (error) {
                        return console.error('Error sending email:', error);
                    }
                    console.log('Resend Email sent: %s', info.messageId);
                });
            }

            res.json({ message: 'A new OTP has been sent to your email.' });
        });
    });
});

// Verify OTP
router.post('/verify', (req, res) => {
    const { email, otp } = req.body;
    db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
        if (err || !user) return res.status(400).json({ error: 'User not found' });
        
        if (user.isVerified) return res.status(400).json({ error: 'User already verified' });
        
        if (user.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });
        
        if (Date.now() > user.otpExpiry) return res.status(400).json({ error: 'OTP expired' });

        db.run(`UPDATE users SET isVerified = 1, otp = NULL, otpExpiry = NULL WHERE id = ?`, [user.id], (updateErr) => {
            if (updateErr) return res.status(500).json({ error: 'Database error' });
            res.json({ message: 'Account verified successfully' });
        });
    });
});

// Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
        if (err || !user) return res.status(400).json({ error: 'Invalid email or password' });
        
        if (!user.isVerified) return res.status(403).json({ error: 'Account not verified. Please verify OTP.' });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ error: 'Invalid email or password' });

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, email: user.email });
    });
});

module.exports = router;
