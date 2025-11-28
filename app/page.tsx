import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Calendar, ClipboardList, DollarSign, Bell, TrendingUp } from "lucide-react"
import { format } from "date-fns"
import { redirect } from "next/navigation"

async function getDashboardData(userId: string) {
  const [courses, assignments, upcomingEvents, invoices, announcements] = await Promise.all([
    prisma.courseEnrollment.findMany({
      where: { userId, status: "active" },
      include: { course: true },
      take: 5,
    }),
    prisma.assignment.findMany({
      where: {
        course: {
          enrollments: {
            some: { userId, status: "active" }
          }
        },
        dueDate: { gte: new Date() }
      },
      include: { course: true },
      orderBy: { dueDate: "asc" },
      take: 5,
    }),
    prisma.event.findMany({
      where: {
        isPublished: true,
        startDate: { gte: new Date() }
      },
      orderBy: { startDate: "asc" },
      take: 5,
    }),
    prisma.invoice.findMany({
      where: { userId },
      orderBy: { dueDate: "desc" },
      take: 1,
    }),
    prisma.announcement.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ])

  return { courses, assignments, upcomingEvents, invoices, announcements }
}

export default async function DashboardPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/login")
  }

  const { courses, assignments, upcomingEvents, invoices, announcements } = await getDashboardData(user.id)

  const pendingInvoices = invoices.filter(inv => inv.status === "pending" || inv.status === "overdue")
  const recentAnnouncements = announcements.slice(0, 3)

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Dashboard</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Selamat datang kembali, {user.name}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{courses.length}</div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Courses enrolled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Assignments</CardTitle>
            <ClipboardList className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assignments.length}</div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Due soon
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingEvents.length}</div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              This month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">UKT Status</CardTitle>
            <DollarSign className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {pendingInvoices.length > 0 ? "Pending" : "Paid"}
            </div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              {pendingInvoices.length} invoice{pendingInvoices.length !== 1 ? "s" : ""} pending
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Upcoming Assignments */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming Assignments</CardTitle>
            <CardDescription>Assignments due soon</CardDescription>
          </CardHeader>
          <CardContent>
            {assignments.length === 0 ? (
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                No upcoming assignments
              </p>
            ) : (
              <div className="space-y-4">
                {assignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between border-b border-neutral-200 pb-4 last:border-0 last:pb-0 dark:border-neutral-800"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{assignment.title}</p>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400">
                        {assignment.course.name} • Due {format(new Date(assignment.dueDate), "MMM dd, yyyy")}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {assignment.type}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Announcements */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Announcements</CardTitle>
            <CardDescription>Latest updates</CardDescription>
          </CardHeader>
          <CardContent>
            {recentAnnouncements.length === 0 ? (
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                No announcements
              </p>
            ) : (
              <div className="space-y-4">
                {recentAnnouncements.map((announcement) => (
                  <div
                    key={announcement.id}
                    className="space-y-1 border-b border-neutral-200 pb-4 last:border-0 last:pb-0 dark:border-neutral-800"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium line-clamp-1">{announcement.title}</p>
                      <Badge variant="secondary" className="text-xs">
                        {announcement.category}
                      </Badge>
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400">
                      {format(new Date(announcement.createdAt), "MMM dd")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>Events happening soon</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                No upcoming events
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="font-medium">{event.title}</p>
                        <p className="text-sm text-neutral-600 dark:text-neutral-400">
                          {format(new Date(event.startDate), "MMM dd, yyyy")}
                        </p>
                        {event.location && (
                          <p className="text-xs text-neutral-500 dark:text-neutral-500">
                            📍 {event.location}
                          </p>
                        )}
                      </div>
                      <Badge variant="outline">{event.category}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
