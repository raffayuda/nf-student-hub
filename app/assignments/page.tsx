import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ClipboardList, Calendar, Plus, Edit, Trash2, File, Video } from "lucide-react"
import { format } from "date-fns"
import { redirect } from "next/navigation"
import Link from "next/link"
import { DeleteAssignmentButton } from "@/components/admin/delete-assignment-button"

async function getAssignments(userId: string, role: string) {
  if (role === "ADMIN") {
    return prisma.assignment.findMany({
      include: {
        course: {
          select: {
            name: true,
            code: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })
  } else {
    return prisma.assignment.findMany({
      where: {
        course: {
          enrollments: {
            some: { userId, status: "active" }
          }
        }
      },
      include: {
        course: true,
        submissions: {
          where: { userId },
          take: 1,
        },
      },
      orderBy: { dueDate: "asc" },
    })
  }
}

export default async function AssignmentsPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/login")
  }

  const isAdmin = user.role === "ADMIN"
  const assignments = await getAssignments(user.id, user.role)

  const now = new Date()
  const upcoming = assignments.filter(a => new Date(a.dueDate) >= now)
  const past = assignments.filter(a => new Date(a.dueDate) < now)

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Tugas</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            {isAdmin ? "Kelola tugas dan assignment" : "Daftar tugas dan assignment Anda"}
          </p>
        </div>
        {isAdmin && (
          <Link href="/assignments/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Tugas
            </Button>
          </Link>
        )}
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardList className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
            <p className="text-neutral-600 dark:text-neutral-400">
              {isAdmin ? "Belum ada tugas. Tambah tugas pertama Anda." : "Tidak ada tugas"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {!isAdmin && upcoming.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Tugas Mendatang</h2>
              <div className="grid gap-4">
                {upcoming.map((assignment: any) => {
                  const isSubmitted = assignment.submissions && assignment.submissions.length > 0
                  return (
                    <Card key={assignment.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle>{assignment.title}</CardTitle>
                            <CardDescription>
                              {assignment.course.code} - {assignment.course.name}
                            </CardDescription>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="outline">{assignment.type}</Badge>
                            {isSubmitted && (
                              <Badge className="bg-green-500">Submitted</Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {assignment.description && (
                          <p className="text-sm text-neutral-700 dark:text-neutral-300">
                            {assignment.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Deadline: {format(new Date(assignment.dueDate), "dd MMMM yyyy, HH:mm")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                          <ClipboardList className="h-4 w-4" />
                          <span>Max Score: {assignment.maxScore}</span>
                        </div>
                        {(assignment.fileUrl || assignment.videoUrl) && (
                          <div className="flex gap-4 text-sm">
                            {assignment.fileUrl && (
                              <a href={assignment.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline">
                                <File className="h-4 w-4" />
                                Download File
                              </a>
                            )}
                            {assignment.videoUrl && (
                              <a href={assignment.videoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline">
                                <Video className="h-4 w-4" />
                                Tonton Video
                              </a>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}

          {!isAdmin && past.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Tugas Terlalu</h2>
              <div className="grid gap-4">
                {past.map((assignment: any) => {
                  const isSubmitted = assignment.submissions && assignment.submissions.length > 0
                  return (
                    <Card key={assignment.id} className="opacity-75">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle>{assignment.title}</CardTitle>
                            <CardDescription>
                              {assignment.course.code} - {assignment.course.name}
                            </CardDescription>
                          </div>
                          <div className="flex gap-2">
                            <Badge variant="outline">{assignment.type}</Badge>
                            {isSubmitted ? (
                              <Badge className="bg-green-500">Submitted</Badge>
                            ) : (
                              <Badge variant="destructive">Overdue</Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {assignment.description && (
                          <p className="text-sm text-neutral-700 dark:text-neutral-300">
                            {assignment.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Deadline: {format(new Date(assignment.dueDate), "dd MMMM yyyy, HH:mm")}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}

          {isAdmin && (
            <div className="space-y-4">
              {assignments.map((assignment: any) => (
                <Card key={assignment.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle>{assignment.title}</CardTitle>
                        <CardDescription>
                          {assignment.course.code} - {assignment.course.name}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline">{assignment.type}</Badge>
                        <Badge variant={assignment.status === "published" ? "default" : "secondary"}>
                          {assignment.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {assignment.description && (
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        {assignment.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <div className="space-y-1">
                        <p className="text-neutral-600 dark:text-neutral-400">
                          <span className="font-medium">Deadline:</span> {format(new Date(assignment.dueDate), "dd MMMM yyyy, HH:mm")}
                        </p>
                        <p className="text-neutral-600 dark:text-neutral-400">
                          <span className="font-medium">Max Score:</span> {assignment.maxScore}
                        </p>
                        {(assignment.fileUrl || assignment.videoUrl) && (
                          <div className="flex gap-4 mt-2">
                            {assignment.fileUrl && (
                              <a href={assignment.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline text-xs">
                                <File className="h-3 w-3" />
                                File
                              </a>
                            )}
                            {assignment.videoUrl && (
                              <a href={assignment.videoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline text-xs">
                                <Video className="h-3 w-3" />
                                Video
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/assignments/${assignment.id}/edit`}>
                          <Button variant="outline">
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Button>
                        </Link>
                        <DeleteAssignmentButton assignmentId={assignment.id} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
