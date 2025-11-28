# NF Student Hub

Aplikasi kehidupan kampus terpadu untuk mahasiswa NF University. Dibangun dengan Next.js 16 (App Router), TypeScript, Prisma ORM, PostgreSQL, dan Shadcn UI.

## 🚀 Fitur

### ✅ Fitur yang Tersedia

- **Authentication** - Login dengan email dan password, support role-based access (Student, Lecturer, Admin)
- **Dashboard** - Overview kegiatan, event mendatang, notifikasi, dan status UKT
- **Pengumuman** - CRUD pengumuman dengan filter kategori (akademik, lomba, seminar, general)
- **Event Kampus** - CRUD event, registrasi event, dan QR code tiket digital
- **Chat Internal** - Chat real-time antara mahasiswa, dosen, dan admin
- **Administrasi UKT** - Cek tagihan, upload bukti pembayaran, dan status verifikasi
- **Courses** - Daftar mata kuliah yang diikuti
- **Assignments** - Daftar tugas dan assignment
- **Schedule** - Jadwal kegiatan mingguan

## 🛠️ Teknologi

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL
- **UI**: Shadcn UI + Tailwind CSS
- **Authentication**: NextAuth.js
- **Icons**: Lucide React

## 📦 Instalasi

### Prerequisites

- Node.js 18+ atau Bun
- PostgreSQL database
- Environment variables

### Setup

1. Clone repository
```bash
git clone <repository-url>
cd nf_student_hub
```

2. Install dependencies
```bash
bun install
# atau
npm install
```

3. Setup environment variables
Buat file `.env` di root directory:
```env
DATABASE_URL="postgres://..."
POSTGRES_URL="postgres://..."
PRISMA_DATABASE_URL="prisma+postgres://..."
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

4. Setup database
```bash
bunx prisma generate
bunx prisma db push
```

5. Run development server
```bash
bun dev
# atau
npm run dev
```

6. Buka browser di `http://localhost:3000`

## 📁 Struktur Project

```
nf_student_hub/
├── app/                    # Next.js App Router
│   ├── api/                # API routes
│   │   ├── auth/          # NextAuth routes
│   │   ├── announcements/ # Pengumuman API
│   │   ├── events/        # Event API
│   │   ├── chat/          # Chat API
│   │   └── ukt/           # UKT API
│   ├── announcements/      # Halaman pengumuman
│   ├── events/            # Halaman event
│   ├── chat/              # Halaman chat
│   ├── ukt/               # Halaman UKT
│   ├── courses/           # Halaman courses
│   ├── assignments/       # Halaman assignments
│   ├── schedule/          # Halaman schedule
│   └── login/             # Halaman login
├── components/            # React components
│   ├── ui/                # Shadcn UI components
│   ├── sidebar.tsx        # Sidebar navigation
│   ├── header.tsx         # Header component
│   └── ...
├── lib/                   # Utilities
│   ├── prisma.ts          # Prisma client
│   ├── auth.ts            # Auth utilities
│   └── utils.ts           # General utilities
├── prisma/                # Prisma schema
│   └── schema.prisma      # Database schema
└── types/                 # TypeScript types
    └── next-auth.d.ts     # NextAuth types
```

## 🎨 Desain

Aplikasi menggunakan desain modern, minimalis, dan clean dengan:
- Dominasi warna monochrome (abu-abu, hitam, putih)
- Spacing yang luas
- Card shadows halus
- Border muted
- Icons dari Lucide React

Inspirasi desain dari:
- Linear
- Vercel Dashboard
- Raycast

## 🔐 Authentication

Aplikasi menggunakan NextAuth.js dengan credentials provider. Role yang tersedia:
- **STUDENT** - Mahasiswa
- **LECTURER** - Dosen
- **ADMIN** - Administrator

## 📊 Database Schema

### Models Utama:
- `User` - Pengguna (mahasiswa, dosen, admin)
- `Course` - Mata kuliah
- `CourseEnrollment` - Enrollmen mata kuliah
- `Assignment` - Tugas
- `Submission` - Submission tugas
- `Announcement` - Pengumuman
- `Event` - Event kampus
- `EventRegistration` - Registrasi event
- `ChatMessage` - Pesan chat
- `Invoice` - Tagihan UKT
- `PaymentProof` - Bukti pembayaran
- `Schedule` - Jadwal

## 🚧 Development

### Scripts

```bash
# Development
bun dev

# Build
bun build

# Start production
bun start

# Database
bunx prisma generate
bunx prisma db push
bunx prisma studio
```

## 📝 Catatan

- Pastikan database PostgreSQL sudah running
- Update environment variables sesuai dengan konfigurasi database Anda
- Untuk production, pastikan `NEXTAUTH_SECRET` menggunakan secret key yang kuat
- File upload untuk bukti pembayaran saat ini menggunakan placeholder URL, perlu diintegrasikan dengan storage service (S3, Cloudinary, dll)

## 📄 License

MIT
