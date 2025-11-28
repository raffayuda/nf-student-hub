import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "../../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { invoiceId, userId, fileName, fileUrl, amount, paymentDate, notes } = body

    // Verify invoice belongs to user
    const invoice = await prisma.invoice.findFirst({
      where: {
        id: invoiceId,
        userId,
      },
    })

    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 })
    }

    const paymentProof = await prisma.paymentProof.create({
      data: {
        invoiceId,
        userId,
        fileName,
        fileUrl,
        amount: parseFloat(amount.toString()),
        paymentDate: new Date(paymentDate),
        status: "pending",
        notes: notes || null,
      },
    })

    // Update invoice status if needed
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: "pending",
      },
    })

    return NextResponse.json(paymentProof)
  } catch (error) {
    console.error("Error uploading payment proof:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
