import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { ScheduleForm } from "@/components/admin/schedule-form"
import { notFound } from "next/navigation"

async function getSchedule(id: string) {
  return prisma.schedule.findUnique({
    where: { id },
    include: {
      participants: {
        select: {
          userId: true,
        },
      },
    },
  })
}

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

export default async function EditSchedulePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("ADMIN")
  
  const { id } = await params
  const [schedule, users, courses] = await Promise.all([
    getSchedule(id),
    getUsers(),
    getCourses(),
  ])

  if (!schedule) {
    notFound()
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Edit Jadwal</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Edit informasi jadwal
        </p>
      </div>

      <ScheduleForm 
        schedule={{
          ...schedule,
          participantIds: schedule.participants.map(p => p.userId),
        }} 
        users={users} 
        courses={courses} 
      />
    </div>
  )
}

