import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import { UploadPaymentForm } from "@/components/upload-payment-form"

async function getInvoice(id: string, userId: string) {
  return prisma.invoice.findFirst({
    where: {
      id,
      userId,
    },
  })
}

export default async function UploadPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/login")
  }

  const { id } = await params
  const invoice = await getInvoice(id, user.id)

  if (!invoice) {
    notFound()
  }

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Upload Bukti Pembayaran</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Upload bukti pembayaran untuk invoice {invoice.invoiceNumber}
        </p>
      </div>

      <UploadPaymentForm invoiceId={invoice.id} userId={user.id} />
    </div>
  )
}

