const express = require('express');
const { Pool } = require('pg');
const Minio = require('minio');
const multer = require('multer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Konfigurasi Database PostgreSQL
const pool = new Pool({
    host: process.env.DB_HOST || 'postgres',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: 5432
});

// Konfigurasi MinIO Object Storage
const minioClient = new Minio.Client({
    endPoint: 'minio',
    port: 9000,
    useSSL: false,
    accessKey: process.env.MINIO_USER,
    secretKey: process.env.MINIO_PASSWORD
});

// Validasi Multer: Max 5MB
const upload = multer({
    limits: { fileSize: 5 * 1024 * 1024 }
});

// Inisialisasi Otomatis (Table & Bucket)
const init = async () => {
    try {
        const exists = await minioClient.bucketExists('photos');
        if (!exists) await minioClient.makeBucket('photos');

        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                photo_url TEXT
            )
        `);

        console.log(">>> Infrastruktur Siap (DB & MinIO Connected)");
    } catch (e) {
        console.error("Gagal Init:", e.message);
    }
};
init();


// =======================
// CREATE USER
// =======================
app.post('/users', upload.single('photo'), async (req, res) => {
    try {

        const { name, email } = req.body;

        if (!req.file) {
            return res.status(400).send("Foto wajib diunggah.");
        }

        const fileName = `${Date.now()}-${req.file.originalname}`;

        // Upload ke MinIO
        await minioClient.putObject(
            'photos',
            fileName,
            req.file.buffer
        );

        // Simpan ke PostgreSQL
        const result = await pool.query(
            'INSERT INTO users (name,email,photo_url) VALUES ($1,$2,$3) RETURNING *',
            [name, email, fileName]
        );

        console.log(`[LOG] User Created: ${name}`);

        res.status(201).json(result.rows[0]);

    } catch (err) {
        res.status(500).send(err.message);
    }
});


// =======================
// READ ALL USERS
// =======================
app.get('/users', async (req, res) => {
    try {

        const result = await pool.query(
            'SELECT * FROM users ORDER BY id DESC'
        );

        res.json(result.rows);

    } catch (err) {
        res.status(500).send(err.message);
    }
});


// =======================
// READ USER BY ID
// =======================
app.get('/users/:id', async (req, res) => {
    try {

        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM users WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).send("User tidak ditemukan");
        }

        res.json(result.rows[0]);

    } catch (err) {
        res.status(500).send(err.message);
    }
});


// =======================
// UPDATE USER
// =======================
app.post('/users/:id', upload.single('photo'), async (req, res) => {
    try {

        const { id } = req.params;
        const { name, email } = req.body;

        let photoUrl;

        const oldData = await pool.query(
            'SELECT * FROM users WHERE id=$1',
            [id]
        );

        if (oldData.rows.length === 0) {
            return res.status(404).send("User tidak ditemukan");
        }

        if (req.file) {

            await minioClient.removeObject(
                'photos',
                oldData.rows[0].photo_url
            );

            photoUrl = `${Date.now()}-${req.file.originalname}`;

            await minioClient.putObject(
                'photos',
                photoUrl,
                req.file.buffer
            );

        } else {

            photoUrl = oldData.rows[0].photo_url;

        }

        const result = await pool.query(
            'UPDATE users SET name=$1,email=$2,photo_url=$3 WHERE id=$4 RETURNING *',
            [name, email, photoUrl, id]
        );

        res.json(result.rows[0]);

    } catch (err) {
        res.status(500).send(err.message);
    }
});


// =======================
// DELETE USER
// =======================
app.delete('/users/:id', async (req, res) => {
    try {

        const { id } = req.params;

        const user = await pool.query(
            'SELECT photo_url FROM users WHERE id=$1',
            [id]
        );

        if (user.rows.length > 0) {

            await minioClient.removeObject(
                'photos',
                user.rows[0].photo_url
            );

            await pool.query(
                'DELETE FROM users WHERE id=$1',
                [id]
            );

            res.send("User dan Foto berhasil dihapus.");

        } else {

            res.status(404).send("User tidak ditemukan.");

        }

    } catch (err) {
        res.status(500).send(err.message);
    }
});


// =======================
// SERVER
// =======================
app.listen(8080, () => {
    console.log('API berjalan di port 8080');
});
