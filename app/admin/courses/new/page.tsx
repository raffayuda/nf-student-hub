import { requireRole } from "@/lib/auth"
import { CourseForm } from "@/components/admin/course-form"

export default async function NewCoursePage() {
  await requireRole("ADMIN")
  
  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Tambah Mata Kuliah Baru</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Tambah mata kuliah baru ke sistem
        </p>
      </div>

      <CourseForm />
    </div>
  )
}

