import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { title, description, category, location, startDate, endDate, maxParticipants } = body

    const event = await prisma.event.create({
      data: {
        title,
        description,
        category: category || "general",
        location,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        maxParticipants: maxParticipants ? parseInt(maxParticipants) : null,
        createdById: session.user.id,
        isPublished: true,
      },
    })

    return NextResponse.json(event)
  } catch (error) {
    console.error("Error creating event:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get("category")

    const where = {
      isPublished: true,
      startDate: { gte: new Date() },
      ...(category && category !== "all" ? { category } : {}),
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        createdBy: {
          select: { name: true },
        },
        _count: {
          select: { registrations: true },
        },
      },
      orderBy: { startDate: "asc" },
    })

    return NextResponse.json(events)
  } catch (error) {
    console.error("Error fetching events:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
