import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, MapPin, Users, User as UserIcon, BookOpen } from "lucide-react"
import Link from "next/link"
import { format } from "date-fns"
import { notFound } from "next/navigation"

async function getSchedule(id: string) {
  return prisma.schedule.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: { name: true },
      },
      course: {
        select: { name: true, code: true },
      },
      participants: {
        include: {
          user: {
            select: { id: true, name: true, studentId: true },
          },
        },
      },
    },
  })
}

export default async function ScheduleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole("ADMIN")

  const { id } = await params
  const schedule = await getSchedule(id)

  if (!schedule) {
    notFound()
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <Link href="/schedule">
          <Button variant="ghost" className="mb-4">
            ← Kembali
          </Button>
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-semibold">{schedule.title}</h1>
            <p className="text-neutral-600 dark:text-neutral-400 mt-2">
              Dibuat oleh {schedule.createdBy.name}
            </p>
          </div>
          <Badge variant="outline">{schedule.type}</Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Deskripsi</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-neutral-700 dark:text-neutral-300 whitespace-pre-wrap">
                {schedule.description || "Tidak ada deskripsi"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informasi Jadwal</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
                <div>
                  <p className="text-sm font-medium">Tanggal & Waktu</p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    {format(new Date(schedule.startTime), "dd MMMM yyyy, HH:mm")} - {format(new Date(schedule.endTime), "HH:mm")}
                  </p>
                </div>
              </div>

              {schedule.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
                  <div>
                    <p className="text-sm font-medium">Lokasi</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      {schedule.location}
                    </p>
                  </div>
                </div>
              )}

              {schedule.course && (
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
                  <div>
                    <p className="text-sm font-medium">Mata Kuliah</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      {schedule.course.code} - {schedule.course.name}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Peserta ({schedule.participants.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {schedule.participants.length === 0 ? (
                <p className="text-sm text-neutral-500">Tidak ada peserta</p>
              ) : (
                schedule.participants.map((participant) => (
                  <div key={participant.userId} className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-neutral-500" />
                    <p className="text-sm text-neutral-700 dark:text-neutral-300">
                      {participant.user.name} ({participant.user.studentId})
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

