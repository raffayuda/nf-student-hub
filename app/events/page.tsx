import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Calendar, MapPin, Users } from "lucide-react"
import { format } from "date-fns"
import { redirect } from "next/navigation"
import Link from "next/link"

async function getEvents(userId: string) {
  const [events, myRegistrations] = await Promise.all([
    prisma.event.findMany({
      where: {
        isPublished: true,
        startDate: { gte: new Date() },
      },
      include: {
        createdBy: {
          select: { name: true },
        },
        registrations: {
          select: { id: true },
        },
      },
      orderBy: { startDate: "asc" },
    }),
    prisma.eventRegistration.findMany({
      where: { userId },
      select: { eventId: true },
    }),
  ])

  const registeredEventIds = new Set(myRegistrations.map((r) => r.eventId))

  return events.map((event) => ({
    ...event,
    isRegistered: registeredEventIds.has(event.id),
    registrationCount: event.registrations.length,
  }))
}

export default async function EventsPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/login")
  }

  const events = await getEvents(user.id)

  return (
    <div className="flex-1 space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Event Kampus</h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            Daftar event dan kegiatan kampus
          </p>
        </div>
        {user.role === "ADMIN" && (
          <Link href="/events/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Buat Event
            </Button>
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-neutral-600 dark:text-neutral-400">
              Tidak ada event yang tersedia
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Card key={event.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg">{event.title}</CardTitle>
                  <Badge variant="outline">{event.category}</Badge>
                </div>
                <CardDescription className="line-clamp-2">
                  {event.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {format(new Date(event.startDate), "dd MMM yyyy, HH:mm")}
                    </span>
                  </div>
                  {event.location && (
                    <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                      <MapPin className="h-4 w-4" />
                      <span>{event.location}</span>
                    </div>
                  )}
                  {event.maxParticipants && (
                    <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                      <Users className="h-4 w-4" />
                      <span>
                        {event.registrationCount} / {event.maxParticipants} peserta
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  {event.isRegistered ? (
                    <Link href={`/events/${event.id}`} className="flex-1">
                      <Button variant="outline" className="w-full">
                        Lihat Tiket
                      </Button>
                    </Link>
                  ) : (
                    <Link href={`/events/${event.id}`} className="flex-1">
                      <Button className="w-full" disabled={event.maxParticipants ? event.registrationCount >= event.maxParticipants : false}>
                        Daftar Event
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
