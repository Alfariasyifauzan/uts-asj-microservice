# Manajemen Pengguna Microservice

Aplikasi ini adalah aplikasi CRUD (Create, Read, Update, Delete) untuk mengelola data pengguna. 
Aplikasi dibuat menggunakan arsitektur microservice dan dijalankan menggunakan Docker Compose.

Data user disimpan di database PostgreSQL dan foto profil disimpan di MinIO Object Storage.

## Teknologi yang Digunakan

- Node.js (Backend API)
- PostgreSQL (Database)
- MinIO (Object Storage untuk foto)
- Docker dan Docker Compose
- HTML / JavaScript (Frontend)

## Fitur Aplikasi

Fitur yang tersedia pada aplikasi ini antara lain:

- Menambahkan user
- Melihat daftar user
- Mengubah data user
- Menghapus user
- Upload foto profil
- Validasi ukuran file upload maksimal 5MB

## Struktur Data User

Field data yang digunakan pada database:

id : integer (ID unik user)  
name : text (nama user)  
email : text (email user)  
photo_url : text (alamat foto user)

## Cara Menjalankan Aplikasi

Masuk ke folder project lalu jalankan perintah berikut:

docker compose up --build

Docker akan menjalankan beberapa service seperti backend API, frontend, PostgreSQL dan MinIO.

## Akses Aplikasi

Frontend:
http://localhost

API Backend:
http://localhost:8080

MinIO Console:
http://localhost:9001

Login MinIO:

username : minioadmin  
password : minioadmin

## Contoh API Endpoint

Melihat semua user

GET /users

http://localhost:8080/users


Melihat user berdasarkan ID

GET /users/:id

Contoh:
http://localhost:8080/users/1


Menambahkan user

POST /users


Menghapus user

DELETE /users/:id


## Error Handling

Aplikasi menggunakan error handling sederhana seperti:

400 Bad Request jika input tidak valid  
404 Not Found jika data user tidak ditemukan  
500 Internal Server Error jika terjadi kesalahan pada server  

Selain itu juga dilakukan validasi seperti:

- name dan email wajib diisi
- email harus memiliki format yang benar
- ukuran file upload maksimal 5MB

## Docker Services

Service yang berjalan pada Docker:

api → backend Node.js  
frontend → tampilan web aplikasi  
postgres → database PostgreSQL  
minio → penyimpanan file foto

## Limitasi

Beberapa keterbatasan aplikasi:

- belum ada sistem login
- tampilan frontend masih sederhana
- belum ada fitur pencarian user

## Author

Nama: Alfarisyi
Project ini dibuat untuk tugas UTS ASJ dengan konsep microservice menggunakan Docker.
