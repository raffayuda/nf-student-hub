"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function RegisterEventPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [eventId, setEventId] = useState<string | null>(null)

  useEffect(() => {
    params.then((p) => setEventId(p.id))
  }, [params])

  const handleRegister = async () => {
    if (!eventId) return

    setLoading(true)
    try {
      const response = await fetch(`/api/events/${eventId}/register`, {
        method: "POST",
      })

      if (response.ok) {
        router.push(`/events/${eventId}/ticket`)
      } else {
        alert("Gagal mendaftar event")
      }
    } catch (error) {
      console.error("Error registering:", error)
      alert("Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  if (!eventId) {
    return <div>Loading...</div>
  }

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto">
        <Link href={`/events/${eventId}`} className="text-sm text-neutral-600 dark:text-neutral-400 hover:underline mb-4 inline-block">
          ← Kembali
        </Link>
        <Card>
          <CardHeader>
            <CardTitle>Daftar Event</CardTitle>
            <CardDescription>
              Konfirmasi pendaftaran Anda untuk event ini
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Dengan mendaftar, Anda menyetujui untuk hadir pada event yang dipilih.
            </p>
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="flex-1"
              >
                Batal
              </Button>
              <Button
                onClick={handleRegister}
                disabled={loading}
                className="flex-1"
              >
                {loading ? "Memproses..." : "Konfirmasi Daftar"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

