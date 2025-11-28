import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import QRCode from "qrcode"

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { id } = await params

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
    })

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 })
    }

    if (event.maxParticipants && event._count.registrations >= event.maxParticipants) {
      return NextResponse.json({ error: "Event is full" }, { status: 400 })
    }

    const existingRegistration = await prisma.eventRegistration.findUnique({
      where: {
        eventId_userId: {
          eventId: id,
          userId: session.user.id,
        },
      },
    })

    if (existingRegistration) {
      return NextResponse.json({ error: "Already registered" }, { status: 400 })
    }

    const qrData = `${event.id}-${session.user.id}-${Date.now()}`
    const qrCode = await QRCode.toDataURL(qrData)

    const registration = await prisma.eventRegistration.create({
      data: {
        eventId: id,
        userId: session.user.id,
        qrCode: qrData,
      },
    })

    return NextResponse.json({ ...registration, qrCodeImage: qrCode })
  } catch (error) {
    console.error("Error registering for event:", error)
    return NextResponse.json(
      { error: "Failed to register" },
      { status: 500 }
    )
  }
}

