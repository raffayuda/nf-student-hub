import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, MapPin, Users, QrCode } from "lucide-react"
import { format } from "date-fns"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { RegisterEventButton } from "@/components/register-event-button"

async function getEvent(id: string, userId: string) {
  const event = await prisma.event.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: { name: true },
      },
      registrations: {
        where: { userId },
        take: 1,
      },
      _count: {
        select: { registrations: true },
      },
    },
  })

  if (!event) {
    return null
  }

  return {
    ...event,
    isRegistered: event.registrations.length > 0,
    registration: event.registrations[0] || null,
  }
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/login")
  }

  const { id } = await params
  const event = await getEvent(id, user.id)

  if (!event) {
    notFound()
  }

  const isFull = event.maxParticipants
    ? event._count.registrations >= event.maxParticipants
    : false

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <Link href="/events">
          <Button variant="ghost" className="mb-4">
            ← Kembali
          </Button>
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-semibold">{event.title}</h1>
            <p className="text-neutral-600 dark:text-neutral-400 mt-2">
              Dibuat oleh {event.createdBy.name}
            </p>
          </div>
          <Badge variant="outline">{event.category}</Badge>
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
                {event.description || "Tidak ada deskripsi"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informasi Event</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
                <div>
                  <p className="text-sm font-medium">Tanggal & Waktu</p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    {format(new Date(event.startDate), "dd MMMM yyyy, HH:mm")} - {format(new Date(event.endDate), "HH:mm")}
                  </p>
                </div>
              </div>

              {event.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
                  <div>
                    <p className="text-sm font-medium">Lokasi</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      {event.location}
                    </p>
                  </div>
                </div>
              )}

              {event.maxParticipants && (
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
                  <div>
                    <p className="text-sm font-medium">Peserta</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      {event._count.registrations} / {event.maxParticipants} peserta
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
              <CardTitle>Registrasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {event.isRegistered && event.registration ? (
                <div className="space-y-4">
                  <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                    <div className="flex items-center gap-2 mb-2">
                      <QrCode className="h-5 w-5" />
                      <p className="font-medium">Tiket Digital</p>
                    </div>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      QR Code: {event.registration.qrCode || "N/A"}
                    </p>
                    <p className="text-xs text-neutral-500 mt-2">
                      Terdaftar pada {format(new Date(event.registration.registeredAt), "dd MMM yyyy")}
                    </p>
                  </div>
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={`/events/${event.id}/ticket`}>
                      Lihat Tiket
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {isFull ? (
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 text-center">
                      Event sudah penuh
                    </p>
                  ) : (
                    <RegisterEventButton eventId={event.id} userId={user.id} />
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
