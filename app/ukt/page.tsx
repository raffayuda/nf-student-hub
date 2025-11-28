import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Upload, FileText, CheckCircle, XCircle, Clock } from "lucide-react"
import { format } from "date-fns"
import { redirect } from "next/navigation"
import Link from "next/link"

async function getInvoices(userId: string) {
  return prisma.invoice.findMany({
    where: { userId },
    include: {
      paymentProofs: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { dueDate: "desc" },
  })
}

function getStatusBadge(status: string) {
  switch (status) {
    case "paid":
      return <Badge className="bg-green-500">Lunas</Badge>
    case "verified":
      return <Badge className="bg-blue-500">Terverifikasi</Badge>
    case "overdue":
      return <Badge variant="destructive">Terlambat</Badge>
    case "pending":
      return <Badge variant="outline">Pending</Badge>
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

function getProofStatusBadge(status: string) {
  switch (status) {
    case "verified":
      return (
        <Badge className="bg-green-500">
          <CheckCircle className="mr-1 h-3 w-3" />
          Terverifikasi
        </Badge>
      )
    case "rejected":
      return (
        <Badge variant="destructive">
          <XCircle className="mr-1 h-3 w-3" />
          Ditolak
        </Badge>
      )
    case "pending":
      return (
        <Badge variant="outline">
          <Clock className="mr-1 h-3 w-3" />
          Menunggu Verifikasi
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export default async function UKTPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect("/login")
  }

  const invoices = await getInvoices(user.id)

  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Administrasi UKT</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Cek tagihan UKT dan upload bukti pembayaran
        </p>
      </div>

      {invoices.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-neutral-600 dark:text-neutral-400">
              Tidak ada tagihan UKT
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice) => {
            const latestProof = invoice.paymentProofs[0]

            return (
              <Card key={invoice.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle>Tagihan UKT {invoice.semester}</CardTitle>
                      <CardDescription>
                        Tahun Akademik {invoice.academicYear}
                      </CardDescription>
                    </div>
                    {getStatusBadge(invoice.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                        Nomor Invoice
                      </p>
                      <p className="text-sm">{invoice.invoiceNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                        Jumlah
                      </p>
                      <p className="text-lg font-semibold">
                        Rp {parseFloat(invoice.amount.toString()).toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                        Jatuh Tempo
                      </p>
                      <p className="text-sm">
                        {format(new Date(invoice.dueDate), "dd MMMM yyyy")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">
                        Status
                      </p>
                      <p className="text-sm">{invoice.status}</p>
                    </div>
                  </div>

                  {invoice.description && (
                    <div>
                      <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Keterangan
                      </p>
                      <p className="text-sm">{invoice.description}</p>
                    </div>
                  )}

                  {latestProof && (
                    <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium">Bukti Pembayaran Terakhir</p>
                        {getProofStatusBadge(latestProof.status)}
                      </div>
                      <div className="space-y-1 text-sm">
                        <p className="text-neutral-600 dark:text-neutral-400">
                          File: {latestProof.fileName}
                        </p>
                        <p className="text-neutral-600 dark:text-neutral-400">
                          Tanggal Upload: {format(new Date(latestProof.createdAt), "dd MMM yyyy, HH:mm")}
                        </p>
                        {latestProof.notes && (
                          <p className="text-neutral-600 dark:text-neutral-400">
                            Catatan: {latestProof.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {invoice.status !== "paid" && invoice.status !== "verified" && (
                    <div className="flex gap-2">
                      <Link href={`/ukt/${invoice.id}/upload`} className="flex-1">
                        <Button className="w-full">
                          <Upload className="mr-2 h-4 w-4" />
                          {latestProof ? "Upload Ulang Bukti" : "Upload Bukti Pembayaran"}
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
