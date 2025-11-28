import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, User, Calendar, MapPin, Plus, Edit, Trash2 } from "lucide-react"
import { redirect } from "next/navigation"
import Link from "next/link"
import { DeleteCourseButton } from "@/components/admin/delete-course-button"

async function getCourses(userId: string, role: string) {
  if (role === "ADMIN") {
    return prisma.course.findMany({
      orderBy: {
        createdAt: "desc",
      },
    })
  } else {
    return prisma.courseEnrollment.findMany({
      where: { userId },
      include: {
        course: true,
      },
      orderBy: {
        enrolledAt: "desc",
      },
    })
  }
}

export default async function CoursesPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/login")
  }

  const isAdmin = user.role === "ADMIN"
  const data = await getCourses(user.id, user.role)
  const courses = isAdmin ? data : (data as any[]).map((e: any) => e.course)
  const enrollments = isAdmin ? [] : (data as any[])

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Mata Kuliah</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            {isAdmin ? "Kelola mata kuliah" : "Daftar mata kuliah yang Anda ikuti"}
          </p>
        </div>
        {isAdmin && (
          <Link href="/courses/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Mata Kuliah
            </Button>
          </Link>
        )}
      </div>

      {courses.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
            <p className="text-neutral-600 dark:text-neutral-400">
              {isAdmin 
                ? "Belum ada mata kuliah. Tambah mata kuliah pertama Anda."
                : "Anda belum terdaftar dalam mata kuliah apapun"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course: any) => {
            const enrollment = isAdmin ? null : enrollments.find((e: any) => e.course.id === course.id)
            return (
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
                    <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                      <User className="h-4 w-4" />
                      <span>{course.instructor}</span>
                    </div>
                    {course.schedule && (
                      <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                        <Calendar className="h-4 w-4" />
                        <span>{course.schedule}</span>
                      </div>
                    )}
                    {course.room && (
                      <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                        <MapPin className="h-4 w-4" />
                        <span>{course.room}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                      <BookOpen className="h-4 w-4" />
                      <span>{course.credits} SKS</span>
                    </div>
                  </div>
                  {!isAdmin && enrollment && enrollment.grade && (
                    <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
                      <p className="text-sm">
                        <span className="text-neutral-600 dark:text-neutral-400">Nilai: </span>
                        <span className="font-medium">{enrollment.grade}</span>
                      </p>
                    </div>
                  )}
                  {isAdmin && (
                    <div className="flex gap-2 pt-2">
                      <Link href={`/courses/${course.id}/edit`} className="flex-1">
                        <Button variant="outline" className="w-full">
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                      </Link>
                      <DeleteCourseButton courseId={course.id} />
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
