import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { AssignmentForm } from "@/components/admin/assignment-form"
import { notFound } from "next/navigation"

async function getAssignment(id: string) {
  return prisma.assignment.findUnique({
    where: { id },
    include: {
      course: true,
    },
  })
}

async function getCourses() {
  return prisma.course.findMany({
    orderBy: { name: "asc" },
  })
}

export default async function EditAssignmentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("ADMIN")
  
  const { id } = await params
  const [assignment, courses] = await Promise.all([
    getAssignment(id),
    getCourses(),
  ])

  if (!assignment) {
    notFound()
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Edit Tugas</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Edit informasi tugas
        </p>
      </div>

      <AssignmentForm assignment={assignment} courses={courses} />
    </div>
  )
}

