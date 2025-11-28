import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database...")

  // Hash password untuk semua user
  const hashedPassword = await bcrypt.hash("password123", 10)

  // Buat Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@nf.ac.id" },
    update: {},
    create: {
      studentId: "ADMIN001",
      name: "Administrator",
      email: "admin@nf.ac.id",
      password: hashedPassword,
      role: "ADMIN",
      major: "Administrasi",
    },
  })
  console.log("✅ Admin created:", admin.email)

  // Buat Dosen
  const lecturer = await prisma.user.upsert({
    where: { email: "dosen@nf.ac.id" },
    update: {},
    create: {
      studentId: "LECT001",
      name: "Dr. Ahmad Wijaya, S.Kom., M.T.",
      email: "dosen@nf.ac.id",
      password: hashedPassword,
      role: "LECTURER",
      major: "Teknik Informatika",
    },
  })
  console.log("✅ Lecturer created:", lecturer.email)

  // Buat Mahasiswa 1
  const student1 = await prisma.user.upsert({
    where: { email: "mahasiswa1@student.nf.ac.id" },
    update: {},
    create: {
      studentId: "STU001",
      name: "Budi Santoso",
      email: "mahasiswa1@student.nf.ac.id",
      password: hashedPassword,
      role: "STUDENT",
      major: "Teknik Informatika",
      year: 2024,
    },
  })
  console.log("✅ Student 1 created:", student1.email)

  // Buat Mahasiswa 2
  const student2 = await prisma.user.upsert({
    where: { email: "mahasiswa2@student.nf.ac.id" },
    update: {},
    create: {
      studentId: "STU002",
      name: "Siti Nurhaliza",
      email: "mahasiswa2@student.nf.ac.id",
      password: hashedPassword,
      role: "STUDENT",
      major: "Sistem Informasi",
      year: 2024,
    },
  })
  console.log("✅ Student 2 created:", student2.email)

  // Buat Mahasiswa 3
  const student3 = await prisma.user.upsert({
    where: { email: "mahasiswa3@student.nf.ac.id" },
    update: {},
    create: {
      studentId: "STU003",
      name: "Andi Pratama",
      email: "mahasiswa3@student.nf.ac.id",
      password: hashedPassword,
      role: "STUDENT",
      major: "Teknik Informatika",
      year: 2023,
    },
  })
  console.log("✅ Student 3 created:", student3.email)

  // Buat beberapa Course contoh
  const course1 = await prisma.course.upsert({
    where: { code: "IF101" },
    update: {},
    create: {
      code: "IF101",
      name: "Pemrograman Web",
      description: "Mata kuliah dasar pemrograman web menggunakan HTML, CSS, dan JavaScript",
      credits: 3,
      semester: "Ganjil",
      instructor: lecturer.name,
      room: "Lab. Komputer 1",
      schedule: "Senin, 08:00 - 10:30",
    },
  })
  console.log("✅ Course 1 created:", course1.code)

  const course2 = await prisma.course.upsert({
    where: { code: "IF102" },
    update: {},
    create: {
      code: "IF102",
      name: "Basis Data",
      description: "Mata kuliah tentang konsep dan implementasi basis data",
      credits: 3,
      semester: "Ganjil",
      instructor: lecturer.name,
      room: "Lab. Komputer 2",
      schedule: "Rabu, 13:00 - 15:30",
    },
  })
  console.log("✅ Course 2 created:", course2.code)

  // Enroll mahasiswa ke course
  await prisma.courseEnrollment.upsert({
    where: {
      userId_courseId: {
        userId: student1.id,
        courseId: course1.id,
      },
    },
    update: {},
    create: {
      userId: student1.id,
      courseId: course1.id,
      status: "active",
    },
  })

  await prisma.courseEnrollment.upsert({
    where: {
      userId_courseId: {
        userId: student1.id,
        courseId: course2.id,
      },
    },
    update: {},
    create: {
      userId: student1.id,
      courseId: course2.id,
      status: "active",
    },
  })

  await prisma.courseEnrollment.upsert({
    where: {
      userId_courseId: {
        userId: student2.id,
        courseId: course1.id,
      },
    },
    update: {},
    create: {
      userId: student2.id,
      courseId: course1.id,
      status: "active",
    },
  })

  console.log("✅ Course enrollments created")

  // Buat Assignment contoh
  const assignment = await prisma.assignment.create({
    data: {
      courseId: course1.id,
      title: "Tugas 1: Membuat Website Portfolio",
      description: "Buatlah website portfolio sederhana menggunakan HTML, CSS, dan JavaScript",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 hari dari sekarang
      maxScore: 100,
      type: "homework",
      status: "published",
    },
  })
  console.log("✅ Assignment created:", assignment.title)

  // Buat Announcement contoh
  const announcement = await prisma.announcement.create({
    data: {
      title: "Selamat Datang di NF Student Hub",
      content: "Selamat datang di aplikasi NF Student Hub! Aplikasi ini adalah platform terintegrasi untuk kehidupan kampus Anda.\n\nFitur yang tersedia:\n- Dashboard untuk melihat overview kegiatan\n- Pengumuman kampus\n- Event dan kegiatan\n- Chat internal\n- Administrasi UKT\n- Dan masih banyak lagi!",
      category: "general",
      authorId: admin.id,
      isPublished: true,
    },
  })
  console.log("✅ Announcement created:", announcement.title)

  // Buat Event contoh
  const event = await prisma.event.create({
    data: {
      title: "Seminar Teknologi Informasi 2024",
      description: "Seminar tentang perkembangan teknologi informasi terkini dengan pembicara dari industri",
      category: "seminar",
      location: "Aula Utama NF University",
      startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 hari dari sekarang
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000), // 3 jam kemudian
      maxParticipants: 100,
      createdById: admin.id,
      isPublished: true,
    },
  })
  console.log("✅ Event created:", event.title)

  // Buat Invoice contoh untuk mahasiswa
  const invoice = await prisma.invoice.create({
    data: {
      userId: student1.id,
      invoiceNumber: `INV-${new Date().getFullYear()}-${student1.studentId}-001`,
      amount: 5000000,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 hari dari sekarang
      semester: "Ganjil",
      academicYear: "2024/2025",
      status: "pending",
      description: "UKT Semester Ganjil 2024/2025",
    },
  })
  console.log("✅ Invoice created:", invoice.invoiceNumber)

  console.log("\n🎉 Seeding completed successfully!")
  console.log("\n📋 Account Credentials:")
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
  console.log("👤 ADMIN:")
  console.log("   Email: admin@nf.ac.id")
  console.log("   Password: password123")
  console.log("\n👨‍🏫 LECTURER:")
  console.log("   Email: dosen@nf.ac.id")
  console.log("   Password: password123")
  console.log("\n👨‍🎓 STUDENT 1:")
  console.log("   Email: mahasiswa1@student.nf.ac.id")
  console.log("   Password: password123")
  console.log("\n👩‍🎓 STUDENT 2:")
  console.log("   Email: mahasiswa2@student.nf.ac.id")
  console.log("   Password: password123")
  console.log("\n👨‍🎓 STUDENT 3:")
  console.log("   Email: mahasiswa3@student.nf.ac.id")
  console.log("   Password: password123")
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error("❌ Error seeding database:", e)
    await prisma.$disconnect()
    process.exit(1)
  })

