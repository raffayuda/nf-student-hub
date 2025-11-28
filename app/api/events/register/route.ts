import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import QRCode from "qrcode"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { eventId, userId } = body

    // Check if already registered
    const existing = await prisma.eventRegistration.findUnique({
      where: {
        eventId_userId: {
          eventId,
          userId,
        },
      },
    })

    if (existing) {
      return NextResponse.json(
        { error: "Already registered" },
        { status: 400 }
      )
    }

    // Check event capacity
    const event = await prisma.event.findUnique({
      where: { id: eventId },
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
      return NextResponse.json(
        { error: "Event is full" },
        { status: 400 }
      )
    }

    // Generate QR Code
    const qrData = `${eventId}-${userId}-${Date.now()}`
    const qrCode = await QRCode.toDataURL(qrData)

    const registration = await prisma.eventRegistration.create({
      data: {
        eventId,
        userId,
        qrCode: qrData,
        status: "registered",
      },
    })

    return NextResponse.json(registration)
  } catch (error) {
    console.error("Error registering for event:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

