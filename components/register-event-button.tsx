"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export function RegisterEventButton({
  eventId,
  userId,
}: {
  eventId: string
  userId: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId, userId }),
      })

      if (response.ok) {
        router.refresh()
      } else {
        alert("Failed to register for event")
      }
    } catch (error) {
      alert("An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleRegister} disabled={loading} className="w-full">
      {loading ? "Mendaftar..." : "Daftar Event"}
    </Button>
  )
}

