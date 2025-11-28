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

    // Get all users except current user
    const users = await prisma.user.findMany({
      where: {
        id: { not: session.user.id },
      },
      select: {
        id: true,
        name: true,
        avatar: true,
        role: true,
      },
    })

    // Get last message and unread count for each contact
    const contacts = await Promise.all(
      users.map(async (user) => {
        const lastMessage = await prisma.chatMessage.findFirst({
          where: {
            OR: [
              { senderId: session.user.id, receiverId: user.id },
              { senderId: user.id, receiverId: session.user.id },
            ],
          },
          orderBy: { createdAt: "desc" },
        })

        const unreadCount = await prisma.chatMessage.count({
          where: {
            senderId: user.id,
            receiverId: session.user.id,
            isRead: false,
          },
        })

        return {
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          role: user.role,
          lastMessage: lastMessage?.content,
          lastMessageTime: lastMessage?.createdAt,
          unreadCount,
        }
      })
    )

    // Sort by last message time
    contacts.sort((a, b) => {
      if (!a.lastMessageTime) return 1
      if (!b.lastMessageTime) return -1
      return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
    })

    return NextResponse.json(contacts)
  } catch (error) {
    console.error("Error fetching contacts:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
