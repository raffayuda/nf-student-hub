import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { AssignmentForm } from "@/components/admin/assignment-form"

async function getCourses() {
  return prisma.course.findMany({
    orderBy: { name: "asc" },
  })
}

export default async function NewAssignmentPage() {
  await requireRole("ADMIN")
  
  const courses = await getCourses()

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Tambah Tugas Baru</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Tambah tugas baru ke sistem
        </p>
      </div>

      <AssignmentForm courses={courses} />
    </div>
  )
}

