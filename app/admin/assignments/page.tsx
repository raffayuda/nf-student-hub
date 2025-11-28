import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, ClipboardList } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { DeleteAssignmentButton } from "@/components/admin/delete-assignment-button"

async function getAssignments() {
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
}

export default async function AdminAssignmentsPage() {
  const user = await requireRole("ADMIN")
  
  const assignments = await getAssignments()

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Kelola Tugas</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Tambah, edit, atau hapus tugas
          </p>
        </div>
        <Link href="/admin/assignments/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Tugas
          </Button>
        </Link>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ClipboardList className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
            <p className="text-neutral-600 dark:text-neutral-400">
              Belum ada tugas. Tambah tugas pertama Anda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => (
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
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/admin/assignments/${assignment.id}/edit`}>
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
  )
}

