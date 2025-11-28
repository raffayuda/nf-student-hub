import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await req.json()
    const { userIds, courseId, title, description, startTime, endTime, type, location } = body

    if (!userIds || userIds.length === 0) {
      return NextResponse.json(
        { error: "Pilih minimal satu mahasiswa" },
        { status: 400 }
      )
    }

    // Update schedule dan participants
    const schedule = await prisma.schedule.update({
      where: { id },
      data: {
        courseId: courseId || null,
        title,
        description: description || null,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        type: type || "class",
        location: location || null,
        participants: {
          deleteMany: {}, // Hapus semua participants lama
          create: userIds.map((userId: string) => ({
            userId,
          })),
        },
      },
      include: {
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
    })

    return NextResponse.json(schedule)
  } catch (error: any) {
    console.error("Error updating schedule:", error)
    return NextResponse.json(
      { 
        error: "Internal server error",
        message: error?.message || "Failed to update schedule",
        details: process.env.NODE_ENV === "development" ? error?.stack : undefined
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    await prisma.schedule.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting schedule:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

