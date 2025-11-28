import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const schedules = await prisma.schedule.findMany({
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
      orderBy: { startTime: "asc" },
    })

    return NextResponse.json(schedules)
  } catch (error) {
    console.error("Error fetching schedules:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    console.log("Received request body:", body)
    console.log("Session user:", session.user)
    const { userIds, courseId, title, description, startTime, endTime, type, location } = body

    // Validasi
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { error: "Pilih minimal satu mahasiswa" },
        { status: 400 }
      )
    }

    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: "Judul harus diisi" },
        { status: 400 }
      )
    }

    if (!startTime || !endTime) {
      return NextResponse.json(
        { error: "Waktu mulai dan selesai harus diisi" },
        { status: 400 }
      )
    }

    // Cari user admin berdasarkan email atau id dari session
    // NextAuth menyimpan user.id di token.sub, jadi kita gunakan itu atau email sebagai fallback
    let adminUserId = session.user.id || (session.user as any).sub
    
    // Jika tidak ada id, cari berdasarkan email
    if (!adminUserId) {
      if (!session.user.email) {
        return NextResponse.json(
          { error: "Email tidak ditemukan dalam session. Silakan login ulang." },
          { status: 401 }
        )
      }
      const adminUser = await prisma.user.findUnique({
        where: { email: session.user.email },
      })
      if (!adminUser) {
        return NextResponse.json(
          { error: "User admin tidak ditemukan. Silakan login ulang." },
          { status: 401 }
        )
      }
      adminUserId = adminUser.id
    } else {
      // Validasi bahwa user dengan id ini ada
      const adminUser = await prisma.user.findUnique({
        where: { id: adminUserId },
      })
      if (!adminUser) {
        // Jika tidak ditemukan dengan id, coba dengan email
        if (session.user.email) {
          const adminUserByEmail = await prisma.user.findUnique({
            where: { email: session.user.email },
          })
          if (!adminUserByEmail) {
            return NextResponse.json(
              { error: "User admin tidak ditemukan. Silakan login ulang." },
              { status: 401 }
            )
          }
          adminUserId = adminUserByEmail.id
        } else {
          return NextResponse.json(
            { error: "User admin tidak ditemukan. Silakan login ulang." },
            { status: 401 }
          )
        }
      }
    }

    // Validasi courseId jika ada
    let finalCourseId = null
    if (courseId && courseId !== "none" && courseId !== "") {
      const courseExists = await prisma.course.findUnique({
        where: { id: courseId },
      })
      if (!courseExists) {
        return NextResponse.json(
          { error: "Mata kuliah tidak ditemukan" },
          { status: 400 }
        )
      }
      finalCourseId = courseId
    }

    // Validasi userIds - pastikan semua user ada dan adalah STUDENT
    const users = await prisma.user.findMany({
      where: {
        id: { in: userIds },
        role: "STUDENT",
      },
    })

    if (users.length !== userIds.length) {
      const foundIds = users.map(u => u.id)
      const missingIds = userIds.filter(id => !foundIds.includes(id))
      return NextResponse.json(
        { 
          error: "Beberapa mahasiswa tidak ditemukan",
          missingIds: missingIds
        },
        { status: 400 }
      )
    }

    console.log("Creating schedule with data:", {
      createdById: adminUserId,
      courseId: finalCourseId,
      title: title.trim(),
      userIds: userIds,
      userCount: users.length,
    })

    const schedule = await prisma.schedule.create({
      data: {
        createdById: adminUserId,
        courseId: finalCourseId,
        title: title.trim(),
        description: description?.trim() || null,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        type: type || "class",
        location: location?.trim() || null,
        participants: {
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
    console.error("Error creating schedule:", error)
    console.error("Error stack:", error?.stack)
    console.error("Error name:", error?.name)
    
    // Handle Prisma errors specifically
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Data duplikat ditemukan" },
        { status: 400 }
      )
    }
    
    if (error?.code === "P2003") {
      return NextResponse.json(
        { error: "Referensi data tidak valid" },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { 
        error: "Internal server error",
        message: error?.message || "Failed to create schedule",
        code: error?.code,
        details: process.env.NODE_ENV === "development" ? error?.stack : undefined
      },
      { status: 500 }
    )
  }
}

