import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { ScheduleForm } from "@/components/admin/schedule-form"

async function getUsers() {
  return prisma.user.findMany({
    where: {
      role: "STUDENT",
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      studentId: true,
    },
  })
}

async function getCourses() {
  return prisma.course.findMany({
    orderBy: { name: "asc" },
  })
}

export default async function NewSchedulePage() {
  await requireRole("ADMIN")
  
  const [users, courses] = await Promise.all([getUsers(), getCourses()])

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Tambah Jadwal Baru</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Tambah jadwal baru ke sistem
        </p>
      </div>

      <ScheduleForm users={users} courses={courses} />
    </div>
  )
}

