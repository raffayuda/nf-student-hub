import { requireRole } from "@/lib/auth"
import { redirect } from "next/navigation"
import { CreateAnnouncementForm } from "@/components/announcement-form"

export default async function NewAnnouncementPage() {
  const user = await requireRole("ADMIN")
  
  return (
    <div className="flex-1 space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Buat Pengumuman Baru</h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          Buat pengumuman baru untuk mahasiswa
        </p>
      </div>

      <CreateAnnouncementForm authorId={user.id} />
    </div>
  )
}

