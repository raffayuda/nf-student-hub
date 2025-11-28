import { requireRole } from "@/lib/auth"
import { CreateEventForm } from "@/components/event-form"

export default async function NewEventPage() {
  await requireRole("ADMIN")
  
  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Buat Event Baru</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Buat event baru untuk mahasiswa
        </p>
      </div>

      <CreateEventForm />
    </div>
  )
}

