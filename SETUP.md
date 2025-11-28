# Setup NF Student Hub

## Langkah-langkah Setup

### 1. Buat File .env

Buat file `.env` di root directory dengan isi berikut:

```env
DATABASE_URL="postgres://3ce015e0627aa72e1eb499d9da5d8b0cb75b297111c66778f785c9e576727118:sk_wXu-dCFZ1z1F9ELZG6Vg4@db.prisma.io:5432/postgres?sslmode=require"
POSTGRES_URL="postgres://3ce015e0627aa72e1eb499d9da5d8b0cb75b297111c66778f785c9e576727118:sk_wXu-dCFZ1z1F9ELZG6Vg4@db.prisma.io:5432/postgres?sslmode=require"
PRISMA_DATABASE_URL="prisma+postgres://accelerate.prisma-data.net/?api_key=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqd3RfaWQiOjEsInNlY3VyZV9rZXkiOiJza193WHUtZENGWjF6MUY5RUxaRzZWZzQiLCJhcGlfa2V5IjoiMDFLQjFFOTZUTUJIWVQ0QTVBVFBCUERSOUYiLCJ0ZW5hbnRfaWQiOiIzY2UwMTVlMDYyN2FhNzJlMWViNDk5ZDlkYTVkOGIwY2I3NWIyOTcxMTFjNjY3NzhmNzg1YzllNTc2NzI3MTE4IiwiaW50ZXJuYWxfc2VjcmV0IjoiMDY5MjI4Y2EtZWMwOC00MWJlLTlhMzEtYzRlOWY3Mjk1ZGE2In0.9EtmTeF0LNKXtdzVDNA98YoJRu0aY9Jkpfxq5gh38ZY"
NEXTAUTH_SECRET="nf-student-hub-secret-key-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

**Catatan:** Ganti `NEXTAUTH_SECRET` dengan secret key yang kuat untuk production.

### 2. Install Dependencies

```bash
bun install
```

### 3. Generate Prisma Client

```bash
bunx prisma generate
```

### 4. Push Database Schema

```bash
bunx prisma db push
```

Ini akan membuat semua tabel di database PostgreSQL sesuai dengan schema Prisma.

### 5. (Opsional) Buat User Pertama

Anda bisa membuat user pertama melalui Prisma Studio:

```bash
bunx prisma studio
```

Atau menggunakan script seed (jika ada).

**Contoh membuat user admin:**
- Email: admin@nf.ac.id
- Password: (harus di-hash dengan bcrypt)
- Role: ADMIN
- StudentId: ADMIN001

### 6. Jalankan Development Server

```bash
bun dev
```

Aplikasi akan berjalan di `http://localhost:3000`

## Troubleshooting

### Error: POSTGRES_URL not found
- Pastikan file `.env` sudah dibuat dengan semua variabel yang diperlukan
- Restart development server setelah membuat/mengubah file `.env`

### Error: getServerSession not found
- Pastikan NextAuth v4 sudah terinstall: `bun add next-auth@^4.24.10`
- Pastikan import menggunakan `next-auth/next`: `import { getServerSession } from "next-auth/next"`

### Error: Prisma generate EPERM
- Tutup semua aplikasi yang mungkin menggunakan Prisma (VS Code, terminal, dll)
- Coba lagi setelah beberapa detik
- Atau restart komputer jika masalah persist

### Database Connection Error
- Pastikan kredensial database di `.env` benar
- Pastikan database PostgreSQL sudah running dan accessible
- Cek koneksi dengan: `bunx prisma db pull` (untuk test connection)

## Struktur Database

Setelah `prisma db push`, tabel berikut akan dibuat:
- User
- Course
- CourseEnrollment
- Assignment
- Submission
- Schedule
- Announcement
- Event
- EventRegistration
- ChatMessage
- Invoice
- PaymentProof

