import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, BookOpen } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { DeleteCourseButton } from "@/components/admin/delete-course-button"

async function getCourses() {
  return prisma.course.findMany({
    orderBy: {
      createdAt: "desc",
    },
  })
}

export default async function AdminCoursesPage() {
  const user = await requireRole("ADMIN")
  
  const courses = await getCourses()

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Kelola Mata Kuliah</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Tambah, edit, atau hapus mata kuliah
          </p>
        </div>
        <Link href="/admin/courses/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Mata Kuliah
          </Button>
        </Link>
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
            <p className="text-neutral-600 dark:text-neutral-400">
              Belum ada mata kuliah. Tambah mata kuliah pertama Anda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card key={course.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{course.name}</CardTitle>
                    <CardDescription>{course.code}</CardDescription>
                  </div>
                  <Badge variant="outline">{course.credits} SKS</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {course.description && (
                  <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2">
                    {course.description}
                  </p>
                )}
                <div className="space-y-2 text-sm">
                  <p className="text-neutral-600 dark:text-neutral-400">
                    <span className="font-medium">Dosen:</span> {course.instructor}
                  </p>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    <span className="font-medium">Semester:</span> {course.semester}
                  </p>
                  {course.schedule && (
                    <p className="text-neutral-600 dark:text-neutral-400">
                      <span className="font-medium">Jadwal:</span> {course.schedule}
                    </p>
                  )}
                  {course.room && (
                    <p className="text-neutral-600 dark:text-neutral-400">
                      <span className="font-medium">Ruangan:</span> {course.room}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 pt-2">
                  <Link href={`/admin/courses/${course.id}/edit`} className="flex-1">
                    <Button variant="outline" className="w-full">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                  </Link>
                  <DeleteCourseButton courseId={course.id} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

