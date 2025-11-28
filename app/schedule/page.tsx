import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, MapPin, Plus, Edit, Trash2, Users, User as UserIcon, BookOpen, X } from "lucide-react"
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, isToday, isThisWeek } from "date-fns"
import { id } from "date-fns/locale"
import { redirect } from "next/navigation"
import Link from "next/link"
import { DeleteScheduleButton } from "@/components/admin/delete-schedule-button"
import { ScheduleFilters } from "@/components/admin/schedule-filters"
import { ScheduleStats } from "@/components/admin/schedule-stats"

async function getSchedules(
  userId: string,
  role: string,
  searchParams: {
    type?: string
    courseId?: string
    startDate?: string
    endDate?: string
    search?: string
  }
) {
  const now = new Date()
  const todayStart = startOfDay(now)
  const todayEnd = endOfDay(now)
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })

  if (role === "ADMIN") {
    const where: any = {}

    if (searchParams.type && searchParams.type !== "all") {
      where.type = searchParams.type
    }

    if (searchParams.courseId && searchParams.courseId !== "all") {
      where.courseId = searchParams.courseId
    }

    if (searchParams.startDate || searchParams.endDate) {
      where.startTime = {}
      if (searchParams.startDate) {
        where.startTime.gte = new Date(searchParams.startDate)
      }
      if (searchParams.endDate) {
        where.startTime.lte = new Date(searchParams.endDate)
      }
    }

    if (searchParams.search) {
      where.OR = [
        { title: { contains: searchParams.search, mode: "insensitive" } },
        { description: { contains: searchParams.search, mode: "insensitive" } },
        { location: { contains: searchParams.search, mode: "insensitive" } },
      ]
    }

    const schedules = await prisma.schedule.findMany({
      where,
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

    // Calculate stats
    const total = schedules.length
    const upcoming = schedules.filter(s => new Date(s.startTime) > now).length
    const today = schedules.filter(s => {
      const scheduleDate = new Date(s.startTime)
      return scheduleDate >= todayStart && scheduleDate <= todayEnd
    }).length
    const thisWeek = schedules.filter(s => {
      const scheduleDate = new Date(s.startTime)
      return scheduleDate >= weekStart && scheduleDate <= weekEnd
    }).length

    return { schedules, stats: { total, upcoming, today, thisWeek } }
  } else {
    const startOfWeekDate = new Date(now)
    startOfWeekDate.setDate(now.getDate() - now.getDay())
    startOfWeekDate.setHours(0, 0, 0, 0)

    const endOfWeekDate = new Date(startOfWeekDate)
    endOfWeekDate.setDate(startOfWeekDate.getDate() + 7)

    const schedules = await prisma.schedule.findMany({
      where: {
        participants: {
          some: {
            userId,
          },
        },
        startTime: {
          gte: startOfWeekDate,
          lte: endOfWeekDate,
        },
      },
      include: {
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
      orderBy: { startTime: "asc" },
    })

    return { schedules, stats: null }
  }
}

async function getCourses() {
  return prisma.course.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      code: true,
      name: true,
    },
  })
}

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string
    courseId?: string
    startDate?: string
    endDate?: string
    search?: string
  }>
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login")
  }

  const isAdmin = user.role === "ADMIN"
  const params = await searchParams
  const { schedules, stats } = await getSchedules(user.id, user.role, params)
  const courses = isAdmin ? await getCourses() : []

  // Group schedules by day (for students)
  const schedulesByDay: Record<string, any[]> = {}
  if (!isAdmin) {
    schedules.forEach((schedule: any) => {
      const day = format(new Date(schedule.startTime), "yyyy-MM-dd")
      if (!schedulesByDay[day]) {
        schedulesByDay[day] = []
      }
      schedulesByDay[day].push(schedule)
    })
  }

  const days = Object.keys(schedulesByDay).sort()

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Jadwal</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            {isAdmin ? "Kelola dan pantau semua jadwal kegiatan" : "Jadwal kegiatan Anda minggu ini"}
          </p>
        </div>
        {isAdmin && (
          <Link href="/schedule/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Jadwal
            </Button>
          </Link>
        )}
      </div>

      {/* Stats Cards (Admin Only) */}
      {isAdmin && stats && <ScheduleStats stats={stats} />}

      {/* Filters (Admin Only) */}
      {isAdmin && <ScheduleFilters courses={courses} searchParams={params} />}

      {/* Schedule List */}
      {schedules.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Calendar className="h-16 w-16 mx-auto text-neutral-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Tidak ada jadwal</h3>
            <p className="text-neutral-600 dark:text-neutral-400 mb-4">
              {isAdmin && Object.keys(params).length > 0
                ? "Tidak ada jadwal yang sesuai dengan filter Anda"
                : isAdmin
                ? "Belum ada jadwal. Tambah jadwal pertama Anda."
                : "Tidak ada jadwal untuk minggu ini"}
            </p>
            {isAdmin && Object.keys(params).length > 0 && (
              <Link href="/schedule">
                <Button variant="outline">
                  <X className="mr-2 h-4 w-4" />
                  Hapus Filter
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : isAdmin ? (
        <div className="grid gap-4">
          {schedules.map((schedule: any) => {
            const scheduleDate = new Date(schedule.startTime)
            const isPast = scheduleDate < new Date()
            const isTodaySchedule = isToday(scheduleDate)
            const isThisWeekSchedule = isThisWeek(scheduleDate, { weekStartsOn: 1 })

            return (
              <Card
                key={schedule.id}
                className={`transition-all hover:shadow-lg ${
                  isPast ? "opacity-75" : ""
                } ${isTodaySchedule ? "ring-2 ring-blue-500" : ""}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <CardTitle className="text-xl">{schedule.title}</CardTitle>
                        {isTodaySchedule && (
                          <Badge className="bg-blue-500">Hari Ini</Badge>
                        )}
                        {isThisWeekSchedule && !isTodaySchedule && (
                          <Badge variant="outline">Minggu Ini</Badge>
                        )}
                        {isPast && (
                          <Badge variant="secondary">Selesai</Badge>
                        )}
                      </div>
                      <CardDescription className="flex items-center gap-4 flex-wrap">
                        <span className="flex items-center gap-1.5">
                          <Users className="h-4 w-4" />
                          {schedule._count.participants} Mahasiswa
                        </span>
                        {schedule.course && (
                          <span className="flex items-center gap-1.5">
                            <BookOpen className="h-4 w-4" />
                            {schedule.course.code} - {schedule.course.name}
                          </span>
                        )}
                        {schedule.createdBy && (
                          <span className="text-xs">
                            Dibuat oleh {schedule.createdBy.name}
                          </span>
                        )}
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="ml-4">
                      {schedule.type}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {schedule.description && (
                      <p className="text-sm text-neutral-700 dark:text-neutral-300 line-clamp-2">
                        {schedule.description}
                      </p>
                    )}
                    
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                          <Clock className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
                        </div>
                        <div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-500">Waktu</p>
                          <p className="text-sm font-medium">
                            {format(new Date(schedule.startTime), "dd MMM yyyy, HH:mm")} - {format(new Date(schedule.endTime), "HH:mm")}
                          </p>
                        </div>
                      </div>

                      {schedule.location && (
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                            <MapPin className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
                          </div>
                          <div>
                            <p className="text-xs text-neutral-500 dark:text-neutral-500">Lokasi</p>
                            <p className="text-sm font-medium">{schedule.location}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800">
                          <Users className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
                        </div>
                        <div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-500">Peserta</p>
                          <p className="text-sm font-medium">{schedule._count.participants} mahasiswa</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-neutral-200 dark:border-neutral-800">
                      <div className="flex gap-2">
                        <Link href={`/schedule/${schedule.id}`}>
                          <Button variant="outline" size="sm">
                            Detail
                          </Button>
                        </Link>
                        <Link href={`/schedule/${schedule.id}/edit`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>
                      </div>
                      <DeleteScheduleButton scheduleId={schedule.id} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {days.map((day) => (
            <Card key={day}>
              <CardHeader>
                <CardTitle>
                  {format(new Date(day), "EEEE, dd MMMM yyyy", { locale: id })}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {schedulesByDay[day].map((schedule) => (
                    <div
                      key={schedule.id}
                      className="flex items-start gap-4 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
                    >
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{schedule.title}</p>
                            {schedule.course && (
                              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                                {schedule.course.code} - {schedule.course.name}
                              </p>
                            )}
                            <p className="text-xs text-neutral-500 dark:text-neutral-500">
                              {schedule._count.participants} peserta
                            </p>
                          </div>
                          <Badge variant="outline">{schedule.type}</Badge>
                        </div>
                        {schedule.description && (
                          <p className="text-sm text-neutral-700 dark:text-neutral-300">
                            {schedule.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>
                              {format(new Date(schedule.startTime), "HH:mm")} - {format(new Date(schedule.endTime), "HH:mm")}
                            </span>
                          </div>
                          {schedule.location && (
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              <span>{schedule.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
