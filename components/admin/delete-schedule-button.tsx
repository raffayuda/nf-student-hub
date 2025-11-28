"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

export function DeleteScheduleButton({ scheduleId }: { scheduleId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    if (!confirm("Apakah Anda yakin ingin menghapus jadwal ini?")) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/admin/schedule/${scheduleId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        router.refresh()
      } else {
        alert("Gagal menghapus jadwal")
      }
    } catch (error) {
      alert("Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="outline"
      onClick={handleDelete}
      disabled={loading}
      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
    >
      <Trash2 className="mr-2 h-4 w-4" />
      Hapus
    </Button>
  )
}

