import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { CourseForm } from "@/components/admin/course-form"
import { notFound } from "next/navigation"

async function getCourse(id: string) {
  return prisma.course.findUnique({
    where: { id },
  })
}

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("ADMIN")
  
  const { id } = await params
  const course = await getCourse(id)

  if (!course) {
    notFound()
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Edit Mata Kuliah</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Edit informasi mata kuliah
        </p>
      </div>

      <CourseForm course={course} />
    </div>
  )
}

