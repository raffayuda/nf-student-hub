import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Edit, Trash2, Calendar } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { DeleteScheduleButton } from "@/components/admin/delete-schedule-button"

async function getSchedules() {
  return prisma.schedule.findMany({
    include: {
      createdBy: {
        select: {
          name: true,
        },
      },
      course: {
        select: {
          name: true,
          code: true,
        },
      },
      participants: {
        include: {
          user: {
            select: {
              name: true,
              studentId: true,
            },
          },
        },
      },
      _count: {
        select: {
          participants: true,
        },
      },
    },
    orderBy: {
      startTime: "asc",
    },
  })
}

export default async function AdminSchedulePage() {
  const user = await requireRole("ADMIN")
  
  const schedules = await getSchedules()

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Kelola Jadwal</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Tambah, edit, atau hapus jadwal
          </p>
        </div>
        <Link href="/admin/schedule/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Tambah Jadwal
          </Button>
        </Link>
      </div>

      {schedules.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 mx-auto text-neutral-400 mb-4" />
            <p className="text-neutral-600 dark:text-neutral-400">
              Belum ada jadwal. Tambah jadwal pertama Anda.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {schedules.map((schedule) => (
            <Card key={schedule.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle>{schedule.title}</CardTitle>
                    <CardDescription>
                      {schedule._count.participants} Mahasiswa
                      {schedule.course && ` • ${schedule.course.code} - ${schedule.course.name}`}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">{schedule.type}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {schedule.description && (
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    {schedule.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-sm">
                  <div className="space-y-1">
                    <p className="text-neutral-600 dark:text-neutral-400">
                      <span className="font-medium">Waktu:</span> {format(new Date(schedule.startTime), "dd MMM yyyy, HH:mm")} - {format(new Date(schedule.endTime), "HH:mm")}
                    </p>
                    {schedule.location && (
                      <p className="text-neutral-600 dark:text-neutral-400">
                        <span className="font-medium">Lokasi:</span> {schedule.location}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/admin/schedule/${schedule.id}`}>
                      <Button variant="outline">
                        Detail
                      </Button>
                    </Link>
                    <Link href={`/admin/schedule/${schedule.id}/edit`}>
                      <Button variant="outline">
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                    </Link>
                    <DeleteScheduleButton scheduleId={schedule.id} />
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

