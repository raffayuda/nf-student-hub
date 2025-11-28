import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const contactId = searchParams.get("contactId")

    if (!contactId) {
      return NextResponse.json({ error: "Contact ID required" }, { status: 400 })
    }

    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: session.user.id, receiverId: contactId },
          { senderId: contactId, receiverId: session.user.id },
        ],
      },
      include: {
        sender: {
          select: {
            name: true,
            avatar: true,
          },
        },
        receiver: {
          select: {
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    })

    // Mark messages as read
    await prisma.chatMessage.updateMany({
      where: {
        senderId: contactId,
        receiverId: session.user.id,
        isRead: false,
      },
      data: {
        isRead: true,
      },
    })

    return NextResponse.json(messages)
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { receiverId, content } = body

    const message = await prisma.chatMessage.create({
      data: {
        senderId: session.user.id,
        receiverId,
        content,
        isRead: false,
      },
      include: {
        sender: {
          select: {
            name: true,
            avatar: true,
          },
        },
        receiver: {
          select: {
            name: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json(message)
  } catch (error) {
    console.error("Error sending message:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
