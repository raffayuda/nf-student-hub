import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin, User } from "lucide-react"
import { format } from "date-fns"
import Link from "next/link"
import { notFound } from "next/navigation"
import QRCode from "qrcode"

async function getRegistration(eventId: string, userId: string) {
  const registration = await prisma.eventRegistration.findUnique({
    where: {
      eventId_userId: {
        eventId,
        userId,
      },
    },
    include: {
      event: {
        include: {
          createdBy: {
            select: { name: true },
          },
        },
      },
      user: {
        select: { name: true, studentId: true },
      },
    },
  })

  return registration
}

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    redirect("/login")
  }

  const { id } = await params
  const registration = await getRegistration(id, session.user.id)

  if (!registration) {
    notFound()
  }

  const qrCodeImage = await QRCode.toDataURL(registration.qrCode || "")

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link href={`/events/${id}`} className="text-sm text-neutral-600 dark:text-neutral-400 hover:underline mb-4 inline-block">
          ← Kembali
        </Link>
        <Card>
          <CardHeader>
            <CardTitle>Tiket Event</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">{registration.event.title}</h2>
                <Badge variant="outline" className="mt-2">{registration.event.category}</Badge>
              </div>
              <div className="text-right">
                <p className="text-sm text-neutral-500">Status</p>
                <Badge>{registration.status}</Badge>
              </div>
            </div>

            <div className="space-y-3 border-t border-neutral-200 dark:border-neutral-800 pt-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-neutral-500" />
                <div>
                  <p className="text-sm font-medium">Tanggal & Waktu</p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    {format(new Date(registration.event.startDate), "dd MMMM yyyy, HH:mm")}
                  </p>
                </div>
              </div>
              {registration.event.location && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-neutral-500" />
                  <div>
                    <p className="text-sm font-medium">Lokasi</p>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                      {registration.event.location}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-neutral-500" />
                <div>
                  <p className="text-sm font-medium">Peserta</p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">
                    {registration.user.name} ({registration.user.studentId})
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4">
              <p className="text-sm font-medium mb-3">QR Code</p>
              <div className="flex justify-center p-4 bg-neutral-50 dark:bg-neutral-900 rounded-lg">
                <img src={qrCodeImage} alt="QR Code" className="w-48 h-48" />
              </div>
              <p className="text-xs text-center text-neutral-500 mt-2">
                Tunjukkan QR code ini saat check-in event
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

